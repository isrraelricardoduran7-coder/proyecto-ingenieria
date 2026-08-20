export declare class PurchaseItemDto {
    productId: string;
    qty: number;
    unitPrice: number;
}
export declare class CreatePurchaseDto {
    supplierId: string;
    items: PurchaseItemDto[];
}
