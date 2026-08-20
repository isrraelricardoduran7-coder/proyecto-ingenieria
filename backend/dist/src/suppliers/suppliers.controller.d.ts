import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
export declare class SuppliersController {
    private readonly suppliersService;
    constructor(suppliersService: SuppliersService);
    create(createSupplierDto: CreateSupplierDto, req: any): Promise<{
        id: string;
        email: string | null;
        name: string;
        contactName: string | null;
        phone: string | null;
        address: string | null;
        paymentTerms: string | null;
        rubro: string | null;
    }>;
    findAll(name?: string, rubro?: string): Promise<{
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
    update(id: string, updateSupplierDto: UpdateSupplierDto, req: any): Promise<{
        id: string;
        email: string | null;
        name: string;
        contactName: string | null;
        phone: string | null;
        address: string | null;
        paymentTerms: string | null;
        rubro: string | null;
    }>;
    remove(id: string, req: any): Promise<{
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
