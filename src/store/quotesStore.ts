import { BRAND } from '../data/brand';
import { CATALOG_PRODUCTS } from '../data/catalog';
import { getMockupSpecForProduct } from '../data/mockups';
import { QuoteDraft, QuoteRecord, QuoteStatus } from '../types';

const STORAGE_QUOTES_KEY = 'sf_publicidad_quotes_v1';
const STORAGE_COUNTER_KEY = 'sf_publicidad_folio_seq_v1';

const SEED_QUOTES: QuoteRecord[] = [
  {
    id: 'seed-1',
    folio: 'SF-2026-0001',
    createdAt: '2026-12-02T09:30:00.000Z',
    status: 'Entregada',
    categoryId: 'corporeos',
    categoryLabel: 'Corpóreos y fachadas',
    productId: 'corporeo-galvanizado-led',
    productName: 'Letras Corpóreas Galvanizadas + LED',
    material: 'Hierro galvanizado cal. 20 + Acrílico 3mm',
    finish: 'Luz frontal LED IP65',
    dimensionsText: '4.50 m × 0.75 m',
    quantity: 1,
    requiresInstallation: true,
    leadTime: '6–8 días hábiles',
    estimatedTotalUsd: 928,
    artworkPending: false,
    artworkFileName: 'fachada_ferre_principal.ai',
    artworkFileSize: '4.2 MB',
    technicalNotes: 'Anclaje sobre friso exterior en Av. Municipal.',
    clientName: 'Carlos Mendoza',
    clientCompany: 'Ferretería Oriental C.A.',
    clientWhatsapp: '0414-812.44.10',
    clientEmail: 'compras@ferreoriental.com',
    clientNotes: 'Instalación coordinada en horario matutino.',
    internalNotes: 'Estructura soldada e instalada sin novedad. Cliente conforme con iluminación nocturna.',
    history: [
      { status: 'Nueva', timestamp: '2026-12-02T09:30:00.000Z', note: 'Proforma generada en cotizador web' },
      { status: 'En Revisión', timestamp: '2026-12-02T11:15:00.000Z', note: 'Visita técnica de medidas confirmada' },
      { status: 'En Producción', timestamp: '2026-12-03T08:00:00.000Z', note: 'Corte láser de frentes y doblado de lámina' },
      { status: 'Entregada', timestamp: '2026-12-06T16:40:00.000Z', note: 'Instalación finalizada en sitio' },
    ],
  },
  {
    id: 'seed-2',
    folio: 'SF-2026-0002',
    createdAt: '2026-12-04T14:10:00.000Z',
    status: 'En Producción',
    categoryId: 'vallas',
    categoryLabel: 'Vallas y exterior',
    productId: 'valla-estructural-carretera',
    productName: 'Valla Publicitaria Estructural',
    material: 'Estructura pesada + Lona 15oz blackout',
    finish: 'Tensado perimetral con cable/tensor',
    dimensionsText: '6.00 m × 3.00 m',
    quantity: 1,
    requiresInstallation: true,
    leadTime: '7–10 días hábiles',
    estimatedTotalUsd: 1580,
    artworkPending: false,
    artworkFileName: 'campana_dic_valla_6x3.pdf',
    artworkFileSize: '18.6 MB',
    technicalNotes: 'Requiere cuadrilla con escalera extensible para azotea.',
    clientName: 'Mariana Salazar',
    clientCompany: 'Distribuidora Costa Norte',
    clientWhatsapp: '0424-833.19.05',
    clientEmail: 'mercadeo@costanorte.ve',
    clientNotes: 'Prioridad para apertura comercial del 15 de diciembre.',
    internalNotes: 'Bastidor en pintura anticorrosiva. Lona entra en plotter hoy a las 15:00.',
    history: [
      { status: 'Nueva', timestamp: '2026-12-04T14:10:00.000Z' },
      { status: 'En Revisión', timestamp: '2026-12-04T16:00:00.000Z' },
      { status: 'En Producción', timestamp: '2026-12-05T09:20:00.000Z', note: 'Soldadura de bastidor completada' },
    ],
  },
  {
    id: 'seed-3',
    folio: 'SF-2026-0003',
    createdAt: '2026-12-05T10:45:00.000Z',
    status: 'En Revisión',
    categoryId: 'uniformes',
    categoryLabel: 'Uniformes y textiles',
    productId: 'chemises-corporativas',
    productName: 'Chemises y Franelas Corporativas',
    material: 'Chemise Piqué 220g',
    finish: 'Logo pecho + espalda en DTF HD',
    dimensionsText: 'Tallas S–XL (surtido)',
    quantity: 25,
    requiresInstallation: false,
    leadTime: '4–6 días hábiles',
    estimatedTotalUsd: 350,
    artworkPending: true,
    artworkFileName: '',
    artworkFileSize: '',
    technicalNotes: 'Cliente solicita muestra física de color negro y rojo.',
    clientName: 'Luis Alejandro Rivas',
    clientCompany: 'AutoRepuestos Vía Alterna',
    clientWhatsapp: '0412-904.77.21',
    clientEmail: 'lrivas@viaalterna.com',
    clientNotes: '15 talla M, 6 talla L, 4 talla XL.',
    internalNotes: 'Pendiente confirmar vector de logotipo por WhatsApp.',
    history: [
      { status: 'Nueva', timestamp: '2026-12-05T10:45:00.000Z' },
      { status: 'En Revisión', timestamp: '2026-12-05T13:10:00.000Z', note: 'Enviado catálogo de tallas al cliente' },
    ],
  },
  {
    id: 'seed-4',
    folio: 'SF-2026-0004',
    createdAt: '2026-12-06T16:20:00.000Z',
    status: 'Nueva',
    categoryId: 'laser-co2',
    categoryLabel: 'Láser CO2',
    productId: 'corte-grabado-laser-co2',
    productName: 'Corte y Grabado Láser CO2 de Precisión',
    material: 'Acrílico cast 3mm / 5mm',
    finish: 'Corte + grabado láser',
    dimensionsText: '80 cm × 50 cm',
    quantity: 4,
    requiresInstallation: false,
    leadTime: '2–3 días hábiles',
    estimatedTotalUsd: 180,
    artworkPending: false,
    artworkFileName: 'placas_oficina_vector.svg',
    artworkFileSize: '640 KB',
    technicalNotes: '4 placas con perforaciones de 6mm en esquinas.',
    clientName: 'Andrea Bermúdez',
    clientCompany: 'Clínica Dental Puerto Salud',
    clientWhatsapp: '0414-790.11.88',
    clientEmail: 'administracion@puertosalud.ve',
    clientNotes: 'Retiro directo en taller Av. Municipal.',
    internalNotes: '',
    history: [{ status: 'Nueva', timestamp: '2026-12-06T16:20:00.000Z' }],
  },
];

