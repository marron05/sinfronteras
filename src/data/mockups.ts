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
    templates: [VALLA_CARRETERA],
  },
  {
    productId: 'lona-banner-gran-formato',
    templates: [VALLA_CARRETERA, FACHADA_DIA],
  },
  {
    productId: 'vinil-microperforado-vitrina',
    templates: [
      {
        ...FACHADA_DIA,
        id: 'vitrina-dia',
        label: 'Vitrina comercial de día',
        artZone: { x: 24, y: 51, width: 52, height: 24 },
        notes: 'Zona de cristales y vidrieras frontales del local',
      },
      FACHADA_NOCHE,
    ],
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
    templates: [FACHADA_DIA, VALLA_CARRETERA],
  },
  {
    productId: 'paquete-remodelacion-fachada',
    templates: [FACHADA_NOCHE, FACHADA_DIA],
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

  return (
    spec.templates.find((t) => t.id === currentTemplateId) || spec.templates[0]
  );
}
