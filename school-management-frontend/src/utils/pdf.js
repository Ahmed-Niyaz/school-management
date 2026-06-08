import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Render a DOM node to a multi-page A4 PDF and trigger a download.
 * The node should be styled for light/print (white background, dark text).
 */
export async function downloadElementAsPdf(node, filename) {
  if (!node) return;

  const canvas = await html2canvas(node, {
    scale: 2,                 // sharper text
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageWidth  = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgHeight  = (canvas.height * pageWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
  heightLeft -= pageHeight;

  // Add extra pages for long documents
  while (heightLeft > 0) {
    position -= pageHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(filename);
}
