import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role, MovementType } from '@prisma/client';

@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  async getStockList() {
    return this.inventoryService.getStockList();
  }

  @Get('movements')
  async getMovements(
    @Query('productId') productId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.inventoryService.getMovements({ productId, startDate, endDate });
  }

  @Post('movement')
  @Roles(Role.ADMIN)
  async createManualMovement(
    @Body('productId') productId: string,
    @Body('qty') qty: number,
    @Body('type') type: MovementType,
    @Body('referenceType') referenceType: string,
    @Request() req: any,
  ) {
    return this.inventoryService.createManualMovement(
      productId,
      qty,
      type,
      referenceType || 'MANUAL_ADJUSTMENT',
      req.user.id,
      req.user.name,
    );
  }
}
