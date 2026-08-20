import { PrismaService } from '../prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { AuditService } from '../audit/audit.service';
export declare class SuppliersService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    create(createSupplierDto: CreateSupplierDto, userId: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        contactName: string | null;
        phone: string | null;
        address: string | null;
        paymentTerms: string | null;
        rubro: string | null;
    }>;
    findAll(filters: {
        name?: string;
        rubro?: string;
    }): Promise<{
        id: string;
        email: string | null;
        name: string;
        contactName: string | null;
        phone: string | null;
        address: string | null;
        paymentTerms: string | null;
        rubro: string | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        contactName: string | null;
        phone: string | null;
        address: string | null;
        paymentTerms: string | null;
        rubro: string | null;
    }>;
    update(id: string, updateSupplierDto: UpdateSupplierDto, userId: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        contactName: string | null;
        phone: string | null;
        address: string | null;
        paymentTerms: string | null;
        rubro: string | null;
    }>;
    remove(id: string, userId: string): Promise<{
        message: string;
    }>;
    getHistory(id: string): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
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
}
