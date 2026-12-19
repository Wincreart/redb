import React from 'react';
import { Instagram, MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../../data/planesRedB.js';

const FOOTER_LINKS = [
  { label: 'Inicio', href: '#home' },
  { label: 'Nosotros', href: '#nosotros' },
  { label: 'Planes', href: '#planes' },
  { label: 'Contacto', href: '#contacto' },
];

const FOOTER_WA_TEXT = encodeURIComponent(
  'Hola equipo RED B, quiero información sobre sus planes de respaldo eléctrico.'
);

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-black px-4 text-white sm:px-6 md:px-10">
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Banda principal */}
        <div className="flex flex-col items-center justify-between gap-8 py-10 md:flex-row">
          {/* Izquierda: Logo oficial RED B + tagline */}
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <a href="#home" aria-label="RED B Inicio" className="inline-flex items-center">
              <img
                src="/assets/logo/logo-redb-blanco.png"
                alt="RED B"
                draggable="false"
                className="h-[19px] w-auto select-none object-contain"
              />
            </a>
            <p className="mt-2.5 text-xs tracking-wide text-white/55">
              Tu plan B eléctrico.
            </p>
          </div>

          {/* Centro: enlaces rápidos */}
          <nav
            aria-label="Navegación pie de página"
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-8"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-medium tracking-wide text-white/70 transition-colors duration-200 hover:text-[#00D8FF] sm:text-[13px]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Derecha: accesos sociales/contacto */}
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${FOOTER_WA_TEXT}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp RED B"
              title="WhatsApp RED B"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-white/75 transition-all duration-200 hover:border-[#00D8FF]/60 hover:bg-[#00D8FF]/10 hover:text-[#00D8FF]"
            >
              <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </a>
            <a
              href="#contacto"
              aria-label="Instagram RED B"
              title="Instagram RED B"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-white/75 transition-all duration-200 hover:border-[#00D8FF]/60 hover:bg-[#00D8FF]/10 hover:text-[#00D8FF]"
            >
              <Instagram className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </a>
          </div>
        </div>

        {/* Línea legal base */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/[0.08] py-5 text-center text-xs text-white/45 sm:flex-row sm:text-left">
          <p>© 2026 RED B · Maracaibo, Zulia, Venezuela</p>
          <p>Respaldo eléctrico por suscripción</p>
        </div>
      </div>
    </footer>
  );
}
