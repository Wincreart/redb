import React, { useState } from 'react';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../data/planesRedB.js';

const NEED_OPTIONS = [
  'Hogar sin aire',
  'Hogar con A/C 12,000 BTU',
  'Comercio / Pyme',
];

const DIRECT_WA_TEXT = encodeURIComponent(
  'Hola equipo RED B, me gustaría recibir asesoría sobre los planes de respaldo eléctrico.'
);

export default function ContactoSection() {
  const [name, setName] = useState('');
  const [zone, setZone] = useState('');
  const [selectedNeed, setSelectedNeed] = useState('Hogar con A/C 12,000 BTU');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const lines = [
      'Hola equipo RED B, quiero consultar por respaldo eléctrico:',
      `• Necesidad: ${selectedNeed}`,
      name.trim() ? `• Nombre: ${name.trim()}` : null,
      zone.trim() ? `• Sector / Zona: ${zone.trim()}` : null,
      message.trim() ? `• Mensaje: ${message.trim()}` : null,
    ].filter(Boolean);

    const encoded = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="contacto"
      className="relative w-full scroll-mt-16 border-t border-white/[0.06] bg-black px-4 py-20 text-white sm:px-6 md:scroll-mt-20 md:px-10 md:py-28"
    >
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
        {/* Columna izquierda: título y tarjetas de contacto directo */}
        <div className="lg:col-span-5">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            ¿Listo para olvidarte de los apagones?
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">
            Escríbenos y te asesoramos según el consumo de tu hogar o comercio en Maracaibo y San
            Francisco.
          </p>

          <div className="mt-8 space-y-3.5">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${DIRECT_WA_TEXT}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-xl border border-white/12 bg-[#0A0E14] px-5 py-4 transition-all duration-200 hover:border-[#00D8FF]/55 hover:bg-[#0D131D]"
            >
              <Phone
                className="h-5 w-5 shrink-0 text-[#00D8FF] transition-transform duration-200 group-hover:scale-105"
                strokeWidth={1.8}
              />
              <div>
                <p className="text-xs text-white/55">WhatsApp directo</p>
                <p className="mt-0.5 text-sm font-semibold text-white sm:text-[15px]">
                  +58 412-4205058
                </p>
              </div>
            </a>

            <div className="flex items-center gap-4 rounded-xl border border-white/12 bg-[#0A0E14] px-5 py-4">
              <MapPin className="h-5 w-5 shrink-0 text-[#00D8FF]" strokeWidth={1.8} />
              <div>
                <p className="text-xs text-white/55">Cobertura</p>
                <p className="mt-0.5 text-sm font-semibold text-white sm:text-[15px]">
                  Maracaibo y San Francisco, Zulia
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-white/12 bg-[#0A0E14] px-5 py-4">
              <Clock className="h-5 w-5 shrink-0 text-[#00D8FF]" strokeWidth={1.8} />
              <div>
                <p className="text-xs text-white/55">Horario de atención</p>
                <p className="mt-0.5 text-sm font-semibold text-white sm:text-[15px]">
                  Lunes a Sábado · 8:00 a. m. – 7:00 p. m.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Columna derecha: formulario minimalista conectado a WhatsApp */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-white/12 bg-[#0A0E14] p-6 shadow-[0_16px_48px_rgba(0,0,0,0.65)] sm:p-8"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="contacto-nombre"
                  className="block text-xs font-medium text-white/85 sm:text-[13px]"
                >
                  Tu nombre
                </label>
                <input
                  id="contacto-nombre"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Carlos Pérez"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#05070B] px-4 py-3 text-sm text-white placeholder-white/35 transition-colors focus:border-[#00D8FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contacto-zona"
                  className="block text-xs font-medium text-white/85 sm:text-[13px]"
                >
                  Sector / Zona
                </label>
                <input
                  id="contacto-zona"
                  type="text"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  placeholder="Ej. Bella Vista, La Lago, San Francisco..."
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#05070B] px-4 py-3 text-sm text-white placeholder-white/35 transition-colors focus:border-[#00D8FF] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-white/85 sm:text-[13px]">
                  ¿Qué deseas respaldar?
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {NEED_OPTIONS.map((option) => {
                    const isActive = selectedNeed === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setSelectedNeed(option)}
                        className={`rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-200 sm:text-[13px] ${
                          isActive
                            ? 'border-[#00D8FF] bg-[#00D8FF]/12 text-white shadow-[0_0_16px_rgba(0,216,255,0.22)]'
                            : 'border-white/15 bg-[#05070B] text-white/65 hover:border-white/30 hover:text-white/90'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contacto-mensaje"
                  className="block text-xs font-medium text-white/85 sm:text-[13px]"
                >
                  Mensaje (opcional)
                </label>
                <textarea
                  id="contacto-mensaje"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Cuéntanos brevemente qué equipos quieres mantener encendidos..."
                  className="mt-2 w-full resize-none rounded-xl border border-white/15 bg-[#05070B] px-4 py-3 text-sm text-white placeholder-white/35 transition-colors focus:border-[#00D8FF] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00D8FF] px-5 py-3.5 text-sm font-semibold tracking-wide text-black shadow-[0_0_24px_rgba(0,216,255,0.4)] transition-colors hover:bg-[#33E0FF]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={2} />
                <span>Enviar consulta por WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
