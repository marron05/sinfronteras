import React, { useEffect } from 'react';
import { ArrowRight, Clock, Layers, Sparkles, Wrench, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-neutral-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-md bg-black/80 text-white transition-colors hover:bg-[#E10600]"
          aria-label="Cerrar ficha técnica"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid md:grid-cols-12">
          <div className="md:col-span-5">
            <MediaFrame
              src={product.image}
              alt={product.name}
              schematicType={product.schematicType}
              label={product.categoryLabel}
              className="aspect-[4/3] w-full md:h-full md:aspect-auto"
            />
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-7 md:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5C5C5C]">
                <span>{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#E10600]">{product.leadTime}</span>
              </div>

              <h2
                id="product-modal-title"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0A0A0A]"
              >
                {product.name}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#5C5C5C]">
                {product.description}
              </p>

              <div className="mt-5 space-y-4 border-t border-neutral-200 pt-4 text-sm">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                    <Layers className="h-3.5 w-3.5 text-[#E10600]" />
                    <span>Materiales disponibles</span>
                  </div>
                  <p className="mt-1 text-sm text-[#5C5C5C]">
                    {product.materials.join(' · ')}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-[#E10600]" />
                    <span>Acabados y opciones</span>
                  </div>
                  <p className="mt-1 text-sm text-[#5C5C5C]">
                    {product.finishes.join(' · ')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#E10600]" />
                      <span>Tiempo estimado</span>
                    </div>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#0A0A0A]">
                      {product.leadTime}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase">
                      <Wrench className="h-3.5 w-3.5 text-[#E10600]" />
                      <span>Instalación</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#0A0A0A]">
                      {product.installAvailable
                        ? 'Disponible en Anzoátegui'
                        : 'Retiro / envío desde taller'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-neutral-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-[#5C5C5C]">Referencia inicial</p>
                <p className="font-mono text-base font-bold text-[#0A0A0A] tabular-nums">
                  {product.priceUnitLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartQuote(product)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#E10600] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-[#C40500]"
              >
                <span>Personalizar y cotizar</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
