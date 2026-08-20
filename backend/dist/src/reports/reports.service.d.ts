import { PrismaService } from '../prisma.service';
import { Response } from 'express';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    exportPurchaseOrderPdf(id: string, res: Response): Promise<void>;
    exportPurchaseOrderExcel(id: string, res: Response): Promise<void>;
    exportStockPdf(res: Response): Promise<void>;
    exportStockExcel(res: Response): Promise<void>;
    exportPurchasesReportExcel(filters: {
        supplierId?: string;
        startDate?: string;
        endDate?: string;
    }, res: Response): Promise<void>;
    exportPurchasesReportPdf(filters: {
        supplierId?: string;
        startDate?: string;
        endDate?: string;
    }, res: Response): Promise<void>;
}
