import { PrismaService } from '../prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchaseStatus } from '@prisma/client';
import { InventoryService } from '../inventory/inventory.service';
import { AuditService } from '../audit/audit.service';
export declare class PurchasesService {
    private prisma;
    private inventoryService;
    private audit;
    constructor(prisma: PrismaService, inventoryService: InventoryService, audit: AuditService);
    create(createPurchaseDto: CreatePurchaseDto, userId: string): Promise<{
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
    findAll(filters: {
        supplierId?: string;
        status?: PurchaseStatus;
        startDate?: string;
        endDate?: string;
    }): Promise<({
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
    updateStatus(id: string, status: PurchaseStatus, userId: string, userName: string): Promise<{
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
