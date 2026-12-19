import React, { useEffect, useRef, useState } from 'react';
import NosotrosVideoSection from './NosotrosVideoSection.jsx';
import NosotrosRespaldoSection from './NosotrosRespaldoSection.jsx';

const SPECS = [
  { label: 'TIEMPO ESTIMADO', value: '8 a 11 horas.' },
  { label: 'ENERGÍA TOTAL', value: '5.12 kWh' },
  { label: 'SALIDA', value: '5000W' },
  { label: 'CAPACIDAD', value: '100Ah' },
  { label: 'CICLOS DE VIDA', value: '6,000 ciclos' },
];

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function rangeProgress(progress, start, end) {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function NosotrosSection() {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = null;

    const updateProgress = () => {
      rafId = null;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScroll = rect.height - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      const next = clamp01(-rect.top / maxScroll);
      setProgress((prev) => (Math.abs(prev - next) > 0.0005 ? next : prev));
    };

    const onScrollOrResize = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Fase 1: el párrafo sube suavemente y desaparece (0.12 -> 0.44)
  const introOutT = easeInOutCubic(rangeProgress(progress, 0.12, 0.44));
  const introOpacity = 1 - introOutT;
  const introTranslateY = -introOutT * 68;

  // Transición del prototipo: wireframe -> prototipo real en el mismo encuadre (0.34 -> 0.66)
  const prototypeReveal = easeInOutCubic(rangeProgress(progress, 0.34, 0.66));

  // Fase 2: título y tabla de especificaciones aparecen suavemente (0.48 -> 0.74)
  const specsInT = easeOutCubic(rangeProgress(progress, 0.48, 0.74));
  const specsOpacity = specsInT;
  const specsTranslateY = (1 - specsInT) * 40;

  return (
    <section id="nosotros" className="relative w-full bg-black">
      {/* PARTE 1: Scroll Storytelling (Wireframe -> Prototipo real + Especificaciones) */}
      <div ref={sectionRef} className="relative min-h-[240vh] w-full bg-black">
        {/* Escenario Sticky 100dvh sobre fondo negro puro */}
      <div className="sticky top-0 flex h-[100dvh] w-full flex-col overflow-hidden bg-black md:block">
        {/* Imágenes Desktop (>= md): respetan la altura del Navbar (top-20) y usan object-contain para no recortarse en monitores amplios */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 top-20 hidden md:block">
          <div className="relative mx-auto h-full w-full max-w-[1600px]">
            <img
              src="/assets/nosotros/prototipo-dibujo-desktop.jpg"
              alt="Prototipo RED B en esquema de líneas"
              draggable="false"
              className="absolute inset-0 h-full w-full select-none object-contain object-center"
            />
            <img
              src="/assets/nosotros/prototipo-imagen-desktop.jpg"
              alt="Prototipo real RED B"
              draggable="false"
              style={{ opacity: prototypeReveal }}
              className="absolute inset-0 h-full w-full select-none object-contain object-center will-change-[opacity]"
            />
          </div>
        </div>

        {/* Capa de texto HTML/CSS nítido (en móvil ocupa su propia zona superior flex; en desktop queda centrada a la izquierda) */}
        <div className="relative z-10 shrink-0 px-5 pt-[76px] pb-3 sm:px-8 sm:pt-20 md:mx-auto md:flex md:h-full md:w-full md:max-w-[1440px] md:items-center md:px-14 md:pt-20 md:pb-6 lg:px-24">
          <div className="grid w-full max-w-[540px] md:w-[48%] lg:w-[45%]">
            {/* FASE 1: Párrafo descriptivo */}
            <div
              style={{
                opacity: introOpacity,
                transform: `translate3d(0, ${introTranslateY}px, 0)`,
              }}
              aria-hidden={introOpacity < 0.05}
              className={`col-start-1 row-start-1 self-center will-change-transform ${
                introOpacity < 0.05 ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <p className="text-[14.5px] font-normal leading-[1.6] tracking-[0.005em] text-white/95 sm:text-[16px] md:text-[17px] md:leading-[1.68] lg:text-[18px]">
                RED B es una startup de respaldo eléctrico residencial y para pequeños comercios por
                suscripción mensual bajo modelo Battery-as-a-Service (BaaS) / Hardware-as-a-Service
                (HaaS) —similar a un proveedor de internet— enfocada inicialmente en Maracaibo, Zulia
                (Venezuela) frente a los racionamientos diarios de 6 a 7 horas.
              </p>
            </div>

            {/* FASE 2: Descripción General + Tabla de Especificaciones */}
            <div
              style={{
                opacity: specsOpacity,
                transform: `translate3d(0, ${specsTranslateY}px, 0)`,
              }}
              aria-hidden={specsOpacity < 0.05}
              className={`col-start-1 row-start-1 self-center will-change-transform ${
                specsOpacity < 0.05 ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <h2 className="whitespace-nowrap text-[21px] font-bold uppercase tracking-[0.04em] text-white sm:text-[26px] md:text-[36px] lg:text-[42px]">
                DESCRIPCIÓN GENERAL
              </h2>

              <dl className="mt-3 sm:mt-5 md:mt-8">
                {SPECS.map((spec, index) => {
                  const rowStart = 0.50 + index * 0.04;
                  const rowEnd = Math.min(0.86, rowStart + 0.16);
                  const rowT = easeOutCubic(rangeProgress(progress, rowStart, rowEnd));
                  return (
                    <div
                      key={spec.label}
                      style={{
                        opacity: rowT,
                        transform: `translate3d(0, ${(1 - rowT) * 14}px, 0)`,
                      }}
                      className="flex items-baseline justify-between gap-4 border-b border-white/20 py-2 will-change-transform sm:py-2.5 md:py-4"
                    >
                      <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-white/85 sm:text-xs md:text-[13px]">
                        {spec.label}
                      </dt>
                      <dd className="text-right text-[13px] font-normal text-white/95 sm:text-sm md:text-[15px]">
                        {spec.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
        </div>

        {/* Zona exclusiva del prototipo en Mobile (< md): ocupa automáticamente el espacio inferior libre sin tocar nunca el texto */}
        <div className="pointer-events-none relative min-h-0 w-full flex-1 px-4 pb-3 md:hidden">
          <img
            src="/assets/nosotros/prototipo-dibujo-mobile.jpg"
            alt="Prototipo RED B en esquema de líneas"
            draggable="false"
            className="absolute inset-0 h-full w-full select-none object-contain object-bottom"
          />
          <img
            src="/assets/nosotros/prototipo-imagen-mobile.jpg"
            alt="Prototipo real RED B"
            draggable="false"
            style={{ opacity: prototypeReveal }}
            className="absolute inset-0 h-full w-full select-none object-contain object-bottom will-change-[opacity]"
          />
        </div>
      </div>
      </div>

      {/* PARTE 2: Video cinematográfico a pantalla completa */}
      <NosotrosVideoSection />

      {/* PARTE 3: Scroll Bento Interactivo — Respaldo de energía */}
      <NosotrosRespaldoSection />
    </section>
  );
}
