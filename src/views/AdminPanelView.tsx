import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  FileDown,
  FileText,
  Hammer,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { buildWhatsappUrl, exportQuotesCsv, QUOTE_STATUSES } from '../store/quotesStore';
import { PageView, QuoteRecord, QuoteStatus } from '../types';
import { downloadProformaPdf } from '../utils/proformaPdf';

interface AdminPanelViewProps {
  quotes: QuoteRecord[];
  onUpdateStatus: (quoteId: string, status: QuoteStatus) => void;
  onUpdateInternalNotes: (quoteId: string, notes: string) => void;
  onViewSavedProforma: (quote: QuoteRecord) => void;
  onEditQuoteInBuilder: (quote: QuoteRecord) => void;
  onNavigate: (view: PageView) => void;
}

function StatusBadge({ status }: { status: QuoteStatus }) {
  switch (status) {
    case 'Nueva':
      return (
        <span className="inline-flex items-center gap-1.5 rounded border border-[#E10600]/30 bg-[#E10600]/10 px-2 py-0.5 text-xs font-bold text-[#E10600]">
          <Sparkles className="h-3 w-3" />
          <span>Nueva</span>
        </span>
      );
    case 'En Revisión':
      return (
        <span className="inline-flex items-center gap-1.5 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800">
          <Clock className="h-3 w-3" />
          <span>En Revisión</span>
        </span>
      );
    case 'En Producción':
      return (
        <span className="inline-flex items-center gap-1.5 rounded border border-neutral-800 bg-[#0A0A0A] px-2 py-0.5 text-xs font-bold text-white">
          <Hammer className="h-3 w-3 text-[#E10600]" />
          <span>En Producción</span>
        </span>
      );
    case 'Entregada':
      return (
        <span className="inline-flex items-center gap-1.5 rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-3 w-3" />
          <span>Entregada</span>
        </span>
      );
  }
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  quotes,
  onUpdateStatus,
  onUpdateInternalNotes,
  onViewSavedProforma,
  onEditQuoteInBuilder,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | 'Todas'>('Todas');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [notesSavedMsg, setNotesSavedMsg] = useState(false);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState('');

  const selectedQuote = useMemo(
    () => quotes.find((q) => q.id === selectedQuoteId) || null,
    [quotes, selectedQuoteId]
  );

  useEffect(() => {
    if (selectedQuote) {
      setNotesDraft(selectedQuote.internalNotes || '');
      setNotesSavedMsg(false);
    }
  }, [selectedQuote]);

  useEffect(() => {
    if (!selectedQuote) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedQuoteId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedQuote]);

  const counts = useMemo(() => {
    return {
      total: quotes.length,
      nueva: quotes.filter((q) => q.status === 'Nueva').length,
      revision: quotes.filter((q) => q.status === 'En Revisión').length,
      produccion: quotes.filter((q) => q.status === 'En Producción').length,
      entregada: quotes.filter((q) => q.status === 'Entregada').length,
    };
  }, [quotes]);

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((item) => {
      const matchStatus = statusFilter === 'Todas' || item.status === statusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        item.folio.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.clientCompany.toLowerCase().includes(q) ||
        item.productName.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [quotes, search, statusFilter]);

  const handleSaveNotes = () => {
    if (!selectedQuote) return;
    onUpdateInternalNotes(selectedQuote.id, notesDraft);
    setNotesSavedMsg(true);
    setTimeout(() => setNotesSavedMsg(false), 2000);
  };

  const handleDownloadQuotePdf = async (quote: QuoteRecord) => {
    setPdfDownloading(true);
    setPdfFeedback('');
    try {
      const filename = await downloadProformaPdf(quote);
      setPdfFeedback(`PDF descargado: ${filename}`);
      setTimeout(() => setPdfFeedback(''), 3000);
    } finally {
      setPdfDownloading(false);
    }
  };

  return (
    <section className="min-h-[80vh] bg-[#FAFAFA] py-10 lg:py-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-neutral-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider text-[#E10600] uppercase">
              Modo taller · Control de órdenes
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#0A0A0A]">
              Panel de Gestión de Cotizaciones
            </h1>
            <p className="mt-1 text-sm text-[#5C5C5C]">
              Seguimiento de proformas {BRAND.folioPrefix}XXXX guardadas localmente en este navegador.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportQuotesCsv(filteredQuotes)}
              disabled={filteredQuotes.length === 0}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#0A0A0A] uppercase transition-colors hover:border-[#0A0A0A] disabled:opacity-40"
            >
              <Download className="h-4 w-4" />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quote')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#E10600] px-4 py-2 text-xs font-bold text-white uppercase transition-colors hover:bg-[#C40500]"
            >
              <Plus className="h-4 w-4" />
              <span>Nueva cotización</span>
            </button>
          </div>
        </div>

        {/* KPI Bar */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-md border border-neutral-200 bg-white p-4">
            <p className="text-xs font-medium text-[#5C5C5C]">Total</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0A0A0A] tabular-nums">
              {counts.total}
            </p>
          </div>
          <div className="rounded-md border border-neutral-200 bg-white p-4">
            <p className="text-xs font-medium text-[#E10600]">Nuevas</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0A0A0A] tabular-nums">
              {counts.nueva}
            </p>
          </div>
          <div className="rounded-md border border-neutral-200 bg-white p-4">
            <p className="text-xs font-medium text-amber-700">En Revisión</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0A0A0A] tabular-nums">
              {counts.revision}
            </p>
          </div>
          <div className="rounded-md border border-neutral-200 bg-white p-4">
            <p className="text-xs font-medium text-[#0A0A0A]">En Producción</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0A0A0A] tabular-nums">
              {counts.produccion}
            </p>
          </div>
          <div className="col-span-2 rounded-md border border-neutral-200 bg-white p-4 sm:col-span-1">
            <p className="text-xs font-medium text-emerald-700">Entregadas</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0A0A0A] tabular-nums">
              {counts.entregada}
            </p>
          </div>
        </div>

        {/* Search & Status Filter */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['Todas', ...QUOTE_STATUSES] as const).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#0A0A0A] text-white'
                      : 'border border-neutral-200 bg-white text-[#5C5C5C] hover:border-neutral-400 hover:text-[#0A0A0A]'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar folio SF-, cliente o servicio..."
              className="h-10 w-full rounded-md border border-neutral-300 bg-white pr-8 pl-9 text-sm text-[#0A0A0A] placeholder:text-neutral-400 focus:border-[#0A0A0A] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-neutral-400 hover:text-[#0A0A0A]"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Empty state */}
        {filteredQuotes.length === 0 ? (
          <div className="mt-8 rounded-lg border border-neutral-200 bg-white px-6 py-14 text-center">
            <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
              Sin cotizaciones para este filtro
            </h2>
            <p className="mt-2 text-sm text-[#5C5C5C]">
              Ajusta tu búsqueda o registra una nueva proforma en el cotizador guiado.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('Todas');
                }}
                className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
              >
                Ver todas
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quote')}
                className="rounded-md bg-[#E10600] px-4 py-2 text-xs font-bold text-white uppercase hover:bg-[#C40500]"
              >
                Nueva cotización
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="mt-6 hidden overflow-hidden rounded-lg border border-neutral-200 bg-white md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-[#F5F5F5] text-xs font-bold tracking-wider text-[#5C5C5C] uppercase">
                    <th className="px-4 py-3">Folio</th>
                    <th className="px-4 py-3">Cliente / Empresa</th>
                    <th className="px-4 py-3">Servicio y medidas</th>
                    <th className="px-4 py-3 text-right">Ref. USD</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredQuotes.map((quote) => (
                    <tr
                      key={quote.id}
                      className="transition-colors hover:bg-neutral-50"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-mono text-xs font-bold text-[#E10600] tabular-nums">
                          {quote.folio}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#5C5C5C] tabular-nums">
                          {new Date(quote.createdAt).toLocaleDateString('es-VE')}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-semibold text-[#0A0A0A]">{quote.clientName}</p>
                        <p className="text-xs text-[#5C5C5C]">
                          {quote.clientCompany || quote.clientWhatsapp}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-start gap-2.5">
                          {quote.previewPng && (
                            <img
                              src={quote.previewPng}
                              alt={`Mockup ${quote.folio}`}
                              referrerPolicy="no-referrer"
                              className="h-10.5 w-14 shrink-0 rounded border border-neutral-200 bg-[#111111] object-cover"
                            />
                          )}
                          <div>
                            <p className="font-medium text-[#0A0A0A]">{quote.productName}</p>
                            <p className="mt-0.5 font-mono text-xs text-[#5C5C5C] tabular-nums">
                              {quote.dimensionsText} · {quote.quantity} u.
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top font-mono font-bold text-[#0A0A0A] tabular-nums">
                        ${quote.estimatedTotalUsd.toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          aria-label={`Cambiar estado de ${quote.folio}`}
                          value={quote.status}
                          onChange={(e) =>
                            onUpdateStatus(quote.id, e.target.value as QuoteStatus)
                          }
                          className="h-8 rounded border border-neutral-300 bg-white px-2 text-xs font-semibold text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                        >
                          {QUOTE_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <div className="mt-1.5">
                          <StatusBadge status={quote.status} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <button
                          type="button"
                          onClick={() => setSelectedQuoteId(quote.id)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Detalle</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="mt-6 space-y-3 md:hidden">
              {filteredQuotes.map((quote) => (
                <article
                  key={quote.id}
                  className="rounded-lg border border-neutral-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#E10600] tabular-nums">
                        {quote.folio}
                      </p>
                      <h2 className="mt-0.5 font-display text-base font-bold text-[#0A0A0A]">
                        {quote.clientName}
                      </h2>
                      {quote.clientCompany && (
                        <p className="text-xs text-[#5C5C5C]">{quote.clientCompany}</p>
                      )}
                    </div>
                    <StatusBadge status={quote.status} />
                  </div>

                  <div className="mt-3 flex items-center gap-3 border-t border-neutral-100 pt-3 text-xs">
                    {quote.previewPng && (
                      <img
                        src={quote.previewPng}
                        alt={`Mockup ${quote.folio}`}
                        referrerPolicy="no-referrer"
                        className="h-12 w-16 shrink-0 rounded border border-neutral-200 bg-[#111111] object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#0A0A0A]">{quote.productName}</p>
                      <div className="mt-1 flex items-center justify-between text-[#5C5C5C]">
                        <span className="font-mono tabular-nums">
                          {quote.dimensionsText} · {quote.quantity} u.
                        </span>
                        <span className="font-mono text-sm font-bold text-[#0A0A0A] tabular-nums">
                          ${quote.estimatedTotalUsd.toLocaleString('en-US')} USD
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <select
                      aria-label={`Estado de ${quote.folio}`}
                      value={quote.status}
                      onChange={(e) =>
                        onUpdateStatus(quote.id, e.target.value as QuoteStatus)
                      }
                      className="h-10 flex-1 rounded-md border border-neutral-300 bg-white px-2.5 text-xs font-semibold text-[#0A0A0A]"
                    >
                      {QUOTE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedQuoteId(quote.id)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#0A0A0A] px-4 text-xs font-bold text-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Ver ficha</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {/* DETAIL MODAL / DRAWER */}
      {selectedQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-detail-title"
          onClick={() => setSelectedQuoteId(null)}
        >
          <div
            className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dark Folio Header */}
            <div className="flex items-start justify-between gap-4 bg-[#0A0A0A] p-6 text-white">
              <div>
                <p className="font-mono text-xs font-semibold text-[#E10600]">
                  ORDEN DE COTIZACIÓN
                </p>
                <h2
                  id="quote-detail-title"
                  className="mt-1 font-mono text-2xl font-bold text-white tabular-nums"
                >
                  {selectedQuote.folio}
                </h2>
                <p className="mt-1 text-xs text-neutral-400">
                  Registrada el {new Date(selectedQuote.createdAt).toLocaleString('es-VE')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuoteId(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-700 text-white hover:border-white"
                aria-label="Cerrar ficha de cotización"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 p-6">
              {/* Status switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#5C5C5C] uppercase">
                    Estado actual
                  </p>
                  <div className="mt-1.5">
                    <StatusBadge status={selectedQuote.status} />
                  </div>
                </div>
                <div>
                  <label htmlFor="detail-status-select" className="sr-only">
                    Cambiar estado
                  </label>
                  <select
                    id="detail-status-select"
                    value={selectedQuote.status}
                    onChange={(e) =>
                      onUpdateStatus(selectedQuote.id, e.target.value as QuoteStatus)
                    }
                    className="h-10 rounded-md border border-neutral-300 bg-white px-3 text-xs font-bold text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                  >
                    {QUOTE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        Mover a: {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Client info */}
              <div>
                <h3 className="text-xs font-bold tracking-wider text-[#5C5C5C] uppercase">
                  Cliente
                </h3>
                <div className="mt-2 space-y-1 text-sm">
                  <p className="font-bold text-[#0A0A0A]">{selectedQuote.clientName}</p>
                  {selectedQuote.clientCompany && (
                    <p className="text-[#5C5C5C]">{selectedQuote.clientCompany}</p>
                  )}
                  <p className="font-mono text-xs text-[#0A0A0A]">
                    WhatsApp: {selectedQuote.clientWhatsapp}
                  </p>
                  {selectedQuote.clientEmail && (
                    <p className="text-xs text-[#5C5C5C]">{selectedQuote.clientEmail}</p>
                  )}
                  {selectedQuote.clientNotes && (
                    <p className="mt-2 rounded bg-[#F5F5F5] p-2.5 text-xs text-[#0A0A0A]">
                      {selectedQuote.clientNotes}
                    </p>
                  )}
                </div>
              </div>

              {/* Technical specs */}
              <div className="border-t border-neutral-200 pt-4">
                <h3 className="text-xs font-bold tracking-wider text-[#5C5C5C] uppercase">
                  Especificaciones técnicas
                </h3>
                <dl className="mt-2.5 space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5C5C5C]">Producto</dt>
                    <dd className="text-right font-semibold text-[#0A0A0A]">
                      {selectedQuote.productName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5C5C5C]">Material</dt>
                    <dd className="text-right text-[#0A0A0A]">{selectedQuote.material}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5C5C5C]">Acabado</dt>
                    <dd className="text-right text-[#0A0A0A]">{selectedQuote.finish}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5C5C5C]">Medidas / Cantidad</dt>
                    <dd className="text-right font-mono text-xs font-semibold text-[#0A0A0A] tabular-nums">
                      {selectedQuote.dimensionsText} · {selectedQuote.quantity} u.
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5C5C5C]">Instalación</dt>
                    <dd className="text-right text-[#0A0A0A]">
                      {selectedQuote.requiresInstallation ? 'Incluida en sitio' : 'Retiro en taller'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#5C5C5C]">Archivo / Diseño</dt>
                    <dd className="text-right font-mono text-xs text-[#0A0A0A]">
                      {selectedQuote.artworkPending
                        ? 'Pendiente por coordinar'
                        : `${selectedQuote.artworkFileName || 'Adjunto'} ${
                            selectedQuote.artworkFileSize ? `(${selectedQuote.artworkFileSize})` : ''
                          }`}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-neutral-100 pt-2">
                    <dt className="font-semibold text-[#0A0A0A]">Total referencial</dt>
                    <dd className="font-mono text-base font-bold text-[#E10600] tabular-nums">
                      ${selectedQuote.estimatedTotalUsd.toLocaleString('en-US')} USD
                    </dd>
                  </div>
                </dl>
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold tracking-wider text-[#5C5C5C] uppercase">
                      Vista previa 2D
                    </p>
                    {selectedQuote.previewPng && (
                      <a
                        href={selectedQuote.previewPng}
                        download={`${selectedQuote.folio}-mockup.png`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#E10600] uppercase hover:underline"
                      >
                        <Download className="h-3 w-3" />
                        <span>Descargar PNG</span>
                      </a>
                    )}
                  </div>

                  {selectedQuote.previewPng ? (
                    <div className="mt-2 overflow-hidden rounded-md border border-neutral-200 bg-[#111111]">
                      <img
                        src={selectedQuote.previewPng}
                        alt={`Mockup ${selectedQuote.productName}`}
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="flex items-center justify-between bg-[#0A0A0A] px-3 py-1.5 font-mono text-[10px] text-neutral-300">
                        <span>Mockup 2D · {selectedQuote.templateLabel || 'Soporte'}</span>
                        {selectedQuote.mockupTransform && (
                          <span>
                            Escala {Math.round(selectedQuote.mockupTransform.scale * 100)}% · Rot{' '}
                            {selectedQuote.mockupTransform.rotation}°
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-col items-center justify-center rounded-md border border-dashed border-neutral-300 bg-[#FAFAFA] px-4 py-6 text-center">
                      <p className="font-mono text-xs font-bold text-[#0A0A0A] uppercase">
                        Preview pendiente — coordinar arte
                      </p>
                      <p className="mt-1 text-xs text-[#5C5C5C]">
                        {selectedQuote.artworkFileName
                          ? `Archivo registrado: ${selectedQuote.artworkFileName}. Puedes cargar PNG/SVG al editar en el cotizador.`
                          : 'Sin archivo raster cargado; abre en cotizador para previsualizar sobre el soporte.'}
                      </p>
                    </div>
                  )}
                </div>

                {selectedQuote.technicalNotes && (
                  <p className="mt-3 rounded bg-[#F5F5F5] p-2.5 text-xs text-[#0A0A0A]">
                    <span className="font-semibold">Notas de obra:</span>{' '}
                    {selectedQuote.technicalNotes}
                  </p>
                )}
              </div>

              {/* Internal Workshop Notes */}
              <div className="border-t border-neutral-200 pt-4">
                <label
                  htmlFor="internal-notes"
                  className="block text-xs font-bold tracking-wider text-[#5C5C5C] uppercase"
                >
                  Notas internas de taller
                </label>
                <textarea
                  id="internal-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Registra medidas verificadas en sitio, abono, responsable de montaje..."
                  className="mt-2 w-full rounded-md border border-neutral-300 p-3 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none"
                />
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-emerald-700">
                    {notesSavedMsg ? 'Notas guardadas localmente' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="rounded-md bg-[#0A0A0A] px-4 py-2 text-xs font-bold text-white uppercase hover:bg-neutral-800"
                  >
                    Guardar notas
                  </button>
                </div>
              </div>

              {/* Status History */}
              <div className="border-t border-neutral-200 pt-4">
                <h3 className="text-xs font-bold tracking-wider text-[#5C5C5C] uppercase">
                  Historial de estado
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs">
                  {selectedQuote.history.map((entry, idx) => (
                    <li key={`${entry.timestamp}-${idx}`} className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-bold text-[#0A0A0A]">{entry.status}</span>
                        {entry.note && (
                          <p className="text-[#5C5C5C]">{entry.note}</p>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-[#5C5C5C] tabular-nums shrink-0">
                        {new Date(entry.timestamp).toLocaleString('es-VE', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Footer action: PDF download + Dual reopen + WhatsApp follow-up */}
            <div className="space-y-2.5 border-t border-neutral-200 bg-[#FAFAFA] p-4">
              {pdfFeedback && (
                <p className="font-mono text-[11px] font-bold text-emerald-700 uppercase">
                  {pdfFeedback}
                </p>
              )}
              <button
                type="button"
                disabled={pdfDownloading}
                onClick={() => handleDownloadQuotePdf(selectedQuote)}
                className="sf-interactive flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#0A0A0A] bg-white px-4 py-2 text-xs font-bold text-[#0A0A0A] uppercase hover:bg-neutral-100 disabled:opacity-60"
              >
                <FileDown className="h-4 w-4 text-[#E10600]" />
                <span>
                  {pdfDownloading
                    ? 'Generando Proforma PDF...'
                    : 'Descargar Proforma PDF'}
                </span>
              </button>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedQuote;
                    setSelectedQuoteId(null);
                    onViewSavedProforma(target);
                  }}
                  className="sf-interactive inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-bold text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span>Ver proforma / WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedQuote;
                    setSelectedQuoteId(null);
                    onEditQuoteInBuilder(target);
                  }}
                  className="sf-interactive inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[#0A0A0A] px-3 py-2 text-xs font-bold text-white uppercase hover:bg-neutral-800"
                >
                  <Edit3 className="h-3.5 w-3.5 shrink-0" />
                  <span>Editar en cotizador</span>
                </button>
              </div>
              <a
                href={buildWhatsappUrl(selectedQuote)}
                target="_blank"
                rel="noopener noreferrer"
                className="sf-interactive flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#E10600] px-4 py-2.5 text-xs font-bold text-white uppercase hover:bg-[#C40500]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar seguimiento por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
