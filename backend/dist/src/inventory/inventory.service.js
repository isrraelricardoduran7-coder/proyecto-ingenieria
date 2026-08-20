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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
const audit_service_1 = require("../audit/audit.service");
let InventoryService = class InventoryService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async updateStockQty(productId, qtyDelta, reservedDelta, client = this.prisma) {
        let retries = 3;
        while (retries > 0) {
            const stock = await client.productStock.findUnique({
                where: { productId },
            });
            if (!stock) {
                throw new common_1.NotFoundException(`Stock del producto ${productId} no encontrado.`);
            }
            const newQty = stock.quantity + qtyDelta;
            const newReserved = stock.reservedQuantity + reservedDelta;
            if (newQty < 0) {
                throw new common_1.BadRequestException('El stock físico resultante no puede ser negativo.');
            }
            if (newReserved < 0) {
                throw new common_1.BadRequestException('El stock reservado resultante no puede ser negativo.');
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
            await new Promise((resolve) => setTimeout(resolve, 50));
        }
        throw new common_1.ConflictException('No se pudo actualizar el stock debido a múltiples ediciones simultáneas (Bloqueo Optimista).');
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
    async getMovements(filters) {
        const where = {};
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
    async createManualMovement(productId, qty, type, referenceType, userId, createdByName) {
        if (qty <= 0) {
            throw new common_1.BadRequestException('La cantidad del movimiento debe ser mayor a 0');
        }
        const qtyDelta = type === client_1.MovementType.IN ? qty : -qty;
        await this.prisma.product.findUniqueOrThrow({
            where: { id: productId },
        });
        const beforeStock = await this.prisma.productStock.findUnique({ where: { productId } });
        const afterStock = await this.updateStockQty(productId, qtyDelta, 0);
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
        await this.audit.log(userId, 'MANUAL_STOCK_ADJUSTMENT', 'ProductStock', productId, beforeStock, afterStock);
        return movement;
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map