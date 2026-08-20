import { Controller, Get, Param, Query, Res, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('purchase-order/:id/pdf')
  async exportPurchaseOrderPdf(@Param('id') id: string, @Res() res: Response) {
    return this.reportsService.exportPurchaseOrderPdf(id, res);
  }

  @Get('purchase-order/:id/excel')
  async exportPurchaseOrderExcel(@Param('id') id: string, @Res() res: Response) {
    return this.reportsService.exportPurchaseOrderExcel(id, res);
  }

  @Get('stock/pdf')
  async exportStockPdf(@Res() res: Response) {
    return this.reportsService.exportStockPdf(res);
  }

  @Get('stock/excel')
  async exportStockExcel(@Res() res: Response) {
    return this.reportsService.exportStockExcel(res);
  }

  @Get('purchases/pdf')
  async exportPurchasesReportPdf(
    @Query('supplierId') supplierId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Res() res: Response,
  ) {
    return this.reportsService.exportPurchasesReportPdf({ supplierId, startDate, endDate }, res);
  }

  @Get('purchases/excel')
  async exportPurchasesReportExcel(
    @Query('supplierId') supplierId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Res() res: Response,
  ) {
    return this.reportsService.exportPurchasesReportExcel({ supplierId, startDate, endDate }, res);
  }
}
