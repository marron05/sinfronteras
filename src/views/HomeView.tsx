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

  const [flagshipLine, ...secondaryLines] = SERVICE_LINES;

  return (
    <div>
      {/* HERO SECTION — Deep industrial black + dominant installed facade visual */}
      <section className="bg-sf-grid-dark text-white">
        <div className="mx-auto max-w-[1200px] px-4 pt-8 pb-10 sm:px-6 lg:pt-12 lg:pb-14">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-8">
            {/* Left typographic centerpiece */}
            <div className="flex flex-col justify-between py-2 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-neutral-400 uppercase">
                  <span className="text-[#E10600]">{BRAND.locationShort}</span>
                  <span aria-hidden="true">/</span>
                  <span>Producción + Instalación</span>
                </div>

                <h1
                  className="mt-5 font-display font-black tracking-[-0.035em] text-white [text-wrap:balance]"
                  style={{ fontSize: 'clamp(2.65rem, 4.7vw, 4.15rem)', lineHeight: 0.98 }}
                >
                  <span className="block uppercase">
                    Publicidad<br />sin límites<span className="text-[#E10600]">.</span>
                  </span>
                </h1>

                <p className="mt-4 font-display text-lg font-bold tracking-tight text-neutral-200 sm:text-xl">
                  Fabricamos e instalamos la presencia de tu marca en calle y fachada.
                </p>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-400">
                  <strong className="font-semibold text-white">{BRAND.subClaim}</strong> Vallas estructurales, corpóreos galvanizados LED, gigantografía, rotulación de flotas, láser CO2 y uniformes desde nuestra planta en Puerto La Cruz.
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="sf-interactive inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:bg-[#C40500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
                >
                  <span>Cotizar proyecto</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="sf-interactive inline-flex min-h-[48px] items-center justify-center rounded-md border border-neutral-700 bg-transparent px-5 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:border-white hover:bg-white/5"
                >
                  Explorar catálogo
                </button>
              </div>
            </div>

            {/* Right column — Dominant architectural visual */}
            <div className="lg:col-span-7">
              <div className="group relative h-full min-h-[300px] overflow-hidden rounded-lg border border-neutral-800 bg-[#111111] lg:min-h-[480px]">
                <MediaFrame
                  src={ASSETS.heroFacade}
                  alt="Fachada comercial con letras corpóreas iluminadas fabricadas e instaladas"
                  schematicType="corporeo"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                {/* Top technical registration line */}
                <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-neutral-300 uppercase">
                  <span className="bg-black/75 px-2.5 py-1 backdrop-blur-xs">
                    Obra instalada · Fachadas y corpóreos
                  </span>
                  <span className="hidden bg-black/75 px-2.5 py-1 text-white backdrop-blur-xs sm:inline">
                    Galvanizado + LED IP65
                  </span>
                </div>

                {/* Bottom integrated obra overlay */}
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
                      De la idea a la instalación
                    </p>
                    <p className="mt-1 font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                      Fabricación propia en Av. Municipal · Anzoátegui
                    </p>
                  </div>
                  <img
                    src={BRAND.logoUrl}
                    alt="Sello Sin Fronteras"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-white/30"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Asymmetric Workshop Telemetry Strip (NOT 4 equal boxes) */}
          <div className="mt-10 flex flex-col justify-between gap-6 border-t border-neutral-800 pt-7 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 bg-[#E10600]" aria-hidden="true" />
              <div>
                <p className="font-display text-sm font-black tracking-wider text-white uppercase">
                  {BRAND.subClaim}
                </p>
                <p className="text-xs text-neutral-400">
                  Planta metalmecánica, impresión y láser sin intermediarios
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 divide-y divide-neutral-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="pt-3 sm:px-6 sm:pt-0">
                <p className="font-mono text-[11px] tracking-wider text-neutral-400 uppercase">
                  Capacidad
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-white tabular-nums">
                  9 líneas en taller
                </p>
              </div>
              <div className="pt-3 sm:px-6 sm:pt-0">
                <p className="font-mono text-[11px] tracking-wider text-neutral-400 uppercase">
                  Equipamiento
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-white">
                  Láser CO2 · Gran formato
                </p>
              </div>
              <div className="pt-3 sm:pl-6 sm:pt-0">
                <p className="font-mono text-[11px] tracking-wider text-neutral-400 uppercase">
                  Despliegue
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-white">
                  Todo Anzoátegui y Oriente
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCTION LINES SECTION — Asymmetric Bento + Image-First Cards */}
      <section className="bg-sf-grid-light py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          {/* Intentional technical section header */}
          <div className="flex flex-col gap-4 border-b border-neutral-300 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#E10600] uppercase">
                01 — Líneas de producción
              </p>
              <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.025em] text-[#0A0A0A] sm:text-4xl [text-wrap:balance]">
                Obra exterior, fachada y marca corporativa
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="sf-interactive inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:text-[#E10600] whitespace-nowrap shrink-0"
            >
              <span>Ver catálogo completo</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          {/* Asymmetric Grid: 1 Flagship Horizontal Feature + 8 Image-First Cards */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Flagship Featured Card spanning 2 columns on md+ */}
            {flagshipLine && (
              <article className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-lg md:col-span-2 lg:grid lg:grid-cols-12">
                <div className="overflow-hidden lg:col-span-7">
                  <MediaFrame
                    src={flagshipLine.image}
                    alt={flagshipLine.name}
                    schematicType={flagshipLine.schematicType}
                    label={flagshipLine.materialsSummary}
                    className="aspect-[16/10] h-full w-full lg:aspect-auto"
                    imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                      <span className="font-bold text-[#E10600]">
                        {flagshipLine.index} · LÍNEA PRINCIPAL
                      </span>
                      <span className="text-[#5C5C5C] tabular-nums">
                        {flagshipLine.leadTime}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-display text-2xl font-black tracking-tight text-[#0A0A0A]">
                      {flagshipLine.name}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#5C5C5C]">
                      {flagshipLine.shortDesc}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {flagshipLine.materialsSummary.split(' · ').map((mat) => (
                        <span
                          key={mat}
                          className="rounded-[3px] bg-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white uppercase"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-2.5 border-t border-neutral-100 pt-4">
                    <button
                      type="button"
                      onClick={() => handleInspectLine(flagshipLine.id)}
                      className="sf-interactive flex-1 rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                    >
                      Ver ficha
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartQuoteWithCategory(flagshipLine.id)}
                      className="sf-interactive flex-1 rounded-md bg-[#E10600] px-3.5 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
                    >
                      Cotizar
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Image-First Cards (tighter copy, detail in Ficha) */}
            {secondaryLines.map((line) => (
              <article
                key={line.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-lg"
              >
                <div className="overflow-hidden">
                  <MediaFrame
                    src={line.image}
                    alt={line.name}
                    schematicType={line.schematicType}
                    label={line.materialsSummary}
                    className="aspect-[16/10] w-full"
                    imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5C5C]">
                      <span className="font-bold text-[#E10600]">{line.index}</span>
                      <span className="tabular-nums">{line.leadTime}</span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-extrabold tracking-tight text-[#0A0A0A]">
                      {line.name}
                    </h3>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {line.materialsSummary.split(' · ').slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-[3px] border border-neutral-200 bg-[#F5F5F5] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#0A0A0A] uppercase"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-neutral-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleInspectLine(line.id)}
                      className="sf-interactive flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                    >
                      Ver ficha
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartQuoteWithCategory(line.id)}
                      className="sf-interactive inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#0A0A0A] px-3 py-2 text-xs font-bold tracking-wider text-white uppercase group-hover:bg-[#E10600]"
                    >
                      <span>Cotizar</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INSTALLED WORK PROOF — Oriente (Airy contrast section) */}
      <section className="border-t border-neutral-200 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#E10600] uppercase">
                02 — Obra entregada en Oriente
              </p>
              <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.025em] text-[#0A0A0A] sm:text-4xl">
                Calidad que se ve a kilómetros
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[#5C5C5C]">
              Referencias de estilo de instalaciones exteriores, fachadas comerciales y montajes ejecutados en Anzoátegui.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PROJECT_SHOWCASES.map((project, idx) => (
              <div
                key={project.id}
                className="group grid overflow-hidden rounded-lg border border-neutral-200 bg-[#FAFAFA] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:grid-cols-12"
              >
                <div className="overflow-hidden sm:col-span-6">
                  <MediaFrame
                    src={project.image}
                    alt={`${project.client} — ${project.scope}`}
                    schematicType={project.schematicType}
                    className="aspect-[4/3] h-full w-full sm:aspect-auto"
                    imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-col justify-between p-5 sm:col-span-6 sm:p-6">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#5C5C5C] uppercase">
                      <span className="font-bold text-[#0A0A0A]">0{idx + 1}</span>
                      <span aria-hidden="true">/</span>
                      <span>{project.location}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-black tracking-tight text-[#0A0A0A]">
                      {project.client}
                    </h3>
                    <p className="mt-1 text-xs font-bold text-[#E10600]">{project.scope}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[#5C5C5C]">
                      {project.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONVERSION BAND — Dark industrial blueprint */}
      <section className="bg-sf-grid-dark border-t border-neutral-800 py-14 text-white lg:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#E10600] uppercase">
              {BRAND.tagline}
            </p>
            <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.03em] text-white sm:text-4xl [text-wrap:balance]">
              Cotiza tu aviso, valla o dotación en 4 pasos y recibe tu proforma SF-2026 al instante.
            </h2>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-300">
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
              className="sf-interactive inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:bg-[#C40500]"
            >
              <span>Abrir cotizador guiado</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('workshop')}
              className="sf-interactive inline-flex min-h-[48px] items-center justify-center rounded-md border border-neutral-700 px-5 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:border-white hover:bg-white/5"
            >
              Ver sede / taller
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
