const PDFDocument = require('pdfkit');

const PAGE_MARGIN = 48;
const FOOTER_SPACE = 54;
const TABLE_ROW_HEIGHT = 28;

function toDisplayText(value, fallback = '-') {
  return value === undefined || value === null || value === '' ? fallback : String(value);
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatMoney(value) {
  return `$${toNumber(value).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function drawTableHeader(doc) {
  const y = doc.y;
  doc.rect(PAGE_MARGIN, y, doc.page.width - PAGE_MARGIN * 2, 24).fill('#eef2f7');
  doc.fillColor('#243247').font('Helvetica-Bold').fontSize(9);
  doc.text('PRODUCTO', PAGE_MARGIN + 8, y + 8, { width: 238, lineBreak: false });
  doc.text('CANT.', PAGE_MARGIN + 254, y + 8, { width: 48, align: 'right', lineBreak: false });
  doc.text('PRECIO', PAGE_MARGIN + 310, y + 8, { width: 78, align: 'right', lineBreak: false });
  doc.text('IMPORTE', PAGE_MARGIN + 394, y + 8, { width: 97, align: 'right', lineBreak: false });
  doc.y = y + 24;
}

function startNewPage(doc) {
  doc.addPage();
  doc.y = PAGE_MARGIN;
}

function createInvoicePdf(invoice) {
  const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: PAGE_MARGIN, bufferPages: true });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('error', reject);
    doc.on('end', () => resolve({ invoiceNumber, pdfBuffer: Buffer.concat(chunks) }));

    try {
      const pageWidth = doc.page.width - PAGE_MARGIN * 2;
      const rawDate = invoice.createdAt ? new Date(invoice.createdAt) : new Date();
      const invoiceDate = Number.isNaN(rawDate.getTime()) ? new Date() : rawDate;

      doc.fillColor('#183153').font('Helvetica-Bold').fontSize(22);
      doc.text('FACTURA DE COMPRA', PAGE_MARGIN, PAGE_MARGIN, { width: pageWidth });
      doc.moveDown(0.7);

      const metadataY = doc.y;
      doc.fillColor('#26364a').font('Helvetica-Bold').fontSize(10);
      doc.text(`Factura: ${invoiceNumber}`, PAGE_MARGIN, metadataY);
      doc.text(`Orden: ${toDisplayText(invoice.orderNumber)}`, PAGE_MARGIN, metadataY + 16);
      doc.text(`Fecha: ${invoiceDate.toLocaleDateString('es-MX')}`, PAGE_MARGIN, metadataY + 32);
      doc.y = metadataY + 62;

      doc.fillColor('#183153').font('Helvetica-Bold').fontSize(12).text('DATOS DEL CLIENTE');
      doc.moveDown(0.4);
      doc.fillColor('#26364a').font('Helvetica').fontSize(10);
      doc.text(`Nombre: ${toDisplayText(invoice.customerName)}`);
      doc.text(`Correo: ${toDisplayText(invoice.customerEmail)}`);
      doc.moveDown(1.2);

      doc.fillColor('#183153').font('Helvetica-Bold').fontSize(12).text('DETALLE DE PRODUCTOS');
      doc.moveDown(0.6);
      drawTableHeader(doc);

      for (const value of invoice.items) {
        if (doc.y + TABLE_ROW_HEIGHT > doc.page.height - PAGE_MARGIN - FOOTER_SPACE) {
          startNewPage(doc);
          drawTableHeader(doc);
        }

        const item = value && typeof value === 'object' ? value : {};
        const name = toDisplayText(item.name || item.productName, 'Producto');
        const quantity = toNumber(item.quantity);
        const unitPrice = toNumber(item.price ?? item.unitPrice);
        const amount = item.subtotal === undefined || item.subtotal === null
          ? quantity * unitPrice
          : toNumber(item.subtotal);
        const y = doc.y;

        doc.strokeColor('#e1e6ed').moveTo(PAGE_MARGIN, y + TABLE_ROW_HEIGHT).lineTo(doc.page.width - PAGE_MARGIN, y + TABLE_ROW_HEIGHT).stroke();
        doc.fillColor('#26364a').font('Helvetica').fontSize(9);
        doc.text(name, PAGE_MARGIN + 8, y + 8, { width: 238, height: 14, ellipsis: true, lineBreak: false });
        doc.text(toDisplayText(item.quantity, '0'), PAGE_MARGIN + 254, y + 8, { width: 48, align: 'right', lineBreak: false });
        doc.text(formatMoney(unitPrice), PAGE_MARGIN + 310, y + 8, { width: 78, align: 'right', lineBreak: false });
        doc.text(formatMoney(amount), PAGE_MARGIN + 394, y + 8, { width: 97, align: 'right', lineBreak: false });
        doc.y = y + TABLE_ROW_HEIGHT;
      }

      if (doc.y + 92 > doc.page.height - PAGE_MARGIN - FOOTER_SPACE) {
        startNewPage(doc);
      }

      doc.moveDown(1);
      const totalsX = PAGE_MARGIN + 270;
      const totalsWidth = pageWidth - (totalsX - PAGE_MARGIN);
      const drawTotal = (label, value, emphasized = false) => {
        const y = doc.y;
        const lineHeight = emphasized ? 20 : 17;
        doc.fillColor(emphasized ? '#183153' : '#26364a')
          .font(emphasized ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(emphasized ? 12 : 10)
          .text(label, totalsX, y, { width: totalsWidth / 2 });
        doc.text(formatMoney(value), totalsX + totalsWidth / 2, y, {
          width: totalsWidth / 2,
          align: 'right'
        });
        doc.y = y + lineHeight;
      };

      drawTotal('Subtotal', invoice.subtotal);
      drawTotal('Impuestos', invoice.tax);
      drawTotal('TOTAL PAGADO', invoice.total, true);

      const pageRange = doc.bufferedPageRange();
      for (let pageIndex = pageRange.start; pageIndex < pageRange.start + pageRange.count; pageIndex += 1) {
        doc.switchToPage(pageIndex);
        doc.fillColor('#6b7788').font('Helvetica').fontSize(8);
        doc.text(
          'Documento generado por el microservicio ms-invoices-pdf',
          PAGE_MARGIN,
          doc.page.height - PAGE_MARGIN - 14,
          { width: pageWidth, align: 'center', lineBreak: false }
        );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { createInvoicePdf };
