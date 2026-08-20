import { PrismaService } from '../prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuditService } from '../audit/audit.service';
export declare class ProductsService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    create(createProductDto: CreateProductDto, userId: string): Promise<{
        category: {
            id: string;
            name: string;
        };
        stock: {
            quantity: number;
            reservedQuantity: number;
            version: number;
            lastUpdated: Date;
            productId: string;
        } | null;
    } & {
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
    }>;
    findAll(filters: {
        name?: string;
        categoryId?: string;
        sku?: string;
        minPrice?: number;
        maxPrice?: number;
    }): Promise<({
        category: {
            id: string;
            name: string;
        };
        stock: {
            quantity: number;
            reservedQuantity: number;
            version: number;
            lastUpdated: Date;
            productId: string;
        } | null;
    } & {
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
    })[]>;
    findOne(id: string): Promise<{
        category: {
            id: string;
            name: string;
        };
        stock: {
            quantity: number;
            reservedQuantity: number;
            version: number;
            lastUpdated: Date;
            productId: string;
        } | null;
    } & {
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
    }>;
    update(id: string, updateProductDto: UpdateProductDto, userId: string): Promise<{
        category: {
            id: string;
            name: string;
        };
        stock: {
            quantity: number;
            reservedQuantity: number;
            version: number;
            lastUpdated: Date;
            productId: string;
        } | null;
    } & {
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
    }>;
    remove(id: string, userId: string): Promise<{
        message: string;
    }>;
    checkSkuUnique(sku: string): Promise<{
        unique: boolean;
    }>;
    getCategories(): Promise<{
        id: string;
        name: string;
    }[]>;
}
