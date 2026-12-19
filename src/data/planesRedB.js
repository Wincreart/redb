export const WHATSAPP_NUMBER = '584124205058';

export const APPLIANCE_LOADS = [
  {
    id: 'router',
    label: 'Router / Wi-Fi',
    watts: 15,
    icon: 'Wifi',
    defaultSelected: false,
  },
  {
    id: 'luces',
    label: 'Iluminación LED',
    watts: 55,
    icon: 'Lightbulb',
    defaultSelected: false,
  },
  {
    id: 'nevera',
    label: 'Nevera',
    watts: 120,
    icon: 'Refrigerator',
    defaultSelected: false,
  },
  {
    id: 'tv_laptops',
    label: 'TV & Laptops',
    watts: 85,
    icon: 'Monitor',
    defaultSelected: false,
  },
  {
    id: 'ventiladores',
    label: 'Ventiladores (1–2)',
    watts: 85,
    icon: 'Fan',
    defaultSelected: false,
  },
  {
    id: 'aire_ac',
    label: 'Aire 12,000 BTU',
    watts: 650,
    icon: 'Wind',
    defaultSelected: false,
    isAcLoad: true,
  },
  {
    id: 'comercio',
    label: 'Equipos Comerciales',
    watts: 750,
    icon: 'Store',
    defaultSelected: false,
    isCommercialLoad: true,
  },
];

export const PLANS_REDB = [
  {
    id: 'hogar',
    name: 'Plan Hogar',
    tag: 'Esencial',
    subtitle: 'Respaldo esencial sin aire acondicionado',
    monthlyPrice: 50,
    nominalKwh: 2.56,
    usableKwh: 2.14,
    autonomySummary: '6 a 7 horas',
    hardware: 'Felicity IVCM2024-LV (24V · 2000W · 110V) + FLA24100-EU (>6,000 ciclos)',
    segment: 'residencial',
    icon: 'Home',
    ctaLabel: 'Seleccionar Plan',
    features: [
      '2.56 kWh nominal (2.14 kWh útil AC)',
      'Autonomía real: 6 a 7 horas continuas',
      'Nevera, ventilador, laptop, Wi-Fi y luces LED',
      'Inversor 2000W · 110V · >6,000 ciclos LFP',
      'Monitoreo en vivo y control en App RED B',
    ],
  },
  {
    id: 'plus',
    name: 'Plan Plus',
    tag: 'Más solicitado',
    subtitle: 'Hogar completo con aire acondicionado',
    monthlyPrice: 85,
    nominalKwh: 5.12,
    usableKwh: 4.28,
    autonomySummary: '5 a 7 h con A/C · 8 a 11 h sin A/C',
    hardware: 'Green Charge VS6348AMYN (48V · 5000W · 110/220V) + FLA48100-EU (>6,000 ciclos)',
    segment: 'residencial',
    icon: 'Zap',
    ctaLabel: 'Comenzar Respaldo',
    features: [
      '5.12 kWh nominal (4.28 kWh útil AC)',
      '5 a 7 horas con 1 A/C Inverter 12,000 BTU',
      '8 a 11 horas en hogar completo sin A/C',
      'Inversor 5000W (110/220V) · >6,000 ciclos LFP',
      'Telemetría remota y soporte prioritario en Zulia',
    ],
  },
  {
    id: 'comercial',
    name: 'Comercial / Pymes',
    tag: 'Escalable',
    subtitle: 'Continuidad operativa a medida de tu negocio',
    monthlyPrice: 145,
    nominalKwh: 10.24,
    usableKwh: 8.57,
    autonomySummary: '8 a 12 horas',
    hardware:
      'Green Charge VS6348AMYN (48V · 5000W · 110/220V) + 2 × FLA48100-EU (o 1 × FLA48230-EU)',
    segment: 'comercial',
    icon: 'Building2',
    ctaLabel: 'Consultar para Negocio',
    features: [
      '10.24 kWh nominal escalable (8.57 kWh útil AC)',
      'Autonomía real: 8 a 12 horas continuas',
      'Neveras comerciales, punto de venta, PCs y red',
      'Inversor 5000W (110/220V) · >6,000 ciclos LFP',
      'Iluminación, climatización y soporte prioritario',
    ],
  },
];

export const MICRO_BENEFITS = [
  { id: 'comodato', label: 'Hardware en comodato (BaaS/HaaS)', icon: 'ShieldCheck' },
  { id: 'telemetria', label: 'Telemetría y control remoto', icon: 'Activity' },
  { id: 'soporte', label: 'Soporte local en Maracaibo, Zulia', icon: 'MapPin' },
];

export function evaluatePlanRecommendation(selectedIds, mode) {
  const selectedLoads = APPLIANCE_LOADS.filter((item) => selectedIds.includes(item.id));
  const totalWatts = selectedLoads.reduce((sum, item) => sum + item.watts, 0);

  if (totalWatts === 0) {
    return {
      totalWatts: 0,
      selectedLoads: [],
      recommendedPlanId: null,
      recommendedPlan: null,
      autonomyRange: null,
    };
  }

  const hasAcLoad = selectedIds.includes('aire_ac');
  const hasCommercialLoad = selectedIds.includes('comercio');

  let recommendedPlanId = 'hogar';

  if (mode === 'comercial' || hasCommercialLoad) {
    recommendedPlanId = 'comercial';
  } else if (hasAcLoad && totalWatts >= 1020) {
    recommendedPlanId = 'comercial';
  } else if (hasAcLoad || totalWatts > 360) {
    recommendedPlanId = 'plus';
  } else {
    recommendedPlanId = 'hogar';
  }

  const plan = PLANS_REDB.find((p) => p.id === recommendedPlanId) || PLANS_REDB[1];

  let autonomyRange = plan.autonomySummary;
  const rawHours = (plan.usableKwh * 1000) / totalWatts;
  if (hasAcLoad && recommendedPlanId === 'plus') {
    const minH = Math.max(5, Math.floor(rawHours));
    const maxH = Math.min(8, Math.max(minH + 2, Math.ceil(rawHours * 1.25)));
    autonomyRange = `${minH} a ${maxH} horas`;
  } else if ((hasAcLoad || hasCommercialLoad) && recommendedPlanId === 'comercial') {
    const minH = Math.max(7, Math.floor(rawHours));
    const maxH = Math.min(13, Math.max(minH + 2, Math.ceil(rawHours * 1.28)));
    autonomyRange = `${minH} a ${maxH} horas`;
  } else {
    const minH = Math.max(1, Math.floor(rawHours * 0.9));
    const maxH = Math.min(24, Math.max(minH + 1, Math.ceil(rawHours * 1.12)));
    autonomyRange = `${minH} a ${maxH} horas`;
  }

  return {
    totalWatts,
    selectedLoads,
    recommendedPlanId,
    recommendedPlan: plan,
    autonomyRange,
  };
}
