import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Edit3,
  FileCheck2,
  FileDown,
  FolderArchive,
  MessageCircle,
  Upload,
  X,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { CATALOG_PRODUCTS, SERVICE_LINES } from '../data/catalog';
import {
  DEFAULT_MOCKUP_TRANSFORM,
  getMockupSpecForProduct,
  resolveTemplateForFinish,
} from '../data/mockups';
import {
  buildWhatsappExecutiveUrl,
  buildWhatsappProformaText,
  calculateEstimateUsd,
  createQuoteFromDraft,
  formatDimensionsText,
  peekNextFolio,
} from '../store/quotesStore';
import {
  MockupTransform,
  PageView,
  QuoteDraft,
  QuoteRecord,
  ServiceCategoryId,
} from '../types';
import { MediaFrame } from '../components/MediaFrame';
import { MockupCanvasPreview } from '../components/MockupCanvasPreview';
import {
  downloadProformaPdf,
  sendProformaPdfToWhatsapp,
} from '../utils/proformaPdf';

interface QuoteBuilderViewProps {
  initialDraft: QuoteDraft;
  initialStep?: 1 | 2 | 3 | 4;
  initialSavedQuote?: QuoteRecord | null;
  onSaveQuote: (quote: QuoteRecord) => void;
  onEditCopyFromSaved?: (quote: QuoteRecord) => void;
  onNavigate: (view: PageView) => void;
}

const STEPS = [
  { num: 1, title: 'Servicio', desc: 'Línea y producto' },
  { num: 2, title: 'Técnica', desc: 'Material y medidas' },
  { num: 3, title: 'Diseño + preview', desc: 'Logo y vista previa' },
  { num: 4, title: 'Proforma', desc: 'Folio y envío' },
];

const RASTER_OR_SVG_EXTS = ['.png', '.jpg', '.jpeg', '.svg', '.webp'];

