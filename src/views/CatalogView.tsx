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

  return (
    <section className="min-h-[75vh] bg-[#FAFAFA] py-10 lg:py-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Top bar */}
        <div className="flex flex-col gap-6 border-b border-neutral-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
              Catálogo de taller · Puerto La Cruz
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#0A0A0A] sm:text-4xl">
              Catálogo & Servicios de Fabricación
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5C5C5C]">
              Explora nuestras líneas de producción exterior, interior, textil y corte láser. Selecciona cualquier ficha para ver materiales o personalízala directo en el cotizador.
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
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Filtrar por línea de servicio">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
                className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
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
          <span className="font-mono tabular-nums">
            Mostrando {filteredProducts.length} de {CATALOG_PRODUCTS.length} soluciones fabricables
          </span>
          {(selectedCategory !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-[#E10600] hover:underline"
            >
              Restablecer filtros
            </button>
          )}
        </div>

        {/* Product Grid OR Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
              >
                <MediaFrame
                  src={product.image}
                  alt={product.name}
                  schematicType={product.schematicType}
                  label={product.categoryLabel}
                  className="aspect-[4/3] w-full"
                />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#5C5C5C]">
                      <span className="font-semibold text-[#0A0A0A]">{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{product.leadTime}</span>
                    </div>

                    <h2 className="mt-2 font-display text-lg font-bold tracking-tight text-[#0A0A0A]">
                      {product.name}
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-[#5C5C5C]">
                      {product.shortDesc}
                    </p>

                    <div className="mt-4 border-t border-neutral-100 pt-3">
                      <p className="font-mono text-xs font-semibold text-[#0A0A0A] tabular-nums">
                        {product.priceUnitLabel}
                      </p>
                      <p className="mt-1 text-xs text-[#5C5C5C]">
                        {product.installAvailable
                          ? 'Incluye opción de instalación en sitio'
                          : 'Entrega en taller o envío regional'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenProductModal(product)}
                      className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-neutral-50"
                    >
                      Ver ficha
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartQuoteProduct(product)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-md bg-[#E10600] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#C40500]"
                    >
                      <span>Cotizar</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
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
            <h2 className="mt-4 font-display text-2xl font-extrabold text-[#0A0A0A]">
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
                className="min-h-[44px] rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-xs font-bold text-[#0A0A0A] uppercase transition-colors hover:border-[#0A0A0A]"
              >
                Ver todos
              </button>
              <button
                type="button"
                onClick={onGoToQuoteBlank}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#E10600] px-5 py-2.5 text-xs font-bold text-white uppercase transition-colors hover:bg-[#C40500]"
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
