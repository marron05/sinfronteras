export type PageView = 'home' | 'catalog' | 'workshop' | 'quote' | 'admin';

export type ServiceCategoryId =
  | 'vallas'
  | 'gigantografia'
  | 'corporeos'
  | 'rotulacion'
  | 'uniformes'
  | 'sublimacion-dtf'
  | 'laser-co2'
  | 'senaletica-pop'
  | 'remodelacion';

export type CatalogUsageGroup =
  | 'all'
  | 'exterior'
  | 'gran-formato'
  | 'vehicular'
  | 'textil'
  | 'laser-pop';

export type QuoteStatus =
  | 'Nueva'
  | 'En Revisión'
  | 'En Producción'
  | 'Entregada';

export type SchematicType =
  | 'corporeo'
  | 'valla'
  | 'gigantografia'
  | 'rotulacion'
  | 'uniformes'
  | 'dtf'
  | 'laser'
  | 'senaletica'
  | 'remodelacion';

export interface ServiceLine {
  id: ServiceCategoryId;
  index: string;
  name: string;
  shortDesc: string;
  materialsSummary: string;
  leadTime: string;
  image?: string;
  schematicType: SchematicType;
  featured?: boolean;
}

export interface DimensionConfig {
  mode: 'area_m' | 'area_cm' | 'units_textile' | 'linear_m' | 'package';
  unitLabel: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth?: number;
  maxWidth?: number;
}

export interface CatalogProduct {
  id: string;
  categoryId: ServiceCategoryId;
  categoryLabel: string;
  usageGroup: Exclude<CatalogUsageGroup, 'all'>;
  name: string;
  shortDesc: string;
  description: string;
  usageContext: string;
  thicknessOrSpec: string;
  resistanceRating: string;
  priceRangeNote: string;
  image?: string;
  schematicType: SchematicType;
  materials: string[];
  finishes: string[];
  leadTime: string;
  basePriceUsd: number;
  priceUnitLabel: string;
  installAvailable: boolean;
  installCostUsd: number;
  dimensionConfig: DimensionConfig;
}

export type MockupFitMode = 'contain' | 'width' | 'height';

export interface ArtZonePercent {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MockupTransform {
  scale: number;
  x: number;
  y: number;
  rotation: number;
}

export interface MockupTemplateVariant {
  id: string;
  label: string;
  image: string;
  artZone: ArtZonePercent;
  defaultFit: MockupFitMode;
  notes: string;
  surfaceMode?: 'standard' | 'illuminated-night' | 'acrylic-etched';
}

export interface ProductMockupSpec {
  productId: string;
  templates: MockupTemplateVariant[];
}

export interface QuoteDraft {
  categoryId: ServiceCategoryId;
  productId: string;
  material: string;
  finish: string;
  width: number;
  height: number;
  quantity: number;
  requiresInstallation: boolean;
  artworkPending: boolean;
  artworkFileName: string;
  artworkFileSize: string;
  artworkDataUrl: string;
  templateId: string;
  mockupTransform: MockupTransform;
  previewPng: string;
  technicalNotes: string;
  clientName: string;
  clientCompany: string;
  clientWhatsapp: string;
  clientEmail: string;
  clientNotes: string;
  reopenedFromFolio?: string;
}

export interface StatusHistoryEntry {
  status: QuoteStatus;
  timestamp: string;
  note?: string;
}

export interface QuoteRecord {
  id: string;
  folio: string;
  createdAt: string;
  status: QuoteStatus;
  categoryId: ServiceCategoryId;
  categoryLabel: string;
  productId: string;
  productName: string;
  material: string;
  finish: string;
  width?: number;
  height?: number;
  dimensionsText: string;
  quantity: number;
  requiresInstallation: boolean;
  leadTime: string;
  estimatedTotalUsd: number;
  artworkPending: boolean;
  artworkFileName: string;
  artworkFileSize: string;
  artworkDataUrl?: string;
  templateId?: string;
  templateLabel?: string;
  mockupTransform?: MockupTransform;
  previewPng?: string;
  technicalNotes: string;
  clientName: string;
  clientCompany: string;
  clientWhatsapp: string;
  clientEmail: string;
  clientNotes: string;
  internalNotes: string;
  history: StatusHistoryEntry[];
}

export interface ProjectShowcase {
  id: string;
  client: string;
  lineLabel: string;
  scope: string;
  location: string;
  detail: string;
  image?: string;
  schematicType: SchematicType;
}
