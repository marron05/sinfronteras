import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  FileCheck2,
  FolderArchive,
  MessageCircle,
  Upload,
  X,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { CATALOG_PRODUCTS, SERVICE_LINES } from '../data/catalog';
import {
  buildWhatsappProformaText,
  buildWhatsappUrl,
  calculateEstimateUsd,
  createQuoteFromDraft,
  formatDimensionsText,
  peekNextFolio,
} from '../store/quotesStore';
import { PageView, QuoteDraft, QuoteRecord, ServiceCategoryId } from '../types';
import { MediaFrame } from '../components/MediaFrame';

interface QuoteBuilderViewProps {
  initialDraft: QuoteDraft;
  onSaveQuote: (quote: QuoteRecord) => void;
  onNavigate: (view: PageView) => void;
}

const STEPS = [
  { num: 1, title: 'Servicio', desc: 'Línea y producto' },
  { num: 2, title: 'Técnica', desc: 'Material y medidas' },
  { num: 3, title: 'Diseño', desc: 'Archivos y notas' },
  { num: 4, title: 'Proforma', desc: 'Folio y envío' },
];

export const QuoteBuilderView: React.FC<QuoteBuilderViewProps> = ({
  initialDraft,
  onSaveQuote,
  onNavigate,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [draft, setDraft] = useState<QuoteDraft>(initialDraft);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<{
    clientName?: string;
    clientWhatsapp?: string;
    clientEmail?: string;
  }>({});
  const [savedQuote, setSavedQuote] = useState<QuoteRecord | null>(null);
  const [savedMode, setSavedMode] = useState<'whatsapp' | 'system' | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const previewFolio = useMemo(() => peekNextFolio(), [savedQuote]);

  const productsInCategory = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.categoryId === draft.categoryId),
    [draft.categoryId]
  );

  const selectedProduct = useMemo(
    () =>
      CATALOG_PRODUCTS.find((p) => p.id === draft.productId) ||
      productsInCategory[0] ||
      CATALOG_PRODUCTS[0],
    [draft.productId, productsInCategory]
  );

  const estimatedTotal = useMemo(() => calculateEstimateUsd(draft), [draft]);
  const dimensionsPreview = useMemo(() => formatDimensionsText(draft), [draft]);

  const handleCategoryChange = (categoryId: ServiceCategoryId) => {
    const firstProd =
      CATALOG_PRODUCTS.find((p) => p.categoryId === categoryId) || CATALOG_PRODUCTS[0];
    setDraft((prev) => ({
      ...prev,
      categoryId,
      productId: firstProd.id,
      material: firstProd.materials[0],
      finish: firstProd.finishes[0],
      width: firstProd.dimensionConfig.defaultWidth,
      height: firstProd.dimensionConfig.defaultHeight,
      quantity: firstProd.dimensionConfig.mode === 'units_textile' ? 12 : 1,
      requiresInstallation: firstProd.installAvailable,
    }));
  };

  const handleProductChange = (productId: string) => {
    const prod = CATALOG_PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    setDraft((prev) => ({
      ...prev,
      categoryId: prod.categoryId,
      productId: prod.id,
      material: prod.materials[0],
      finish: prod.finishes[0],
      width: prod.dimensionConfig.defaultWidth,
      height: prod.dimensionConfig.defaultHeight,
      quantity: prod.dimensionConfig.mode === 'units_textile' ? 12 : 1,
      requiresInstallation: prod.installAvailable,
    }));
  };

  const handleFileAttach = (file: File | undefined) => {
    if (!file) return;
    const sizeKb = file.size / 1024;
    const formattedSize =
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(sizeKb))} KB`;
    setDraft((prev) => ({
      ...prev,
      artworkPending: false,
      artworkFileName: file.name,
      artworkFileSize: formattedSize,
    }));
  };

  const validateClientForm = () => {
    const nextErrors: {
      clientName?: string;
      clientWhatsapp?: string;
      clientEmail?: string;
    } = {};
    if (!draft.clientName.trim() || draft.clientName.trim().length < 2) {
      nextErrors.clientName = 'Ingresa tu nombre o razón social de contacto.';
    }
    const phoneDigits = draft.clientWhatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      nextErrors.clientWhatsapp = 'Ingresa un número de WhatsApp válido (mín. 7 dígitos).';
    }
    if (draft.clientEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.clientEmail.trim())) {
      nextErrors.clientEmail = 'Formato de correo inválido.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFinalize = (mode: 'whatsapp' | 'system') => {
    if (!validateClientForm()) return;
    const record = createQuoteFromDraft(draft);
    onSaveQuote(record);
    setSavedQuote(record);
    setSavedMode(mode);
  };

  const handleCopyProforma = async () => {
    if (!savedQuote) return;
    try {
      await navigator.clipboard.writeText(buildWhatsappProformaText(savedQuote));
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleResetNewQuote = () => {
    setSavedQuote(null);
    setSavedMode(null);
    setErrors({});
    setStep(1);
    setDraft({
      ...initialDraft,
      artworkFileName: '',
      artworkFileSize: '',
      technicalNotes: '',
      clientName: '',
      clientCompany: '',
      clientWhatsapp: '',
      clientEmail: '',
      clientNotes: '',
    });
  };

  const progressPercent = savedQuote ? 100 : (step / 4) * 100;

  return (
    <section className="bg-sf-grid-light min-h-[80vh] py-8 lg:py-12">
      <div className="mx-auto max-w-[1060px] px-4 sm:px-6">
        {/* Header & Strong Visual Stepper */}
        <div className="border-b border-neutral-300 pb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#E10600] uppercase">
                Cotizador Guiado · Folio {savedQuote ? savedQuote.folio : previewFolio}
              </p>
              <h1 className="mt-1.5 font-display text-3xl font-black tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
                {savedQuote ? 'Proforma generada en sistema' : 'Configura tu proyecto en 4 pasos'}
              </h1>
            </div>
            {!savedQuote && (
              <div className="flex items-baseline justify-between gap-4 rounded-md border border-neutral-200 bg-white px-4 py-2.5 sm:block sm:text-right">
                <p className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                  Estimado referencial
                </p>
                <p className="font-mono text-xl font-bold text-[#0A0A0A] tabular-nums sm:text-2xl">
                  ${estimatedTotal.toLocaleString('en-US')} USD
                </p>
              </div>
            )}
          </div>

          {/* 4-Step Indicator + Progress Track */}
          <div className="mt-6">
            <div className="h-2 w-full overflow-hidden rounded-sm bg-neutral-200">
              <div
                className="h-full bg-[#E10600] transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STEPS.map((s) => {
                const isDone = savedQuote !== null || step > s.num;
                const isActive = !savedQuote && step === s.num;
                return (
                  <li key={s.num}>
                    <button
                      type="button"
                      disabled={savedQuote !== null || s.num > step}
                      onClick={() => {
                        if (!savedQuote && s.num <= step) setStep(s.num as 1 | 2 | 3 | 4);
                      }}
                      className={`sf-interactive relative flex w-full items-center gap-3 overflow-hidden rounded-md border p-3 text-left ${
                        isActive
                          ? 'border-[#E10600] bg-white shadow-sm'
                          : isDone
                            ? 'border-neutral-300 bg-white hover:border-[#0A0A0A]'
                            : 'border-neutral-200 bg-neutral-100/80 opacity-60'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-[3px] bg-[#E10600]"
                        />
                      )}
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded font-mono text-xs font-bold ${
                          isActive
                            ? 'bg-[#E10600] text-white'
                            : isDone
                              ? 'bg-[#0A0A0A] text-white'
                              : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : `0${s.num}`}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                          {s.title}
                        </p>
                        <p className="truncate text-xs text-[#5C5C5C]">{s.desc}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* CONFIRMATION SCREEN AFTER SAVING */}
        {savedQuote ? (
          <div className="sf-step-enter mt-8 overflow-hidden rounded-lg border border-neutral-300 bg-white shadow-md">
            <div className="bg-sf-grid-dark p-6 text-white sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src={BRAND.logoUrl}
                    alt="Sin Fronteras Publicidad"
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 rounded-full object-cover ring-1 ring-white/25"
                  />
                  <div>
                    <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#E10600] uppercase">
                      {savedMode === 'whatsapp'
                        ? 'Proforma archivada · Lista para WhatsApp'
                        : 'Proforma archivada en sistema'}
                    </p>
                    <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                      {savedQuote.folio}
                    </p>
                  </div>
                </div>
                <div className="border-t border-neutral-800 pt-4 text-left sm:border-t-0 sm:pt-0 sm:text-right">
                  <p className="font-mono text-[11px] tracking-wider text-neutral-400 uppercase">
                    Total referencial
                  </p>
                  <p className="mt-0.5 font-mono text-3xl font-bold text-white tabular-nums">
                    ${savedQuote.estimatedTotalUsd.toLocaleString('en-US')} USD
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h2 className="font-mono text-xs font-bold tracking-[0.12em] text-[#5C5C5C] uppercase">
                    Resumen técnico registrado
                  </h2>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                      <dt className="text-[#5C5C5C]">Producto</dt>
                      <dd className="text-right font-bold text-[#0A0A0A]">{savedQuote.productName}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                      <dt className="text-[#5C5C5C]">Material</dt>
                      <dd className="text-right font-medium text-[#0A0A0A]">{savedQuote.material}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                      <dt className="text-[#5C5C5C]">Acabado</dt>
                      <dd className="text-right font-medium text-[#0A0A0A]">{savedQuote.finish}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                      <dt className="text-[#5C5C5C]">Medidas / Cantidad</dt>
                      <dd className="text-right font-mono font-semibold text-[#0A0A0A] tabular-nums">
                        {savedQuote.dimensionsText} · {savedQuote.quantity} u.
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5C5C5C]">Tiempo estimado</dt>
                      <dd className="text-right font-mono font-bold text-[#E10600]">
                        {savedQuote.leadTime}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h2 className="font-mono text-xs font-bold tracking-[0.12em] text-[#5C5C5C] uppercase">
                    Datos del solicitante
                  </h2>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                      <dt className="text-[#5C5C5C]">Cliente</dt>
                      <dd className="text-right font-bold text-[#0A0A0A]">{savedQuote.clientName}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                      <dt className="text-[#5C5C5C]">Empresa</dt>
                      <dd className="text-right font-medium text-[#0A0A0A]">
                        {savedQuote.clientCompany || 'Particular'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                      <dt className="text-[#5C5C5C]">WhatsApp</dt>
                      <dd className="text-right font-mono font-semibold text-[#0A0A0A]">
                        {savedQuote.clientWhatsapp}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#5C5C5C]">Estado inicial</dt>
                      <dd className="text-right font-mono text-xs font-bold text-[#0A0A0A] uppercase">
                        Nueva
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-6">
                <a
                  href={buildWhatsappUrl(savedQuote)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:bg-[#C40500] sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Abrir proforma en WhatsApp ({BRAND.whatsappDisplay})</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyProforma}
                  className="sf-interactive inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-3 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                >
                  <Copy className="h-4 w-4" />
                  <span>{copiedText ? 'Texto copiado' : 'Copiar resumen'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="sf-interactive inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#0A0A0A] px-5 py-3 text-xs font-bold tracking-wider text-white uppercase hover:bg-neutral-800"
                >
                  <span>Ir a Panel de Gestión</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleResetNewQuote}
                  className="ml-auto font-mono text-xs font-bold tracking-wider text-[#5C5C5C] uppercase underline-offset-4 hover:text-[#0A0A0A] hover:underline"
                >
                  Crear otra cotización
                </button>
              </div>
              <p className="mt-3 text-xs text-[#5C5C5C]">
                Nota: El número de WhatsApp {BRAND.whatsappDisplay} figura como referencia ({BRAND.whatsappPlaceholderNote}).
              </p>
            </div>
          </div>
        ) : (
          /* ACTIVE STEP FORM */
          <div className="mt-8 rounded-lg border border-neutral-200 bg-white p-5 shadow-xs sm:p-8">
            <div key={step} className="sf-step-enter">
              {/* STEP 1 — SERVICIO */}
              {step === 1 && (
                <div>
                  <h2 className="font-display text-2xl font-black tracking-tight text-[#0A0A0A]">
                    1. Elige la línea de producción y el producto
                  </h2>
                  <p className="mt-1 text-sm text-[#5C5C5C]">
                    Selecciona la categoría de fabricación y la variante que mejor se adapta a tu proyecto.
                  </p>

                  <div className="mt-6">
                    <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase">
                      Línea de servicio
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {SERVICE_LINES.map((line) => {
                        const active = draft.categoryId === line.id;
                        return (
                          <button
                            key={line.id}
                            type="button"
                            onClick={() => handleCategoryChange(line.id)}
                            className={`sf-interactive flex flex-col items-start rounded-md border p-3.5 text-left ${
                              active
                                ? 'border-[#E10600] bg-[#E10600]/5 shadow-xs'
                                : 'border-neutral-200 bg-white hover:border-neutral-400'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-[#E10600]">
                                {line.index}
                              </span>
                              <span className="font-mono text-[11px] text-[#5C5C5C]">
                                {line.leadTime}
                              </span>
                            </div>
                            <span className="mt-1.5 font-display text-sm font-extrabold text-[#0A0A0A]">
                              {line.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-8 border-t border-neutral-200 pt-6">
                    <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase">
                      Producto o solución específica
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                      {productsInCategory.map((prod) => {
                        const active = selectedProduct.id === prod.id;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => handleProductChange(prod.id)}
                            className={`sf-interactive flex items-stretch gap-3.5 overflow-hidden rounded-md border p-3 text-left ${
                              active
                                ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                                : 'border-neutral-200 bg-[#FAFAFA] text-[#0A0A0A] hover:border-neutral-400'
                            }`}
                          >
                            <MediaFrame
                              src={prod.image}
                              alt={prod.name}
                              schematicType={prod.schematicType}
                              className="h-20 w-24 shrink-0 rounded-sm"
                            />
                            <div className="flex flex-1 flex-col justify-between py-0.5">
                              <div>
                                <p className="font-display text-sm font-extrabold">{prod.name}</p>
                                <p
                                  className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
                                    active ? 'text-neutral-300' : 'text-[#5C5C5C]'
                                  }`}
                                >
                                  {prod.shortDesc}
                                </p>
                              </div>
                              <p
                                className={`mt-2 font-mono text-[11px] font-bold ${
                                  active ? 'text-[#E10600]' : 'text-[#0A0A0A]'
                                }`}
                              >
                                {prod.priceUnitLabel}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2 — TÉCNICA */}
              {step === 2 && (
                <div>
                  <h2 className="font-display text-2xl font-black tracking-tight text-[#0A0A0A]">
                    2. Especificaciones técnicas — {selectedProduct.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#5C5C5C]">
                    Define material, acabado, dimensiones y si requieres cuadrilla de instalación.
                  </p>

                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    {/* Material */}
                    <div>
                      <label className="block font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase">
                        Material principal
                      </label>
                      <div className="mt-2.5 space-y-2">
                        {selectedProduct.materials.map((mat) => (
                          <button
                            key={mat}
                            type="button"
                            onClick={() => setDraft((prev) => ({ ...prev, material: mat }))}
                            className={`sf-interactive flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-sm ${
                              draft.material === mat
                                ? 'border-[#E10600] bg-[#E10600]/5 font-bold text-[#0A0A0A]'
                                : 'border-neutral-200 bg-white text-[#5C5C5C] hover:border-neutral-400'
                            }`}
                          >
                            <span>{mat}</span>
                            {draft.material === mat && <Check className="h-4 w-4 text-[#E10600]" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Acabado */}
                    <div>
                      <label className="block font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase">
                        Acabado / terminación
                      </label>
                      <div className="mt-2.5 space-y-2">
                        {selectedProduct.finishes.map((fin) => (
                          <button
                            key={fin}
                            type="button"
                            onClick={() => setDraft((prev) => ({ ...prev, finish: fin }))}
                            className={`sf-interactive flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left text-sm ${
                              draft.finish === fin
                                ? 'border-[#0A0A0A] bg-[#0A0A0A] font-bold text-white'
                                : 'border-neutral-200 bg-white text-[#5C5C5C] hover:border-neutral-400'
                            }`}
                          >
                            <span>{fin}</span>
                            {draft.finish === fin && <Check className="h-4 w-4 text-[#E10600]" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Dimensions & Quantity */}
                  <div className="mt-6 grid gap-4 border-t border-neutral-200 pt-6 sm:grid-cols-3">
                    {selectedProduct.dimensionConfig.mode !== 'units_textile' && (
                      <div>
                        <label
                          htmlFor="quote-width"
                          className="block font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase"
                        >
                          {selectedProduct.dimensionConfig.mode === 'linear_m'
                            ? 'Metros lineales'
                            : `Ancho (${selectedProduct.dimensionConfig.unitLabel})`}
                        </label>
                        <input
                          id="quote-width"
                          type="number"
                          step={selectedProduct.dimensionConfig.mode === 'area_cm' ? 1 : 0.1}
                          min={0.1}
                          value={draft.width}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              width: Math.max(0.1, parseFloat(e.target.value) || 0.1),
                            }))
                          }
                          className="mt-2 h-11 w-full rounded-md border border-neutral-300 px-3 font-mono text-sm font-bold text-[#0A0A0A] tabular-nums focus:border-[#0A0A0A] focus:outline-none"
                        />
                      </div>
                    )}

                    {(selectedProduct.dimensionConfig.mode === 'area_m' ||
                      selectedProduct.dimensionConfig.mode === 'area_cm') && (
                      <div>
                        <label
                          htmlFor="quote-height"
                          className="block font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase"
                        >
                          Alto ({selectedProduct.dimensionConfig.unitLabel})
                        </label>
                        <input
                          id="quote-height"
                          type="number"
                          step={selectedProduct.dimensionConfig.mode === 'area_cm' ? 1 : 0.1}
                          min={0.1}
                          value={draft.height}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              height: Math.max(0.1, parseFloat(e.target.value) || 0.1),
                            }))
                          }
                          className="mt-2 h-11 w-full rounded-md border border-neutral-300 px-3 font-mono text-sm font-bold text-[#0A0A0A] tabular-nums focus:border-[#0A0A0A] focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="quote-qty"
                        className="block font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase"
                      >
                        {selectedProduct.dimensionConfig.mode === 'units_textile'
                          ? 'Cantidad de prendas'
                          : 'Cantidad de piezas'}
                      </label>
                      <input
                        id="quote-qty"
                        type="number"
                        min={1}
                        step={1}
                        value={draft.quantity}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            quantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                          }))
                        }
                        className="mt-2 h-11 w-full rounded-md border border-neutral-300 px-3 font-mono text-sm font-bold text-[#0A0A0A] tabular-nums focus:border-[#0A0A0A] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Installation toggle */}
                  <div className="mt-6 rounded-md border border-neutral-200 bg-[#FAFAFA] p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        disabled={!selectedProduct.installAvailable}
                        checked={draft.requiresInstallation && selectedProduct.installAvailable}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, requiresInstallation: e.target.checked }))
                        }
                        className="mt-1 h-4 w-4 accent-[#E10600]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#0A0A0A]">
                          Incluir instalación en sitio (Puerto La Cruz / Anzoátegui)
                        </p>
                        <p className="mt-0.5 text-xs text-[#5C5C5C]">
                          {selectedProduct.installAvailable
                            ? `Cuadrilla propia de montaje en altura o fachada (+$${selectedProduct.installCostUsd} USD ref.).`
                            : 'Esta línea se despacha lista para entrega o retiro en taller Av. Municipal.'}
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 3 — DISEÑO / ARCHIVOS */}
              {step === 3 && (
                <div>
                  <h2 className="font-display text-2xl font-black tracking-tight text-[#0A0A0A]">
                    3. Diseño, archivos y observaciones técnicas
                  </h2>
                  <p className="mt-1 text-sm text-[#5C5C5C]">
                    Adjunta tu logotipo o arte final si ya cuentas con él, o márcalo como pendiente por coordinar con nuestro equipo.
                  </p>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      handleFileAttach(e.dataTransfer.files?.[0]);
                    }}
                    className={`mt-6 flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-all duration-200 ${
                      dragActive
                        ? 'border-[#E10600] bg-[#0A0A0A] text-white'
                        : 'border-neutral-300 bg-[#FAFAFA] hover:border-[#0A0A0A]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.pdf,.ai,.svg,.cdr,.eps"
                      onChange={(e) => handleFileAttach(e.target.files?.[0])}
                      className="hidden"
                    />

                    {draft.artworkFileName ? (
                      <div className="flex flex-col items-center">
                        <FileCheck2 className="h-10 w-10 text-[#E10600]" />
                        <p className="mt-3 font-mono text-sm font-bold text-[#0A0A0A]">
                          {draft.artworkFileName}
                        </p>
                        <p className="mt-1 font-mono text-xs text-[#5C5C5C]">
                          {draft.artworkFileSize} · Archivo listo para revisión de taller
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              artworkFileName: '',
                              artworkFileSize: '',
                            }))
                          }
                          className="sf-interactive mt-4 inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Quitar archivo</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload
                          className={`h-8 w-8 ${
                            dragActive ? 'text-[#E10600]' : 'text-[#0A0A0A]'
                          }`}
                        />
                        <p
                          className={`mt-3 text-sm font-bold ${
                            dragActive ? 'text-white' : 'text-[#0A0A0A]'
                          }`}
                        >
                          {dragActive
                            ? 'Suelta el archivo para adjuntarlo'
                            : 'Arrastra tu archivo aquí o selecciónalo desde tu equipo'}
                        </p>
                        <p
                          className={`mt-1 font-mono text-xs ${
                            dragActive ? 'text-neutral-300' : 'text-[#5C5C5C]'
                          }`}
                        >
                          Formatos aceptados: PDF, AI, SVG, CDR, EPS, PNG, JPG
                        </p>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="sf-interactive mt-4 rounded-md bg-[#0A0A0A] px-4 py-2 text-xs font-bold tracking-wider text-white uppercase hover:bg-neutral-800"
                        >
                          Seleccionar archivo
                        </button>
                      </>
                    )}
                  </div>

                  <div className="mt-5 rounded-md border border-neutral-200 bg-white p-4">
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={draft.artworkPending}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            artworkPending: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#E10600]"
                      />
                      <span className="text-sm font-semibold text-[#0A0A0A]">
                        Aún no tengo arte final — coordinar diseño / levantamiento con el taller
                      </span>
                    </label>
                  </div>

                  <div className="mt-6">
                    <label
                      htmlFor="technical-notes"
                      className="block font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase"
                    >
                      Observaciones técnicas (opcional)
                    </label>
                    <textarea
                      id="technical-notes"
                      rows={3}
                      value={draft.technicalNotes}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, technicalNotes: e.target.value }))
                      }
                      placeholder="Ej.: Colores corporativos negro y rojo, pared de concreto en primer piso, tallas de chemises (10 M, 5 L)..."
                      className="mt-2 w-full rounded-md border border-neutral-300 p-3 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:border-[#0A0A0A] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 4 — PROFORMA DOCUMENT */}
              {step === 4 && (
                <div>
                  {/* Dark Manufacturer Proforma Header */}
                  <div className="bg-sf-grid-dark overflow-hidden rounded-lg border border-neutral-800 p-5 text-white sm:p-7">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <img
                          src={BRAND.logoUrl}
                          alt="Sin Fronteras Publicidad"
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-white/25"
                        />
                        <div>
                          <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#E10600] uppercase">
                            Documento Proforma · {BRAND.shortName}
                          </p>
                          <p className="mt-0.5 font-mono text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                            {previewFolio}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-neutral-800 pt-3 text-left sm:border-t-0 sm:pt-0 sm:text-right">
                        <p className="font-mono text-[11px] tracking-wider text-neutral-400 uppercase">
                          Total referencial estimado
                        </p>
                        <p className="mt-0.5 font-mono text-3xl font-bold text-white tabular-nums">
                          ${estimatedTotal.toLocaleString('en-US')} USD
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 border-t border-neutral-800 pt-5 text-xs text-neutral-300 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <span className="block font-mono text-[10px] tracking-wider text-neutral-500 uppercase">
                          Servicio
                        </span>
                        <strong className="mt-0.5 block text-sm text-white">
                          {selectedProduct.name}
                        </strong>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] tracking-wider text-neutral-500 uppercase">
                          Material
                        </span>
                        <span className="mt-0.5 block text-white">{draft.material}</span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] tracking-wider text-neutral-500 uppercase">
                          Acabado
                        </span>
                        <span className="mt-0.5 block text-white">{draft.finish}</span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] tracking-wider text-neutral-500 uppercase">
                          Medidas y cantidad
                        </span>
                        <span className="mt-0.5 block font-mono font-bold text-white tabular-nums">
                          {dimensionsPreview} · {draft.quantity} u.
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] tracking-wider text-neutral-500 uppercase">
                          Tiempo estimado
                        </span>
                        <span className="mt-0.5 block font-mono font-bold text-[#E10600]">
                          {selectedProduct.leadTime}
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[10px] tracking-wider text-neutral-500 uppercase">
                          Arte / Diseño
                        </span>
                        <span className="mt-0.5 block text-white">
                          {draft.artworkPending
                            ? 'Pendiente por coordinar'
                            : draft.artworkFileName || 'Pendiente por coordinar'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Client Form */}
                  <div className="mt-7">
                    <h2 className="font-display text-xl font-black tracking-tight text-[#0A0A0A]">
                      4. Datos de contacto para emitir proforma
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="client-name"
                          className="block font-mono text-[11px] font-bold tracking-[0.1em] text-[#0A0A0A] uppercase"
                        >
                          Nombre completo *
                        </label>
                        <input
                          id="client-name"
                          type="text"
                          value={draft.clientName}
                          onChange={(e) => {
                            setDraft((prev) => ({ ...prev, clientName: e.target.value }));
                            if (errors.clientName)
                              setErrors((p) => ({ ...p, clientName: undefined }));
                          }}
                          placeholder="Ej.: José Gregorio Salazar"
                          className={`mt-1.5 h-11 w-full rounded-md border px-3 text-sm text-[#0A0A0A] focus:outline-none ${
                            errors.clientName
                              ? 'border-[#E10600]'
                              : 'border-neutral-300 focus:border-[#0A0A0A]'
                          }`}
                        />
                        {errors.clientName && (
                          <p className="mt-1 text-xs font-medium text-[#E10600]">
                            {errors.clientName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="client-company"
                          className="block font-mono text-[11px] font-bold tracking-[0.1em] text-[#0A0A0A] uppercase"
                        >
                          Empresa / Comercio
                        </label>
                        <input
                          id="client-company"
                          type="text"
                          value={draft.clientCompany}
                          onChange={(e) =>
                            setDraft((prev) => ({ ...prev, clientCompany: e.target.value }))
                          }
                          placeholder="Ej.: Comercial Oriente C.A."
                          className="mt-1.5 h-11 w-full rounded-md border border-neutral-300 px-3 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="client-wa"
                          className="block font-mono text-[11px] font-bold tracking-[0.1em] text-[#0A0A0A] uppercase"
                        >
                          WhatsApp de contacto *
                        </label>
                        <input
                          id="client-wa"
                          type="tel"
                          value={draft.clientWhatsapp}
                          onChange={(e) => {
                            setDraft((prev) => ({ ...prev, clientWhatsapp: e.target.value }));
                            if (errors.clientWhatsapp)
                              setErrors((p) => ({ ...p, clientWhatsapp: undefined }));
                          }}
                          placeholder="Ej.: 0424-800.00.00"
                          className={`mt-1.5 h-11 w-full rounded-md border px-3 font-mono text-sm text-[#0A0A0A] focus:outline-none ${
                            errors.clientWhatsapp
                              ? 'border-[#E10600]'
                              : 'border-neutral-300 focus:border-[#0A0A0A]'
                          }`}
                        />
                        {errors.clientWhatsapp && (
                          <p className="mt-1 text-xs font-medium text-[#E10600]">
                            {errors.clientWhatsapp}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="client-email"
                          className="block font-mono text-[11px] font-bold tracking-[0.1em] text-[#0A0A0A] uppercase"
                        >
                          Correo electrónico (opcional)
                        </label>
                        <input
                          id="client-email"
                          type="email"
                          value={draft.clientEmail}
                          onChange={(e) => {
                            setDraft((prev) => ({ ...prev, clientEmail: e.target.value }));
                            if (errors.clientEmail)
                              setErrors((p) => ({ ...p, clientEmail: undefined }));
                          }}
                          placeholder="correo@empresa.com"
                          className={`mt-1.5 h-11 w-full rounded-md border px-3 text-sm text-[#0A0A0A] focus:outline-none ${
                            errors.clientEmail
                              ? 'border-[#E10600]'
                              : 'border-neutral-300 focus:border-[#0A0A0A]'
                          }`}
                        />
                        {errors.clientEmail && (
                          <p className="mt-1 text-xs font-medium text-[#E10600]">
                            {errors.clientEmail}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="client-notes"
                        className="block font-mono text-[11px] font-bold tracking-[0.1em] text-[#0A0A0A] uppercase"
                      >
                        Observaciones finales / dirección de instalación
                      </label>
                      <textarea
                        id="client-notes"
                        rows={2}
                        value={draft.clientNotes}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, clientNotes: e.target.value }))
                        }
                        placeholder="Sector o avenida en Puerto La Cruz / Barcelona, fecha objetivo de entrega..."
                        className="mt-1.5 w-full rounded-md border border-neutral-300 p-3 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* FOOTER NAVIGATION CONTROLS */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                    className="sf-interactive inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A] sm:w-auto"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Paso anterior</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                    className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:bg-[#C40500] sm:w-auto"
                  >
                    <span>Continuar al paso {step + 1}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleFinalize('system')}
                      className="sf-interactive inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-3 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                    >
                      <FolderArchive className="h-4 w-4" />
                      <span>Archivar solo en sistema</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFinalize('whatsapp')}
                      className="sf-interactive inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase shadow-sm hover:bg-[#C40500]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Enviar proforma a WhatsApp</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
