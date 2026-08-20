"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchasesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
const inventory_service_1 = require("../inventory/inventory.service");
const audit_service_1 = require("../audit/audit.service");
let PurchasesService = class PurchasesService {
    prisma;
    inventoryService;
    audit;
    constructor(prisma, inventoryService, audit) {
        this.prisma = prisma;
        this.inventoryService = inventoryService;
        this.audit = audit;
    }
    async create(createPurchaseDto, userId) {
        if (!createPurchaseDto.items || createPurchaseDto.items.length === 0) {
            throw new common_1.BadRequestException('La orden de compra debe contener al menos un producto.');
        }
        await this.prisma.supplier.findUniqueOrThrow({
            where: { id: createPurchaseDto.supplierId },
        });
        let total = 0;
        const itemsData = [];
        for (const item of createPurchaseDto.items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
            });
            if (!product) {
                throw new common_1.NotFoundException(`El producto con ID ${item.productId} no existe.`);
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
        const purchase = await this.prisma.$transaction(async (tx) => {
            const newPurchase = await tx.purchase.create({
                data: {
                    supplierId: createPurchaseDto.supplierId,
                    userId,
                    status: client_1.PurchaseStatus.PENDING,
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
            for (const item of itemsData) {
                await this.inventoryService.updateStockQty(item.productId, 0, item.qty, tx);
            }
            return newPurchase;
        });
        await this.audit.log(userId, 'CREATE_PURCHASE_ORDER', 'Purchase', purchase.id, null, purchase);
        return purchase;
    }
    async findAll(filters) {
        const where = {};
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
    async findOne(id) {
        const purchase = await this.prisma.purchase.findUnique({
            where: { id },
            include: {
                supplier: true,
                user: { select: { id: true, name: true, email: true } },
                items: { include: { product: true } },
            },
        });
        if (!purchase) {
            throw new common_1.NotFoundException('Orden de compra no encontrada');
        }
        return purchase;
    }
    async updateStatus(id, status, userId, userName) {
        const purchase = await this.findOne(id);
        if (purchase.status === status) {
            return purchase;
        }
        if (purchase.status === client_1.PurchaseStatus.RECEIVED || purchase.status === client_1.PurchaseStatus.CANCELLED) {
            throw new common_1.BadRequestException(`No se puede modificar una orden que ya está en estado ${purchase.status}.`);
        }
        const updated = await this.prisma.$transaction(async (tx) => {
            if (status === client_1.PurchaseStatus.RECEIVED) {
                for (const item of purchase.items) {
                    await this.inventoryService.updateStockQty(item.productId, item.qty, -item.qty, tx);
                    await tx.stockMovement.create({
                        data: {
                            productId: item.productId,
                            qty: item.qty,
                            type: client_1.MovementType.IN,
                            referenceType: 'PURCHASE',
                            referenceId: id,
                            createdBy: userName,
                        },
                    });
                }
            }
            if (status === client_1.PurchaseStatus.CANCELLED) {
                for (const item of purchase.items) {
                    await this.inventoryService.updateStockQty(item.productId, 0, -item.qty, tx);
                }
            }
            return tx.purchase.update({
                where: { id },
                data: {
                    status,
                    receivedAt: status === client_1.PurchaseStatus.RECEIVED ? new Date() : null,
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
};
exports.PurchasesService = PurchasesService;
exports.PurchasesService = PurchasesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        inventory_service_1.InventoryService,
        audit_service_1.AuditService])
], PurchasesService);
//# sourceMappingURL=purchases.service.js.map