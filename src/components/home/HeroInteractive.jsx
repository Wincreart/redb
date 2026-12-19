import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';

// =============================================================================
// COORDENADAS DEL PUNTO AZUL (HOTSPOT) SOBRE LA TORRE RED B
// Valores en porcentaje (0 a 100) respecto a cada imagen original.
// Ajusta `top` y `left` al milímetro si reemplazas las imágenes en:
//   - public/assets/home/casa-oscura-desktop.jpg (16:9)
//   - public/assets/home/casa-oscura-mobile.jpg  (9:16)
// =============================================================================
const HOTSPOT_COORDS = {
  desktop: {
    top: 59.25,  // Posición vertical (%) exacta del núcleo cian en casa-oscura-desktop.jpg (16:9)
    left: 46.8,  // Posición horizontal (%) exacta del núcleo cian en casa-oscura-desktop.jpg (16:9)
    aspectRatio: 16 / 9,
  },
  mobile: {
    top: 60.9,   // Posición vertical (%) exacta del núcleo cian en casa-oscura-mobile.jpg (9:16)
    left: 46.0,  // Posición horizontal (%) exacta del núcleo cian en casa-oscura-mobile.jpg (9:16)
    aspectRatio: 9 / 16,
  },
};

/**
 * Proyecta las coordenadas (%) de la imagen original al contenedor visible
 * respetando exactamente `object-cover object-center`, de modo que el punto
 * cian permanezca clavado sobre la torre RED B en cualquier relación de aspecto.
 */
function projectCoverCoords(containerW, containerH, coord) {
  if (!containerW || !containerH) {
    return { top: `${coord.top}%`, left: `${coord.left}%` };
  }
  const containerRatio = containerW / containerH;
  const imgRatio = coord.aspectRatio;

  let renderW = containerW;
  let renderH = containerH;

  if (containerRatio > imgRatio) {
    // Recorte vertical (arriba/abajo)
    renderW = containerW;
    renderH = containerW / imgRatio;
  } else {
    // Recorte horizontal (izquierda/derecha)
    renderH = containerH;
    renderW = containerH * imgRatio;
  }

  const offsetX = (containerW - renderW) / 2;
  const offsetY = (containerH - renderH) / 2;

  const pxX = offsetX + (coord.left / 100) * renderW;
  const pxY = offsetY + (coord.top / 100) * renderH;

  return {
    left: `${(pxX / containerW) * 100}%`,
    top: `${(pxY / containerH) * 100}%`,
  };
}

