import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchaseStatus, MovementType } from '@prisma/client';
import { InventoryService } from '../inventory/inventory.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class PurchasesService {
  constructor(
    private prisma: PrismaService,
    private inventoryService: InventoryService,
    private audit: AuditService,
  ) {}

  async create(createPurchaseDto: CreatePurchaseDto, userId: string) {
    if (!createPurchaseDto.items || createPurchaseDto.items.length === 0) {
      throw new BadRequestException('La orden de compra debe contener al menos un producto.');
    }

    // Verify supplier exists
    await this.prisma.supplier.findUniqueOrThrow({
      where: { id: createPurchaseDto.supplierId },
    });

    // We calculate line totals and total sum
    let total = 0;
    const itemsData: any[] = [];

    for (const item of createPurchaseDto.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        throw new NotFoundException(`El producto con ID ${item.productId} no existe.`);
      }

      const lineTotal = item.qty * item.unitPrice;
      total += lineTotal;

      itemsData.push({
        productId: item.productId,
        qty: item.qty,
        unitPrice: item.unitPrice,
        lineTotal,
      });
    }

    // Perform database operations inside a transaction
    const purchase = await this.prisma.$transaction(async (tx) => {
      // 1. Create Purchase Order
      const newPurchase = await tx.purchase.create({
        data: {
          supplierId: createPurchaseDto.supplierId,
          userId,
          status: PurchaseStatus.PENDING,
          total,
          items: {
            create: itemsData,
          },
        },
        include: {
          items: {
            include: { product: true },
          },
          supplier: true,
          user: { select: { id: true, name: true, email: true } },
        },
      });

      // 2. Reserve stock (increase reserved_quantity)
      for (const item of itemsData) {
        // Use the inventory service's optimistic lock update
        // (qtyDelta: 0, reservedDelta: item.qty)
        await this.inventoryService.updateStockQty(item.productId, 0, item.qty, tx);
      }

      return newPurchase;
    });

    await this.audit.log(userId, 'CREATE_PURCHASE_ORDER', 'Purchase', purchase.id, null, purchase);
    return purchase;
  }

  async findAll(filters: { supplierId?: string; status?: PurchaseStatus; startDate?: string; endDate?: string }) {
    const where: any = {};
    if (filters.supplierId) {
      where.supplierId = filters.supplierId;
    }
    if (filters.status) {
      where.status = filters.status;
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

    return this.prisma.purchase.findMany({
      where,
      include: {
        supplier: true,
        user: { select: { id: true, name: true } },
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: true,
        user: { select: { id: true, name: true, email: true } },
        items: { include: { product: true } },
      },
    });
    if (!purchase) {
      throw new NotFoundException('Orden de compra no encontrada');
    }
    return purchase;
  }

  async updateStatus(id: string, status: PurchaseStatus, userId: string, userName: string) {
    const purchase = await this.findOne(id);

    if (purchase.status === status) {
      return purchase;
    }

    // Valid transitions
    // PENDING -> APPROVED, RECEIVED, CANCELLED
    // APPROVED -> RECEIVED, CANCELLED
    // RECEIVED / CANCELLED -> final states, no changes allowed
    if (purchase.status === PurchaseStatus.RECEIVED || purchase.status === PurchaseStatus.CANCELLED) {
      throw new BadRequestException(`No se puede modificar una orden que ya está en estado ${purchase.status}.`);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      // If transition to RECEIVED
      if (status === PurchaseStatus.RECEIVED) {
        for (const item of purchase.items) {
          // Adjust physical stock: quantity +item.qty, reservedQuantity -item.qty
          await this.inventoryService.updateStockQty(item.productId, item.qty, -item.qty, tx);

          // Register stock movement ledger entry
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              qty: item.qty,
              type: MovementType.IN,
              referenceType: 'PURCHASE',
              referenceId: id,
              createdBy: userName,
            },
          });
        }
      }

      // If transition to CANCELLED
      if (status === PurchaseStatus.CANCELLED) {
        for (const item of purchase.items) {
          // Restores reservation: quantity unchanged, reservedQuantity -item.qty
          await this.inventoryService.updateStockQty(item.productId, 0, -item.qty, tx);
        }
      }

      // Perform state change
      return tx.purchase.update({
        where: { id },
        data: {
          status,
          receivedAt: status === PurchaseStatus.RECEIVED ? new Date() : null,
        },
        include: {
          supplier: true,
          user: { select: { id: true, name: true } },
          items: { include: { product: true } },
        },
      });
    });

    await this.audit.log(userId, 'UPDATE_PURCHASE_STATUS', 'Purchase', id, purchase, updated);
    return updated;
  }
}
