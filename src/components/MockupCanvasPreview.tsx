import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Move,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { DEFAULT_MOCKUP_TRANSFORM } from '../data/mockups';
import { MockupTemplateVariant, MockupTransform } from '../types';

interface MockupCanvasPreviewProps {
  template: MockupTemplateVariant;
  variants: MockupTemplateVariant[];
  onSelectVariant: (variantId: string) => void;
  artworkDataUrl: string;
  artworkFileName: string;
  transform: MockupTransform;
  onChangeTransform: (next: MockupTransform) => void;
  onExportPng: (pngDataUrl: string) => void;
  onRequestUploadClick: () => void;
}

const CANVAS_W = 960;
const CANVAS_H = 720;
const EXPORT_W = 640;
const EXPORT_H = 480;

/**
 * Ensures SVG data URLs carry explicit pixel width/height attributes and xmlns so
 * HTML5 Canvas drawImage renders them reliably across browsers even when exported
 * with percentage units (e.g. width="100%"), mm/pt units, or only viewBox.
 */
function normalizeSvgDataUrl(dataUrl: string): string {
  if (!dataUrl.startsWith('data:image/svg+xml')) return dataUrl;
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return dataUrl;
    const header = dataUrl.slice(0, commaIdx);
    const payload = dataUrl.slice(commaIdx + 1);
    const svgText = header.includes(';base64')
      ? new TextDecoder().decode(
          Uint8Array.from(atob(payload), (c) => c.charCodeAt(0))
        )
      : decodeURIComponent(payload);

    const svgTagMatch = svgText.match(/<svg\b([^>]*)>/i);
    if (!svgTagMatch) return dataUrl;

    const attrs = svgTagMatch[1];
    const widthAttrMatch = attrs.match(/\bwidth\s*=\s*["']([^"']+)["']/i);
    const heightAttrMatch = attrs.match(/\bheight\s*=\s*["']([^"']+)["']/i);
    const hasXmlns = /\bxmlns\s*=/i.test(attrs);

    const isNumericPx = (val?: string) =>
      Boolean(val && /^\s*\d+(\.\d+)?(px)?\s*$/i.test(val) && parseFloat(val) > 0);

    if (hasXmlns && isNumericPx(widthAttrMatch?.[1]) && isNumericPx(heightAttrMatch?.[1])) {
      return dataUrl;
    }

    let targetW = 800;
    let targetH = 800;
    const vbMatch = attrs.match(/viewBox\s*=\s*["']([^"']+)["']/i);
    if (vbMatch) {
      const parts = vbMatch[1]
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        const aspect = parts[2] / parts[3];
        if (aspect >= 1) {
          targetW = 800;
          targetH = Math.max(100, Math.round(800 / aspect));
        } else {
          targetH = 800;
          targetW = Math.max(100, Math.round(800 * aspect));
        }
      }
    }

    let cleanedAttrs = attrs
      .replace(/\s*\bwidth\s*=\s*["'][^"']*["']/gi, '')
      .replace(/\s*\bheight\s*=\s*["'][^"']*["']/gi, '');
    if (!hasXmlns) {
      cleanedAttrs += ' xmlns="http://www.w3.org/2000/svg"';
    }
    cleanedAttrs += ` width="${targetW}" height="${targetH}"`;

    const updatedSvg = svgText.replace(/<svg\b([^>]*)>/i, `<svg${cleanedAttrs}>`);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(updatedSvg)}`;
  } catch {
    return dataUrl;
  }
}

function computePlacement(
  template: MockupTemplateVariant,
  transform: MockupTransform,
  imgW: number,
  imgH: number,
  canvasW: number,
  canvasH: number
) {
  const zoneX = (template.artZone.x / 100) * canvasW;
  const zoneY = (template.artZone.y / 100) * canvasH;
  const zoneW = (template.artZone.width / 100) * canvasW;
  const zoneH = (template.artZone.height / 100) * canvasH;

  const safeW = Math.max(1, imgW);
  const safeH = Math.max(1, imgH);
  const imgAspect = safeW / safeH;
  const zoneAspect = zoneW / zoneH;

  let baseW = zoneW * 0.84;
  let baseH = zoneH * 0.84;

  if (template.defaultFit === 'width') {
    baseW = zoneW * 0.86;
    baseH = baseW / imgAspect;
  } else if (template.defaultFit === 'height') {
    baseH = zoneH * 0.86;
    baseW = baseH * imgAspect;
  } else {
    if (imgAspect > zoneAspect) {
      baseW = zoneW * 0.86;
      baseH = baseW / imgAspect;
    } else {
      baseH = zoneH * 0.86;
      baseW = baseH * imgAspect;
    }
  }

  const drawW = baseW * transform.scale;
  const drawH = baseH * transform.scale;
  const centerX = zoneX + zoneW / 2 + (transform.x / 100) * zoneW;
  const centerY = zoneY + zoneH / 2 + (transform.y / 100) * zoneH;

  const halfW = drawW / 2;
  const halfH = drawH / 2;
  const isOutOfBounds =
    centerX - halfW < zoneX - 4 ||
    centerX + halfW > zoneX + zoneW + 4 ||
    centerY - halfH < zoneY - 4 ||
    centerY + halfH > zoneY + zoneH + 4;

  return {
    zoneX,
    zoneY,
    zoneW,
    zoneH,
    drawW,
    drawH,
    centerX,
    centerY,
    isOutOfBounds,
  };
}

export const MockupCanvasPreview: React.FC<MockupCanvasPreviewProps> = ({
  template,
  variants,
  onSelectVariant,
  artworkDataUrl,
  artworkFileName,
  transform,
  onChangeTransform,
  onExportPng,
  onRequestUploadClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const artImgRef = useRef<HTMLImageElement | null>(null);

  const [bgLoadedKey, setBgLoadedKey] = useState('');
  const [bgError, setBgError] = useState(false);
  const [artLoadedKey, setArtLoadedKey] = useState('');
  const [artError, setArtError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [outOfBounds, setOutOfBounds] = useState(false);

  const dragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const normalizedArtUrl = useMemo(
    () => (artworkDataUrl ? normalizeSvgDataUrl(artworkDataUrl) : ''),
    [artworkDataUrl]
  );

  const isNonRasterAttachment = useMemo(() => {
    return Boolean(artworkFileName) && !artworkDataUrl;
  }, [artworkFileName, artworkDataUrl]);

  // Load template background image
  useEffect(() => {
    let cancelled = false;
    setBgError(false);
    setBgLoadedKey('');
    bgImgRef.current = null;
    const img = new Image();
    if (!template.image.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = async () => {
      if (cancelled) return;
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Proceed even if decode rejects for already-decoded bitmaps
      }
      if (cancelled) return;
      bgImgRef.current = img;
      setBgLoadedKey(`${template.id}-${template.image}-${Date.now()}`);
    };
    img.onerror = () => {
      if (cancelled) return;
      bgImgRef.current = null;
      setBgError(true);
      setBgLoadedKey(`err-${Date.now()}`);
    };
    img.src = template.image;
    return () => {
      cancelled = true;
    };
  }, [template.id, template.image]);

  // Load customer uploaded artwork image
  useEffect(() => {
    if (!normalizedArtUrl) {
      artImgRef.current = null;
      setArtLoadedKey('');
      setArtError(false);
      setOutOfBounds(false);
      return;
    }

    let cancelled = false;
    setArtError(false);
    setArtLoadedKey('');
    const img = new Image();
    img.onload = async () => {
      if (cancelled) return;
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Proceed even if SVG decode rejects in older engines
      }
      if (cancelled) return;
      artImgRef.current = img;
      setArtLoadedKey(`${artworkFileName}-${Date.now()}`);
    };
    img.onerror = () => {
      if (cancelled) return;
      artImgRef.current = null;
      setArtError(true);
      setArtLoadedKey('');
      onExportPng('');
    };
    img.src = normalizedArtUrl;

    return () => {
      cancelled = true;
    };
  }, [normalizedArtUrl, artworkFileName, onExportPng]);

  const drawComposite = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
      showGuides: boolean
    ) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 0, width, height);

      const bg = bgImgRef.current;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, width, height);
      }

      const zoneX = (template.artZone.x / 100) * width;
      const zoneY = (template.artZone.y / 100) * height;
      const zoneW = (template.artZone.width / 100) * width;
      const zoneH = (template.artZone.height / 100) * height;

      const art = artImgRef.current;
      let oob = false;

      if (art && art.complete && (art.naturalWidth > 0 || art.width > 0) && normalizedArtUrl) {
        const artW = art.naturalWidth || art.width || 400;
        const artH = art.naturalHeight || art.height || 400;
        const placement = computePlacement(
          template,
          transform,
          artW,
          artH,
          width,
          height
        );
        oob = placement.isOutOfBounds;

        ctx.save();
        ctx.translate(placement.centerX, placement.centerY);
        ctx.rotate((transform.rotation * Math.PI) / 180);

        if (template.surfaceMode === 'illuminated-night') {
          ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';
          ctx.shadowBlur = Math.round(width * 0.018);
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        } else if (template.surfaceMode === 'acrylic-etched') {
          ctx.globalAlpha = 0.88;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
          ctx.shadowBlur = 6;
          ctx.shadowOffsetY = 2;
        } else {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
          ctx.shadowBlur = 5;
          ctx.shadowOffsetY = 2;
        }

        ctx.drawImage(
          art,
          -placement.drawW / 2,
          -placement.drawH / 2,
          placement.drawW,
          placement.drawH
        );
        ctx.restore();
      }

      if (showGuides) {
        ctx.save();
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = isDragging || oob ? 2.5 : 1.75;
        ctx.strokeStyle = oob
          ? '#F59E0B'
          : normalizedArtUrl
            ? 'rgba(225, 6, 0, 0.85)'
            : 'rgba(225, 6, 0, 0.95)';
        ctx.fillStyle = normalizedArtUrl
          ? 'transparent'
          : 'rgba(10, 10, 10, 0.38)';
        ctx.fillRect(zoneX, zoneY, zoneW, zoneH);
        ctx.strokeRect(zoneX, zoneY, zoneW, zoneH);
        ctx.restore();
      }

      return oob;
    },
    [template, transform, normalizedArtUrl, isDragging]
  );

  // Export clean PNG (no dashed guides) helper
  const exportCleanPng = useCallback(() => {
    if (!normalizedArtUrl || !artImgRef.current || !bgImgRef.current) return;
    const offscreen = document.createElement('canvas');
    offscreen.width = EXPORT_W;
    offscreen.height = EXPORT_H;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    drawComposite(ctx, EXPORT_W, EXPORT_H, false);
    try {
      const pngUrl = offscreen.toDataURL('image/png');
      onExportPng(pngUrl);
    } catch {
      // Ignore security taint if ever triggered
    }
  }, [drawComposite, normalizedArtUrl, onExportPng]);

  // Redraw interactive canvas whenever dependencies update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const oob = drawComposite(ctx, CANVAS_W, CANVAS_H, true);
    setOutOfBounds(oob);
  }, [drawComposite, bgLoadedKey, artLoadedKey]);

  // Synchronous PNG export on load/variant/control release; throttled while actively dragging
  useEffect(() => {
    if (!normalizedArtUrl || !artLoadedKey || !bgLoadedKey || bgError || artError) return;
    if (!isDragging) {
      exportCleanPng();
      return;
    }
    const timer = window.setTimeout(exportCleanPng, 120);
    return () => window.clearTimeout(timer);
  }, [
    exportCleanPng,
    normalizedArtUrl,
    bgLoadedKey,
    artLoadedKey,
    bgError,
    artError,
    isDragging,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!normalizedArtUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: transform.x,
      startY: transform.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragOriginRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const zonePxW = (template.artZone.width / 100) * rect.width;
    const zonePxH = (template.artZone.height / 100) * rect.height;

    const deltaX = ((e.clientX - dragOriginRef.current.clientX) / Math.max(1, zonePxW)) * 100;
    const deltaY = ((e.clientY - dragOriginRef.current.clientY) / Math.max(1, zonePxH)) * 100;

    const nextX = Math.max(-45, Math.min(45, Math.round(dragOriginRef.current.startX + deltaX)));
    const nextY = Math.max(-45, Math.min(45, Math.round(dragOriginRef.current.startY + deltaY)));

    onChangeTransform({
      ...transform,
      x: nextX,
      y: nextY,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    setIsDragging(false);
    dragOriginRef.current = null;
    exportCleanPng();
  };

  const nudgePosition = (dx: number, dy: number) => {
    onChangeTransform({
      ...transform,
      x: Math.max(-45, Math.min(45, transform.x + dx)),
      y: Math.max(-45, Math.min(45, transform.y + dy)),
    });
  };

  return (
    <div className="space-y-4">
      {/* Variant selector rendered ONLY when product has >1 template */}
      {variants.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] font-bold tracking-wider text-[#5C5C5C] uppercase">
            Variante de soporte:
          </span>
          {variants.map((variant) => {
            const active = variant.id === template.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => onSelectVariant(variant.id)}
                className={`sf-interactive min-h-[38px] rounded-md px-3 py-1.5 font-mono text-[11px] font-bold tracking-wide uppercase ${
                  active
                    ? 'bg-[#0A0A0A] text-white'
                    : 'border border-neutral-300 bg-white text-[#5C5C5C] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
                }`}
              >
                {variant.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Main 2D Canvas Stage (content stays 100% sharp; selective dark glass on floating chips) */}
      <div className="relative overflow-hidden rounded-lg border border-neutral-300 bg-[#111111] shadow-sm">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`block aspect-[4/3] w-full transition-opacity duration-200 ${
            normalizedArtUrl ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-default'
          }`}
        />

        {/* Top technical overlay with selective dark glass */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider uppercase">
          <span className="sf-glass-dark rounded px-2.5 py-1 font-bold text-white">
            {template.label}
          </span>
          {normalizedArtUrl && (
            <span className="sf-glass-dark hidden items-center gap-1 rounded px-2.5 py-1 text-neutral-100 sm:inline-flex">
              <Move className="h-3 w-3 text-[#E10600]" />
              <span>Arrastra el logo sobre la plantilla</span>
            </span>
          )}
        </div>

        {/* Empty State Overlay when NO renderable artwork uploaded */}
        {!normalizedArtUrl && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 p-4">
            <div className="max-w-sm rounded-lg border border-white/15 bg-[#0A0A0A]/92 p-5 text-center text-white shadow-xl backdrop-blur-xs">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#E10600] uppercase">
                {isNonRasterAttachment ? 'Archivo vectorial / PDF adjunto' : 'Vista previa sin archivo'}
              </p>
              <p className="mt-2 font-display text-base font-extrabold text-white sm:text-lg">
                {isNonRasterAttachment
                  ? `Adjuntaste "${artworkFileName}" para taller`
                  : 'Sube tu logo o arte para ver cómo quedaría en este producto'}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                {isNonRasterAttachment
                  ? 'Los archivos PDF/AI/CDR no se renderizan directo en el navegador. Sube también un PNG, JPG o SVG para ver el mockup 2D ahora.'
                  : `Zona delimitada: ${template.notes}.`}
              </p>
              <button
                type="button"
                onClick={onRequestUploadClick}
                className="sf-interactive mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#E10600] px-4 py-2 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C40500]"
              >
                <Upload className="h-4 w-4" />
                <span>{isNonRasterAttachment ? 'Subir PNG/JPG/SVG' : 'Subir logo o arte'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Artwork decode error message */}
        {normalizedArtUrl && artError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/65 p-4">
            <div className="max-w-sm rounded-lg border border-white/15 bg-[#0A0A0A] p-5 text-center text-white">
              <p className="font-mono text-xs font-bold text-[#E10600] uppercase">
                No se pudo previsualizar la imagen
              </p>
              <p className="mt-2 text-xs text-neutral-300">
                Prueba exportar tu logotipo como PNG o JPG estándar y volver a cargarlo.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Out-of-bounds warning */}
      {normalizedArtUrl && outOfBounds && (
        <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Tu diseño sobresale de la zona útil recomendada ({template.notes}). Reduce la escala o céntralo.
          </span>
        </div>
      )}

      {/* Transform Controls (Scale, Move/Drag + Fine Nudge, Rotation, Reset) */}
      {normalizedArtUrl && !artError && (
        <div className="rounded-md border border-neutral-200 bg-[#FAFAFA] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-bold tracking-wider text-[#0A0A0A] uppercase">
                Controles de logo · {template.notes}
              </span>
              <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 uppercase">
                Aplicado en vivo
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChangeTransform({ ...DEFAULT_MOCKUP_TRANSFORM })}
              className="sf-interactive inline-flex min-h-[38px] items-center gap-1.5 rounded border border-neutral-300 bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#0A0A0A] uppercase hover:border-[#0A0A0A]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px]">
                <label htmlFor="mockup-scale" className="font-bold text-[#0A0A0A] uppercase">
                  Escala
                </label>
                <span className="font-bold text-[#E10600] tabular-nums">
                  {Math.round(transform.scale * 100)}%
                </span>
              </div>
              <input
                id="mockup-scale"
                type="range"
                min={0.4}
                max={1.8}
                step={0.05}
                value={transform.scale}
                onChange={(e) =>
                  onChangeTransform({ ...transform, scale: parseFloat(e.target.value) })
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#E10600]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between font-mono text-[11px]">
                <label htmlFor="mockup-rotation" className="font-bold text-[#0A0A0A] uppercase">
                  Rotación
                </label>
                <span className="font-bold text-[#0A0A0A] tabular-nums">
                  {transform.rotation}°
                </span>
              </div>
              <input
                id="mockup-rotation"
                type="range"
                min={-30}
                max={30}
                step={1}
                value={transform.rotation}
                onChange={(e) =>
                  onChangeTransform({ ...transform, rotation: parseInt(e.target.value, 10) })
                }
                className="mt-2 h-2 w-full cursor-pointer accent-[#0A0A0A]"
              />
            </div>
          </div>

          {/* Drag explanation + quick directional nudge for mobile */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3">
            <p className="font-mono text-[11px] text-[#5C5C5C]">
              Arrastra en la imagen o ajusta posición (X: {transform.x}% · Y: {transform.y}%)
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Mover a la izquierda"
                onClick={() => nudgePosition(-4, 0)}
                className="sf-interactive inline-flex h-9 w-9 items-center justify-center rounded border border-neutral-300 bg-white text-[#0A0A0A] hover:border-[#0A0A0A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Mover arriba"
                onClick={() => nudgePosition(0, -4)}
                className="sf-interactive inline-flex h-9 w-9 items-center justify-center rounded border border-neutral-300 bg-white text-[#0A0A0A] hover:border-[#0A0A0A]"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Mover abajo"
                onClick={() => nudgePosition(0, 4)}
                className="sf-interactive inline-flex h-9 w-9 items-center justify-center rounded border border-neutral-300 bg-white text-[#0A0A0A] hover:border-[#0A0A0A]"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Mover a la derecha"
                onClick={() => nudgePosition(4, 0)}
                className="sf-interactive inline-flex h-9 w-9 items-center justify-center rounded border border-neutral-300 bg-white text-[#0A0A0A] hover:border-[#0A0A0A]"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory disclaimer */}
      <p className="text-xs text-[#5C5C5C]">
        Vista previa referencial. El resultado final puede variar según material e instalación.
      </p>
    </div>
  );
};