export function loadQuotes(): QuoteRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_QUOTES_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_QUOTES_KEY, JSON.stringify(SEED_QUOTES));
      localStorage.setItem(STORAGE_COUNTER_KEY, '4');
      return SEED_QUOTES;
    }
    const parsed = JSON.parse(raw) as QuoteRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_QUOTES;
  } catch {
    return SEED_QUOTES;
  }
}

export function saveQuotes(quotes: QuoteRecord[]): void {
  try {
    localStorage.setItem(STORAGE_QUOTES_KEY, JSON.stringify(quotes));
  } catch {
    // Strip heavy base64 artworkDataUrl first, then oldest previewPngs, so records always persist
    try {
      const trimmed = quotes.map((q) => ({ ...q }));
      for (let i = trimmed.length - 1; i >= 0; i--) {
        if (trimmed[i].artworkDataUrl) {
          trimmed[i] = { ...trimmed[i], artworkDataUrl: undefined };
          try {
            localStorage.setItem(STORAGE_QUOTES_KEY, JSON.stringify(trimmed));
            return;
          } catch {
            // Continue stripping
          }
        }
      }
      for (let i = trimmed.length - 1; i >= 0; i--) {
        if (trimmed[i].previewPng) {
          trimmed[i] = { ...trimmed[i], previewPng: undefined };
          try {
            localStorage.setItem(STORAGE_QUOTES_KEY, JSON.stringify(trimmed));
            return;
          } catch {
            // Continue stripping
          }
        }
      }
    } catch {
      // Ignore storage failures cleanly
    }
  }
}

