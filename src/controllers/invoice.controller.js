const { createInvoicePdf } = require('../services/pdf.service');

async function generateInvoice(req, res) {
  console.info('[invoice.controller] Solicitud recibida para generar factura');

  const { customerName, customerEmail, items } = req.body || {};
  if (!customerName || !customerEmail || !Array.isArray(items) || items.length < 1) {
    return res.status(400).json({ message: 'Datos de factura incompletos' });
  }

  try {
    const { invoiceNumber, pdfBuffer } = await createInvoicePdf(req.body);

    return res.status(200).json({
      invoiceNumber,
      fileName: `${invoiceNumber}.pdf`,
      pdfBase64: pdfBuffer.toString('base64')
    });
  } catch (error) {
    console.error('[invoice.controller] Error al generar la factura:', error);
    return res.status(500).json({ message: 'Error interno al generar la factura' });
  }
}

module.exports = { generateInvoice };
