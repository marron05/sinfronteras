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
      className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur-sm transition-shadow duration-200 ${
        scrolled
          ? 'border-neutral-300 shadow-[0_8px_24px_-14px_rgba(0,0,0,0.22)]'
          : 'border-neutral-200'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 md:h-16 md:gap-8">
        {/* Zone 1: Brand mark + single-line wordmark */}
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
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-black/15 md:h-10 md:w-10"
          />
          <span className="font-display text-base font-black tracking-tight text-[#0A0A0A] whitespace-nowrap shrink-0 md:text-lg">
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
                    ? 'text-[#0A0A0A]'
                    : 'text-[#5C5C5C] hover:text-[#0A0A0A]'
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

        {/* Zone 3: Single primary CTA + Mobile menu toggle */}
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
            className="sf-interactive inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 text-[#0A0A0A] hover:bg-neutral-100 md:hidden"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-3 md:hidden">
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
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#0A0A0A] hover:bg-neutral-100'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'admin' && (
                    <span className="font-mono text-xs tabular-nums opacity-80">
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
