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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const audit_service_1 = require("../audit/audit.service");
let ProductsService = class ProductsService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async create(createProductDto, userId) {
        const existing = await this.prisma.product.findUnique({
            where: { sku: createProductDto.sku },
        });
        if (existing) {
            throw new common_1.ConflictException(`El SKU '${createProductDto.sku}' ya está registrado.`);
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
    async findAll(filters) {
        const where = {};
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
    async findOne(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: {
                category: true,
                stock: true,
            },
        });
        if (!product) {
            throw new common_1.NotFoundException('Producto no encontrado');
        }
        return product;
    }
    async update(id, updateProductDto, userId) {
        const product = await this.findOne(id);
        if (updateProductDto.sku && updateProductDto.sku !== product.sku) {
            const existing = await this.prisma.product.findUnique({
                where: { sku: updateProductDto.sku },
            });
            if (existing) {
                throw new common_1.ConflictException(`El SKU '${updateProductDto.sku}' ya está registrado.`);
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
    async remove(id, userId) {
        const product = await this.findOne(id);
        const purchaseCount = await this.prisma.purchaseItem.count({
            where: { productId: id },
        });
        if (purchaseCount > 0) {
            throw new common_1.ConflictException('No se puede eliminar el producto porque tiene órdenes de compra asociadas.');
        }
        await this.prisma.product.delete({
            where: { id },
        });
        await this.audit.log(userId, 'DELETE_PRODUCT', 'Product', id, product, null);
        return { message: 'Producto eliminado con éxito' };
    }
    async checkSkuUnique(sku) {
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
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], ProductsService);
//# sourceMappingURL=products.service.js.map