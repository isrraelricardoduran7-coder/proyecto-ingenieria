import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async create(createProductDto: CreateProductDto, userId: string) {
    const existing = await this.prisma.product.findUnique({
      where: { sku: createProductDto.sku },
    });
    if (existing) {
      throw new ConflictException(`El SKU '${createProductDto.sku}' ya está registrado.`);
    }

    const product = await this.prisma.product.create({
      data: {
        sku: createProductDto.sku,
        name: createProductDto.name,
        description: createProductDto.description,
        unitPrice: createProductDto.unitPrice,
        unit: createProductDto.unit,
        categoryId: createProductDto.categoryId,
        reorderPoint: createProductDto.reorderPoint,
        imageUrl: createProductDto.imageUrl,
        stock: {
          create: {
            quantity: 0,
            reservedQuantity: 0,
            version: 1,
          },
        },
      },
      include: {
        stock: true,
        category: true,
      },
    });

    await this.audit.log(userId, 'CREATE_PRODUCT', 'Product', product.id, null, product);
    return product;
  }

  async findAll(filters: {
    name?: string;
    categoryId?: string;
    sku?: string;
    minPrice?: number;
    maxPrice?: number;
  }) {
    const where: any = {};

    if (filters.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }
    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }
    if (filters.sku) {
      where.sku = { contains: filters.sku, mode: 'insensitive' };
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.unitPrice = {};
      if (filters.minPrice !== undefined) {
        where.unitPrice.gte = Number(filters.minPrice);
      }
      if (filters.maxPrice !== undefined) {
        where.unitPrice.lte = Number(filters.maxPrice);
      }
    }

    return this.prisma.product.findMany({
      where,
      include: {
        category: true,
        stock: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        stock: true,
      },
    });
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, userId: string) {
    const product = await this.findOne(id);

    if (updateProductDto.sku && updateProductDto.sku !== product.sku) {
      const existing = await this.prisma.product.findUnique({
        where: { sku: updateProductDto.sku },
      });
      if (existing) {
        throw new ConflictException(`El SKU '${updateProductDto.sku}' ya está registrado.`);
      }
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data: updateProductDto,
      include: {
        category: true,
        stock: true,
      },
    });

    await this.audit.log(userId, 'UPDATE_PRODUCT', 'Product', id, product, updated);
    return updated;
  }

  async remove(id: string, userId: string) {
    const product = await this.findOne(id);

    // Check if the product has associated purchase items or stock movements
    const purchaseCount = await this.prisma.purchaseItem.count({
      where: { productId: id },
    });
    if (purchaseCount > 0) {
      throw new ConflictException('No se puede eliminar el producto porque tiene órdenes de compra asociadas.');
    }

    await this.prisma.product.delete({
      where: { id },
    });

    await this.audit.log(userId, 'DELETE_PRODUCT', 'Product', id, product, null);
    return { message: 'Producto eliminado con éxito' };
  }

  async checkSkuUnique(sku: string) {
    const product = await this.prisma.product.findUnique({
      where: { sku },
    });
    return { unique: !product };
  }

  async getCategories() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }
}
