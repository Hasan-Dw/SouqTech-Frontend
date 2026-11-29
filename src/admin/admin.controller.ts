import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service.js';
import { SetMerchantStatusDto } from './dto/set-merchant-status.dto.js';
import { ListMerchantsQueryDto } from './dto/list-merchants-query.dto.js';
import { ListCompatibilitiesQueryDto } from './dto/list-compatibilities-query.dto.js';
import { CreateCompatibilityDto } from '../compatibility/dto/create-compatibility.dto.js';
import { ReviewCompatibilityDto } from './dto/review-compatibility.dto.js';
import { UpdateAdminUserDto } from './dto/update-admin-user.dto.js';
import { ListAdminUsersQueryDto } from './dto/list-admin-users-query.dto.js';
import { ListAdminProductsQueryDto } from './dto/list-admin-products-query.dto.js';
import { UpdateAdminProductDto } from './dto/update-admin-product.dto.js';
import { ListAdminOffersQueryDto, UpdateAdminOfferDto } from './dto/list-admin-offers-query.dto.js';
import { ListReportsQueryDto, UpdateReportStatusDto } from './dto/list-reports-query.dto.js';
import { ListAuditLogsQueryDto } from './dto/list-audit-logs-query.dto.js';
import { CreateCategoryDto } from '../categories/dto/create-category.dto.js';
import { UpdateCategoryDto } from '../categories/dto/update-category.dto.js';
import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UserRole } from '../common/enums.js';

class ListDeviceModelsQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  q?: string;
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.Admin)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Platform-wide statistics for the admin dashboard' })
  stats() {
    return this.adminService.stats();
  }

  @Get('merchants')
  @ApiOperation({ summary: 'List merchants, optionally filtered by status' })
  listMerchants(@Query() query: ListMerchantsQueryDto) {
    return this.adminService.listMerchants(query);
  }

  @Patch('merchants/:id/status')
  @ApiOperation({
    summary: 'Approve, reject, or suspend a merchant',
  })
  setMerchantStatus(
    @Param('id') id: string,
    @Body() dto: SetMerchantStatusDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.setMerchantStatus(id, dto, admin);
  }

  @Get('users')
  @ApiOperation({ summary: 'List users with role/status filters' })
  listUsers(@Query() query: ListAdminUsersQueryDto) {
    return this.adminService.listUsers(query);
  }

  @Patch('users/:id')
  @ApiOperation({ summary: 'Update a user role, status, or name' })
  updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateAdminUserDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.updateUser(id, dto, admin);
  }

  @Get('products')
  @ApiOperation({ summary: 'List canonical products for moderation' })
  listProducts(@Query() query: ListAdminProductsQueryDto) {
    return this.adminService.listProducts(query);
  }

  @Patch('products/:id')
  @ApiOperation({ summary: 'Update or deactivate a product' })
  updateProduct(
    @Param('id') id: string,
    @Body() dto: UpdateAdminProductDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.updateProduct(id, dto, admin);
  }

  @Get('categories')
  @ApiOperation({ summary: 'List all categories' })
  listCategories() {
    return this.adminService.listCategories();
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a category' })
  createCategory(@Body() dto: CreateCategoryDto, @CurrentUser() admin: AuthUser) {
    return this.adminService.createCategory(dto, admin);
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update a category' })
  updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.updateCategory(id, dto, admin);
  }

  @Get('device-models')
  @ApiOperation({ summary: 'List device models' })
  listDeviceModels(@Query() query: ListDeviceModelsQueryDto) {
    return this.adminService.listDeviceModels(query);
  }

  @Get('offers')
  @ApiOperation({ summary: 'List all offers across merchants' })
  listOffers(@Query() query: ListAdminOffersQueryDto) {
    return this.adminService.listOffers(query);
  }

  @Patch('offers/:id')
  @ApiOperation({ summary: 'Activate or deactivate an offer' })
  updateOffer(
    @Param('id') id: string,
    @Body() dto: UpdateAdminOfferDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.updateOffer(id, dto, admin);
  }

  @Get('reports')
  @ApiOperation({ summary: 'List community reports' })
  listReports(@Query() query: ListReportsQueryDto) {
    return this.adminService.listReports(query);
  }

  @Patch('reports/:id')
  @ApiOperation({ summary: 'Update a report status' })
  updateReportStatus(
    @Param('id') id: string,
    @Body() dto: UpdateReportStatusDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.updateReportStatus(id, dto, admin);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List admin audit log entries' })
  listAuditLogs(@Query() query: ListAuditLogsQueryDto) {
    return this.adminService.listAuditLogs(query);
  }

  @Get('compatibilities')
  @ApiOperation({ summary: 'List compatibility records for review' })
  listCompatibilities(@Query() query: ListCompatibilitiesQueryDto) {
    return this.adminService.listCompatibilities(query);
  }

  @Post('compatibilities')
  @ApiOperation({ summary: 'Create a part ↔ device-model compatibility record' })
  createCompatibility(
    @Body() dto: CreateCompatibilityDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.createCompatibility(dto, admin);
  }

  @Patch('compatibilities/:id/review')
  @ApiOperation({
    summary: 'Review a compatibility record (set status, notes)',
  })
  reviewCompatibility(
    @Param('id') id: string,
    @Body() dto: ReviewCompatibilityDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.adminService.reviewCompatibility(id, dto, admin);
  }
}
