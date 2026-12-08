import React from 'react';
import { ArrowUpRight, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/brand';
import { PageView } from '../types';

interface FooterProps {
  onNavigate: (view: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-sf-grid-dark border-t border-neutral-800 text-white">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3.5">
              <img
                src={BRAND.logoUrl}
                alt="Sin Fronteras Publicidad"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full object-cover ring-1 ring-white/15"
              />
              <div>
                <p className="font-display text-lg font-extrabold tracking-tight text-white">
                  {BRAND.name}
                </p>
                <p className="text-sm font-medium text-[#E10600]">{BRAND.claim}</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-300">
              {BRAND.subClaim} Producción directa e instalación de vallas, corpóreos, gigantografía, rotulación, láser CO2 y uniformes en Puerto La Cruz y todo Anzoátegui.
            </p>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-3">
            <h2 className="font-display text-xs font-bold tracking-wider text-neutral-400 uppercase">
              Navegación
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-neutral-300 transition-colors hover:text-white"
                >
                  Inicio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="text-neutral-300 transition-colors hover:text-white"
                >
                  Catálogo & Servicios
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="text-neutral-300 transition-colors hover:text-white"
                >
                  Cotizador Guiado (4 pasos)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('workshop')}
                  className="text-neutral-300 transition-colors hover:text-white"
                >
                  Sede / Taller Puerto La Cruz
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="text-neutral-300 transition-colors hover:text-white"
                >
                  Panel de Gestión
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Location column */}
          <div className="md:col-span-4">
            <h2 className="font-display text-xs font-bold tracking-wider text-neutral-400 uppercase">
              Taller y Contacto
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" />
                <span>{BRAND.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" />
                <div>
                  <a
                    href={`https://wa.me/${BRAND.whatsappNumberE164}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono font-medium text-white transition-colors hover:text-[#E10600]"
                  >
                    WhatsApp: {BRAND.whatsappDisplay}
                  </a>
                  <p className="text-xs text-neutral-400">({BRAND.whatsappPlaceholderNote})</p>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 shrink-0 text-[#E10600]" />
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-white transition-colors hover:text-[#E10600]"
                >
                  <span>{BRAND.instagramHandle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-neutral-800 pt-6 text-xs text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {BRAND.legalName}</p>
          <p className="font-mono">RIF: {BRAND.rifPlaceholder}</p>
        </div>
      </div>
    </footer>
  );
};