export const QuoteBuilderView: React.FC<QuoteBuilderViewProps> = ({
  initialDraft,
  initialStep = 1,
  initialSavedQuote = null,
  onSaveQuote,
  onEditCopyFromSaved,
  onNavigate,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialStep);
  const [draft, setDraft] = useState<QuoteDraft>(initialDraft);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<{
    clientName?: string;
    clientWhatsapp?: string;
    clientEmail?: string;
  }>({});
  const [savedQuote, setSavedQuote] = useState<QuoteRecord | null>(initialSavedQuote);
  const [savedMode, setSavedMode] = useState<'whatsapp' | 'system' | null>(
    initialSavedQuote ? 'system' : null
  );
  const [copiedText, setCopiedText] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfNotice, setPdfNotice] = useState<{
    kind: 'shared' | 'downloaded' | 'pdf-only' | 'cancelled' | 'error';
    filename: string;
    whatsappUrl: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const previewFolio = useMemo(() => peekNextFolio(), [savedQuote]);

  const emissionDateText = useMemo(
    () =>
      new Date().toLocaleDateString('es-VE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    []
  );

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

  const mockupSpec = useMemo(
    () => getMockupSpecForProduct(selectedProduct.id),
    [selectedProduct.id]
  );

  const activeTemplate = useMemo(
    () =>
      mockupSpec.templates.find((t) => t.id === draft.templateId) ||
      mockupSpec.templates[0],
    [mockupSpec.templates, draft.templateId]
  );

  const estimatedTotal = useMemo(() => calculateEstimateUsd(draft), [draft]);
  const dimensionsPreview = useMemo(() => formatDimensionsText(draft), [draft]);

  const handleCategoryChange = (categoryId: ServiceCategoryId) => {
    const firstProd =
      CATALOG_PRODUCTS.find((p) => p.categoryId === categoryId) || CATALOG_PRODUCTS[0];
    const spec = getMockupSpecForProduct(firstProd.id);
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
      templateId: spec.templates[0]?.id || '',
      mockupTransform: { ...DEFAULT_MOCKUP_TRANSFORM },
      previewPng: '',
    }));
  };

  const handleProductChange = (productId: string) => {
    const prod = CATALOG_PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    const spec = getMockupSpecForProduct(prod.id);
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
      templateId: spec.templates[0]?.id || '',
      mockupTransform: { ...DEFAULT_MOCKUP_TRANSFORM },
      previewPng: '',
    }));
  };

  const handleFinishChange = (finish: string) => {
    const resolved = resolveTemplateForFinish(
      selectedProduct.id,
      finish,
      draft.templateId
    );
    setDraft((prev) => ({
      ...prev,
      finish,
      templateId: resolved.id,
    }));
  };

  const handleFileAttach = (file: File | undefined) => {
    if (!file) return;
    const sizeKb = file.size / 1024;
    const formattedSize =
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(sizeKb))} KB`;

    const lowerName = file.name.toLowerCase();
    const isRenderable =
      file.type.startsWith('image/') ||
      RASTER_OR_SVG_EXTS.some((ext) => lowerName.endsWith(ext));

    if (isRenderable) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        setDraft((prev) => ({
          ...prev,
          artworkPending: false,
          artworkFileName: file.name,
          artworkFileSize: formattedSize,
          artworkDataUrl: result,
          previewPng: '',
          mockupTransform: { ...DEFAULT_MOCKUP_TRANSFORM },
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setDraft((prev) => ({
        ...prev,
        artworkPending: false,
        artworkFileName: file.name,
        artworkFileSize: formattedSize,
        artworkDataUrl: '',
        previewPng: '',
      }));
    }
  };

  const handleClearArtwork = () => {
    setDraft((prev) => ({
      ...prev,
      artworkFileName: '',
      artworkFileSize: '',
      artworkDataUrl: '',
      previewPng: '',
      mockupTransform: { ...DEFAULT_MOCKUP_TRANSFORM },
    }));
  };

  const handleTransformChange = useCallback((next: MockupTransform) => {
    setDraft((prev) => ({ ...prev, mockupTransform: next }));
  }, []);

  const handleExportPng = useCallback((pngDataUrl: string) => {
    setDraft((prev) => (prev.previewPng === pngDataUrl ? prev : { ...prev, previewPng: pngDataUrl }));
  }, []);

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

  const handleDownloadPdf = async (target: QuoteRecord) => {
    setPdfBusy(true);
    try {
      const filename = await downloadProformaPdf(target);
      setPdfNotice({
        kind: 'pdf-only',
        filename,
        whatsappUrl: buildWhatsappExecutiveUrl(target),
      });
    } catch {
      setPdfNotice({
        kind: 'error',
        filename: `${target.folio}-proforma.pdf`,
        whatsappUrl: buildWhatsappExecutiveUrl(target),
      });
    } finally {
      setPdfBusy(false);
    }
  };

  const handleSendPdfToWhatsapp = async (target: QuoteRecord) => {
    setPdfBusy(true);
    try {
      const res = await sendProformaPdfToWhatsapp(target);
      if (res.status === 'shared') {
        setPdfNotice({
          kind: 'shared',
          filename: res.filename,
          whatsappUrl: res.whatsappUrl,
        });
      } else if (res.status === 'cancelled') {
        setPdfNotice({
          kind: 'cancelled',
          filename: res.filename,
          whatsappUrl: res.whatsappUrl,
        });
      } else {
        setPdfNotice({
          kind: 'downloaded',
          filename: res.filename,
          whatsappUrl: res.whatsappUrl,
        });
      }
    } catch {
      setPdfNotice({
        kind: 'error',
        filename: `${target.folio}-proforma.pdf`,
        whatsappUrl: buildWhatsappExecutiveUrl(target),
      });
    } finally {
      setPdfBusy(false);
    }
  };

  const handleFinalize = (mode: 'whatsapp' | 'system') => {
    if (!validateClientForm()) return;
    const record = createQuoteFromDraft(draft);
    onSaveQuote(record);
    setSavedQuote(record);
    setSavedMode(mode);
    setPdfNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (mode === 'whatsapp') {
      void handleSendPdfToWhatsapp(record);
    }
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
    setPdfNotice(null);
    setErrors({});
    setStep(1);
    setDraft({
      ...initialDraft,
      artworkFileName: '',
      artworkFileSize: '',
      artworkDataUrl: '',
      previewPng: '',
      mockupTransform: { ...DEFAULT_MOCKUP_TRANSFORM },
      technicalNotes: '',
      clientName: '',
      clientCompany: '',
      clientWhatsapp: '',
      clientEmail: '',
      clientNotes: '',
    });
  };

  const goStep = (next: 1 | 2 | 3 | 4) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressPercent = savedQuote ? 100 : (step / 4) * 100;

  return (
    <section
      className={`bg-sf-grid-light min-h-[80vh] py-6 sm:py-10 lg:py-12 ${
        !savedQuote ? 'pb-24 sm:pb-12' : ''
      }`}
    >
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6">
        {/* Header & Mobile-Friendly Visual Stepper */}
        <div className="border-b border-neutral-300 pb-5 sm:pb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#E10600] uppercase sm:text-xs">
                Cotizador Guiado · Folio {savedQuote ? savedQuote.folio : previewFolio}
              </p>
              <h1 className="mt-1 font-display text-2xl font-black tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
                {savedQuote ? 'Proforma oficial emitida' : 'Configura tu proyecto en 4 pasos'}
              </h1>
              {!savedQuote && draft.reopenedFromFolio && (
                <p className="mt-1.5 font-mono text-xs font-semibold text-[#5C5C5C]">
                  Editando configuración basada en{' '}
                  <span className="font-bold text-[#0A0A0A]">{draft.reopenedFromFolio}</span> · Al emitir se asignará folio nuevo.
                </p>
              )}
            </div>
            {!savedQuote && (
              <div className="sf-glass-light hidden items-baseline justify-between gap-4 rounded-md px-4 py-2.5 sm:block sm:text-right">
                <p className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                  Estimado referencial
                </p>
                <p className="font-mono text-2xl font-bold text-[#0A0A0A] tabular-nums">
                  ${estimatedTotal.toLocaleString('en-US')} USD
                </p>
              </div>
            )}
          </div>

          {/* 4-Step Indicator + Progress Track */}
          <div className="mt-5">
            <div className="h-2 w-full overflow-hidden rounded-sm bg-neutral-200">
              <div
                className="h-full bg-[#E10600] transition-all duration-300 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <ol className="mt-3 grid grid-cols-4 gap-1.5 sm:mt-4 sm:gap-3">
              {STEPS.map((s) => {
                const isDone = savedQuote !== null || step > s.num;
                const isActive = !savedQuote && step === s.num;
                const canJump =
                  !savedQuote && (s.num <= step || Boolean(draft.reopenedFromFolio));
                return (
                  <li key={s.num}>
                    <button
                      type="button"
                      disabled={!canJump}
                      onClick={() => {
                        if (canJump) goStep(s.num as 1 | 2 | 3 | 4);
                      }}
                      className={`sf-interactive relative flex min-h-[48px] w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-md px-1.5 py-2 text-center sm:flex-row sm:justify-start sm:gap-3 sm:p-3 sm:text-left ${
                        isActive
                          ? 'border border-[#E10600] bg-white shadow-sm'
                          : isDone || canJump
                            ? 'sf-glass-light hover:border-[#0A0A0A]'
                            : 'border border-neutral-200 bg-neutral-100/80 opacity-60'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-[3px] bg-[#E10600]"
                        />
                      )}
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold sm:h-8 sm:w-8 sm:text-xs ${
                          isActive
                            ? 'bg-[#E10600] text-white'
                            : isDone
                              ? 'bg-[#0A0A0A] text-white'
                              : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {isDone ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : s.num}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[10px] font-bold tracking-wider text-[#0A0A0A] uppercase sm:text-[11px]">
                          {s.title}
                        </p>
                        <p className="hidden truncate text-xs text-[#5C5C5C] sm:block">{s.desc}</p>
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
          <div className="sf-step-enter mt-6 overflow-hidden rounded-lg border border-neutral-300 bg-white shadow-md sm:mt-8">
            <div className="bg-sf-grid-dark p-5 text-white sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-center gap-3.5 sm:gap-4">
                  <img
                    src={BRAND.logoUrl}
                    alt="Sin Fronteras Publicidad"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-white/25 sm:h-14 sm:w-14"
                  />
                  <div>
                    <p className="font-display text-sm font-extrabold tracking-tight text-white sm:text-base">
                      {BRAND.name}
                    </p>
                    <p className="font-mono text-[11px] font-semibold tracking-wider text-[#E10600] uppercase">
                      {BRAND.claim}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-400">
                      {BRAND.locationShort} · Emisión{' '}
                      {new Date(savedQuote.createdAt).toLocaleDateString('es-VE')}
                    </p>
                  </div>
                </div>

                <div className="border-t border-neutral-800 pt-4 sm:border-t-0 sm:pt-0 sm:text-right">
                  <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#E10600] uppercase">
                    {savedMode === 'whatsapp'
                      ? 'Proforma archivada · Lista para WhatsApp'
                      : 'Proforma archivada en sistema'}
                  </p>
                  <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                    {savedQuote.folio}
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-neutral-200 tabular-nums">
                    Total ref.: ${savedQuote.estimatedTotalUsd.toLocaleString('en-US')} USD
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Preview thumbnail on confirmed proforma */}
                <div className="lg:col-span-5">
                  <h2 className="font-mono text-xs font-bold tracking-[0.12em] text-[#5C5C5C] uppercase">
                    Mockup 2D generado
                  </h2>
                  {savedQuote.previewPng ? (
                    <div className="mt-3 overflow-hidden rounded-md border border-neutral-200 bg-[#111111]">
                      <img
                        src={savedQuote.previewPng}
                        alt={`Vista previa ${savedQuote.productName}`}
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 border-t border-neutral-800 bg-[#0A0A0A] px-3 py-2 text-[11px] text-neutral-300">
                        <span className="truncate">
                          Vista previa referencial · {savedQuote.templateLabel || 'Soporte asignado'}
                        </span>
                        <a
                          href={savedQuote.previewPng}
                          download={`${savedQuote.folio}-mockup.png`}
                          className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold text-[#E10600] uppercase hover:underline"
                        >
                          <Download className="h-3 w-3" />
                          <span>PNG</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex aspect-[4/3] flex-col items-center justify-center rounded-md border border-dashed border-neutral-300 bg-[#FAFAFA] p-4 text-center">
                      <p className="font-mono text-xs font-bold text-[#0A0A0A] uppercase">
                        Preview pendiente — coordinar arte
                      </p>
                      <p className="mt-1 text-xs text-[#5C5C5C]">
                        {savedQuote.artworkFileName
                          ? `Archivo adjunto: ${savedQuote.artworkFileName}`
                          : 'Se coordinará el arte final con el equipo de taller.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Specs + Client */}
                <div className="space-y-6 lg:col-span-7">
                  <div>
                    <h2 className="font-mono text-xs font-bold tracking-[0.12em] text-[#5C5C5C] uppercase">
                      Resumen técnico registrado
                    </h2>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                        <dt className="text-[#5C5C5C]">Línea / Producto</dt>
                        <dd className="text-right font-bold text-[#0A0A0A]">
                          {savedQuote.categoryLabel} · {savedQuote.productName}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                        <dt className="text-[#5C5C5C]">Material y acabado</dt>
                        <dd className="text-right text-[#0A0A0A]">
                          {savedQuote.material} · {savedQuote.finish}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                        <dt className="text-[#5C5C5C]">Medidas y cantidad</dt>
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
                      Solicitante y validez
                    </h2>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                        <dt className="text-[#5C5C5C]">Cliente</dt>
                        <dd className="text-right font-bold text-[#0A0A0A]">
                          {savedQuote.clientName}
                          {savedQuote.clientCompany ? ` (${savedQuote.clientCompany})` : ''}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-neutral-100 pb-2">
                        <dt className="text-[#5C5C5C]">WhatsApp</dt>
                        <dd className="text-right font-mono font-semibold text-[#0A0A0A]">
                          {savedQuote.clientWhatsapp}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#5C5C5C]">Validez referencial</dt>
                        <dd className="text-right font-mono text-xs font-semibold text-[#0A0A0A]">
                          7 días continuos · Estado: {savedQuote.status}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>

              {/* PDF + WhatsApp Handoff Feedback Banner */}
              {pdfNotice && (
                <div className="mt-6 flex flex-col justify-between gap-3 rounded-md border border-neutral-200 bg-[#FAFAFA] p-4 sm:flex-row sm:items-center">
                  <div className="text-xs leading-relaxed text-[#0A0A0A]">
                    <p className="font-mono font-bold tracking-wider text-[#E10600] uppercase">
                      {pdfNotice.kind === 'shared'
                        ? 'Proforma PDF compartida'
                        : pdfNotice.kind === 'downloaded'
                          ? `PDF descargado: ${pdfNotice.filename}`
                          : pdfNotice.kind === 'pdf-only'
                            ? `PDF guardado: ${pdfNotice.filename}`
                            : pdfNotice.kind === 'cancelled'
                              ? 'Compartir cancelado — puedes descargar o abrir WhatsApp directo'
                              : 'No se pudo abrir la hoja de compartir automática'}
                    </p>
                    <p className="mt-1 text-[#5C5C5C]">
                      {pdfNotice.kind === 'shared'
                        ? 'El documento oficial con ficha técnica, mockup 2D e instrucciones fue enviado.'
                        : 'Adjunta el PDF descargado en el chat de WhatsApp para que el operador reciba el diseño y todas las medidas ordenadas.'}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={pdfBusy}
                      onClick={() => handleDownloadPdf(savedQuote)}
                      className="sf-interactive inline-flex min-h-[38px] items-center gap-1.5 rounded border border-neutral-300 bg-white px-3 py-1.5 font-mono text-[11px] font-bold text-[#0A0A0A] uppercase hover:border-[#0A0A0A] disabled:opacity-50"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Re-descargar PDF</span>
                    </button>
                    <a
                      href={pdfNotice.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sf-interactive inline-flex min-h-[38px] items-center gap-1.5 rounded bg-[#0A0A0A] px-3 py-1.5 font-mono text-[11px] font-bold text-white uppercase hover:bg-neutral-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#E10600]" />
                      <span>Abrir WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-col gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  disabled={pdfBusy}
                  onClick={() => handleSendPdfToWhatsapp(savedQuote)}
                  className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:bg-[#C40500] disabled:opacity-60 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>
                    {pdfBusy
                      ? 'Generando PDF...'
                      : `Enviar PDF a WhatsApp (${BRAND.whatsappDisplay})`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={pdfBusy}
                  onClick={() => handleDownloadPdf(savedQuote)}
                  className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-[#0A0A0A] bg-white px-4 py-3 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:bg-neutral-50 disabled:opacity-60 sm:w-auto"
                >
                  <FileDown className="h-4 w-4 text-[#E10600]" />
                  <span>Descargar Proforma PDF</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyProforma}
                  className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-3 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A] sm:w-auto"
                >
                  <Copy className="h-4 w-4" />
                  <span>{copiedText ? 'Texto copiado' : 'Copiar resumen'}</span>
                </button>

                {onEditCopyFromSaved && (
                  <button
                    type="button"
                    onClick={() => onEditCopyFromSaved(savedQuote)}
                    className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-3 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A] sm:w-auto"
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Editar en cotizador</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#0A0A0A] px-5 py-3 text-xs font-bold tracking-wider text-white uppercase hover:bg-neutral-800 sm:w-auto"
                >
                  <span>Ir a Panel de Gestión</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleResetNewQuote}
                  className="min-h-[44px] text-center font-mono text-xs font-bold tracking-wider text-[#5C5C5C] uppercase underline-offset-4 hover:text-[#0A0A0A] hover:underline sm:ml-auto"
                >
                  Crear otra cotización
                </button>
              </div>
              <p className="mt-3 text-xs text-[#5C5C5C]">
                Nota: En móviles puedes compartir el PDF directo a WhatsApp; en escritorio el archivo se descarga para adjuntarlo al chat ({BRAND.whatsappPlaceholderNote}).
              </p>
            </div>
          </div>
        ) : (
          /* ACTIVE STEP FORM */
          <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-4 shadow-xs sm:mt-8 sm:p-8">
            <div key={step} className="sf-step-enter">
              {/* STEP 1 — SERVICIO */}
              {step === 1 && (
                <div>
                  <h2 className="font-display text-xl font-black tracking-tight text-[#0A0A0A] sm:text-2xl">
                    1. Elige la línea de producción y el producto
                  </h2>
                  <p className="mt-1 text-sm text-[#5C5C5C]">
                    Al elegir un producto se carga su soporte real para previsualizar tu logo en el Paso 3.
                  </p>

                  <div className="mt-5">
                    <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase">
                      Línea de servicio
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {SERVICE_LINES.map((line) => {
                        const active = draft.categoryId === line.id;
                        return (
                          <button
                            key={line.id}
                            type="button"
                            onClick={() => handleCategoryChange(line.id)}
                            className={`sf-interactive flex min-h-[54px] flex-col items-start justify-center rounded-md border p-3.5 text-left ${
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
                            <span className="mt-1 font-display text-sm font-extrabold text-[#0A0A0A]">
                              {line.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-7 border-t border-neutral-200 pt-6">
                    <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase">
                      Producto o solución específica
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                      {productsInCategory.map((prod) => {
                        const active = selectedProduct.id === prod.id;
                        const prodSpec = getMockupSpecForProduct(prod.id);
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => handleProductChange(prod.id)}
                            className={`sf-interactive flex min-h-[96px] items-stretch gap-3.5 overflow-hidden rounded-md border p-3 text-left ${
                              active
                                ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                                : 'border-neutral-200 bg-[#FAFAFA] text-[#0A0A0A] hover:border-neutral-400'
                            }`}
                          >
                            <MediaFrame
                              src={prodSpec.templates[0]?.image || prod.image}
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
                  <h2 className="font-display text-xl font-black tracking-tight text-[#0A0A0A] sm:text-2xl">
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
                            className={`sf-interactive flex min-h-[46px] w-full items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-left text-sm ${
                              draft.material === mat
                                ? 'border-[#E10600] bg-[#E10600]/5 font-bold text-[#0A0A0A]'
                                : 'border-neutral-200 bg-white text-[#5C5C5C] hover:border-neutral-400'
                            }`}
                          >
                            <span>{mat}</span>
                            {draft.material === mat && (
                              <Check className="h-4 w-4 shrink-0 text-[#E10600]" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Acabado (changes mockup variant when applicable) */}
                    <div>
                      <label className="block font-mono text-[11px] font-bold tracking-[0.12em] text-[#0A0A0A] uppercase">
                        Acabado / terminación
                      </label>
                      <div className="mt-2.5 space-y-2">
                        {selectedProduct.finishes.map((fin) => (
                          <button
                            key={fin}
                            type="button"
                            onClick={() => handleFinishChange(fin)}
                            className={`sf-interactive flex min-h-[46px] w-full items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-left text-sm ${
                              draft.finish === fin
                                ? 'border-[#0A0A0A] bg-[#0A0A0A] font-bold text-white'
                                : 'border-neutral-200 bg-white text-[#5C5C5C] hover:border-neutral-400'
                            }`}
                          >
                            <span>{fin}</span>
                            {draft.finish === fin && (
                              <Check className="h-4 w-4 shrink-0 text-[#E10600]" />
                            )}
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
                    <label className="flex min-h-[44px] cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        disabled={!selectedProduct.installAvailable}
                        checked={draft.requiresInstallation && selectedProduct.installAvailable}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, requiresInstallation: e.target.checked }))
                        }
                        className="mt-1 h-5 w-5 shrink-0 accent-[#E10600]"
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

              {/* STEP 3 — DISEÑO + VISTA PREVIA MOCKUP 2D EN VIVO */}
              {step === 3 && (
                <div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight text-[#0A0A0A] sm:text-2xl">
                        3. Diseño + vista previa
                      </h2>
                      <p className="mt-1 text-sm text-[#5C5C5C]">
                        Sube tu logotipo o arte para verlo aplicado en vivo sobre{' '}
                        <span className="font-semibold text-[#0A0A0A]">{selectedProduct.name}</span>{' '}
                        y ajustarlo antes de emitir la proforma.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Protagonist 2D Canvas Preview (Top on mobile, Left 7 cols on desktop) */}
                    <div className="lg:col-span-7">
                      <MockupCanvasPreview
                        template={activeTemplate}
                        variants={mockupSpec.templates}
                        onSelectVariant={(variantId) =>
                          setDraft((prev) => ({ ...prev, templateId: variantId }))
                        }
                        artworkDataUrl={draft.artworkDataUrl}
                        artworkFileName={draft.artworkFileName}
                        transform={draft.mockupTransform}
                        onChangeTransform={handleTransformChange}
                        onExportPng={handleExportPng}
                        onRequestUploadClick={() => fileInputRef.current?.click()}
                      />
                    </div>

                    {/* Dropzone + File Controls + Notes (Bottom on mobile, Right 5 cols on desktop) */}
                    <div className="flex flex-col gap-4 lg:col-span-5">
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
                        className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 text-center transition-all duration-200 ${
                          dragActive
                            ? 'border-[#E10600] bg-[#0A0A0A] text-white'
                            : 'border-neutral-300 bg-[#FAFAFA] hover:border-[#0A0A0A]'
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".png,.jpg,.jpeg,.svg,.webp,.pdf,.ai,.cdr,.eps"
                          onChange={(e) => {
                            handleFileAttach(e.target.files?.[0]);
                            e.target.value = '';
                          }}
                          className="hidden"
                        />

                        {draft.artworkFileName ? (
                          <div className="flex flex-col items-center">
                            <FileCheck2 className="h-8 w-8 text-[#E10600]" />
                            <p className="mt-2 break-all font-mono text-xs font-bold text-[#0A0A0A]">
                              {draft.artworkFileName}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-[#5C5C5C]">
                              {draft.artworkFileSize} · Cargado en cotización
                            </p>
                            <div className="mt-3 flex flex-wrap justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="sf-interactive inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0A0A0A] px-3 py-1.5 text-xs font-bold text-white uppercase hover:bg-neutral-800"
                              >
                                <Upload className="h-3.5 w-3.5" />
                                <span>Cambiar</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleClearArtwork}
                                className="sf-interactive inline-flex min-h-[40px] items-center gap-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>Quitar</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <Upload
                              className={`h-7 w-7 ${
                                dragActive ? 'text-[#E10600]' : 'text-[#0A0A0A]'
                              }`}
                            />
                            <p
                              className={`mt-2.5 text-sm font-bold ${
                                dragActive ? 'text-white' : 'text-[#0A0A0A]'
                              }`}
                            >
                              {dragActive
                                ? 'Suelta tu logo aquí'
                                : 'Arrastra tu logo o súbelo para el mockup'}
                            </p>
                            <p
                              className={`mt-1 font-mono text-[11px] ${
                                dragActive ? 'text-neutral-300' : 'text-[#5C5C5C]'
                              }`}
                            >
                              PNG, SVG, JPG, WEBP (preview 2D) · PDF, AI, CDR (taller)
                            </p>
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="sf-interactive mt-3.5 min-h-[44px] rounded-md bg-[#E10600] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
                            >
                              Subir archivo / logo
                            </button>
                          </>
                        )}
                      </div>

                      {/* Warning when advancing without preview */}
                      {!draft.artworkDataUrl && (
                        <div className="flex items-start gap-2.5 rounded-md border border-neutral-200 bg-neutral-50 p-3.5 text-xs text-[#5C5C5C]">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" />
                          <div>
                            <p className="font-bold text-[#0A0A0A]">
                              Preview pendiente — coordinar arte
                            </p>
                            <p className="mt-0.5">
                              Para ver el mockup 2D real sube un PNG/SVG/JPG. También puedes continuar a proforma y coordinar el arte con el taller.
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="rounded-md border border-neutral-200 bg-white p-3.5">
                        <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                          <input
                            type="checkbox"
                            checked={draft.artworkPending}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                artworkPending: e.target.checked,
                              }))
                            }
                            className="h-5 w-5 shrink-0 accent-[#E10600]"
                          />
                          <span className="text-xs font-semibold text-[#0A0A0A] sm:text-sm">
                            Pendiente por coordinar arte final con el taller
                          </span>
                        </label>
                      </div>

                      <div>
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
                          placeholder="Ej.: Fondo negro mate, logo blanco con detalle rojo, tallas surtidas..."
                          className="mt-1.5 w-full rounded-md border border-neutral-300 p-3 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:border-[#0A0A0A] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4 — DOCUMENTO OFICIAL DE PROFORMA + MINIATURA MOCKUP 2D */}
              {step === 4 && (
                <div>
                  <div className="overflow-hidden rounded-lg border border-neutral-300 bg-white">
                    {/* Brand + Folio Dark Header */}
                    <div className="bg-sf-grid-dark p-5 text-white sm:p-7">
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={BRAND.logoUrl}
                            alt="Logo Sin Fronteras Publicidad"
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-white/25 sm:h-14 sm:w-14"
                          />
                          <div>
                            <p className="font-display text-base font-black tracking-tight text-white sm:text-lg">
                              {BRAND.name}
                            </p>
                            <p className="font-mono text-xs font-bold tracking-wider text-[#E10600] uppercase">
                              {BRAND.claim}
                            </p>
                            <p className="mt-0.5 text-[11px] text-neutral-400">
                              {BRAND.locationShort} · {BRAND.subClaim}
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-neutral-800 pt-4 sm:border-t-0 sm:pt-0 sm:text-right">
                          <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#E10600] uppercase">
                            Proforma Oficial de Taller
                          </p>
                          <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                            {previewFolio}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-neutral-400 tabular-nums">
                            Emisión: {emissionDateText} · Validez: 7 días
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Proforma Body: Mockup Thumbnail + Stacked Technical Specs */}
                    <div className="border-b border-neutral-200 bg-[#FAFAFA] p-4 sm:p-6">
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Mockup 2D thumbnail */}
                        <div className="lg:col-span-4">
                          <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#5C5C5C] uppercase">
                            Vista previa referencial
                          </p>
                          {draft.previewPng ? (
                            <div className="mt-2 overflow-hidden rounded-md border border-neutral-300 bg-[#111111]">
                              <img
                                src={draft.previewPng}
                                alt={`Mockup 2D ${selectedProduct.name}`}
                                referrerPolicy="no-referrer"
                                className="aspect-[4/3] w-full object-cover"
                              />
                              <div className="flex items-center justify-between bg-[#0A0A0A] px-2.5 py-1.5 font-mono text-[10px] text-neutral-300">
                                <span className="truncate">{activeTemplate.label}</span>
                                <div className="flex items-center gap-2.5 shrink-0">
                                  <a
                                    href={draft.previewPng}
                                    download={`${previewFolio}-preview.png`}
                                    className="inline-flex items-center gap-1 font-bold text-neutral-200 uppercase hover:text-white"
                                  >
                                    <Download className="h-3 w-3" />
                                    <span>PNG</span>
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => goStep(3)}
                                    className="font-bold text-[#E10600] uppercase hover:underline"
                                  >
                                    Editar
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-2 flex aspect-[4/3] flex-col items-center justify-center rounded-md border border-dashed border-neutral-300 bg-white p-4 text-center">
                              <p className="font-mono text-[11px] font-bold text-[#0A0A0A] uppercase">
                                Preview pendiente — coordinar arte
                              </p>
                              <p className="mt-1 text-xs text-[#5C5C5C]">
                                {draft.artworkFileName
                                  ? `Archivo adjunto: ${draft.artworkFileName}`
                                  : 'Sin archivo raster cargado aún.'}
                              </p>
                              <button
                                type="button"
                                onClick={() => goStep(3)}
                                className="mt-2.5 font-mono text-[11px] font-bold text-[#E10600] uppercase hover:underline"
                              >
                                Volver al paso 3 para subir logo
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Technical specs */}
                        <div className="lg:col-span-8">
                          <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#5C5C5C] uppercase">
                            Resumen técnico del proyecto
                          </p>

                          <dl className="mt-2.5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                            <div className="border-b border-neutral-200 pb-2">
                              <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                                Línea / Producto
                              </dt>
                              <dd className="mt-0.5 font-bold text-[#0A0A0A]">
                                {selectedProduct.categoryLabel} · {selectedProduct.name}
                              </dd>
                            </div>

                            <div className="border-b border-neutral-200 pb-2">
                              <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                                Material y acabados
                              </dt>
                              <dd className="mt-0.5 text-[#0A0A0A]">
                                {draft.material} · <span className="font-medium">{draft.finish}</span>
                              </dd>
                            </div>

                            <div className="border-b border-neutral-200 pb-2">
                              <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                                Medidas y cantidad
                              </dt>
                              <dd className="mt-0.5 font-mono font-bold text-[#0A0A0A] tabular-nums">
                                {dimensionsPreview} · {draft.quantity} u.
                              </dd>
                            </div>

                            <div className="border-b border-neutral-200 pb-2">
                              <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                                Tiempo estimado
                              </dt>
                              <dd className="mt-0.5 font-mono font-bold text-[#E10600]">
                                {selectedProduct.leadTime}
                              </dd>
                            </div>

                            <div className="border-b border-neutral-200 pb-2 sm:border-b-0 sm:pb-0">
                              <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                                Instalación
                              </dt>
                              <dd className="mt-0.5 font-medium text-[#0A0A0A]">
                                {draft.requiresInstallation && selectedProduct.installAvailable
                                  ? 'Incluida en sitio (Anzoátegui)'
                                  : 'Retiro en taller / envío'}
                              </dd>
                            </div>

                            <div>
                              <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
                                Archivo / Observaciones
                              </dt>
                              <dd className="mt-0.5 text-[#0A0A0A]">
                                <span className="font-mono text-xs font-semibold">
                                  {draft.artworkFileName
                                    ? draft.artworkFileName
                                    : 'Pendiente por coordinar'}
                                </span>
                                {draft.technicalNotes && (
                                  <span className="mt-0.5 block text-xs text-[#5C5C5C]">
                                    {draft.technicalNotes}
                                  </span>
                                )}
                              </dd>
                            </div>
                          </dl>

                          <div className="mt-4 flex flex-col justify-between gap-1 border-t border-neutral-300 pt-4 sm:flex-row sm:items-center">
                            <div>
                              <p className="font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                                Total referencial estimado
                              </p>
                              <p className="text-xs text-[#5C5C5C]">
                                Vista previa referencial. Sujeto a medidas y arte final en taller.
                              </p>
                            </div>
                            <p className="font-mono text-2xl font-bold text-[#0A0A0A] tabular-nums sm:text-3xl">
                              ${estimatedTotal.toLocaleString('en-US')} USD
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Client Contact Form */}
                  <div className="mt-6">
                    <h2 className="font-display text-lg font-black tracking-tight text-[#0A0A0A] sm:text-xl">
                      Datos del cliente para emitir proforma
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                          Empresa / Comercio (opcional)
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
                          WhatsApp *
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
                          Email (opcional)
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
                        Notas de entrega / dirección de instalación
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

            {/* DESKTOP / IN-FLOW FOOTER NAVIGATION CONTROLS */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="hidden sm:block">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => goStep((step - 1) as 1 | 2 | 3 | 4)}
                    className="sf-interactive inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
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
                    onClick={() => goStep((step + 1) as 1 | 2 | 3 | 4)}
                    className="sf-interactive hidden min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase hover:bg-[#C40500] sm:inline-flex"
                  >
                    <span>Continuar al paso {step + 1}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleFinalize('system')}
                      className="sf-interactive inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-3 text-xs font-bold tracking-wider text-[#0A0A0A] uppercase hover:border-[#0A0A0A] sm:w-auto"
                    >
                      <FolderArchive className="h-4 w-4" />
                      <span>Archivar solo en sistema</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFinalize('whatsapp')}
                      className="sf-interactive inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#E10600] px-6 py-3 text-xs font-bold tracking-[0.08em] text-white uppercase shadow-sm hover:bg-[#C40500] sm:w-auto"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Generar PDF y enviar a WhatsApp</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MOBILE STICKY ONE-HANDED ACTION BAR (Frosted Glass frame + Solid Red CTA) */}
      {!savedQuote && (
        <div className="sf-glass-light fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200/80 px-4 py-2 sm:hidden">
          <div className="mx-auto flex max-w-[1100px] items-center gap-2.5">
            {step > 1 && (
              <button
                type="button"
                onClick={() => goStep((step - 1) as 1 | 2 | 3 | 4)}
                aria-label="Paso anterior"
                className="sf-interactive inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-neutral-300 bg-white text-[#0A0A0A]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}

            <div className="min-w-0 shrink-0">
              <p className="font-mono text-[10px] font-bold text-[#5C5C5C] uppercase">
                Ref.
              </p>
              <p className="font-mono text-sm font-bold text-[#0A0A0A] tabular-nums">
                ${estimatedTotal.toLocaleString('en-US')}
              </p>
            </div>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => goStep((step + 1) as 1 | 2 | 3 | 4)}
                className="sf-interactive inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#E10600] px-4 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
              >
                <span>Continuar ({step}/4)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleFinalize('whatsapp')}
                className="sf-interactive inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md bg-[#E10600] px-3 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">PDF y WhatsApp</span>
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
