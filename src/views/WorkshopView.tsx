import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Copy,
  Instagram,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { ASSETS, BRAND } from '../data/brand';
import { PageView } from '../types';
import { MediaFrame } from '../components/MediaFrame';

interface WorkshopViewProps {
  onNavigate: (view: PageView) => void;
}

const CAPABILITIES = [
  {
    code: '01',
    title: 'Láser CO2 Industrial',
    desc: 'Corte milimétrico y grabado en acrílico cast, MDF, gravoply y piezas especiales para corpóreos, señalética y trofeos.',
  },
  {
    code: '02',
    title: 'Impresión Gran Formato & DTF',
    desc: 'Plotters de alta definición para lonas, microperforados, vinilos vehiculares y transferencia textil DTF.',
  },
  {
    code: '03',
    title: 'Metalmecánica y Corpóreos',
    desc: 'Fabricación de bastidores para vallas, letras en hierro galvanizado, cajas de luz LED y fachadas en Alucobond.',
  },
  {
    code: '04',
    title: 'Instalación y Remodelación',
    desc: 'Cuadrillas propias para montaje en altura, rotulación de flotas y remodelación integral de frentes comerciales.',
  },
];

const GALLERY_ITEMS = [
  {
    src: ASSETS.sedeTaller,
    alt: 'Área de producción e impresión en taller Sin Fronteras',
    caption: 'Planta de fabricación y ensamble',
    type: 'remodelacion' as const,
  },
  {
    src: ASSETS.heroFacade,
    alt: 'Fachada con letras corpóreas iluminadas',
    caption: 'Fachada comercial + corpóreos LED',
    type: 'corporeo' as const,
  },
  {
    src: ASSETS.vallasExterior,
    alt: 'Valla publicitaria exterior instalada',
    caption: 'Valla estructural de gran formato',
    type: 'valla' as const,
  },
  {
    src: ASSETS.laserTaller,
    alt: 'Máquina de corte láser CO2 en operación',
    caption: 'Corte de precisión Láser CO2',
    type: 'laser' as const,
  },
  {
    src: ASSETS.gigantografiaRotulacion,
    alt: 'Rotulación de unidad comercial e impresión gran formato',
    caption: 'Rotulación de flota y plotter',
    type: 'rotulacion' as const,
  },
  {
    src: ASSETS.uniformesDtf,
    alt: 'Uniformes corporativos y prensa DTF',
    caption: 'Uniformes, chemises y DTF textil',
    type: 'uniformes' as const,
  },
];

export const WorkshopView: React.FC<WorkshopViewProps> = ({ onNavigate }) => {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div>
      {/* Dark Workshop Intro */}
      <section className="bg-sf-grid-dark py-12 text-white lg:py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#E10600] uppercase">
                Sede principal · Puerto La Cruz
              </p>
              <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.03em] text-white sm:text-5xl [text-wrap:balance]">
                Sin Fronteras en Puerto La Cruz
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Nuestro taller de fabricación e instalación atiende directamente en la Avenida Municipal. Aquí producimos desde vallas de carretera hasta corpóreos iluminados, láser CO2 y uniformes sin intermediarios.
              </p>

              <div className="mt-6 space-y-3 border-t border-neutral-800 pt-6 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" />
                  <div>
                    <p className="font-semibold text-white">{BRAND.address}</p>
                    <p className="text-xs text-neutral-400">
                      Cobertura: {BRAND.coverage}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" />
                  <p className="text-neutral-300">{BRAND.schedulePlaceholder}</p>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" />
                  <div>
                    <p className="font-mono font-semibold text-white">
                      WhatsApp: {BRAND.whatsappDisplay}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {BRAND.whatsappPlaceholderNote}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Instagram className="h-4 w-4 shrink-0 text-[#E10600]" />
                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-white transition-colors hover:text-[#E10600]"
                  >
                    <span>{BRAND.instagramHandle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={BRAND.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E10600] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#C40500]"
                >
                  <span>Cómo llegar en Google Maps</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-neutral-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white"
                >
                  <Copy className="h-4 w-4" />
                  <span>{copiedAddress ? 'Dirección copiada' : 'Copiar dirección'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-lg border border-neutral-800">
                <MediaFrame
                  src={ASSETS.sedeTaller}
                  alt="Taller de fabricación Sin Fronteras Publicidad en Puerto La Cruz"
                  schematicType="remodelacion"
                  className="h-full w-full lg:min-h-[400px]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-neutral-200">
                  <span className="font-mono font-semibold">AV. MUNICIPAL · PUERTO LA CRUZ</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-[#E10600]" />
                    Producción propia
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="bg-[#FAFAFA] py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
              Capacidad instalada
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0A0A0A]">
              Equipamiento propio para entregar sin excusas
            </h2>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.code}
                className="rounded-lg border border-neutral-200 bg-white p-5"
              >
                <span className="font-mono text-xs font-bold text-[#E10600]">
                  {cap.code}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-[#0A0A0A]">
                  {cap.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5C5C]">
                  {cap.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery of installed works & workshop */}
      <section className="border-t border-neutral-200 bg-white py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
                Galería de taller y obra
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0A0A0A]">
                De la mesa de corte a la fachada final
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E10600] px-5 py-2.5 text-xs font-bold text-white uppercase transition-colors hover:bg-[#C40500] shrink-0"
            >
              <span>Cotizar visita o proyecto</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY_ITEMS.map((item) => (
              <figure
                key={item.caption}
                className="overflow-hidden rounded-lg border border-neutral-200 bg-[#FAFAFA]"
              >
                <MediaFrame
                  src={item.src}
                  alt={item.alt}
                  schematicType={item.type}
                  className="aspect-[4/3] w-full"
                />
                <figcaption className="px-4 py-3 text-xs font-semibold text-[#0A0A0A]">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
