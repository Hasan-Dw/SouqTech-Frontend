import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage, Types } from 'mongoose';
import { idOrSlugFilter } from '../common/utils.js';
import { Category, CategoryDocument } from './schemas/category.schema.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async findAll(): Promise<Record<string, unknown>[]> {
    const pipeline: PipelineStage[] = [
      ...this.withProductCount(),
      { $sort: { name: 1 } },
    ];
    return this.categoryModel.aggregate(pipeline).exec();
  }

  async findOne(idOrSlug: string): Promise<Record<string, unknown>> {
    const pipeline: PipelineStage[] = [
      { $match: idOrSlugFilter(idOrSlug) },
      ...this.withProductCount(),
      { $limit: 1 },
    ];
    const [category] = await this.categoryModel.aggregate(pipeline).exec();
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const children = await this.categoryModel
      .find({ parent: category._id })
      .sort({ name: 1 })
      .select('name nameAr slug productTypes')
      .lean()
      .exec();

    return { ...category, children };
  }

  async create(dto: CreateCategoryDto): Promise<Record<string, unknown>> {
    const exists = await this.categoryModel.exists({ slug: dto.slug });
    if (exists) {
      throw new ConflictException('Category slug already exists');
    }
    const doc = await this.categoryModel.create({
      name: dto.name,
      nameAr: dto.nameAr,
      slug: dto.slug,
      parent: dto.parentId ? new Types.ObjectId(dto.parentId) : undefined,
      productTypes: dto.productTypes,
      comparisonGroup: dto.slug,
    });
    return doc.toObject() as unknown as Record<string, unknown>;
  }

  async update(
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<Record<string, unknown>> {
    const category = await this.categoryModel.findById(id).exec();
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    const { name, nameAr, slug, productTypes } = dto;
    if (name !== undefined) category.name = name;
    if (nameAr !== undefined) category.nameAr = nameAr;
    if (slug !== undefined) category.slug = slug;
    if (productTypes !== undefined) category.productTypes = productTypes;
    await category.save();
    return category.toObject() as unknown as Record<string, unknown>;
  }

  private withProductCount(): PipelineStage[] {
    return [
      {
        $lookup: {
          from: 'products',
          let: { categoryId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ['$category', '$$categoryId'] },
                isActive: true,
              },
            },
            { $count: 'count' },
          ],
          as: 'productStats',
        },
      },
      {
        $addFields: {
          productCount: {
            $ifNull: [{ $arrayElemAt: ['$productStats.count', 0] }, 0],
          },
        },
      },
      { $unset: 'productStats' },
    ];
  }
}
