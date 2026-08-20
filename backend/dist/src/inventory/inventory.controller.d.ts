import { InventoryService } from './inventory.service';
import { MovementType } from '@prisma/client';
export declare class InventoryController {
    private readonly inventoryService;
    constructor(inventoryService: InventoryService);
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
    getMovements(productId?: string, startDate?: string, endDate?: string): Promise<({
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
    createManualMovement(productId: string, qty: number, type: MovementType, referenceType: string, req: any): Promise<{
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
