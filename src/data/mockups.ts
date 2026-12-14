import { MockupTemplateVariant, MockupTransform, ProductMockupSpec } from '../types';

export const DEFAULT_MOCKUP_TRANSFORM: MockupTransform = {
  scale: 1,
  x: 0,
  y: 0,
  rotation: 0,
};

const FACHADA_NOCHE: MockupTemplateVariant = {
  id: 'fachada-noche',
  label: 'Fachada nocturna (LED)',
  image: '/mockups/mockup-corporeo-noche.jpg',
  artZone: { x: 37, y: 36, width: 45, height: 14 },
  defaultFit: 'contain',
  notes: 'Franja principal del aviso corpóreo sobre fachada oscura',
  surfaceMode: 'illuminated-night',
};

const FACHADA_DIA: MockupTemplateVariant = {
  id: 'fachada-dia',
  label: 'Fachada de día',
  image: '/mockups/mockup-corporeo-dia.jpg',
  artZone: { x: 24, y: 27, width: 52, height: 15 },
  defaultFit: 'contain',
  notes: 'Cenefa frontal de fachada comercial a plena luz del día',
  surfaceMode: 'standard',
};

const CHEMISE_PECHO_IZQ: MockupTemplateVariant = {
  id: 'chemise-pecho-izq',
  label: 'Pecho izquierdo (emblema)',
  image: '/mockups/mockup-chemise-frente.jpg',
  artZone: { x: 52, y: 27, width: 12, height: 13 },
  defaultFit: 'contain',
  notes: 'Zona de emblema corporativo en pecho izquierdo',
  surfaceMode: 'standard',
};

const CHEMISE_PECHO_CENTRO: MockupTemplateVariant = {
  id: 'chemise-pecho-centro',
  label: 'Frente completo (DTF)',
  image: '/mockups/mockup-chemise-frente.jpg',
  artZone: { x: 37, y: 29, width: 26, height: 24 },
  defaultFit: 'contain',
  notes: 'Zona frontal centrada para estampado DTF o sublimación',
  surfaceMode: 'standard',
};

const VALLA_CARRETERA: MockupTemplateVariant = {
  id: 'valla-carretera',
  label: 'Valla en vía principal',
  image: '/mockups/mockup-valla-exterior.jpg',
  artZone: { x: 23, y: 22, width: 52, height: 26 },
  defaultFit: 'contain',
  notes: 'Cara frontal completa de lona tensada sobre bastidor',
  surfaceMode: 'standard',
};

const LONA_BASTIDOR: MockupTemplateVariant = {
  id: 'lona-bastidor',
  label: 'Lona tensada en bastidor',
  image: '/mockups/mockup-lona-gran-formato.jpg',
  artZone: { x: 23, y: 25, width: 54, height: 45 },
  defaultFit: 'contain',
  notes: 'Área útil interior de lona tensada dentro del perímetro de ojales',
  surfaceMode: 'standard',
};

const VITRINA_COMERCIAL: MockupTemplateVariant = {
  id: 'vitrina-comercial',
  label: 'Vitrina comercial de cristal',
  image: '/mockups/mockup-vitrina-comercial.jpg',
  artZone: { x: 22, y: 27, width: 56, height: 42 },
  defaultFit: 'contain',
  notes: 'Paños frontales de vidrio para vinil microperforado o esmerilado',
  surfaceMode: 'standard',
};

const BANDEROLA_EXTERIOR: MockupTemplateVariant = {
  id: 'banderola-exterior',
  label: 'Banderola metálica a pared',
  image: '/mockups/mockup-banderola-exterior.jpg',
  artZone: { x: 31, y: 33, width: 37, height: 32 },
  defaultFit: 'contain',
  notes: 'Cara visible de banderola exterior con anclaje metálico',
  surfaceMode: 'standard',
};

const VAN_LATERAL: MockupTemplateVariant = {
  id: 'van-lateral',
  label: 'Lateral de unidad',
  image: '/mockups/mockup-van-lateral.jpg',
  artZone: { x: 43, y: 36, width: 42, height: 21 },
  defaultFit: 'contain',
  notes: 'Panel lateral de carga limpio para rotulación vehicular',
  surfaceMode: 'standard',
};

