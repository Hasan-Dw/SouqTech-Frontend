import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from '../catalog/schemas/product.schema.js';
import { Category, CategoryDocument } from '../categories/schemas/category.schema.js';

export interface ComparableProduct {
  id: string;
  slug: string;
  name: string;
  nameAr?: string;
  brand: string;
  category: { id: string; slug: string; name: string } | null;
  type: string;
  modelNumber?: string;
  partNumber?: string;
  specifications?: Record<string, unknown>;
  comparisonGroup: string;
}

@Injectable()
export class ComparisonsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async resolveGroup(
    product: ProductDocument,
    categoryCache: Map<string, CategoryDocument | null>,
  ): Promise<string> {
    if (product.comparisonGroup) return product.comparisonGroup;
    const categoryId = (product.category as Types.ObjectId)?.toString();
    if (!categoryId) return 'uncategorized';
    let category = categoryCache.get(categoryId);
    if (category === undefined) {
      category = await this.categoryModel.findById(categoryId).exec();
      categoryCache.set(categoryId, category);
    }
    return category?.comparisonGroup ?? category?.slug ?? 'uncategorized';
  }

  /**
   * Loads active products and enforces that they all belong to the same
   * canonical comparison group. Throws 400 on mixed groups.
   */
  async validate(productIds: string[]): Promise<{
    comparisonGroup: string;
    products: ComparableProduct[];
  }> {
    const uniqueIds = [...new Set(productIds.map((id) => id.trim()))];
    if (uniqueIds.length < 2) {
      throw new BadRequestException('Provide at least two product ids');
    }
    if (uniqueIds.length > 4) {
      throw new BadRequestException('Cannot compare more than 4 products');
    }
    if (uniqueIds.some((id) => !Types.ObjectId.isValid(id))) {
      throw new BadRequestException('Invalid product id');
    }

    const products = await this.productModel
      .find({ _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) }, isActive: true })
      .populate({ path: 'category', select: 'name nameAr slug comparisonGroup' })
      .exec();
    if (products.length !== uniqueIds.length) {
      throw new NotFoundException('One or more products were not found');
    }

    const categoryCache = new Map<string, CategoryDocument | null>();
    const groups = await Promise.all(
      products.map((product) => this.resolveGroup(product, categoryCache)),
    );
    const group = groups[0];
    if (groups.some((g) => g !== group)) {
      throw new BadRequestException(
        'Products must belong to the same comparison group to be compared',
      );
    }

    const byId = new Map(products.map((p) => [p._id.toString(), p]));
    const ordered = uniqueIds
      .map((id) => byId.get(id)!)
      .filter(Boolean);

    return {
      comparisonGroup: group,
      products: ordered.map((p) => {
        const category = p.category as unknown as
          | { _id: Types.ObjectId; name: string; slug: string }
          | null;
        return {
          id: p._id.toString(),
          slug: p.slug,
          name: p.name,
          nameAr: p.nameAr,
          brand: p.brand,
          category: category
            ? { id: category._id.toString(), slug: category.slug, name: category.name }
            : null,
          type: p.type,
          modelNumber: p.modelNumber,
          partNumber: p.partNumber,
          specifications: p.specifications,
          comparisonGroup: group,
        };
      }),
    };
  }
}
