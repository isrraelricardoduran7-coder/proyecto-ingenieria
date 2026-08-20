import { Controller, Get, Post, Body, Put, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('suppliers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  @Roles(Role.ADMIN)
  async create(@Body() createSupplierDto: CreateSupplierDto, @Request() req: any) {
    return this.suppliersService.create(createSupplierDto, req.user.id);
  }

  @Get()
  async findAll(@Query('name') name?: string, @Query('rubro') rubro?: string) {
    return this.suppliersService.findAll({ name, rubro });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.suppliersService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  async update(@Param('id') id: string, @Body() updateSupplierDto: UpdateSupplierDto, @Request() req: any) {
    return this.suppliersService.update(id, updateSupplierDto, req.user.id);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string, @Request() req: any) {
    return this.suppliersService.remove(id, req.user.id);
  }

  @Get(':id/history')
  async getHistory(@Param('id') id: string) {
    return this.suppliersService.getHistory(id);
  }
}
