const env = import.meta.env;

export const BRAND = {
  name: 'Sin Fronteras Publicidad',
  shortName: 'SIN FRONTERAS',
  legalName: 'SIN FRONTERAS PUBLICIDAD PLC, C.A.',
  claim: 'Publicidad sin límites.',
  subClaim: 'Somos fabricantes.',
  tagline: 'De la idea a la instalación.',
  logoUrl: '/images/sinfronteras-logo.jpg',
  folioPrefix: env.VITE_FOLIO_PREFIX || 'SF-2026-',
  locationShort: 'Puerto La Cruz · Av. Municipal',
  address:
    'Av. Municipal, al lado del periódico El Tiempo, Puerto La Cruz, Edo. Anzoátegui, Venezuela.',
  coverage: 'Puerto La Cruz, Barcelona, todo Anzoátegui y Oriente del país.',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Avenida+Municipal+El+Tiempo+Puerto+La+Cruz+Anzoategui',
  instagramHandle: env.VITE_INSTAGRAM_HANDLE || '@sinfronteraspublicidad',
  instagramUrl:
    env.VITE_INSTAGRAM_URL || 'https://www.instagram.com/sinfronteraspublicidad/',
  whatsappDisplay: env.VITE_WHATSAPP_DISPLAY || '0424-800.98.60',
  whatsappNumberE164: env.VITE_WHATSAPP_NUMBER || '584248009860',
  whatsappPlaceholderNote: 'Número referencial · confirmar vigencia con el cliente',
  schedulePlaceholder:
    'Lunes a Viernes 8:00 a.m. – 5:00 p.m. · Sábados 8:30 a.m. – 1:00 p.m. (Por confirmar)',
  rifPlaceholder: env.VITE_COMPANY_RIF || 'J-XXXXXXXX-X (Por confirmar)',
} as const;

export const ASSETS = {
  heroFacade: '/images/hero-corporeos-fachada.jpg',
  vallasExterior: '/images/linea-vallas-exterior.jpg',
  laserTaller: '/images/linea-laser-taller.jpg',
  gigantografiaRotulacion: '/images/linea-gigantografia-rotulacion.jpg',
  uniformesDtf: '/images/linea-uniformes-dtf.jpg',
  sedeTaller: '/images/sede-taller-interior.jpg',
} as const;
