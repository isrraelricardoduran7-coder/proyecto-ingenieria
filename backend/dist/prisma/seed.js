"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const pg_1 = require("pg");
const bcrypt = __importStar(require("bcrypt"));
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
}
const pool = new pg_1.Pool({ connectionString });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
async function main() {
    console.log('Seeding database...');
    const passwordHash = await bcrypt.hash('password123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@compras.com' },
        update: {},
        create: {
            name: 'Administrador Sistema',
            email: 'admin@compras.com',
            passwordHash,
            role: client_1.Role.ADMIN,
            isActive: true,
        },
    });
    const operator = await prisma.user.upsert({
        where: { email: 'operator@compras.com' },
        update: {},
        create: {
            name: 'Operador Compras',
            email: 'operator@compras.com',
            passwordHash,
            role: client_1.Role.OPERATOR,
            isActive: true,
        },
    });
    console.log('Users created:', { admin: admin.email, operator: operator.email });
    const catPapeleria = await prisma.category.upsert({
        where: { name: 'Papelería' },
        update: {},
        create: { name: 'Papelería' },
    });
    const catEscritura = await prisma.category.upsert({
        where: { name: 'Escritura' },
        update: {},
        create: { name: 'Escritura' },
    });
    const catOrganizacion = await prisma.category.upsert({
        where: { name: 'Organización' },
        update: {},
        create: { name: 'Organización' },
    });
    const catTecnologia = await prisma.category.upsert({
        where: { name: 'Tecnología' },
        update: {},
        create: { name: 'Tecnología' },
    });
    console.log('Categories created');
    const supplierAlfa = await prisma.supplier.create({
        data: {
            name: 'Distribuidora Alfa',
            contactName: 'Juan Pérez',
            phone: '1234567',
            email: 'alfa@dist.com',
            address: 'Av. Siempre Viva 123',
            paymentTerms: '30 días',
            rubro: 'Papelería y Escritura',
        },
    });
    const supplierGlobales = await prisma.supplier.create({
        data: {
            name: 'Suministros Globales',
            contactName: 'Maria Lopez',
            phone: '9876543',
            email: 'maria@globales.com',
            address: 'Calle Falsa 123',
            paymentTerms: 'Contado',
            rubro: 'Oficina y Tecnología',
        },
    });
    console.log('Suppliers created');
    const productsData = [
        {
            sku: 'SKU-PAP-001',
            name: 'Resma de Papel A4 80g',
            description: 'Resma de papel bond tamaño A4, 500 hojas',
            unitPrice: 4.5,
            unit: 'Resma',
            categoryId: catPapeleria.id,
            reorderPoint: 10,
            stockQty: 25,
        },
        {
            sku: 'SKU-ESC-001',
            name: 'Bolígrafo Azul Bic (Caja x 50)',
            description: 'Bolígrafos de tinta azul punta fina',
            unitPrice: 12.0,
            unit: 'Caja',
            categoryId: catEscritura.id,
            reorderPoint: 5,
            stockQty: 8,
        },
        {
            sku: 'SKU-ORG-001',
            name: 'Archivador Palanca Oficio AZ',
            description: 'Archivador de cartón prensado con palanca de metal',
            unitPrice: 3.2,
            unit: 'Unidad',
            categoryId: catOrganizacion.id,
            reorderPoint: 15,
            stockQty: 5,
        },
        {
            sku: 'SKU-TEC-001',
            name: 'Calculadora Científica Básica',
            description: 'Calculadora científica de 240 funciones',
            unitPrice: 15.8,
            unit: 'Unidad',
            categoryId: catTecnologia.id,
            reorderPoint: 2,
            stockQty: 4,
        },
    ];
    for (const prod of productsData) {
        const { stockQty, ...pData } = prod;
        await prisma.product.upsert({
            where: { sku: pData.sku },
            update: {},
            create: {
                ...pData,
                stock: {
                    create: {
                        quantity: stockQty,
                        reservedQuantity: 0,
                        version: 1,
                    },
                },
            },
        });
    }
    console.log('Products and stock levels created successfully.');
    console.log('Seeding finished.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
});
//# sourceMappingURL=seed.js.map