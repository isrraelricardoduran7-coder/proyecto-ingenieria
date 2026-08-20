import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // 1. Create Users
  const passwordHash = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@compras.com' },
    update: {},
    create: {
      name: 'Administrador Sistema',
      email: 'admin@compras.com',
      passwordHash,
      role: Role.ADMIN,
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
      role: Role.OPERATOR,
      isActive: true,
    },
  });

  console.log('Users created:', { admin: admin.email, operator: operator.email });

  // 2. Create Categories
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

  // 3. Create Suppliers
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

  // 4. Create Products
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
      stockQty: 5, // Below reorder point to trigger alert!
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
