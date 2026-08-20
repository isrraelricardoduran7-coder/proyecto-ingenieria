import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MovementType } from '@prisma/client';
import { AuditService } from '../audit/audit.service';

type StockClient = {
  productStock: PrismaService['productStock'];
};

@Injectable()
export class InventoryService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  // Helper with optimistic locking retry logic
  async updateStockQty(
    productId: string,
    qtyDelta: number,
    reservedDelta: number,
    client: StockClient = this.prisma,
  ) {
    let retries = 3;
    while (retries > 0) {
      const stock = await client.productStock.findUnique({
        where: { productId },
      });
      if (!stock) {
        throw new NotFoundException(`Stock del producto ${productId} no encontrado.`);
      }

      const newQty = stock.quantity + qtyDelta;
      const newReserved = stock.reservedQuantity + reservedDelta;

      if (newQty < 0) {
        throw new BadRequestException('El stock físico resultante no puede ser negativo.');
      }
      if (newReserved < 0) {
        throw new BadRequestException('El stock reservado resultante no puede ser negativo.');
      }

      const result = await client.productStock.updateMany({
        where: {
          productId,
          version: stock.version,
        },
        data: {
          quantity: newQty,
          reservedQuantity: newReserved,
          version: { increment: 1 },
        },
      });

      if (result.count > 0) {
        return { quantity: newQty, reservedQuantity: newReserved };
      }

      retries--;
      // Wait a tiny bit before retrying
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw new ConflictException('No se pudo actualizar el stock debido a múltiples ediciones simultáneas (Bloqueo Optimista).');
  }

  async getStockList() {
    const products = await this.prisma.product.findMany({
      include: {
        category: true,
        stock: true,
      },
      orderBy: { name: 'asc' },
    });

    return products.map((prod) => {
      const quantity = prod.stock?.quantity || 0;
      const reorderPoint = prod.reorderPoint;
      return {
        id: prod.id,
        sku: prod.sku,
        name: prod.name,
        category: prod.category.name,
        unit: prod.unit,
        unitPrice: prod.unitPrice,
        quantity,
        reservedQuantity: prod.stock?.reservedQuantity || 0,
        reorderPoint,
        alert: quantity <= reorderPoint,
        lastUpdated: prod.stock?.lastUpdated,
      };
    });
  }

  async getMovements(filters: { productId?: string; startDate?: string; endDate?: string }) {
    const where: any = {};
    if (filters.productId) {
      where.productId = filters.productId;
    }
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    return this.prisma.stockMovement.findMany({
      where,
      include: {
        product: { select: { sku: true, name: true, unit: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createManualMovement(
    productId: string,
    qty: number,
    type: MovementType,
    referenceType: string,
    userId: string,
    createdByName: string,
  ) {
    if (qty <= 0) {
      throw new BadRequestException('La cantidad del movimiento debe ser mayor a 0');
    }

    // Determine the physical quantity delta
    const qtyDelta = type === MovementType.IN ? qty : -qty;

    // Fetch the product first to ensure it exists
    await this.prisma.product.findUniqueOrThrow({
      where: { id: productId },
    });

    const beforeStock = await this.prisma.productStock.findUnique({ where: { productId } });

    // Update stock using optimistic locking retry
    const afterStock = await this.updateStockQty(productId, qtyDelta, 0);

    // Create the stock movement ledger entry
    const movement = await this.prisma.stockMovement.create({
      data: {
        productId,
        qty,
        type,
        referenceType,
        createdBy: createdByName,
      },
      include: {
        product: true,
      },
    });

    // Log the transaction in the audit trail
    await this.audit.log(
      userId,
      'MANUAL_STOCK_ADJUSTMENT',
      'ProductStock',
      productId,
      beforeStock,
      afterStock,
    );

    return movement;
  }
}