export function peekNextFolio(): string {
  try {
    const raw = localStorage.getItem(STORAGE_COUNTER_KEY);
    const current = raw ? parseInt(raw, 10) : 4;
    const next = Number.isFinite(current) ? current + 1 : 5;
    return `${BRAND.folioPrefix}${String(next).padStart(4, '0')}`;
  } catch {
    return `${BRAND.folioPrefix}0005`;
  }
}

export function consumeNextFolio(): string {
  try {
    const raw = localStorage.getItem(STORAGE_COUNTER_KEY);
    const current = raw ? parseInt(raw, 10) : 4;
    const next = Number.isFinite(current) ? current + 1 : 5;
    localStorage.setItem(STORAGE_COUNTER_KEY, String(next));
    return `${BRAND.folioPrefix}${String(next).padStart(4, '0')}`;
  } catch {
    return `${BRAND.folioPrefix}${String(Date.now()).slice(-4)}`;
  }
}

export function calculateEstimateUsd(draft: QuoteDraft): number {
  const product = CATALOG_PRODUCTS.find((p) => p.id === draft.productId);
  if (!product) return 0;

  const qty = Math.max(1, draft.quantity || 1);
  const w = Math.max(0.1, draft.width || 1);
  const h = Math.max(0.1, draft.height || 1);

  let subtotal = 0;
  switch (product.dimensionConfig.mode) {
    case 'area_m': {
      if (product.id === 'corporeo-galvanizado-led') {
        subtotal = Math.max(1, w) * product.basePriceUsd * qty;
      } else if (product.id === 'paquete-remodelacion-fachada') {
        const areaFactor = Math.max(1, (w * h) / 8);
        subtotal = Math.round(product.basePriceUsd * areaFactor * qty);
      } else {
        const area = Math.max(1, w * h);
        subtotal = Math.round(area * product.basePriceUsd * qty);
      }
      break;
    }
    case 'area_cm': {
      const areaFactor = Math.max(1, (w * h) / 2400);
      subtotal = Math.round(product.basePriceUsd * areaFactor * qty);
      break;
    }
    case 'linear_m': {
      subtotal = Math.round(Math.max(1, w) * product.basePriceUsd * qty);
      break;
    }
    case 'units_textile':
    case 'package':
    default: {
      subtotal = Math.round(product.basePriceUsd * qty);
      break;
    }
  }

  // Premium finish adjustment
  if (
    draft.finish.toLowerCase().includes('led') ||
    draft.finish.toLowerCase().includes('full') ||
    draft.finish.toLowerCase().includes('bordado')
  ) {
    subtotal = Math.round(subtotal * 1.15);
  }

  const install = draft.requiresInstallation && product.installAvailable ? product.installCostUsd : 0;
  return Math.round(subtotal + install);
}

export function formatDimensionsText(draft: QuoteDraft): string {
  const product = CATALOG_PRODUCTS.find((p) => p.id === draft.productId);
  if (!product) return 'Según especificación';

  switch (product.dimensionConfig.mode) {
    case 'area_m':
      return `${Number(draft.width).toFixed(2)} m × ${Number(draft.height).toFixed(2)} m`;
    case 'area_cm':
      return `${Math.round(draft.width)} cm × ${Math.round(draft.height)} cm`;
    case 'linear_m':
      return `${Number(draft.width).toFixed(1)} m lineales (ancho 58 cm)`;
    case 'units_textile':
      return `Tallas surtidas (${draft.quantity} prendas)`;
    default:
      return 'Proyecto a medida';
  }
}

