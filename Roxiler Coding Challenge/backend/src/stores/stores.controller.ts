import {
  Body, Controller, Get, Param, Post, Query, Request, UseGuards,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller('stores')
export class StoresController {
  constructor(private storesService: StoresService) {}

  // Admin: create store
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateStoreDto) {
    return this.storesService.create(dto);
  }

  // Normal users: list stores with search
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query('name') name?: string, @Query('address') address?: string) {
    return this.storesService.findAll({ name, address });
  }

  // Admin: list stores with all filters
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin')
  findAllAdmin(
    @Query('name') name?: string,
    @Query('email') email?: string,
    @Query('address') address?: string,
  ) {
    return this.storesService.findAllForAdmin({ name, email, address });
  }

  // Store owner dashboard
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STORE_OWNER)
  @Get('my')
  myStores(@Request() req) {
    return this.storesService.getByOwner(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.storesService.findById(+id);
  }
}
