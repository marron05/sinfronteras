import React from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { ASSETS, BRAND } from '../data/brand';
import { CATALOG_PRODUCTS, PROJECT_SHOWCASES, SERVICE_LINES } from '../data/catalog';
import { CatalogProduct, PageView, ServiceCategoryId } from '../types';
import { MediaFrame } from '../components/MediaFrame';

interface HomeViewProps {
  onNavigate: (view: PageView) => void;
  onSelectCategoryInCatalog: (categoryId: ServiceCategoryId) => void;
  onStartQuoteWithCategory: (categoryId: ServiceCategoryId) => void;
  onOpenProductModal: (product: CatalogProduct) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onSelectCategoryInCatalog,
  onStartQuoteWithCategory,
  onOpenProductModal,
}) => {
  const handleInspectLine = (categoryId: ServiceCategoryId) => {
    const firstMatch = CATALOG_PRODUCTS.find((p) => p.categoryId === categoryId);
    if (firstMatch) {
      onOpenProductModal(firstMatch);
    } else {
      onSelectCategoryInCatalog(categoryId);
    }
  };

  return (
    <div>
      {/* HERO SECTION — Dark industrial impact */}
      <section className="bg-[#0A0A0A] text-white">
        <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-12 sm:px-6 lg:pt-14 lg:pb-16">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left column */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-neutral-300 uppercase">
                <span className="text-[#E10600]">{BRAND.locationShort}</span>
                <span aria-hidden="true">·</span>
                <span>Producción + Instalación</span>
              </div>

              <h1
                className="mt-4 font-display font-extrabold tracking-tight text-white [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.35rem, 4.5vw, 3.9rem)', lineHeight: 1.05 }}
              >
                {BRAND.claim}{' '}
                <span className="text-neutral-300">Fabricamos e instalamos la presencia de tu marca.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300">
                <strong className="font-semibold text-white">{BRAND.subClaim}</strong> Taller de producción directa en Puerto La Cruz especializado en vallas, corpóreos iluminados, gigantografía, rotulación vehicular, láser CO2 y uniformes para todo Oriente.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-sm font-bold tracking-wide text-white uppercase transition-colors duration-150 hover:bg-[#C40500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
                >
                  <span>Cotizar proyecto</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-neutral-700 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-white hover:bg-white/5"
                >
                  Explorar catálogo
                </button>
              </div>
            </div>

            {/* Right column — Dominant architectural visual */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-lg border border-neutral-800 bg-[#141414]">
                <MediaFrame
                  src={ASSETS.heroFacade}
                  alt="Fachada comercial con letras corpóreas iluminadas fabricadas e instaladas"
                  schematicType="corporeo"
                  className="h-full w-full lg:min-h-[420px]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                  <div>
                    <p className="font-mono text-xs font-medium text-[#E10600]">
                      OBRA INSTALADA · FACHADAS Y CORPÓREOS
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      De la idea a la instalación en Anzoátegui
                    </p>
                  </div>
                  <img
                    src={BRAND.logoUrl}
                    alt="Sello Sin Fronteras"
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-white/25"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4-column industrial capability strip below split */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-neutral-800 pt-8 md:grid-cols-4">
            <div>
              <p className="font-display text-2xl font-extrabold text-white tabular-nums">9 líneas</p>
              <p className="mt-1 text-xs text-neutral-400">De producción directa en taller</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-white">Somos fabricantes</p>
              <p className="mt-1 text-xs text-neutral-400">Sin intermediarios en obra</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-white">Láser CO2 + LED</p>
              <p className="mt-1 text-xs text-neutral-400">Corte de precisión y metalmecánica</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-white">Oriente</p>
              <p className="mt-1 text-xs text-neutral-400">Puerto La Cruz, Barcelona y Anzoátegui</p>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCTION LINES SECTION */}
      <section className="bg-[#FAFAFA] py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
                Líneas de producción
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0A0A0A] sm:text-4xl">
                Todo lo que tu marca necesita en calle y local
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A0A0A] transition-colors hover:text-[#E10600] whitespace-nowrap shrink-0"
            >
              <span>Ver catálogo completo</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICE_LINES.map((line) => (
              <article
                key={line.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
              >
                <MediaFrame
                  src={line.image}
                  alt={line.name}
                  schematicType={line.schematicType}
                  label={line.materialsSummary}
                  className="aspect-[4/3] w-full"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#5C5C5C]">
                      <span className="font-mono font-bold text-[#E10600]">{line.index}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{line.leadTime}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[#0A0A0A]">
                      {line.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C5C5C]">
                      {line.shortDesc}
                    </p>
                    <p className="mt-3 font-mono text-xs text-neutral-500">
                      {line.materialsSummary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-neutral-100 pt-4">
                    <button
                      type="button"
                      onClick={() => handleInspectLine(line.id)}
                      className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-neutral-50"
                    >
                      Ver ficha
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartQuoteWithCategory(line.id)}
                      className="flex-1 rounded-md bg-[#E10600] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#C40500]"
                    >
                      Cotizar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INSTALLED WORK PROOF — Oriente */}
      <section className="border-t border-neutral-200 bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
              Obra entregada en Oriente
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0A0A0A] sm:text-4xl">
              Calidad que se ve a kilómetros
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5C5C5C]">
              Referencias de estilo de instalaciones exteriores, fachadas comerciales y proyectos ejecutados en Anzoátegui.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROJECT_SHOWCASES.map((project) => (
              <div
                key={project.id}
                className="grid overflow-hidden rounded-lg border border-neutral-200 bg-[#FAFAFA] sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <MediaFrame
                    src={project.image}
                    alt={`${project.client} — ${project.scope}`}
                    schematicType={project.schematicType}
                    className="aspect-[4/3] h-full w-full sm:aspect-auto"
                  />
                </div>
                <div className="flex flex-col justify-between p-5 sm:col-span-7">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#5C5C5C]">
                      <span>{project.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0A0A0A]">Obra referencial</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-extrabold text-[#0A0A0A]">
                      {project.client}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#E10600]">{project.scope}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5C5C5C]">
                      {project.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONVERSION BAND — Dark */}
      <section className="border-t border-neutral-800 bg-[#0A0A0A] py-14 text-white lg:py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
              {BRAND.tagline}
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
              Cotiza tu aviso, valla o dotación en 4 pasos y recibe tu proforma SF-2026 al instante.
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-300">
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#E10600]" />
                <span>Folio consecutivo automático</span>
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#E10600]" />
                <span>Envío directo a WhatsApp</span>
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#E10600]" />
                <span>Taller en Av. Municipal, Puerto La Cruz</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-sm font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#C40500]"
            >
              <span>Abrir cotizador guiado</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('workshop')}
              className="inline-flex min-h-[46px] items-center justify-center rounded-md border border-neutral-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/5"
            >
              Ver sede / taller
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
