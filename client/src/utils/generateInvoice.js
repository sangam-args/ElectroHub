import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateInvoice = (order, user, settings = {}) => {
  if (!order) return;

  const doc = new jsPDF({ format: 'a4', unit: 'mm' });
  const pageWidth = doc.internal.pageSize.width;   // 210mm
  const pageHeight = doc.internal.pageSize.height; // 297mm

  // Shop details (fallback to defaults if not present)
  const shopName = settings?.shopName || 'ElectroHub';
  const shopAddress = settings?.shopAddress || '123 Electronics Market, New Delhi';
  const shopPhone = settings?.shopPhone || '+91 98765 43210';
  const shopEmail = settings?.shopEmail || 'support@electrohub.com';
  const shopGstin = settings?.shopGstin || '07AAAAA1111A1Z1';

  // ================== HEADER ==================
  doc.setFont('times', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(0, 0, 0);
  doc.text('INVOICE', 15, 22);

  // Company Details (Left)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(shopName, 15, 32);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 60);
  doc.text(shopAddress, 15, 37);
  doc.text(`Phone: ${shopPhone}`, 15, 42);
  doc.text(`Email: ${shopEmail}`, 15, 47);
  doc.text(`GSTIN: ${shopGstin}`, 15, 52);

  // Company Address Box (Right) - as shown in image
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.rect(140, 15, 55, 28);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);
  doc.text('COMPANY ADDRESS', 145, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('123 Electronics Market', 145, 27);
  doc.text('New Delhi, 110001', 145, 32);
  doc.text('India', 145, 37);

  // Meta Data (Below Company Address Box)
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice #:', 140, 50);
  doc.text('Order Date:', 140, 55);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`INV-${order._id.slice(-6).toUpperCase()}`, 160, 50);
  doc.text(`${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 160, 55);

  // ================== CUSTOMER DETAILS ==================
  const boxY = 62;
  
  // BILL TO
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('BILL TO', 15, boxY);
  
  doc.setFont('helvetica', 'normal');
  doc.text(user?.name || order.shippingAddress.fullName, 15, boxY + 6);
  doc.text(order.shippingAddress.line1 || '', 15, boxY + 11);
  if (order.shippingAddress.line2) doc.text(order.shippingAddress.line2, 15, boxY + 16);
  doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state}`, 15, boxY + 21);
  doc.text(order.shippingAddress.phone, 15, boxY + 26);
  doc.text(user?.email || 'N/A', 15, boxY + 31);

  // SHIP TO
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SHIP TO', 110, boxY);
  
  doc.setFont('helvetica', 'normal');
  doc.text(order.shippingAddress.fullName, 110, boxY + 6);
  doc.text(order.shippingAddress.line1 || '', 110, boxY + 11);
  if (order.shippingAddress.line2) doc.text(order.shippingAddress.line2, 110, boxY + 16);
  doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state}`, 110, boxY + 21);
  doc.text(`Pincode: ${order.shippingAddress.pincode}`, 110, boxY + 26);
  doc.text(order.shippingAddress.phone, 110, boxY + 31);

  // ================== ITEMS TABLE ==================
  const tableColumn = ["SKU / ID", "DESCRIPTION", "QTY", "UNIT PRICE", "TOTAL"];
  
  const tableRows = order.orderItems.map((item) => [
    item.product?.slice(-6).toUpperCase() || 'N/A',
    item.name,
    item.quantity.toString(),
    `Rs. ${item.unitPrice.toLocaleString('en-IN')}`,
    `Rs. ${item.totalPrice.toLocaleString('en-IN')}`
  ]);

  autoTable(doc, {
    startY: 100,
    head: [tableColumn],
    body: tableRows,
    theme: 'plain', // Plain theme to match image
    headStyles: {
      fillColor: [230, 230, 230], // Light gray
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
      valign: 'middle',
      cellPadding: 4,
      lineColor: [0, 0, 0], // Black borders
      lineWidth: 0.2,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [40, 40, 40],
      cellPadding: 4,
      valign: 'middle',
      lineColor: [0, 0, 0], // Black borders
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { cellWidth: 25, halign: 'center' },
      1: { cellWidth: 85, halign: 'left' },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 30, halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 15, right: 15 },
    didDrawPage: function (data) {
      // Draw table outer border
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.3);
      doc.rect(15, 100, pageWidth - 30, data.cursor.y - 100);
    }
  });

  // ================== SUMMARY ==================
  let finalY = doc.lastAutoTable.finalY + 8;

  // Amount Paid / Due (Left side)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Amount Paid:', 15, finalY + 5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Rs. ${order.paymentStatus === 'Paid' ? order.totalPrice.toLocaleString('en-IN') : '0'}`, 45, finalY + 5);

  doc.setFont('helvetica', 'bold');
  doc.text('Amount Due:', 15, finalY + 12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Rs. ${order.paymentStatus === 'Paid' ? '0' : order.totalPrice.toLocaleString('en-IN')}`, 45, finalY + 12);

  // Summary Table (Right side)
  const summaryData = [
    ["Subtotal", `Rs. ${order.itemsPrice.toLocaleString('en-IN')}`],
  ];
  
  if (order.discountAmount > 0) {
    summaryData.push([`Discount (${order.couponCode})`, `- Rs. ${order.discountAmount.toLocaleString('en-IN')}`]);
  }
  
  summaryData.push([
    "Shipping / Handling",
    order.deliveryCharge === 0 ? "Free" : `Rs. ${order.deliveryCharge.toLocaleString('en-IN')}`
  ]);
  summaryData.push(["Total", `Rs. ${order.totalPrice.toLocaleString('en-IN')}`]);

  autoTable(doc, {
    startY: finalY,
    body: summaryData,
    theme: 'plain',
    styles: {
      fontSize: 9,
      cellPadding: { top: 3, right: 4, bottom: 3, left: 4 },
      textColor: [40, 40, 40],
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
    },
    columnStyles: {
      0: { cellWidth: 45, halign: 'right' },
      1: { cellWidth: 35, halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 110, right: 15 }, // Aligned to the right
    didParseCell: function (data) {
      if (data.row.index === summaryData.length - 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fontSize = 10;
        data.cell.styles.textColor = [0, 0, 0];
        data.cell.styles.lineWidth = 0.3; // Thicker border for total
      }
    }
  });

  // Outer border around the summary
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.rect(110, finalY, 80, doc.lastAutoTable.finalY - finalY);

  // ================== FOOTER ==================
  const footerY = pageHeight - 30;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text('Thank you for your business!', pageWidth / 2, footerY, { align: 'center' });

  // Save PDF
  doc.save(`Invoice_${order._id.slice(-6).toUpperCase()}.pdf`);
};