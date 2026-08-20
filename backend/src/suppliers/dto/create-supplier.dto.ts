import { IsString, IsNotEmpty, IsOptional, IsEmail } from 'class-validator';

export class CreateSupplierDto {
  @IsString({ message: 'El nombre debe ser un texto' })
  @IsNotEmpty({ message: 'El nombre es requerido' })
  name: string;

  @IsString({ message: 'El nombre de contacto debe ser un texto' })
  @IsOptional()
  contactName?: string;

  @IsString({ message: 'El teléfono debe ser un texto' })
  @IsOptional()
  phone?: string;

  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @IsOptional()
  email?: string;

  @IsString({ message: 'La dirección debe ser un texto' })
  @IsOptional()
  address?: string;

  @IsString({ message: 'Las condiciones de pago deben ser un texto' })
  @IsOptional()
  paymentTerms?: string;

  @IsString({ message: 'El rubro debe ser un texto' })
  @IsOptional()
  rubro?: string;
}
