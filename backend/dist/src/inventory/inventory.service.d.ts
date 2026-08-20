import { PrismaService } from '../prisma.service';
import { MovementType } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
type StockClient = {
    productStock: PrismaService['productStock'];
};
export declare class InventoryService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    updateStockQty(productId: string, qtyDelta: number, reservedDelta: number, client?: StockClient): Promise<{
        quantity: number;
        reservedQuantity: number;
    }>;
    getStockList(): Promise<{
        id: string;
        sku: string;
        name: string;
        category: string;
        unit: string;
        unitPrice: number;
        quantity: number;
        reservedQuantity: number;
        reorderPoint: number;
        alert: boolean;
        lastUpdated: Date | undefined;
    }[]>;
    getMovements(filters: {
        productId?: string;
        startDate?: string;
        endDate?: string;
    }): Promise<({
        product: {
            name: string;
            sku: string;
            unit: string;
        };
    } & {
        id: string;
        createdAt: Date;
        productId: string;
        qty: number;
        type: import("@prisma/client").$Enums.MovementType;
        referenceType: string;
        referenceId: string | null;
        createdBy: string;
    })[]>;
    createManualMovement(productId: string, qty: number, type: MovementType, referenceType: string, userId: string, createdByName: string): Promise<{
        product: {
            id: string;
            name: string;
            createdAt: Date;
            sku: string;
            description: string | null;
            unitPrice: number;
            unit: string;
            categoryId: string;
            reorderPoint: number;
            imageUrl: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        productId: string;
        qty: number;
        type: import("@prisma/client").$Enums.MovementType;
        referenceType: string;
        referenceId: string | null;
        createdBy: string;
    }>;
}
export {};