export default function HeroInteractive() {
  const [isLit, setIsLit] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  const [hotspotStyle, setHotspotStyle] = useState({
    top: `${HOTSPOT_COORDS.desktop.top}%`,
    left: `${HOTSPOT_COORDS.desktop.left}%`,
  });

  const containerRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const updateMedia = () => setIsDesktop(mq.matches);
    updateMedia();
    mq.addEventListener('change', updateMedia);
    return () => mq.removeEventListener('change', updateMedia);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const recalc = () => {
      const rect = el.getBoundingClientRect();
      const activeCoord = isDesktop ? HOTSPOT_COORDS.desktop : HOTSPOT_COORDS.mobile;
      setHotspotStyle(projectCoverCoords(rect.width, rect.height, activeCoord));
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    window.addEventListener('resize', recalc);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recalc);
    };
  }, [isDesktop]);

  const handleTogglePower = () => {
    setIsLit((prev) => !prev);
  };

  const handleScrollToPlans = () => {
    const target = document.getElementById('planes');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative h-[100dvh] min-h-[580px] w-full overflow-hidden bg-black"
    >
      {/* Capas de imagen Escritorio (>= md) con crossfade de 700ms */}
      <img
        src="/assets/home/casa-oscura-desktop.jpg"
        alt="Hogar sin energía eléctrica"
        draggable="false"
        className="pointer-events-none absolute inset-0 hidden h-full w-full select-none object-cover object-center md:block"
      />
      <img
        src="/assets/home/casa-luz-desktop.jpg"
        alt="Hogar energizado con respaldo RED B"
        draggable="false"
        className={`pointer-events-none absolute inset-0 hidden h-full w-full select-none object-cover object-center transition-opacity duration-700 ease-in-out md:block ${
          isLit ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Capas de imagen Mobile (< md) con crossfade de 700ms */}
      <img
        src="/assets/home/casa-oscura-mobile.jpg"
        alt="Hogar sin energía eléctrica"
        draggable="false"
        className="pointer-events-none absolute inset-0 block h-full w-full select-none object-cover object-center md:hidden"
      />
      <img
        src="/assets/home/casa-luz-mobile.jpg"
        alt="Hogar energizado con respaldo RED B"
        draggable="false"
        className={`pointer-events-none absolute inset-0 block h-full w-full select-none object-cover object-center transition-opacity duration-700 ease-in-out md:hidden ${
          isLit ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Punto interactivo (Hotspot) azul cian brillante (#00D8FF) sobre la torre RED B */}
      <button
        type="button"
        onClick={handleTogglePower}
        aria-pressed={isLit}
        aria-label={isLit ? 'Apagar demostración de respaldo RED B' : 'Encender respaldo RED B'}
        style={{ top: hotspotStyle.top, left: hotspotStyle.left }}
        className="group absolute z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D8FF]"
      >
        {/* Onda expansiva pulsante (más intensa en Estado 1 para invitar al clic) */}
        <span
          className={`pointer-events-none absolute h-10 w-10 rounded-full border border-[#00D8FF] transition-opacity duration-500 ${
            isLit ? 'opacity-0' : 'animate-ping bg-[#00D8FF]/20 opacity-80'
          }`}
        />
        <span
          className={`pointer-events-none absolute h-11 w-11 rounded-full border border-[#00D8FF]/70 transition-opacity duration-500 ${
            isLit ? 'opacity-0' : 'animate-redb-ripple'
          }`}
        />

        {/* Halo circular concéntrico */}
        <span
          className={`pointer-events-none absolute rounded-full border transition-all duration-500 ${
            isLit
              ? 'h-10 w-10 border-[#00D8FF]/0 bg-transparent group-hover:scale-110 group-hover:border-[#00D8FF]/70 group-hover:bg-[#00D8FF]/10'
              : 'h-9 w-9 border-[#00D8FF]/85 bg-[#00D8FF]/15 shadow-[0_0_24px_rgba(0,216,255,0.65)] group-hover:scale-110'
          }`}
        />

        {/* Núcleo sólido cian (en Estado 2 se funde con el núcleo iluminado de la imagen) */}
        <span
          className={`pointer-events-none relative rounded-full bg-[#00D8FF] transition-all duration-500 ${
            isLit
              ? 'h-2.5 w-2.5 scale-75 opacity-0 group-hover:opacity-60'
              : 'h-3 w-3 opacity-100 shadow-[0_0_18px_#00D8FF,0_0_32px_#00D8FF]'
          }`}
        />
      </button>

      {/* Botón "Ver planes" (aparece únicamente en Estado 2 con fade-in + slide-up) */}
      <div
        className={`absolute bottom-8 left-1/2 z-20 -translate-x-1/2 transition-all duration-700 ease-out md:bottom-10 ${
          isLit
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-5 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={handleScrollToPlans}
          tabIndex={isLit ? 0 : -1}
          className="group inline-flex items-center gap-2.5 rounded-full border border-[#00D8FF] bg-black/35 px-5 py-2.5 text-sm font-medium tracking-[0.02em] text-[#00D8FF] shadow-[0_0_28px_rgba(0,216,255,0.22)] backdrop-blur-md transition-all duration-300 hover:bg-[#00D8FF]/15 hover:shadow-[0_0_36px_rgba(0,216,255,0.4)] md:gap-3 md:px-7 md:py-3 md:text-base"
        >
          <span>Ver planes</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00D8FF] text-black transition-transform duration-300 group-hover:translate-y-0.5 md:h-7 md:w-7">
            <ArrowDown className="h-3.5 w-3.5 md:h-4 md:w-4" strokeWidth={2.4} />
          </span>
        </button>
      </div>
    </section>
  );
}
