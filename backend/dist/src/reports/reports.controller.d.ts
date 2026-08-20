import { ReportsService } from './reports.service';
import type { Response } from 'express';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    exportPurchaseOrderPdf(id: string, res: Response): Promise<void>;
    exportPurchaseOrderExcel(id: string, res: Response): Promise<void>;
    exportStockPdf(res: Response): Promise<void>;
    exportStockExcel(res: Response): Promise<void>;
    exportPurchasesReportPdf(supplierId: string, startDate: string, endDate: string, res: Response): Promise<void>;
    exportPurchasesReportExcel(supplierId: string, startDate: string, endDate: string, res: Response): Promise<void>;
}
