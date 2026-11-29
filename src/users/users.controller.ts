import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { UsersService } from './users.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { CreateComparisonDto } from './dto/create-comparison.dto.js';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the current user profile' })
  me(@CurrentUser() user: AuthUser) {
    return this.usersService.findById(user.userId);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update the current user profile' })
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user.userId, dto);
  }

  @Post('me/password')
  @ApiOperation({ summary: 'Change the current user password' })
  changePassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.usersService.changePassword(user.userId, dto);
  }

  @Get('me/favorites')
  @ApiOperation({ summary: 'List the current user’s favorite products' })
  favorites(@CurrentUser() user: AuthUser) {
    return this.usersService.listFavorites(user.userId);
  }

  @Post('me/favorites/:productId')
  @ApiOperation({ summary: 'Add a product to favorites' })
  addFavorite(
    @CurrentUser() user: AuthUser,
    @Param('productId') productId: string,
  ) {
    return this.usersService.addFavorite(user.userId, productId);
  }

  @Delete('me/favorites/:productId')
  @ApiOperation({ summary: 'Remove a product from favorites' })
  removeFavorite(
    @CurrentUser() user: AuthUser,
    @Param('productId') productId: string,
  ) {
    return this.usersService.removeFavorite(user.userId, productId);
  }

  @Get('me/comparisons')
  @ApiOperation({ summary: 'List the current user’s saved comparisons' })
  comparisons(@CurrentUser() user: AuthUser) {
    return this.usersService.listComparisons(user.userId);
  }

  @Post('me/comparisons')
  @ApiOperation({
    summary: 'Save a comparison set (validated against comparison groups)',
  })
  createComparison(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateComparisonDto,
  ) {
    return this.usersService.createComparison(user.userId, dto);
  }

  @Delete('me/comparisons/:id')
  @ApiOperation({ summary: 'Delete a saved comparison' })
  deleteComparison(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
  ) {
    return this.usersService.deleteComparison(user.userId, id);
  }
}
