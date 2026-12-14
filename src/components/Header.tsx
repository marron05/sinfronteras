import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../data/brand';
import { PageView } from '../types';

interface HeaderProps {
  activeView: PageView;
  onNavigate: (view: PageView) => void;
  quotesCount: number;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Inicio' },
  { id: 'catalog', label: 'Catálogo' },
  { id: 'workshop', label: 'Sede / Taller' },
  { id: 'quote', label: 'Cotizador' },
  { id: 'admin', label: 'Gestión' },
];

export const Header: React.FC<HeaderProps> = ({ activeView, onNavigate, quotesCount }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelect = (view: PageView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header
      className={`sf-glass-header fixed inset-x-0 top-0 z-40 transition-shadow duration-200 ${
        scrolled ? 'sf-glass-header--scrolled' : ''
      }`}
      style={{
        backdropFilter: 'blur(22px) saturate(185%)',
        WebkitBackdropFilter: 'blur(22px) saturate(185%)',
      }}
    >
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 md:h-16 md:gap-8">
        {/* Zone 1: Circular SF logo + crisp single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="sf-interactive flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600] md:gap-3"
          aria-label="Sin Fronteras Publicidad — Ir al inicio"
        >
          <img
            src={BRAND.logoUrl}
            alt="Logo Sin Fronteras Publicidad"
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-white/25 md:h-10 md:w-10"
          />
          <span className="font-display text-base font-black tracking-tight text-white whitespace-nowrap shrink-0 md:text-lg">
            {BRAND.shortName}
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`sf-interactive relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600] ${
                  isActive
                    ? 'text-white'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                <span>
                  {item.label}
                  {item.id === 'admin' ? ` (${quotesCount})` : ''}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#E10600] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Solid primary red CTA (no glass on primary CTA) + Mobile toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => handleSelect('quote')}
            className="sf-interactive hidden sm:inline-flex items-center justify-center rounded-md bg-[#E10600] px-4 py-2 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 hover:bg-[#C40500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
          >
            Cotizar proyecto
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="sf-interactive inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white hover:bg-white/10 md:hidden"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dark Liquid Glass drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#080808]/95 px-4 py-3 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Menú móvil">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`sf-interactive flex min-h-[44px] items-center justify-between rounded-md px-3 text-sm font-semibold ${
                    isActive
                      ? 'bg-white/12 text-white ring-1 ring-white/15'
                      : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'admin' && (
                    <span className="font-mono text-xs tabular-nums text-[#E10600]">
                      {quotesCount}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect('quote')}
              className="sf-interactive mt-2 flex min-h-[44px] items-center justify-center rounded-md bg-[#E10600] px-4 text-sm font-bold text-white uppercase hover:bg-[#C40500]"
            >
              Cotizar proyecto
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
