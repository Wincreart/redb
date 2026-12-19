import React, { useEffect, useRef, useState } from 'react';

const CARD_FRAME_CLASS =
  'relative overflow-hidden rounded-2xl border border-[#00D8FF]/65 bg-neutral-950 shadow-[0_0_20px_rgba(0,216,255,0.25)]';

const LEFT_CARDS = [
  {
    src: '/assets/nosotros/respaldo/respaldo-izq-arriba.jpg',
    alt: 'Aire acondicionado encendido con respaldo eléctrico RED B',
  },
  {
    src: '/assets/nosotros/respaldo/respaldo-izq-abajo.jpg',
    alt: 'Sala con televisor, iluminación y WiFi activos durante apagones',
  },
];

const RIGHT_CARDS = [
  {
    src: '/assets/nosotros/respaldo/respaldo-der-arriba.jpg',
    alt: 'Nevera funcionando sin interrupciones con respaldo RED B',
  },
  {
    src: '/assets/nosotros/respaldo/respaldo-der-abajo.jpg',
    alt: 'Ventilador en habitación funcionando con respaldo eléctrico RED B',
  },
];

const MOBILE_GRID_CARDS = [
  LEFT_CARDS[0],
  RIGHT_CARDS[0],
  LEFT_CARDS[1],
  RIGHT_CARDS[1],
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

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export default function NosotrosRespaldoSection() {
  const desktopSectionRef = useRef(null);
  const mobileCenterRef = useRef(null);
  const mobileGridRef = useRef(null);

  const [progress, setProgress] = useState(0);
  const [mobileCenterVisible, setMobileCenterVisible] = useState(false);
  const [mobileGridVisible, setMobileGridVisible] = useState(false);

  // Scroll sticky acelerado por GPU (60fps con requestAnimationFrame) en escritorio
  useEffect(() => {
    let rafId = null;

    const updateProgress = () => {
      rafId = null;
      const el = desktopSectionRef.current;
      if (!el || el.offsetHeight === 0) return;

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

  // Entrada suave al hacer scroll en Mobile (< md)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setMobileCenterVisible(true);
      setMobileGridVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (entry.target === mobileCenterRef.current) {
            setMobileCenterVisible(true);
          } else if (entry.target === mobileGridRef.current) {
            setMobileGridVisible(true);
          }
        });
      },
      { threshold: 0.12 }
    );

    if (mobileCenterRef.current) observer.observe(mobileCenterRef.current);
    if (mobileGridRef.current) observer.observe(mobileGridRef.current);

    return () => observer.disconnect();
  }, []);

  // Progreso efectivo: animación principal de 0 -> 0.85, pausa breve ensamblada de 0.85 -> 1
  const motionT = easeInOutQuad(rangeProgress(progress, 0, 0.85));

  const centerScale = 1.22 - 0.22 * motionT;
  const sideOffsetPct = (1 - motionT) * 55;
  const sideOpacity = easeOutCubic(rangeProgress(progress, 0.04, 0.72));

  return (
    <div className="relative w-full bg-black">
      {/* ESCRITORIO (>= md): Sticky Scroll Bento estilo EcoFlow STREAM */}
      <div
        ref={desktopSectionRef}
        className="relative hidden h-[230vh] w-full bg-black md:block"
      >
        <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-black px-4 pt-20 pb-8 md:px-8">
          <div
            style={{ width: 'min(100%, 1400px, calc(66dvh * 2.18))' }}
            className="mx-auto grid aspect-[2.18/1] grid-cols-[1fr_1.48fr_1fr] gap-4"
          >
            {/* Columna Izquierda: 2 tarjetas apiladas entrando desde la izquierda */}
            <div
              style={{
                transform: `translate3d(-${sideOffsetPct.toFixed(3)}%, 0, 0)`,
                opacity: sideOpacity,
              }}
              aria-hidden={sideOpacity < 0.05}
              className="grid h-full grid-rows-2 gap-4 will-change-[transform,opacity]"
            >
              {LEFT_CARDS.map((card) => (
                <div key={card.src} className={`${CARD_FRAME_CLASS} h-full w-full`}>
                  <img
                    src={card.src}
                    alt={card.alt}
                    draggable="false"
                    decoding="async"
                    className="h-full w-full select-none object-cover object-center"
                  />
                </div>
              ))}
            </div>

            {/* Columna Central: Tarjeta protagonista con equipo RED B + título HTML superpuesto */}
            <div
              style={{
                transform: `scale3d(${centerScale.toFixed(4)}, ${centerScale.toFixed(4)}, 1)`,
              }}
              className="relative z-10 h-full w-full will-change-transform"
            >
              <div
                className={`${CARD_FRAME_CLASS} h-full w-full shadow-[0_0_22px_rgba(0,216,255,0.26)]`}
              >
                <img
                  src="/assets/nosotros/respaldo/respaldo-centro.jpg"
                  alt="Torre RED B activándose con un solo toque"
                  draggable="false"
                  className="h-full w-full select-none object-cover object-center"
                />

                {/* Título superpuesto en HTML real (2 líneas centradas en la zona superior) */}
                <div className="pointer-events-none absolute inset-x-0 top-[7.5%] z-10 px-5 text-center lg:px-7">
                  <h2 className="font-semibold leading-[1.16] tracking-[-0.015em] text-white [font-size:clamp(1.1rem,2.05vw,2.05rem)] [text-shadow:0_2px_12px_rgba(0,0,0,0.24)]">
                    Respaldo de energía, al
                    <br />
                    estilo sencillo
                  </h2>
                </div>
              </div>
            </div>

            {/* Columna Derecha: 2 tarjetas apiladas entrando desde la derecha */}
            <div
              style={{
                transform: `translate3d(${sideOffsetPct.toFixed(3)}%, 0, 0)`,
                opacity: sideOpacity,
              }}
              aria-hidden={sideOpacity < 0.05}
              className="grid h-full grid-rows-2 gap-4 will-change-[transform,opacity]"
            >
              {RIGHT_CARDS.map((card) => (
                <div key={card.src} className={`${CARD_FRAME_CLASS} h-full w-full`}>
                  <img
                    src={card.src}
                    alt={card.alt}
                    draggable="false"
                    decoding="async"
                    className="h-full w-full select-none object-cover object-center"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE (< md): Tarjeta central grande arriba + cuadrícula limpia 2x2 debajo */}
      <div className="mx-auto w-full max-w-[540px] bg-black px-4 py-12 sm:px-6 sm:py-16 md:hidden">
        {/* Tarjeta central protagonista */}
        <div
          ref={mobileCenterRef}
          className={`${CARD_FRAME_CLASS} aspect-[1200/1296] w-full transition-all duration-700 ease-out ${
            mobileCenterVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <img
            src="/assets/nosotros/respaldo/respaldo-centro.jpg"
            alt="Torre RED B activándose con un solo toque"
            draggable="false"
            className="h-full w-full select-none object-cover object-center"
          />

          <div className="pointer-events-none absolute inset-x-0 top-[7.5%] z-10 px-5 text-center">
            <h2 className="font-semibold leading-[1.16] tracking-[-0.015em] text-white [font-size:clamp(1.25rem,5.4vw,1.85rem)] [text-shadow:0_2px_12px_rgba(0,0,0,0.24)]">
              Respaldo de energía, al
              <br />
              estilo sencillo
            </h2>
          </div>
        </div>

        {/* Cuadrícula 2x2 de las 4 tarjetas laterales */}
        <div
          ref={mobileGridRef}
          className="mt-3.5 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4"
        >
          {MOBILE_GRID_CARDS.map((card, index) => (
            <div
              key={card.src}
              style={{ transitionDelay: `${index * 75}ms` }}
              className={`${CARD_FRAME_CLASS} aspect-[960/748] w-full transition-all duration-700 ease-out ${
                mobileGridVisible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
              }`}
            >
              <img
                src={card.src}
                alt={card.alt}
                draggable="false"
                decoding="async"
                className="h-full w-full select-none object-cover object-center"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
