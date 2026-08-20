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
exports.SuppliersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const audit_service_1 = require("../audit/audit.service");
let SuppliersService = class SuppliersService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async create(createSupplierDto, userId) {
        const supplier = await this.prisma.supplier.create({
            data: createSupplierDto,
        });
        await this.audit.log(userId, 'CREATE_SUPPLIER', 'Supplier', supplier.id, null, supplier);
        return supplier;
    }
    async findAll(filters) {
        const where = {};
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
    async findOne(id) {
        const supplier = await this.prisma.supplier.findUnique({
            where: { id },
        });
        if (!supplier) {
            throw new common_1.NotFoundException('Proveedor no encontrado');
        }
        return supplier;
    }
    async update(id, updateSupplierDto, userId) {
        const supplier = await this.findOne(id);
        const updated = await this.prisma.supplier.update({
            where: { id },
            data: updateSupplierDto,
        });
        await this.audit.log(userId, 'UPDATE_SUPPLIER', 'Supplier', id, supplier, updated);
        return updated;
    }
    async remove(id, userId) {
        const supplier = await this.findOne(id);
        const purchaseCount = await this.prisma.purchase.count({
            where: { supplierId: id },
        });
        if (purchaseCount > 0) {
            throw new common_1.ConflictException('No se puede eliminar el proveedor porque tiene órdenes de compra asociadas.');
        }
        await this.prisma.supplier.delete({
            where: { id },
        });
        await this.audit.log(userId, 'DELETE_SUPPLIER', 'Supplier', id, supplier, null);
        return { message: 'Proveedor eliminado con éxito' };
    }
    async getHistory(id) {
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
};
exports.SuppliersService = SuppliersService;
exports.SuppliersService = SuppliersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], SuppliersService);
//# sourceMappingURL=suppliers.service.js.map