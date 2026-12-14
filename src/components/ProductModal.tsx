import React, { useEffect } from 'react';
import {
  ArrowRight,
  Clock,
  Layers,
  MapPin,
  Ruler,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { CatalogProduct } from '../types';
import { MediaFrame } from './MediaFrame';

interface ProductModalProps {
  product: CatalogProduct | null;
  onClose: () => void;
  onStartQuote: (product: CatalogProduct) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onStartQuote,
}) => {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="sf-step-enter relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-neutral-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="sf-interactive absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-md bg-black/80 text-white backdrop-blur-md hover:bg-[#E10600]"
          aria-label="Cerrar ficha técnica"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid md:grid-cols-12">
          <div className="relative md:col-span-5">
            <MediaFrame
              src={product.image}
              alt={product.name}
              schematicType={product.schematicType}
              label={product.categoryLabel}
              className="aspect-[4/3] w-full md:h-full md:aspect-auto"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 text-white md:block">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#E10600] uppercase">
                Soporte con preview 2D
              </p>
              <p className="mt-0.5 text-xs text-neutral-200">
                Sube tu logotipo en el Paso 3 para verlo sobre este producto.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-7 md:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#5C5C5C]">
                <span className="font-bold text-[#0A0A0A]">{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#E10600]">{product.leadTime}</span>
              </div>

              <h2
                id="product-modal-title"
                className="mt-2 font-display text-2xl font-black tracking-tight text-[#0A0A0A]"
              >
                {product.name}
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-[#5C5C5C]">
                {product.description}
              </p>

              {/* Uso real + Especificaciones profundas */}
              <div className="mt-5 space-y-3.5 border-t border-neutral-200 pt-4 text-sm">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                      <MapPin className="h-3.5 w-3.5 text-[#E10600]" />
                      <span>Uso recomendado</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C5C5C]">
                      {product.usageContext}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                      <Ruler className="h-3.5 w-3.5 text-[#E10600]" />
                      <span>Espesor / Calibre</span>
                    </div>
                    <p className="mt-1 font-mono text-xs leading-relaxed text-[#0A0A0A]">
                      {product.thicknessOrSpec}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#E10600]" />
                    <span>Resistencia / Grado IP</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5C5C]">
                    {product.resistanceRating}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                    <Layers className="h-3.5 w-3.5 text-[#E10600]" />
                    <span>Materiales disponibles</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5C5C]">
                    {product.materials.join(' · ')}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-[#E10600]" />
                    <span>Acabados y opciones</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C5C5C]">
                    {product.finishes.join(' · ')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-neutral-100 pt-3">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#E10600]" />
                      <span>Producción</span>
                    </div>
                    <p className="mt-1 font-mono text-xs font-bold text-[#0A0A0A]">
                      {product.leadTime}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                      <Wrench className="h-3.5 w-3.5 text-[#E10600]" />
                      <span>Instalación</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#0A0A0A]">
                      {product.installAvailable
                        ? 'Cuadrilla en Anzoátegui'
                        : 'Retiro / envío desde taller'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-neutral-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-sm font-bold text-[#0A0A0A] tabular-nums">
                  {product.priceUnitLabel}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5C5C5C]">
                  {product.priceRangeNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartQuote(product)}
                className="sf-interactive inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-md bg-[#E10600] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
              >
                <span>Personalizar y previsualizar</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
