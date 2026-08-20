export declare class CreateProductDto {
    sku: string;
    name: string;
    description?: string;
    unitPrice: number;
    unit: string;
    categoryId: string;
    reorderPoint: number;
    imageUrl?: string;
}
