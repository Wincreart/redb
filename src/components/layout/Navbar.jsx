import React, { useEffect, useState } from 'react';
import { Globe, HelpCircle, Menu, UserCircle, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Nosotros', href: '#nosotros' },
  { label: 'Planes', href: '#planes' },
  { label: 'Contacto', href: '#contacto' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const updateScrollState = () => {
      setScrolled(window.scrollY > 40);
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom && document.getElementById('contacto')) {
        setActiveSection('contacto');
        return;
      }
      const midY = window.innerHeight * 0.4;
      const sections = ['contacto', 'planes', 'nosotros', 'home'];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY) {
          setActiveSection(id);
          return;
        }
      }
    };

    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    updateScrollState();
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 z-50 w-full transition-colors duration-300 ${
        scrolled || mobileMenuOpen
          ? 'bg-black/80 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/55 via-black/20 to-transparent'
      }`}
    >
      <div className="relative mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between px-5 md:h-20 md:px-10">
        {/* Izquierda: Logo RED B en blanco */}
        <a
          href="#home"
          onClick={handleLinkClick}
          aria-label="RED B Inicio"
          className="relative z-10 flex shrink-0 items-center transition-opacity duration-200 hover:opacity-85"
        >
          <img
            src="/assets/logo/logo-redb-blanco.png"
            alt="RED B"
            className="h-[18px] w-auto select-none object-contain sm:h-[20px] md:h-[22px]"
          />
        </a>

        {/* Centro (Escritorio): enlaces minimalistas con punto indicador cian activo */}
        <nav
          aria-label="Navegación principal"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex lg:gap-10"
        >
          {NAV_LINKS.map((link) => {
            const isActive = `#${activeSection}` === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-1 text-[14px] font-medium tracking-[0.02em] transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-white/85 hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#00D8FF] shadow-[0_0_8px_#00D8FF,0_0_14px_rgba(0,216,255,0.8)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Derecha (Escritorio): 3 iconos outline blancos */}
        <div className="hidden items-center gap-4 md:flex">
          <button
            type="button"
            aria-label="Ayuda"
            title="Ayuda"
            className="rounded-full p-1 text-white/90 transition-colors duration-200 hover:text-[#00D8FF]"
          >
            <HelpCircle className="h-[22px] w-[22px]" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            aria-label="Idioma y Región"
            title="Idioma / Región"
            className="rounded-full p-1 text-white/90 transition-colors duration-200 hover:text-[#00D8FF]"
          >
            <Globe className="h-[22px] w-[22px]" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            aria-label="Cuenta"
            title="Cuenta"
            className="rounded-full p-1 text-white/90 transition-colors duration-200 hover:text-[#00D8FF]"
          >
            <UserCircle className="h-[22px] w-[22px]" strokeWidth={1.6} />
          </button>
        </div>

        {/* Derecha (Mobile): Menú hamburguesa, Ayuda y Usuario */}
        <div className="flex items-center gap-3.5 md:hidden">
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-full p-1 text-white/95 transition-colors duration-200 hover:text-[#00D8FF]"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" strokeWidth={1.7} />
            ) : (
              <Menu className="h-6 w-6" strokeWidth={1.7} />
            )}
          </button>
          <button
            type="button"
            aria-label="Ayuda"
            title="Ayuda"
            className="rounded-full p-1 text-white/95 transition-colors duration-200 hover:text-[#00D8FF]"
          >
            <HelpCircle className="h-6 w-6" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            aria-label="Cuenta"
            title="Cuenta"
            className="rounded-full p-1 text-white/95 transition-colors duration-200 hover:text-[#00D8FF]"
          >
            <UserCircle className="h-6 w-6" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Menú desplegable Mobile */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out md:hidden ${
          mobileMenuOpen ? 'max-h-72 border-t border-white/10 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav
          aria-label="Navegación móvil"
          className="flex flex-col bg-black/95 px-6 py-4 backdrop-blur-xl"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleLinkClick}
              className="border-b border-white/[0.06] py-3.5 text-base font-medium tracking-wide text-white/90 transition-colors duration-200 last:border-b-0 hover:text-[#00D8FF]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
