import { IsString, IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';

export class CreateProductDto {
  @IsString({ message: 'El SKU debe ser un texto' })
  @IsNotEmpty({ message: 'El SKU es requerido' })
  sku: string;

  @IsString({ message: 'El nombre debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre es requerido' })
  name: string;

  @IsString({ message: 'La descripción debe ser un texto' })
  @IsOptional()
  description?: string;

  @IsNumber({}, { message: 'El precio unitario debe ser un número' })
  @Min(0, { message: 'El precio unitario no puede ser negativo' })
  unitPrice: number;

  @IsString({ message: 'La unidad de medida debe ser un texto' })
  @IsNotEmpty({ message: 'La unidad de medida es requerida' })
  unit: string;

  @IsString({ message: 'El ID de la categoría debe ser un texto' })
  @IsNotEmpty({ message: 'La categoría es requerida' })
  categoryId: string;

  @IsNumber({}, { message: 'El punto de reorden debe ser un número' })
  @Min(0, { message: 'El punto de reorden no puede ser negativo' })
  reorderPoint: number;

  @IsString({ message: 'La URL de la imagen debe ser un texto' })
  @IsOptional()
  imageUrl?: string;
}
