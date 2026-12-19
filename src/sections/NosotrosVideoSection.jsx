import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function NosotrosVideoSection() {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const hideTimerRef = useRef(null);
  const isDraggingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHideControls = useCallback(() => {
    clearHideTimer();
    const video = videoRef.current;
    if (!video || video.paused) {
      setControlsVisible(true);
      return;
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (!isDraggingRef.current && videoRef.current && !videoRef.current.paused) {
        setControlsVisible(false);
      }
    }, 2500);
  }, [clearHideTimer]);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    scheduleHideControls();
  }, [scheduleHideControls]);

  // Pausa automática cuando el usuario hace scroll y sale de esta sección
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && !entry.isIntersecting && videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Sincronización de estado Fullscreen
  useEffect(() => {
    const onFullscreenChange = () => {
      const fsEl =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement;
      setIsFullscreen(Boolean(fsEl));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, []);

  useEffect(() => () => clearHideTimer(), [clearHideTimer]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      try {
        video.muted = isMuted;
        await video.play();
      } catch {
        video.muted = true;
        setIsMuted(true);
        await video.play().catch(() => {});
      }
      revealControls();
    } else {
      video.pause();
      clearHideTimer();
      setControlsVisible(true);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.volume === 0) {
      video.volume = 0.8;
      setVolume(0.8);
    }
    revealControls();
  };

  const handleVolumeChange = (e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextVol = Number(e.target.value);
    video.volume = nextVol;
    video.muted = nextVol === 0;
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
    revealControls();
  };

  const seekToClientX = useCallback((clientX) => {
    const bar = progressBarRef.current;
    const video = videoRef.current;
    if (!bar || !video || !video.duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const nextTime = ratio * video.duration;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  const handleScrubStart = (e) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    clearHideTimer();
    setControlsVisible(true);
    seekToClientX(e.clientX);

    const onMove = (ev) => {
      if (isDraggingRef.current) seekToClientX(ev.clientX);
    };
    const onUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      scheduleHideControls();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const toggleFullscreen = async (e) => {
    e.stopPropagation();
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container) return;

    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        await container.webkitRequestFullscreen();
      } else if (video && video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch {
      // Ignorar si el navegador restringe fullscreen
    }
    revealControls();
  };

  const handleScrollToPlanes = (e) => {
    e.stopPropagation();
    const target = document.getElementById('planes');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={revealControls}
      onTouchStart={revealControls}
      className={`relative flex w-full flex-col justify-center overflow-hidden bg-black select-none ${
        isFullscreen
          ? 'h-screen'
          : 'min-h-[60dvh] pt-20 pb-8 lg:block lg:h-[100dvh] lg:min-h-[560px] lg:p-0'
      }`}
    >
      {/* Marco del video: 16:9 completo sin recortes en móvil/tablet; pantalla completa inmersiva en escritorio */}
      <div
        onClick={togglePlay}
        className={`relative w-full cursor-pointer overflow-hidden bg-black ${
          isFullscreen
            ? 'flex flex-1 items-center justify-center'
            : 'aspect-video lg:aspect-auto lg:h-full'
        }`}
      >
        <video
          ref={videoRef}
          src="/assets/nosotros/nosotros-video.mp4"
          poster="/assets/nosotros/mapa-nocturno-del-zulia.jpg"
          playsInline
          preload="metadata"
          controls={false}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => {
            if (!isDraggingRef.current) {
              setCurrentTime(e.currentTarget.currentTime || 0);
            }
          }}
          onPlay={() => {
            setIsPlaying(true);
            scheduleHideControls();
          }}
          onPause={() => {
            setIsPlaying(false);
            clearHideTimer();
            setControlsVisible(true);
          }}
          onEnded={() => {
            setIsPlaying(false);
            clearHideTimer();
            setControlsVisible(true);
          }}
          className={`h-full w-full ${
            isFullscreen ? 'object-contain' : 'object-contain lg:object-cover lg:object-center'
          }`}
        />

        {/* Degradado superior sutil en escritorio para continuidad con Parte 1 */}
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-28 bg-gradient-to-b from-black/75 via-black/25 to-transparent lg:block" />

        {/* Botón Play Central en azul cian (#00D8FF) centrado exactamente sobre el video */}
        <div
          className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-all duration-300 ${
            isPlaying ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            aria-label="Reproducir video de RED B"
            tabIndex={isPlaying ? -1 : 0}
            className={`group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#00D8FF] text-white shadow-[0_0_36px_rgba(0,216,255,0.6)] transition-transform duration-300 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-16 sm:w-16 md:h-20 md:w-20 ${
              isPlaying ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {/* Halo/anillo translúcido brillante en #00D8FF */}
            <span className="pointer-events-none absolute -inset-2.5 rounded-full border border-[#00D8FF]/45 bg-[#00D8FF]/15 transition-transform duration-300 group-hover:scale-110 md:-inset-3" />
            <span className="pointer-events-none absolute -inset-5 rounded-full border border-[#00D8FF]/20 md:-inset-6" />
            <Play
              className="relative h-6 w-6 translate-x-0.5 fill-white text-white sm:h-7 sm:w-7 md:h-8 md:w-8"
              strokeWidth={1.8}
            />
          </button>
        </div>
      </div>

      {/* Barra de Controles Inferior: debajo del video en móvil/tablet (sin taparlo) y superpuesta con auto-ocultado en escritorio/fullscreen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`z-20 w-full px-4 pt-3 pb-4 transition-opacity duration-300 sm:px-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-gradient-to-t lg:from-black/85 lg:via-black/35 lg:to-transparent lg:px-10 lg:pt-16 lg:pb-6 ${
          isFullscreen
            ? 'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pt-14 pb-6'
            : ''
        } ${
          controlsVisible || !isPlaying
            ? 'pointer-events-auto opacity-100'
            : isFullscreen
              ? 'pointer-events-none opacity-0'
              : 'lg:pointer-events-none lg:opacity-0'
        }`}
      >
        <div className="mx-auto w-full max-w-[1600px]">
          {/* Barra de progreso interactiva a todo el ancho */}
          <div
            ref={progressBarRef}
            role="slider"
            aria-label="Progreso del video"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onPointerDown={handleScrubStart}
            className="group relative flex w-full cursor-pointer touch-none items-center py-3"
          >
            <div className="relative h-[3px] w-full rounded-full bg-white/25 transition-all group-hover:h-[4px]">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-[#00D8FF] shadow-[0_0_10px_rgba(0,216,255,0.75)]"
              />
              {/* Scrubber deslizable */}
              <span
                style={{ left: `${progressPct}%` }}
                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00D8FF] shadow-[0_0_12px_#00D8FF] transition-transform duration-150 group-hover:scale-125"
              />
            </div>
          </div>

          {/* Fila de controles debajo de la barra */}
          <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-2">
            {/* Izquierda: Play/Pause, Mute/Unmute y Tiempo */}
            <div className="flex items-center gap-1 sm:gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/10 hover:text-[#00D8FF] sm:h-9 sm:w-9"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current sm:h-5 sm:w-5" strokeWidth={1.8} />
                ) : (
                  <Play className="h-4 w-4 translate-x-0.5 fill-current sm:h-5 sm:w-5" strokeWidth={1.8} />
                )}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/10 hover:text-[#00D8FF] sm:h-9 sm:w-9"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
                ) : (
                  <Volume2 className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
                )}
              </button>

              <span className="whitespace-nowrap font-mono text-[11px] tabular-nums text-white/85 sm:text-[13px]">
                {formatTime(currentTime)} <span className="text-white/45">/</span>{' '}
                {formatTime(duration)}
              </span>
            </div>

            {/* Centro: Flecha sutil hacia #planes */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleScrollToPlanes}
                aria-label="Ir a la sección Planes"
                title="Ver Planes"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition-all hover:translate-y-0.5 hover:bg-white/10 hover:text-[#00D8FF] sm:h-9 sm:w-9"
              >
                <ChevronDown className="h-5 w-5" strokeWidth={1.8} />
              </button>
            </div>

            {/* Derecha: Volumen (desktop), badge HD y Pantalla Completa */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-3">
              <div className="hidden items-center gap-2 sm:flex">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  aria-label="Volumen"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="h-1 w-16 cursor-pointer accent-[#00D8FF]"
                />
              </div>

              <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-white/85">
                HD
              </span>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/10 hover:text-[#00D8FF] sm:h-9 sm:w-9"
              >
                {isFullscreen ? (
                  <Minimize className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
                ) : (
                  <Maximize className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