const PLACA_ACRILICO: MockupTemplateVariant = {
  id: 'placa-acrilico',
  label: 'Acrílico cristal frontal',
  image: '/mockups/mockup-placa-acrilico.jpg',
  artZone: { x: 35, y: 23, width: 31, height: 50 },
  defaultFit: 'contain',
  notes: 'Área grabable o impresa UV sobre acrílico cristal',
  surfaceMode: 'acrylic-etched',
};

export const PRODUCT_MOCKUP_SPECS: ProductMockupSpec[] = [
  {
    productId: 'corporeo-galvanizado-led',
    templates: [FACHADA_NOCHE, FACHADA_DIA],
  },
  {
    productId: 'corporeo-acrilico-3d',
    templates: [FACHADA_DIA, FACHADA_NOCHE, PLACA_ACRILICO],
  },
  {
    productId: 'valla-estructural-carretera',
    templates: [VALLA_CARRETERA],
  },
  {
    productId: 'cambio-lona-valla',
    templates: [VALLA_CARRETERA, LONA_BASTIDOR],
  },
  {
    productId: 'lona-banner-gran-formato',
    templates: [LONA_BASTIDOR, VALLA_CARRETERA],
  },
  {
    productId: 'vinil-microperforado-vitrina',
    templates: [VITRINA_COMERCIAL, FACHADA_DIA],
  },
  {
    productId: 'rotulacion-vehicular-flota',
    templates: [VAN_LATERAL],
  },
  {
    productId: 'chemises-corporativas',
    templates: [CHEMISE_PECHO_IZQ, CHEMISE_PECHO_CENTRO],
  },
  {
    productId: 'impresion-dtf-metro',
    templates: [CHEMISE_PECHO_CENTRO, CHEMISE_PECHO_IZQ],
  },
  {
    productId: 'corte-grabado-laser-co2',
    templates: [PLACA_ACRILICO, FACHADA_DIA],
  },
  {
    productId: 'trofeos-acrilico-pop',
    templates: [PLACA_ACRILICO],
  },
  {
    productId: 'banderolas-bastidores-metalicos',
    templates: [BANDEROLA_EXTERIOR, LONA_BASTIDOR],
  },
  {
    productId: 'paquete-remodelacion-fachada',
    templates: [FACHADA_NOCHE, FACHADA_DIA, VITRINA_COMERCIAL],
  },
];

export function getMockupSpecForProduct(productId: string): ProductMockupSpec {
  return (
    PRODUCT_MOCKUP_SPECS.find((spec) => spec.productId === productId) || {
      productId,
      templates: [FACHADA_NOCHE],
    }
  );
}

export function resolveTemplateForFinish(
  productId: string,
  finish: string,
  currentTemplateId?: string
): MockupTemplateVariant {
  const spec = getMockupSpecForProduct(productId);
  const lower = finish.toLowerCase();

  if (lower.includes('sin iluminación') || lower.includes('mate')) {
    const day = spec.templates.find((t) => t.id.includes('dia'));
    if (day) return day;
  }
  if (lower.includes('led') || lower.includes('luminosa') || lower.includes('halo')) {
    const night = spec.templates.find((t) => t.id.includes('noche'));
    if (night) return night;
  }
  if (lower.includes('bordado')) {
    const chest = spec.templates.find((t) => t.id === 'chemise-pecho-izq');
    if (chest) return chest;
  }
  if (lower.includes('full')) {
    const full = spec.templates.find((t) => t.id === 'chemise-pecho-centro');
    if (full) return full;
  }
  if (lower.includes('banderola')) {
    const blade = spec.templates.find((t) => t.id === 'banderola-exterior');
    if (blade) return blade;
  }
  if (lower.includes('bastidor')) {
    const banner = spec.templates.find((t) => t.id === 'lona-bastidor');
    if (banner) return banner;
  }
  if (lower.includes('vidriera') || lower.includes('vitrina')) {
    const vitrina = spec.templates.find((t) => t.id === 'vitrina-comercial');
    if (vitrina) return vitrina;
  }

  return (
    spec.templates.find((t) => t.id === currentTemplateId) || spec.templates[0]
  );
}