export function createQuoteFromDraft(draft: QuoteDraft, customFolio?: string): QuoteRecord {
  const product = CATALOG_PRODUCTS.find((p) => p.id === draft.productId) || CATALOG_PRODUCTS[0];
  const folio = customFolio || consumeNextFolio();
  const now = new Date().toISOString();

  const spec = getMockupSpecForProduct(product.id);
  const matchedTemplate =
    spec.templates.find((t) => t.id === draft.templateId) || spec.templates[0];
  const selectedTemplateId = draft.templateId || matchedTemplate?.id || undefined;
  const templateLabel = matchedTemplate?.label || undefined;

  return {
    id: `sf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    folio,
    createdAt: now,
    status: 'Nueva',
    categoryId: product.categoryId,
    categoryLabel: product.categoryLabel,
    productId: product.id,
    productName: product.name,
    material: draft.material,
    finish: draft.finish,
    width: draft.width,
    height: draft.height,
    dimensionsText: formatDimensionsText(draft),
    quantity: Math.max(1, draft.quantity),
    requiresInstallation: draft.requiresInstallation,
    leadTime: product.leadTime,
    estimatedTotalUsd: calculateEstimateUsd(draft),
    artworkPending: draft.artworkPending,
    artworkFileName: draft.artworkFileName,
    artworkFileSize: draft.artworkFileSize,
    artworkDataUrl: draft.artworkDataUrl || undefined,
    templateId: selectedTemplateId,
    templateLabel,
    mockupTransform: draft.mockupTransform,
    previewPng: draft.previewPng || undefined,
    technicalNotes: draft.technicalNotes.trim(),
    clientName: draft.clientName.trim(),
    clientCompany: draft.clientCompany.trim(),
    clientWhatsapp: draft.clientWhatsapp.trim(),
    clientEmail: draft.clientEmail.trim(),
    clientNotes: draft.clientNotes.trim(),
    internalNotes: '',
    history: [
      {
        status: 'Nueva',
        timestamp: now,
        note: draft.reopenedFromFolio
          ? `Generada desde configuración de ${draft.reopenedFromFolio}`
          : 'Proforma generada desde Cotizador Guiado Web',
      },
    ],
  };
}

export function buildDraftFromQuoteRecord(quote: QuoteRecord): QuoteDraft {
  const product = CATALOG_PRODUCTS.find((p) => p.id === quote.productId) || CATALOG_PRODUCTS[0];
  const spec = getMockupSpecForProduct(product.id);
  return {
    categoryId: product.categoryId,
    productId: product.id,
    material: quote.material || product.materials[0],
    finish: quote.finish || product.finishes[0],
    width: quote.width ?? product.dimensionConfig.defaultWidth,
    height: quote.height ?? product.dimensionConfig.defaultHeight,
    quantity: Math.max(1, quote.quantity || 1),
    requiresInstallation: quote.requiresInstallation,
    artworkPending: quote.artworkPending,
    artworkFileName: quote.artworkFileName || '',
    artworkFileSize: quote.artworkFileSize || '',
    artworkDataUrl: quote.artworkDataUrl || '',
    templateId: quote.templateId || spec.templates[0]?.id || '',
    mockupTransform: quote.mockupTransform
      ? { ...quote.mockupTransform }
      : { scale: 1, x: 0, y: 0, rotation: 0 },
    previewPng: quote.previewPng || '',
    technicalNotes: quote.technicalNotes || '',
    clientName: quote.clientName || '',
    clientCompany: quote.clientCompany || '',
    clientWhatsapp: quote.clientWhatsapp || '',
    clientEmail: quote.clientEmail || '',
    clientNotes: quote.clientNotes || '',
    reopenedFromFolio: quote.folio,
  };
}

export function buildWhatsappProformaText(quote: QuoteRecord): string {
  const lines = [
    `*SIN FRONTERAS PUBLICIDAD — PROFORMA ${quote.folio}*`,
    `Publicidad sin límites · Puerto La Cruz`,
    ``,
    `*Cliente:* ${quote.clientName}${quote.clientCompany ? ` (${quote.clientCompany})` : ''}`,
    `*WhatsApp:* ${quote.clientWhatsapp}`,
    quote.clientEmail ? `*Email:* ${quote.clientEmail}` : null,
    ``,
    `*Especificación técnica:*`,
    `• Servicio: ${quote.productName}`,
    `• Línea: ${quote.categoryLabel}`,
    `• Material: ${quote.material}`,
    `• Acabado: ${quote.finish}`,
    `• Medidas / Formato: ${quote.dimensionsText}`,
    `• Cantidad: ${quote.quantity}`,
    `• Instalación en sitio: ${quote.requiresInstallation ? 'Sí (Puerto La Cruz / Anzoátegui)' : 'No (Retiro en taller)'}`,
    `• Tiempo estimado: ${quote.leadTime}`,
    `• Arte / Diseño: ${quote.artworkPending ? 'Pendiente por coordinar con taller' : quote.artworkFileName || 'Adjunto'}`,
    quote.previewPng
      ? `• Mockup 2D: Vista previa generada sobre plantilla "${quote.templateLabel || quote.productName}" (descargable para adjuntar en este chat)`
      : null,
    quote.technicalNotes ? `• Notas técnicas: ${quote.technicalNotes}` : null,
    quote.clientNotes ? `• Observaciones: ${quote.clientNotes}` : null,
    ``,
    `*Total referencial:* $${quote.estimatedTotalUsd.toLocaleString('en-US')} USD (validez 7 días · sujeto a verificación final en taller)`,
  ];

  return lines.filter((item) => item !== null).join('\n');
}

export function buildWhatsappUrl(quote: QuoteRecord): string {
  const text = encodeURIComponent(buildWhatsappProformaText(quote));
  return `https://wa.me/${BRAND.whatsappNumberE164}?text=${text}`;
}

export function buildWhatsappExecutiveText(quote: QuoteRecord): string {
  const lines = [
    `*SIN FRONTERAS PUBLICIDAD — PROFORMA ${quote.folio}*`,
    `Cliente: ${quote.clientName}${quote.clientCompany ? ` (${quote.clientCompany})` : ''}`,
    `Proyecto: ${quote.productName} (${quote.dimensionsText} · ${quote.quantity} u.)`,
    `Total ref.: $${quote.estimatedTotalUsd.toLocaleString('en-US')} USD`,
    ``,
    `Adjunto el documento PDF oficial (${quote.folio}-proforma.pdf) con la ficha técnica completa, vista previa 2D e instrucciones de producción.`,
  ];
  return lines.join('\n');
}

export function buildWhatsappExecutiveUrl(quote: QuoteRecord): string {
  const text = encodeURIComponent(buildWhatsappExecutiveText(quote));
  return `https://wa.me/${BRAND.whatsappNumberE164}?text=${text}`;
}

export function exportQuotesCsv(quotes: QuoteRecord[]): void {
  const headers = [
    'Folio',
    'Fecha',
    'Estado',
    'Cliente',
    'Empresa',
    'WhatsApp',
    'Email',
    'Linea',
    'Producto',
    'Material',
    'Acabado',
    'Medidas',
    'Cantidad',
    'Instalacion',
    'Tiempo_Estimado',
    'Total_Ref_USD',
    'Arte',
    'Notas_Internas',
  ];

  const escapeCsv = (val: string | number | boolean) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = quotes.map((q) => [
    q.folio,
    new Date(q.createdAt).toLocaleDateString('es-VE'),
    q.status,
    q.clientName,
    q.clientCompany,
    q.clientWhatsapp,
    q.clientEmail,
    q.categoryLabel,
    q.productName,
    q.material,
    q.finish,
    q.dimensionsText,
    q.quantity,
    q.requiresInstallation ? 'Si' : 'No',
    q.leadTime,
    q.estimatedTotalUsd,
    q.artworkPending ? 'Pendiente por coordinar' : q.artworkFileName,
    q.internalNotes,
  ]);

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `cotizaciones-sin-fronteras-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const QUOTE_STATUSES: QuoteStatus[] = [
  'Nueva',
  'En Revisión',
  'En Producción',
  'Entregada',
];
