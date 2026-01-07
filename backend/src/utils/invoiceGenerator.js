import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const generateOrderInvoice = async (order) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'uploads');
      const invoicesDir = path.join(uploadsDir, 'invoices');
      
      if (!fs.existsSync(invoicesDir)) {
        fs.mkdirSync(invoicesDir, { recursive: true });
      }
      
      const filename = `invoice_${order.orderNumber}_${Date.now()}.pdf`;
      const filepath = path.join(invoicesDir, filename);
      
      // Pipe the PDF to a file
      const stream = fs.createWriteStream(filepath);
      doc.pipe(stream);
      
      // Add content to PDF
      doc.fontSize(25).text('INVOICE', { align: 'center' });
      doc.moveDown();
      
      // Invoice details
      doc.fontSize(12)
        .text(`Invoice #: ${order.orderNumber}`, { align: 'right' })
        .text(`Date: ${order.createdAt.toLocaleDateString()}`, { align: 'right' })
        .moveDown();
      
      // From/To sections
      doc.fontSize(10)
        .text('From:', { continued: true })
        .text(' MarketStack', { align: 'right' })
        .moveDown(0.5)
        .text('Email: support@marketstack.com')
        .moveDown();
      
      doc.text('Bill To:')
        .text(order.billingAddress.fullName)
        .text(order.billingAddress.addressLine1)
        .text(`${order.billingAddress.city}, ${order.billingAddress.state} ${order.billingAddress.postalCode}`)
        .text(order.billingAddress.country)
        .text(`Phone: ${order.billingAddress.phone}`)
        .moveDown();
      
      // Table header
      doc.font('Helvetica-Bold')
        .text('Description', 50, 200)
        .text('Quantity', 300, 200)
        .text('Price', 380, 200)
        .text('Total', 450, 200);
      
      doc.moveTo(50, 215).lineTo(550, 215).stroke();
      
      // Table rows
      let y = 220;
      order.items.forEach((item, index) => {
        doc.font('Helvetica')
          .text(item.name, 50, y)
          .text(item.quantity.toString(), 300, y)
          .text(`$${item.price.toFixed(2)}`, 380, y)
          .text(`$${(item.price * item.quantity).toFixed(2)}`, 450, y);
        
        y += 20;
      });
      
      // Summary
      y += 20;
      doc.moveTo(50, y).lineTo(550, y).stroke();
      y += 20;
      
      doc.text('Subtotal:', 380, y)
        .text(`$${order.subtotal.toFixed(2)}`, 450, y);
      
      y += 20;
      doc.text('Shipping:', 380, y)
        .text(`$${order.shippingFee.toFixed(2)}`, 450, y);
      
      y += 20;
      doc.text('Tax:', 380, y)
        .text(`$${order.taxAmount.toFixed(2)}`, 450, y);
      
      y += 20;
      doc.font('Helvetica-Bold')
        .text('Total:', 380, y)
        .text(`$${order.totalAmount.toFixed(2)}`, 450, y);
      
      // Payment method
      y += 40;
      doc.font('Helvetica')
        .text(`Payment Method: ${order.payment.method.toUpperCase()}`, 50, y);
      
      if (order.payment.transactionId) {
        y += 20;
        doc.text(`Transaction ID: ${order.payment.transactionId}`, 50, y);
      }
      
      // Footer
      doc.fontSize(8)
        .text('Thank you for your business!', 50, 700, { align: 'center' })
        .text('MarketStack - Your Multi-Vendor eCommerce Platform', 50, 720, { align: 'center' });
      
      doc.end();
      
      stream.on('finish', () => {
        const invoiceUrl = `/uploads/invoices/${filename}`;
        resolve(invoiceUrl);
      });
      
      stream.on('error', reject);
      
    } catch (error) {
      reject(error);
    }
  });
};