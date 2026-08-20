import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class SuppliersService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async create(createSupplierDto: CreateSupplierDto, userId: string) {
    const supplier = await this.prisma.supplier.create({
      data: createSupplierDto,
    });
    await this.audit.log(userId, 'CREATE_SUPPLIER', 'Supplier', supplier.id, null, supplier);
    return supplier;
  }

  async findAll(filters: { name?: string; rubro?: string }) {
    const where: any = {};
    if (filters.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }
    if (filters.rubro) {
      where.rubro = { contains: filters.rubro, mode: 'insensitive' };
    }
    return this.prisma.supplier.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
    });
    if (!supplier) {
      throw new NotFoundException('Proveedor no encontrado');
    }
    return supplier;
  }

  async update(id: string, updateSupplierDto: UpdateSupplierDto, userId: string) {
    const supplier = await this.findOne(id);
    const updated = await this.prisma.supplier.update({
      where: { id },
      data: updateSupplierDto,
    });
    await this.audit.log(userId, 'UPDATE_SUPPLIER', 'Supplier', id, supplier, updated);
    return updated;
  }

  async remove(id: string, userId: string) {
    const supplier = await this.findOne(id);
    const purchaseCount = await this.prisma.purchase.count({
      where: { supplierId: id },
    });
    if (purchaseCount > 0) {
      throw new ConflictException('No se puede eliminar el proveedor porque tiene órdenes de compra asociadas.');
    }
    await this.prisma.supplier.delete({
      where: { id },
    });
    await this.audit.log(userId, 'DELETE_SUPPLIER', 'Supplier', id, supplier, null);
    return { message: 'Proveedor eliminado con éxito' };
  }

  async getHistory(id: string) {
    await this.findOne(id);
    return this.prisma.purchase.findMany({
      where: { supplierId: id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
