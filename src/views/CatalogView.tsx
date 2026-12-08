import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATALOG_PRODUCTS, SERVICE_LINES } from '../data/catalog';
import { CatalogProduct, ServiceCategoryId } from '../types';
import { MediaFrame } from '../components/MediaFrame';

interface CatalogViewProps {
  selectedCategory: ServiceCategoryId | 'all';
  onSelectCategory: (category: ServiceCategoryId | 'all') => void;
  onOpenProductModal: (product: CatalogProduct) => void;
  onStartQuoteProduct: (product: CatalogProduct) => void;
  onGoToQuoteBlank: () => void;
}

function getTechHighlight(product: CatalogProduct): string {
  const mat = product.materials[0]?.split('+')[0]?.trim() || product.categoryLabel;
  const fin = product.finishes[0]?.split('(')[0]?.trim() || '';
  return fin ? `${mat} · ${fin}` : mat;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  selectedCategory,
  onSelectCategory,
  onOpenProductModal,
  onStartQuoteProduct,
  onGoToQuoteBlank,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((product) => {
      const matchesCat =
        selectedCategory === 'all' || product.categoryId === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q) ||
        product.materials.some((m) => m.toLowerCase().includes(q)) ||
        product.finishes.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    setSearchQuery('');
    onSelectCategory('all');
  };

  const showFeaturedLayout =
    selectedCategory === 'all' && !searchQuery.trim() && filteredProducts.length > 1;
  const featuredProduct = showFeaturedLayout ? filteredProducts[0] : null;
  const regularProducts = showFeaturedLayout ? filteredProducts.slice(1) : filteredProducts;

  return (
    <section className="bg-sf-grid-light min-h-[75vh] py-10 lg:py-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Top bar */}
        <div className="flex flex-col gap-6 border-b border-neutral-300 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#E10600] uppercase">
              Catálogo de taller · Puerto La Cruz
            </p>
            <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
              Catálogo & Servicios de Fabricación
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5C5C5C]">
              Soluciones de fabricación propia con entrega en taller o instalación en sitio. Revisa la ficha técnica o cotiza directamente.
            </p>
          </div>

          {/* Search box */}
          <div className="w-full lg:w-80">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar servicio, material o producto
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="catalog-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar vallas, acrílico, LED, DTF..."
                className="h-11 w-full rounded-md border border-neutral-300 bg-white pr-10 pl-10 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:border-[#0A0A0A] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-neutral-400 hover:text-[#0A0A0A]"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-6 flex items-center gap-2 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Filtrar por línea de servicio"
        >
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`sf-interactive rounded-md px-3.5 py-2 text-xs font-bold tracking-wide whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#0A0A0A] text-white'
                : 'border border-neutral-200 bg-white text-[#5C5C5C] hover:border-neutral-400 hover:text-[#0A0A0A]'
            }`}
          >
            Todas las líneas ({CATALOG_PRODUCTS.length})
          </button>
          {SERVICE_LINES.map((line) => {
            const isSelected = selectedCategory === line.id;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() => onSelectCategory(line.id)}
                className={`sf-interactive rounded-md px-3.5 py-2 text-xs font-bold tracking-wide whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#E10600] text-white'
                    : 'border border-neutral-200 bg-white text-[#5C5C5C] hover:border-neutral-400 hover:text-[#0A0A0A]'
                }`}
              >
                {line.name}
              </button>
            );
          })}
        </div>

        {/* Results count line */}
        <div className="mt-4 flex items-center justify-between text-xs text-[#5C5C5C]">
          <span className="font-mono uppercase tracking-wider tabular-nums">
            {filteredProducts.length} de {CATALOG_PRODUCTS.length} soluciones fabricables
          </span>
          {(selectedCategory !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-mono text-xs font-bold uppercase tracking-wider text-[#E10600] hover:underline"
            >
              Restablecer filtros
            </button>
          )}
        </div>

        {/* Product Grid OR Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Featured Lead Product Card */}
            {featuredProduct && (
              <article className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-lg md:col-span-2 lg:grid lg:grid-cols-12">
                <div className="overflow-hidden lg:col-span-7">
                  <MediaFrame
                    src={featuredProduct.image}
                    alt={featuredProduct.name}
                    schematicType={featuredProduct.schematicType}
                    label={featuredProduct.categoryLabel}
                    className="aspect-[16/10] h-full w-full lg:aspect-auto"
                    imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                      <span className="font-bold text-[#E10600]">DESTACADO EN TALLER</span>
                      <span className="text-[#5C5C5C] tabular-nums">
                        {featuredProduct.leadTime}
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-2xl font-black tracking-tight text-[#0A0A0A]">
                      {featuredProduct.name}
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-[#5C5C5C]">
                      {featuredProduct.shortDesc}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      <span className="rounded-[3px] bg-[#0A0A0A] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                        Galvanizado cal. 20
                      </span>
                      <span className="rounded-[3px] bg-[#E10600] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                        LED IP65
                      </span>
                      <span className="rounded-[3px] border border-neutral-200 bg-[#F5F5F5] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                        Instalación en obra
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-neutral-100 pt-4">
                    <p className="font-mono text-sm font-bold text-[#0A0A0A] tabular-nums">
                      {featuredProduct.priceUnitLabel}
                    </p>
                    <div className="mt-3 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenProductModal(featuredProduct)}
                        className="sf-interactive flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                      >
                        Ver ficha
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartQuoteProduct(featuredProduct)}
                        className="sf-interactive inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#E10600] px-3 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
                      >
                        <span>Cotizar</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Image-First Product Cards */}
            {regularProducts.map((product) => (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-lg"
              >
                <div className="relative overflow-hidden">
                  <MediaFrame
                    src={product.image}
                    alt={product.name}
                    schematicType={product.schematicType}
                    label={product.categoryLabel}
                    className="aspect-[16/10] w-full"
                    imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5C5C]">
                      <span className="font-bold text-[#0A0A0A]">{product.categoryLabel}</span>
                      <span className="tabular-nums">{product.leadTime}</span>
                    </div>

                    <h2 className="mt-1.5 font-display text-lg font-extrabold tracking-tight text-[#0A0A0A]">
                      {product.name}
                    </h2>

                    {/* Technique spec tag (crisp industrial stamp, max 1-2 lines) */}
                    <p className="mt-2 line-clamp-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-[#5C5C5C]">
                      {getTechHighlight(product)}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-neutral-100 pt-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-mono text-xs font-bold text-[#0A0A0A] tabular-nums">
                        {product.priceUnitLabel}
                      </p>
                      <span className="font-mono text-[10px] font-semibold uppercase text-[#5C5C5C]">
                        {product.installAvailable ? '+ Instalación' : 'Retiro taller'}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProductModal(product)}
                        className="sf-interactive flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                      >
                        Ver ficha
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartQuoteProduct(product)}
                        className="sf-interactive inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#0A0A0A] px-3 py-2 text-xs font-bold tracking-wider text-white uppercase group-hover:bg-[#E10600]"
                      >
                        <span>Cotizar</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Elegant Empty State */
          <div className="mt-10 flex flex-col items-center justify-center rounded-lg border border-neutral-200 bg-white px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#0A0A0A] text-white">
              <SlidersHorizontal className="h-5 w-5 text-[#E10600]" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-black text-[#0A0A0A]">
              No encontramos resultados
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#5C5C5C]">
              No hay coincidencias exactas para{' '}
              <span className="font-semibold text-[#0A0A0A]">
                “{searchQuery || selectedCategory}”
              </span>
              . Si necesitas una fabricación especial o a medida, podemos cotizarla directo en nuestro taller.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetFilters}
                className="sf-interactive min-h-[44px] rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
              >
                Ver todos
              </button>
              <button
                type="button"
                onClick={onGoToQuoteBlank}
                className="sf-interactive inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E10600] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
              >
                <span>Cotizar proyecto a medida</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
