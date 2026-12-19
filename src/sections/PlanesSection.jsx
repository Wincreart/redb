import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  Check,
  Copy,
  Fan,
  Home,
  Lightbulb,
  MapPin,
  MessageCircle,
  Monitor,
  Refrigerator,
  ShieldCheck,
  Store,
  Wifi,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  APPLIANCE_LOADS,
  MICRO_BENEFITS,
  PLANS_REDB,
  WHATSAPP_NUMBER,
  evaluatePlanRecommendation,
} from '../data/planesRedB.js';

const ICON_MAP = {
  Wifi,
  Lightbulb,
  Refrigerator,
  Monitor,
  Fan,
  Wind,
  Home,
  Zap,
  Building2,
  ShieldCheck,
  Store,
  Activity,
  MapPin,
};

const DEFAULT_SELECTED_IDS = APPLIANCE_LOADS.filter((l) => l.defaultSelected).map((l) => l.id);

export default function PlanesSection() {
  const [mode, setMode] = useState('residencial');
  const [selectedIds, setSelectedIds] = useState(DEFAULT_SELECTED_IDS);
  const [activePlanModal, setActivePlanModal] = useState(null);
  const [clientName, setClientName] = useState('');
  const [clientZone, setClientZone] = useState('');
  const [copied, setCopied] = useState(false);

  const calculation = useMemo(
    () => evaluatePlanRecommendation(selectedIds, mode),
    [selectedIds, mode]
  );

  const toggleAppliance = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    if (!activePlanModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActivePlanModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePlanModal]);

  const buildSummaryMessage = (plan) => {
    const loadsText =
      calculation.selectedLoads.length > 0
        ? calculation.selectedLoads.map((l) => `${l.label} (${l.watts}W)`).join(', ')
        : 'Por definir en asesoría';
    const parts = [
      `Hola equipo RED B, me interesa el *${plan.name}* ($${plan.monthlyPrice} / mes · ${plan.nominalKwh} kWh).`,
      `• Modalidad: ${mode === 'comercial' ? 'Comercial & Pymes' : 'Suscripción Residencial'}`,
      `• Equipos seleccionados: ${loadsText}`,
      calculation.totalWatts > 0
        ? `• Consumo estimado: ~${calculation.totalWatts} W (${calculation.autonomyRange})`
        : null,
      clientName.trim() ? `• Nombre: ${clientName.trim()}` : null,
      clientZone.trim() ? `• Zona: ${clientZone.trim()}` : null,
    ].filter(Boolean);
    return parts.join('\n');
  };

  const handleOpenWhatsApp = () => {
    if (!activePlanModal) return;
    const text = encodeURIComponent(buildSummaryMessage(activePlanModal));
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopySummary = async () => {
    if (!activePlanModal) return;
    try {
      await navigator.clipboard.writeText(buildSummaryMessage(activePlanModal));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="planes"
      className="relative w-full scroll-mt-16 border-t border-white/[0.06] bg-black px-4 py-20 text-white sm:px-6 md:scroll-mt-20 md:px-10 md:py-28"
    >
      {/* Brillo ambiental muy sutil detrás de la cabecera */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(0,216,255,0.08),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-[1260px]">
        {/* Cabecera */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-[42px] md:leading-[1.12]">
            Elige tu nivel de respaldo
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
            Energía continua para tu hogar o comercio en el Zulia. Sin inversión inicial en
            equipos, pagando una mensualidad fija.
          </p>

          {/* Toggle de modalidad */}
          <div
            role="tablist"
            aria-label="Modalidad de suscripción"
            className="mt-7 inline-flex rounded-xl border border-white/15 bg-[#0B0F15] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'residencial'}
              onClick={() => setMode('residencial')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold tracking-wide transition-all sm:px-5 sm:text-sm ${
                mode === 'residencial'
                  ? 'bg-[#00D8FF] text-black shadow-[0_0_18px_rgba(0,216,255,0.4)]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Suscripción Residencial
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'comercial'}
              onClick={() => setMode('comercial')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold tracking-wide transition-all sm:px-5 sm:text-sm ${
                mode === 'comercial'
                  ? 'bg-[#00D8FF] text-black shadow-[0_0_18px_rgba(0,216,255,0.4)]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Comercial &amp; Pymes
            </button>
          </div>
        </div>

        {/* Calculadora interactiva */}
        <div className="mt-10 rounded-2xl border border-white/12 bg-[#0A0E14] p-4 shadow-[0_12px_40px_rgba(0,0,0,0.6)] sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold tracking-wide text-white sm:text-[15px]">
                Calcula tu consumo estimado
              </h3>
              <p className="text-xs text-white/55">
                Activa los equipos que quieres mantener encendidos durante un apagón
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:justify-end sm:text-[13px]">
              <span className="text-white/70">
                Consumo:{' '}
                <strong className="font-semibold text-white">
                  {calculation.totalWatts} W
                </strong>
              </span>
              <span className="hidden text-white/25 sm:inline">·</span>
              <span className="text-white/70">
                Autonomía estimada:{' '}
                <strong className="font-semibold text-[#00D8FF]">
                  {calculation.autonomyRange}
                </strong>
              </span>
              <span className="hidden text-white/25 sm:inline">·</span>
              <span className="text-white/70">
                Sugerido:{' '}
                <strong className="font-semibold text-[#00D8FF]">
                  {calculation.recommendedPlan.name} ({calculation.recommendedPlan.nominalKwh} kWh)
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            {APPLIANCE_LOADS.map((item) => {
              const Icon = ICON_MAP[item.icon] || Zap;
              const isSelected = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleAppliance(item.id)}
                  className={`group flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-center text-xs font-medium leading-tight transition-all duration-200 sm:gap-2 sm:px-3.5 sm:py-2.5 sm:text-[13px] ${
                    isSelected
                      ? 'border-[#00D8FF] bg-[#00D8FF]/12 text-white shadow-[0_0_16px_rgba(0,216,255,0.22)]'
                      : 'border-white/12 bg-black/40 text-white/65 hover:border-white/30 hover:text-white/90'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isSelected ? 'text-[#00D8FF]' : 'text-white/45 group-hover:text-white/75'
                    }`}
                    strokeWidth={1.8}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid de 3 tarjetas de planes */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {PLANS_REDB.map((plan) => {
            const Icon = ICON_MAP[plan.icon] || Zap;
            const isRecommended = calculation.recommendedPlanId === plan.id;
            const isSecondaryByMode =
              (mode === 'residencial' && plan.segment === 'comercial' && !isRecommended) ||
              (mode === 'comercial' && plan.segment === 'residencial' && !isRecommended);

            return (
              <article
                key={plan.id}
                data-plan-id={plan.id}
                data-recommended={isRecommended ? 'true' : 'false'}
                className={`relative flex flex-col rounded-2xl border p-6 transition-all duration-300 sm:p-7 ${
                  isRecommended
                    ? 'border-[#00D8FF] bg-[#0B111A] shadow-[0_0_32px_rgba(0,216,255,0.22)] lg:-translate-y-1'
                    : isSecondaryByMode
                      ? 'border-white/10 bg-[#080B10]/90 opacity-85 hover:border-white/25 hover:opacity-100'
                      : 'border-white/15 bg-[#0A0E14] hover:border-white/30'
                }`}
              >
                {/* Badge superior de Plan Recomendado */}
                {isRecommended && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#00D8FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-black shadow-[0_0_16px_rgba(0,216,255,0.6)]">
                      Plan recomendado
                    </span>
                  </div>
                )}

                {/* Encabezado de tarjeta */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isRecommended
                          ? 'border-[#00D8FF]/45 bg-[#00D8FF]/15 text-[#00D8FF]'
                          : 'border-white/15 bg-white/[0.04] text-[#00D8FF]/85'
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold tracking-wide text-white uppercase">
                        {plan.name}
                      </h3>
                      <p className="text-xs text-white/60">{plan.subtitle}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/70">
                    {plan.tag}
                  </span>
                </div>

                {/* Mensualidad fija única (Regla comercial pública estricta) */}
                <div className="mt-6 flex items-baseline gap-1.5 border-b border-white/10 pb-6">
                  <span className="text-4xl font-bold tracking-tight text-white sm:text-[44px]">
                    ${plan.monthlyPrice}
                  </span>
                  <span className="text-sm font-medium text-white/55">/ mes</span>
                </div>

                {/* Lista de prestaciones reales */}
                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-white/85">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#00D8FF]"
                        strokeWidth={2.2}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* Botón CTA */}
                <button
                  type="button"
                  onClick={() => {
                    setCopied(false);
                    setActivePlanModal(plan);
                  }}
                  className={`mt-7 w-full rounded-xl px-5 py-3 text-sm font-semibold tracking-wide transition-all duration-200 ${
                    isRecommended
                      ? 'bg-[#00D8FF] text-black shadow-[0_0_24px_rgba(0,216,255,0.45)] hover:bg-[#33E0FF]'
                      : 'border border-white/20 bg-white/[0.04] text-white hover:border-[#00D8FF]/70 hover:bg-[#00D8FF]/10 hover:text-[#00D8FF]'
                  }`}
                >
                  {plan.ctaLabel}
                </button>
              </article>
            );
          })}
        </div>

        {/* Franja inferior discreta con micro-beneficios */}
        <div className="mt-12 rounded-2xl border border-white/10 bg-[#080B10] px-5 py-4">
          <div className="flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-2">
            {MICRO_BENEFITS.map((item) => {
              const Icon = ICON_MAP[item.icon] || ShieldCheck;
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-2 text-xs text-white/70 sm:text-[13px]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#00D8FF]/85" strokeWidth={1.8} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal ligero de solicitud con plan y cargas prellenadas */}
      {activePlanModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-plan-title"
          onClick={() => setActivePlanModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-[#00D8FF]/45 bg-[#0A0F16] p-6 shadow-[0_0_45px_rgba(0,216,255,0.2)]"
          >
            <button
              type="button"
              onClick={() => setActivePlanModal(null)}
              aria-label="Cerrar ventana"
              className="absolute top-4 right-4 rounded-full p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 id="modal-plan-title" className="pr-8 text-xl font-bold text-white">
              {activePlanModal.name} — ${activePlanModal.monthlyPrice} / mes
            </h3>
            <p className="mt-1 text-xs text-white/65">
              {activePlanModal.nominalKwh} kWh nominal · {activePlanModal.autonomySummary}
            </p>

            {/* Resumen prellenado de equipos */}
            <div className="mt-4 rounded-xl border border-white/10 bg-black/50 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                Equipos seleccionados ({calculation.totalWatts} W)
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {calculation.selectedLoads.length > 0 ? (
                  calculation.selectedLoads.map((l) => (
                    <span
                      key={l.id}
                      className="rounded-md border border-[#00D8FF]/30 bg-[#00D8FF]/10 px-2 py-0.5 text-[11px] text-white/90"
                    >
                      {l.label}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-white/55">
                    Sin cargas marcadas (te asesoramos por WhatsApp)
                  </span>
                )}
              </div>
            </div>

            {/* Datos opcionales para personalizar el mensaje */}
            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="redb-client-name"
                  className="block text-xs font-medium text-white/75"
                >
                  Tu nombre (opcional)
                </label>
                <input
                  id="redb-client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej. Carlos Pérez"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2 text-sm text-white placeholder-white/35 focus:border-[#00D8FF] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="redb-client-zone"
                  className="block text-xs font-medium text-white/75"
                >
                  Sector en Maracaibo / San Francisco (opcional)
                </label>
                <input
                  id="redb-client-zone"
                  type="text"
                  value={clientZone}
                  onChange={(e) => setClientZone(e.target.value)}
                  placeholder="Ej. Bella Vista, La Lago, San Francisco..."
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2 text-sm text-white placeholder-white/35 focus:border-[#00D8FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00D8FF] px-4 py-2.5 text-sm font-semibold text-black shadow-[0_0_20px_rgba(0,216,255,0.4)] transition-colors hover:bg-[#33E0FF]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar por WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:border-white/40 hover:text-white"
              >
                <Copy className="h-4 w-4" />
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
