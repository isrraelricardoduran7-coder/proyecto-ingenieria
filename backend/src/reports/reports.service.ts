import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { Response } from 'express';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  // 1. Single Purchase Order PDF
  async exportPurchaseOrderPdf(id: string, res: Response) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: true,
        user: { select: { name: true, email: true } },
        items: { include: { product: true } },
      },
    });
    if (!purchase) {
      throw new NotFoundException('Orden de compra no encontrada');
    }

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    // Stream PDF directly to Express response
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=orden-compra-${purchase.id.slice(0, 8)}.pdf`);
    doc.pipe(res);

    // Document header with modern premium design
    doc.fillColor('#1E293B').fontSize(22).text('SISTEMA DE COMPRAS DE ESCRITORIO', { align: 'center' });
    doc.fontSize(10).fillColor('#64748B').text('Reporte de Orden de Compra Oficial', { align: 'center' });
    doc.moveDown(2);

    // Order Info Grid (Two Columns layout)
    doc.fillColor('#1E293B').fontSize(12).text(`ID de Orden: ${purchase.id}`, { underline: true });
    doc.fontSize(10).text(`Fecha de Creación: ${purchase.createdAt.toLocaleDateString()}`);
    doc.text(`Estado: ${purchase.status}`);
    doc.text(`Creador por: ${purchase.user.name} (${purchase.user.email})`);
    if (purchase.receivedAt) {
      doc.text(`Fecha Recibida: ${purchase.receivedAt.toLocaleDateString()}`);
    }
    doc.moveDown(1);

    // Supplier details
    doc.fontSize(11).text('Información del Proveedor:', { stroke: true });
    doc.fontSize(10).text(`Nombre: ${purchase.supplier.name}`);
    doc.text(`Contacto: ${purchase.supplier.contactName || 'N/A'}`);
    doc.text(`Teléfono: ${purchase.supplier.phone || 'N/A'}`);
    doc.text(`Dirección: ${purchase.supplier.address || 'N/A'}`);
    doc.text(`Condiciones de Pago: ${purchase.supplier.paymentTerms || 'N/A'}`);
    doc.moveDown(2);

    // Table Header
    doc.fillColor('#475569');
    doc.rect(50, doc.y, 495, 20).fill();
    doc.fillColor('#FFFFFF').fontSize(10);
    doc.text('SKU', 60, doc.y + 5, { width: 100 });
    doc.text('Producto', 150, doc.y - 10, { width: 180 });
    doc.text('Cant', 340, doc.y - 10, { width: 40, align: 'right' });
    doc.text('P. Unit', 390, doc.y - 10, { width: 60, align: 'right' });
    doc.text('Total', 460, doc.y - 10, { width: 80, align: 'right' });

    doc.moveDown(1.5);
    doc.fillColor('#1E293B');

    // Table Body
    for (const item of purchase.items) {
      const startY = doc.y;
      doc.text(item.product.sku, 60, startY, { width: 100 });
      doc.text(item.product.name, 150, startY, { width: 180 });
      doc.text(item.qty.toString(), 340, startY, { width: 40, align: 'right' });
      doc.text(`$${item.unitPrice.toFixed(2)}`, 390, startY, { width: 60, align: 'right' });
      doc.text(`$${item.lineTotal.toFixed(2)}`, 460, startY, { width: 80, align: 'right' });
      
      // Bottom border for each row
      doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(50, startY + 15).lineTo(545, startY + 15).stroke();
      doc.moveDown(1.2);
    }

    doc.moveDown(1);

    // Total Amount row
    doc.font('Helvetica-Bold').fontSize(12).fillColor('#0F172A').text(`Monto Total: $${purchase.total.toFixed(2)}`, {
      align: 'right',
      width: 495,
    });
    doc.font('Helvetica');

    // Footer
    doc.fontSize(8).fillColor('#94A3B8').text(
      'Este documento es una representación digital válida de la orden de compra.',
      50,
      750,
      { align: 'center', width: 495 }
    );

    doc.end();
  }

  // 2. Single Purchase Order Excel
  async exportPurchaseOrderExcel(id: string, res: Response) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: true,
        user: { select: { name: true, email: true } },
        items: { include: { product: true } },
      },
    });
    if (!purchase) {
      throw new NotFoundException('Orden de compra no encontrada');
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Orden de Compra');

    // Headers & layout
    sheet.columns = [
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Producto', key: 'name', width: 30 },
      { header: 'Unidad', key: 'unit', width: 12 },
      { header: 'Cantidad', key: 'qty', width: 12 },
      { header: 'Precio Unitario', key: 'unitPrice', width: 15 },
      { header: 'Total Línea', key: 'lineTotal', width: 15 },
    ];

    // Styling headers
    sheet.getRow(1).font = { name: 'Arial', family: 4, size: 11, bold: true, color: { argb: 'FFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1E293B' } };

    // Fill data
    purchase.items.forEach((item) => {
      sheet.addRow({
        sku: item.product.sku,
        name: item.product.name,
        unit: item.product.unit,
        qty: item.qty,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      });
    });

    // Add empty row
    sheet.addRow({});

    // Add Total Row
    const totalRow = sheet.addRow({
      sku: '',
      name: '',
      unit: '',
      qty: '',
      unitPrice: 'TOTAL:',
      lineTotal: purchase.total,
    });
    totalRow.getCell('unitPrice').font = { bold: true };
    totalRow.getCell('lineTotal').font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=orden-compra-${purchase.id.slice(0, 8)}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  }

  // 3. Stock Report PDF
  async exportStockPdf(res: Response) {
    const products = await this.prisma.product.findMany({
      include: { category: true, stock: true },
      orderBy: { name: 'asc' },
    });

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte-stock.pdf');
    doc.pipe(res);

    doc.fillColor('#1E293B').fontSize(20).text('REPORTE DE INVENTARIO Y STOCK', { align: 'center' });
    doc.fontSize(10).fillColor('#64748B').text(`Generado el: ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(2);

    // Table Header
    doc.fillColor('#334155');
    doc.rect(40, doc.y, 515, 20).fill();
    doc.fillColor('#FFFFFF').fontSize(9);
    doc.text('SKU', 45, doc.y + 5, { width: 80 });
    doc.text('Nombre del Producto', 130, doc.y - 9, { width: 180 });
    doc.text('Categoría', 310, doc.y - 9, { width: 80 });
    doc.text('Físico', 395, doc.y - 9, { width: 45, align: 'right' });
    doc.text('Reser.', 445, doc.y - 9, { width: 45, align: 'right' });
    doc.text('Reorden', 495, doc.y - 9, { width: 55, align: 'right' });

    doc.moveDown(1.5);
    doc.fillColor('#1E293B');

    for (const prod of products) {
      const qty = prod.stock?.quantity || 0;
      const resv = prod.stock?.reservedQuantity || 0;
      const reorder = prod.reorderPoint;
      const alert = qty <= reorder;

      const startY = doc.y;
      if (alert) {
        // Red color for stock items requiring attention
        doc.fillColor('#EF4444');
      } else {
        doc.fillColor('#0F172A');
      }

      doc.text(prod.sku, 45, startY, { width: 80 });
      doc.text(prod.name, 130, startY, { width: 180 });
      doc.text(prod.category.name, 310, startY, { width: 80 });
      doc.text(qty.toString(), 395, startY, { width: 45, align: 'right' });
      doc.text(resv.toString(), 445, startY, { width: 45, align: 'right' });
      doc.text(reorder.toString() + (alert ? ' *' : ''), 495, startY, { width: 55, align: 'right' });

      doc.strokeColor('#F1F5F9').lineWidth(1).moveTo(40, startY + 13).lineTo(555, startY + 13).stroke();
      doc.moveDown(1.1);
    }

    doc.end();
  }

  // 4. Stock Report Excel
  async exportStockExcel(res: Response) {
    const products = await this.prisma.product.findMany({
      include: { category: true, stock: true },
      orderBy: { name: 'asc' },
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Inventario');

    sheet.columns = [
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Producto', key: 'name', width: 30 },
      { header: 'Categoría', key: 'category', width: 18 },
      { header: 'Unidad', key: 'unit', width: 10 },
      { header: 'Stock Físico', key: 'qty', width: 12 },
      { header: 'Stock Reservado', key: 'reserved', width: 15 },
      { header: 'Punto de Reorden', key: 'reorderPoint', width: 15 },
      { header: 'Alerta Reorden', key: 'alert', width: 15 },
    ];

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1E293B' } };

    products.forEach((prod) => {
      const qty = prod.stock?.quantity || 0;
      const reorder = prod.reorderPoint;
      sheet.addRow({
        sku: prod.sku,
        name: prod.name,
        category: prod.category.name,
        unit: prod.unit,
        qty,
        reserved: prod.stock?.reservedQuantity || 0,
        reorderPoint: reorder,
        alert: qty <= reorder ? 'SÍ' : 'NO',
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte-stock.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  }

  // 5. Purchases Aggregate Period Report Excel
  async exportPurchasesReportExcel(
    filters: { supplierId?: string; startDate?: string; endDate?: string },
    res: Response,
  ) {
    const where: any = {};
    if (filters.supplierId) {
      where.supplierId = filters.supplierId;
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

    const purchases = await this.prisma.purchase.findMany({
      where,
      include: {
        supplier: true,
        user: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Reporte Compras');

    sheet.columns = [
      { header: 'ID Compra', key: 'id', width: 25 },
      { header: 'Proveedor', key: 'supplier', width: 25 },
      { header: 'Fecha', key: 'date', width: 15 },
      { header: 'Estado', key: 'status', width: 15 },
      { header: 'Total', key: 'total', width: 15 },
      { header: 'Operador', key: 'user', width: 20 },
    ];

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1E293B' } };

    let totalSum = 0;
    purchases.forEach((p) => {
      totalSum += p.total;
      sheet.addRow({
        id: p.id,
        supplier: p.supplier.name,
        date: p.createdAt.toLocaleDateString(),
        status: p.status,
        total: p.total,
        user: p.user.name,
      });
    });

    sheet.addRow({});
    const totalRow = sheet.addRow({
      id: '',
      supplier: '',
      date: '',
      status: 'SUMA TOTAL:',
      total: totalSum,
      user: '',
    });
    totalRow.getCell('status').font = { bold: true };
    totalRow.getCell('total').font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte-compras.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  }

  // 6. Purchases Aggregate Period Report PDF
  async exportPurchasesReportPdf(
    filters: { supplierId?: string; startDate?: string; endDate?: string },
    res: Response,
  ) {
    const where: any = {};
    if (filters.supplierId) {
      where.supplierId = filters.supplierId;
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

    const purchases = await this.prisma.purchase.findMany({
      where,
      include: {
        supplier: true,
        user: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte-compras.pdf');
    doc.pipe(res);

    doc.fillColor('#1E293B').fontSize(18).text('REPORTE AGREGADO DE COMPRAS', { align: 'center' });
    doc.fontSize(10).fillColor('#64748B').text(`Periodo: ${filters.startDate || 'Todo'} a ${filters.endDate || 'Todo'}`, { align: 'center' });
    doc.moveDown(2);

    // Table Header
    doc.fillColor('#334155');
    doc.rect(40, doc.y, 515, 20).fill();
    doc.fillColor('#FFFFFF').fontSize(9);
    doc.text('ID Compra', 45, doc.y + 5, { width: 140 });
    doc.text('Proveedor', 190, doc.y - 9, { width: 130 });
    doc.text('Fecha', 330, doc.y - 9, { width: 70 });
    doc.text('Estado', 410, doc.y - 9, { width: 70 });
    doc.text('Total', 490, doc.y - 9, { width: 60, align: 'right' });

    doc.moveDown(1.5);
    doc.fillColor('#1E293B');

    let totalSum = 0;
    for (const p of purchases) {
      totalSum += p.total;
      const startY = doc.y;
      doc.text(p.id.slice(0, 18) + '...', 45, startY, { width: 140 });
      doc.text(p.supplier.name, 190, startY, { width: 130 });
      doc.text(p.createdAt.toLocaleDateString(), 330, startY, { width: 70 });
      doc.text(p.status, 410, startY, { width: 70 });
      doc.text(`$${p.total.toFixed(2)}`, 490, startY, { width: 60, align: 'right' });

      doc.strokeColor('#F1F5F9').lineWidth(1).moveTo(40, startY + 13).lineTo(555, startY + 13).stroke();
      doc.moveDown(1.1);
    }

    doc.moveDown(1.5);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#0F172A').text(`Suma Total Compras: $${totalSum.toFixed(2)}`, {
      align: 'right',
      width: 515,
    });
    doc.font('Helvetica');

    doc.end();
  }
}
