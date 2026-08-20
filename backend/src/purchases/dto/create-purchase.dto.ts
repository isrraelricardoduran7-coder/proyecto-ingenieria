import { IsString, IsNotEmpty, IsArray, ValidateNested, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class PurchaseItemDto {
  @IsString()
  @IsNotEmpty({ message: 'El ID del producto es requerido' })
  productId: string;

  @IsNumber()
  @Min(1, { message: 'La cantidad debe ser al menos 1' })
  qty: number;

  @IsNumber()
  @Min(0, { message: 'El precio unitario no puede ser negativo' })
  unitPrice: number;
}

export class CreatePurchaseDto {
  @IsString()
  @IsNotEmpty({ message: 'El proveedor es requerido' })
  supplierId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PurchaseItemDto)
  items: PurchaseItemDto[];
}
