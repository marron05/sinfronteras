import { jsPDF } from 'jspdf';
import { BRAND } from '../data/brand';
import { buildWhatsappExecutiveText, buildWhatsappExecutiveUrl } from '../store/quotesStore';
import { QuoteRecord } from '../types';

const COLOR_DARK = [10, 10, 10] as const;
const COLOR_CARD_DARK = [20, 20, 22] as const;
const COLOR_RED = [225, 6, 0] as const;
const COLOR_TEXT = [15, 15, 15] as const;
const COLOR_MUTED = [92, 92, 92] as const;
const COLOR_SURFACE = [250, 250, 250] as const;
const COLOR_BORDER = [224, 224, 224] as const;
const COLOR_WHITE = [255, 255, 255] as const;

async function loadCircularLogoDataUrl(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      if (!src.startsWith('/')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        try {
          const size = 240;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(img, 0, 0, size, size);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

async function normalizeImageForPdf(dataUrl?: string): Promise<string | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  if (dataUrl.startsWith('data:image/png') || dataUrl.startsWith('data:image/jpeg')) {
    return dataUrl;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || 640;
        const h = img.naturalHeight || 480;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function getImageFormat(dataUrl: string): 'PNG' | 'JPEG' {
  return dataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
}

export async function generateProformaPdf(quote: QuoteRecord): Promise<{
  blob: Blob;
  file: File;
  filename: string;
}> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
    compress: true,
  });

  const pageW = doc.internal.pageSize.getWidth(); // 215.9 mm
  const pageH = doc.internal.pageSize.getHeight(); // 279.4 mm
  const marginX = 14;
  const contentW = pageW - marginX * 2; // 187.9 mm

  const [logoPng, mockupImg] = await Promise.all([
    loadCircularLogoDataUrl(BRAND.logoUrl),
    normalizeImageForPdf(quote.previewPng),
  ]);

  // 1. CORPORATE DARK HEADER (#0A0A0A + crimson bar)
  const headerH = 38;
  doc.setFillColor(...COLOR_DARK);
  doc.rect(0, 0, pageW, headerH, 'F');
  doc.setFillColor(...COLOR_RED);
  doc.rect(0, headerH, pageW, 1.4, 'F');

  let brandTextX = marginX;
  if (logoPng) {
    try {
      doc.addImage(logoPng, 'PNG', marginX, 7.5, 22, 22);
      brandTextX = marginX + 26.5;
    } catch {
      brandTextX = marginX;
    }
  }

  doc.setTextColor(...COLOR_WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.text('SIN FRONTERAS PUBLICIDAD', brandTextX, 14.5);

  doc.setTextColor(...COLOR_RED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PUBLICIDAD SIN LIMITES · SOMOS FABRICANTES', brandTextX, 20.5);

  doc.setTextColor(195, 195, 195);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text('Av. Municipal, al lado de El Tiempo · Puerto La Cruz, Anzoategui', brandTextX, 26);
  doc.text(`WhatsApp Taller: ${BRAND.whatsappDisplay} · IG: ${BRAND.instagramHandle}`, brandTextX, 30.8);

  // Right Folio Block
  const rightX = pageW - marginX;
  doc.setTextColor(...COLOR_RED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('PROFORMA OFICIAL DE TALLER', rightX, 11.5, { align: 'right' });

  doc.setTextColor(...COLOR_WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(quote.folio, rightX, 19.5, { align: 'right' });

  const emissionDate = new Date(quote.createdAt).toLocaleDateString('es-VE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  doc.setTextColor(210, 210, 210);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text(`Emision: ${emissionDate}  |  Validez: 7 dias`, rightX, 25.5, { align: 'right' });
  doc.text(`Estado: ${quote.status.toUpperCase()}`, rightX, 30.8, { align: 'right' });

  // 2. CLIENT & COMMERCIAL SUMMARY BAND
  let cursorY = 45.5;
  const bandH = 31;
  const clientBoxW = 114;
  const priceBoxW = contentW - clientBoxW - 5;
  const priceBoxX = marginX + clientBoxW + 5;

  // Client Box
  doc.setFillColor(...COLOR_SURFACE);
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, cursorY, clientBoxW, bandH, 1.5, 1.5, 'FD');

  doc.setTextColor(...COLOR_RED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.text('DATOS DEL CLIENTE / SOLICITANTE', marginX + 4, cursorY + 5.8);

  doc.setTextColor(...COLOR_TEXT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  const clientHeadline = quote.clientCompany
    ? `${quote.clientName} (${quote.clientCompany})`
    : quote.clientName;
  const clientHeadlineLines = doc.splitTextToSize(clientHeadline, clientBoxW - 8);
  doc.text(clientHeadlineLines[0] || quote.clientName, marginX + 4, cursorY + 11.5);

  doc.setTextColor(...COLOR_MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  const contactLine = quote.clientEmail
    ? `WhatsApp: ${quote.clientWhatsapp}  ·  Email: ${quote.clientEmail}`
    : `WhatsApp: ${quote.clientWhatsapp}`;
  doc.text(doc.splitTextToSize(contactLine, clientBoxW - 8)[0] || contactLine, marginX + 4, cursorY + 17);

  const deliveryNote = quote.clientNotes
    ? `Entrega / Sitio: ${quote.clientNotes}`
    : 'Entrega / Sitio: Por coordinar con asesor en Puerto La Cruz';
  const deliveryLines = doc.splitTextToSize(deliveryNote, clientBoxW - 8).slice(0, 2);
  doc.text(deliveryLines, marginX + 4, cursorY + 22.5);

  // Price Box (Dark High-Contrast Anchor)
  doc.setFillColor(...COLOR_CARD_DARK);
  doc.setDrawColor(...COLOR_DARK);
  doc.roundedRect(priceBoxX, cursorY, priceBoxW, bandH, 1.5, 1.5, 'FD');

  doc.setTextColor(195, 195, 195);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.text('TOTAL REFERENCIAL ESTIMADO', priceBoxX + 4.5, cursorY + 6.2);

  doc.setTextColor(...COLOR_WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(`$${quote.estimatedTotalUsd.toLocaleString('en-US')} USD`, priceBoxX + 4.5, cursorY + 15.5);

  doc.setTextColor(...COLOR_RED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  doc.text(`Tiempo est.: ${quote.leadTime}`, priceBoxX + 4.5, cursorY + 22.2);

  doc.setTextColor(175, 175, 175);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Sujeto a verificacion final en taller', priceBoxX + 4.5, cursorY + 27.2);

  // 3. DUAL BLOCK: 2D MOCKUP PREVIEW (LEFT) + TECHNICAL SPEC TABLE (RIGHT)
  cursorY += bandH + 7;
  const colGap = 6;
  const leftColW = 84;
  const rightColW = contentW - leftColW - colGap;
  const rightColX = marginX + leftColW + colGap;

  // Left: 2D Mockup Container
  doc.setTextColor(...COLOR_TEXT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('VISTA PREVIA 2D SOBRE SOPORTE', marginX, cursorY);

  const previewTopY = cursorY + 2.5;
  const previewImgW = leftColW;
  const previewImgH = 63; // Exact 4:3 proportion (84 x 63 mm)

  if (mockupImg) {
    doc.setFillColor(17, 17, 17);
    doc.setDrawColor(...COLOR_BORDER);
    doc.roundedRect(marginX, previewTopY, previewImgW, previewImgH + 11, 1.5, 1.5, 'FD');
    try {
      doc.addImage(
        mockupImg,
        getImageFormat(mockupImg),
        marginX + 0.5,
        previewTopY + 0.5,
        previewImgW - 1,
        previewImgH - 0.5
      );
    } catch {
      doc.setTextColor(...COLOR_WHITE);
      doc.setFontSize(8.5);
      doc.text('Vista previa 2D registrada', marginX + 6, previewTopY + 30);
    }

    // Dark caption bar under mockup
    doc.setFillColor(...COLOR_DARK);
    doc.rect(marginX, previewTopY + previewImgH, previewImgW, 11, 'F');
    doc.setTextColor(...COLOR_WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    const tplLabel = quote.templateLabel || quote.productName;
    doc.text(doc.splitTextToSize(`Soporte: ${tplLabel}`, previewImgW - 6)[0] || '', marginX + 3, previewTopY + previewImgH + 4.5);

    doc.setTextColor(185, 185, 185);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const transformCaption = quote.mockupTransform
      ? `Escala ${Math.round(quote.mockupTransform.scale * 100)}% · Rotacion ${quote.mockupTransform.rotation}°`
      : 'Vista previa referencial';
    doc.text(transformCaption, marginX + 3, previewTopY + previewImgH + 8.7);
  } else {
    doc.setFillColor(...COLOR_SURFACE);
    doc.setDrawColor(180, 180, 180);
    doc.roundedRect(marginX, previewTopY, previewImgW, previewImgH + 11, 1.5, 1.5, 'FD');
    doc.setTextColor(...COLOR_TEXT);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('PREVIEW PENDIENTE', marginX + previewImgW / 2, previewTopY + 29, { align: 'center' });
    doc.setTextColor(...COLOR_MUTED);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const pendingDesc = quote.artworkFileName
      ? `Archivo adjunto (${quote.artworkFileName}) por revisar directamente en taller.`
      : 'El arte final se coordinara con el operador de Sin Fronteras.';
    doc.text(doc.splitTextToSize(pendingDesc, previewImgW - 14), marginX + previewImgW / 2, previewTopY + 36, {
      align: 'center',
    });
  }

  doc.setTextColor(...COLOR_MUTED);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.2);
  doc.text(
    'Vista previa referencial. El resultado final puede variar segun material e instalacion.',
    marginX,
    previewTopY + previewImgH + 15.5,
    { maxWidth: leftColW }
  );

  // Right: Technical Specs Table
  doc.setTextColor(...COLOR_TEXT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('FICHA TECNICA DE PRODUCCION', rightColX, cursorY);

  const specRows: [string, string][] = [
    ['Linea', quote.categoryLabel],
    ['Producto', quote.productName],
    ['Material', quote.material],
    ['Acabado', quote.finish],
    ['Medidas', quote.dimensionsText],
    ['Cantidad', `${quote.quantity} unidad(es)`],
    [
      'Instalacion',
      quote.requiresInstallation
        ? 'Incluida en sitio (Anzoategui)'
        : 'Retiro en taller / despacho',
    ],
    [
      'Archivo / Arte',
      quote.artworkPending
        ? 'Pendiente por coordinar'
        : quote.artworkFileName
          ? `${quote.artworkFileName}${quote.artworkFileSize ? ` (${quote.artworkFileSize})` : ''}`
          : 'Por confirmar en taller',
    ],
  ];
  if (quote.technicalNotes) {
    specRows.push(['Notas de obra', quote.technicalNotes]);
  }

  let rowY = previewTopY;
  const labelW = 28;
  const valW = rightColW - labelW - 4;

  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.25);

  specRows.forEach(([label, value], idx) => {
    const valLines = doc.splitTextToSize(value || '-', valW).slice(0, 3);
    const rowH = Math.max(8.2, valLines.length * 4 + 3.5);

    if (idx % 2 === 0) {
      doc.setFillColor(248, 248, 248);
      doc.rect(rightColX, rowY, rightColW, rowH, 'F');
    }
    doc.line(rightColX, rowY + rowH, rightColX + rightColW, rowY + rowH);

    doc.setTextColor(...COLOR_MUTED);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.text(label.toUpperCase(), rightColX + 2.5, rowY + 5.2);

    doc.setTextColor(...COLOR_TEXT);
    doc.setFont('helvetica', idx === 1 ? 'bold' : 'normal');
    doc.setFontSize(8.3);
    doc.text(valLines, rightColX + labelW, rowY + 5.2);

    rowY += rowH;
  });

  // 4. INSTRUCTIONS & WORKSHOP HANDOFF BLOCK
  const lowerSectionY = Math.max(previewTopY + previewImgH + 22, rowY + 8);
  const instrBoxH = 49;

  doc.setFillColor(...COLOR_SURFACE);
  doc.setDrawColor(...COLOR_DARK);
  doc.setLineWidth(0.4);
  doc.roundedRect(marginX, lowerSectionY, contentW, instrBoxH, 1.5, 1.5, 'FD');

  // Top strip of instructions box
  doc.setFillColor(...COLOR_DARK);
  doc.rect(marginX, lowerSectionY, contentW, 8, 'F');
  doc.setTextColor(...COLOR_WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text('INSTRUCCIONES PARA CLIENTE Y OPERADOR DE TALLER', marginX + 4, lowerSectionY + 5.3);

  doc.setTextColor(...COLOR_RED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.text(`WHATSAPP DIRECTO: ${BRAND.whatsappDisplay}`, pageW - marginX - 4, lowerSectionY + 5.3, {
    align: 'right',
  });

  const steps: [string, string, string][] = [
    [
      '01 · RECEPCION Y ARTE',
      'El cliente envia esta Proforma PDF por WhatsApp junto al archivo vectorial original (.AI, .CDR, .PDF o .SVG) si requiere impresion o corte CNC/Laser.',
      'Verificacion tecnica inicial',
    ],
    [
      '02 · VALIDACION DE TALLER',
      'El operador revisa calibre, medidas finales, anclaje e iluminacion LED. Si aplica instalacion, se confirma visita en sitio en Puerto La Cruz / Anzoategui.',
      'Aprobacion y abono de orden',
    ],
    [
      '03 · PRODUCCION Y ENTREGA',
      `Tiempo estimado de fabricacion: ${quote.leadTime}. Retiro en taller Av. Municipal (al lado de El Tiempo) o montaje con cuadrilla propia.`,
      'Seguimiento con folio',
    ],
  ];

  const stepColW = (contentW - 12) / 3;
  steps.forEach(([title, body], idx) => {
    const sx = marginX + 4 + idx * (stepColW + 2);
    const sy = lowerSectionY + 13.5;

    doc.setTextColor(...COLOR_RED);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text(title, sx, sy);

    doc.setTextColor(...COLOR_TEXT);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    const wrapped = doc.splitTextToSize(body, stepColW - 2).slice(0, 5);
    doc.text(wrapped, sx, sy + 5);
  });

  // 5. FOOTER LEGAL & VALIDITY
  const footerY = pageH - 14;
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.3);
  doc.line(marginX, footerY - 5, pageW - marginX, footerY - 5);

  doc.setTextColor(...COLOR_MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(
    `${BRAND.legalName} · ${BRAND.address}`,
    marginX,
    footerY
  );
  doc.text(
    `Folio ${quote.folio} · Documento referencial valido por 7 dias continuos.`,
    pageW - marginX,
    footerY,
    { align: 'right' }
  );

  const filename = `${quote.folio}-proforma.pdf`;
  const blob = doc.output('blob');
  const file = new File([blob], filename, { type: 'application/pdf' });

  return { blob, file, filename };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function openExternalLinkAnchor(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadProformaPdf(quote: QuoteRecord): Promise<string> {
  const { blob, filename } = await generateProformaPdf(quote);
  triggerBlobDownload(blob, filename);
  return filename;
}

export type WhatsappPdfDispatchResult =
  | { status: 'shared'; filename: string; whatsappUrl: string }
  | { status: 'downloaded-fallback'; filename: string; whatsappUrl: string }
  | { status: 'cancelled'; filename: string; whatsappUrl: string };

export async function sendProformaPdfToWhatsapp(
  quote: QuoteRecord
): Promise<WhatsappPdfDispatchResult> {
  const { blob, file, filename } = await generateProformaPdf(quote);
  const whatsappUrl = buildWhatsappExecutiveUrl(quote);
  const executiveText = buildWhatsappExecutiveText(quote);

  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };

  if (typeof nav.share === 'function' && typeof nav.canShare === 'function') {
    try {
      if (nav.canShare({ files: [file] })) {
        await nav.share({
          title: `Proforma ${quote.folio} — ${BRAND.name}`,
          text: executiveText,
          files: [file],
        });
        return { status: 'shared', filename, whatsappUrl };
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { status: 'cancelled', filename, whatsappUrl };
      }
      // Fall through to desktop download + WhatsApp handoff cleanly
    }
  }

  triggerBlobDownload(blob, filename);
  openExternalLinkAnchor(whatsappUrl);
  return { status: 'downloaded-fallback', filename, whatsappUrl };
}
