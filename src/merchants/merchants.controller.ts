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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsEnum, IsOptional } from 'class-validator';
import { MerchantsService } from './merchants.service.js';
import { ApplyMerchantDto } from './dto/apply-merchant.dto.js';
import { UpdateMerchantDto } from './dto/update-merchant.dto.js';
import { MerchantType } from '../common/enums.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

class ListMerchantsQueryDto {
  @IsOptional()
  @IsEnum(MerchantType)
  type?: MerchantType;
}

@ApiTags('merchants')
@Controller('merchants')
export class MerchantsController {
  constructor(private readonly merchantsService: MerchantsService) {}

  @Post('applications')
  @ApiBearerAuth()
  @Throttle({ default: { ttl: 3_600_000, limit: 5 } })
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Submit a merchant application (becomes pending review)',
  })
  apply(@CurrentUser() user: AuthUser, @Body() dto: ApplyMerchantDto) {
    return this.merchantsService.apply(user.userId, dto);
  }

  @Get('applications/me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List the current user’s merchant applications' })
  myApplications(@CurrentUser() user: AuthUser) {
    return this.merchantsService.listMine(user.userId);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List the current user’s own merchant profiles' })
  myMerchants(@CurrentUser() user: AuthUser) {
    return this.merchantsService.listMine(user.userId);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Update your own merchant profile (ownership enforced)',
  })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateMerchantDto,
  ) {
    return this.merchantsService.updateOwn(user.userId, id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List approved merchants (public directory)' })
  findAll(@Query() query: ListMerchantsQueryDto) {
    return this.merchantsService.findPublic(query.type);
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: 'Get a public merchant profile by id or slug' })
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.merchantsService.findPublicByIdOrSlug(idOrSlug);
  }
}
