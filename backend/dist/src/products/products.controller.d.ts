import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    getCategories(): Promise<{
        id: string;
        name: string;
    }[]>;
    checkSku(sku: string): Promise<{
        unique: boolean;
    }>;
    create(createProductDto: CreateProductDto, req: any): Promise<{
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
    findAll(name?: string, categoryId?: string, sku?: string, minPrice?: number, maxPrice?: number): Promise<({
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
    update(id: string, updateProductDto: UpdateProductDto, req: any): Promise<{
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
    remove(id: string, req: any): Promise<{
        message: string;
    }>;
}
