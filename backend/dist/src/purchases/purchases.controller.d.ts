import { PurchasesService } from './purchases.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchaseStatus } from '@prisma/client';
export declare class PurchasesController {
    private readonly purchasesService;
    constructor(purchasesService: PurchasesService);
    create(createPurchaseDto: CreatePurchaseDto, req: any): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
        };
        supplier: {
            id: string;
            email: string | null;
            name: string;
            contactName: string | null;
            phone: string | null;
            address: string | null;
            paymentTerms: string | null;
            rubro: string | null;
        };
        items: ({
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
            unitPrice: number;
            productId: string;
            qty: number;
            lineTotal: number;
            purchaseId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        supplierId: string;
        status: import("@prisma/client").$Enums.PurchaseStatus;
        total: number;
        receivedAt: Date | null;
    }>;
    findAll(supplierId?: string, status?: PurchaseStatus, startDate?: string, endDate?: string): Promise<({
        user: {
            id: string;
            name: string;
        };
        supplier: {
            id: string;
            email: string | null;
            name: string;
            contactName: string | null;
            phone: string | null;
            address: string | null;
            paymentTerms: string | null;
            rubro: string | null;
        };
        items: ({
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
            unitPrice: number;
            productId: string;
            qty: number;
            lineTotal: number;
            purchaseId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        supplierId: string;
        status: import("@prisma/client").$Enums.PurchaseStatus;
        total: number;
        receivedAt: Date | null;
    })[]>;
    findOne(id: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
        };
        supplier: {
            id: string;
            email: string | null;
            name: string;
            contactName: string | null;
            phone: string | null;
            address: string | null;
            paymentTerms: string | null;
            rubro: string | null;
        };
        items: ({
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
            unitPrice: number;
            productId: string;
            qty: number;
            lineTotal: number;
            purchaseId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        supplierId: string;
        status: import("@prisma/client").$Enums.PurchaseStatus;
        total: number;
        receivedAt: Date | null;
    }>;
    updateStatus(id: string, status: PurchaseStatus, req: any): Promise<{
        user: {
            id: string;
            name: string;
        };
        supplier: {
            id: string;
            email: string | null;
            name: string;
            contactName: string | null;
            phone: string | null;
            address: string | null;
            paymentTerms: string | null;
            rubro: string | null;
        };
        items: ({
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
            unitPrice: number;
            productId: string;
            qty: number;
            lineTotal: number;
            purchaseId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        supplierId: string;
        status: import("@prisma/client").$Enums.PurchaseStatus;
        total: number;
        receivedAt: Date | null;
    }>;
}
