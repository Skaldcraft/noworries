import { getProfileIdFromGiftId } from './profiles.js';

const LEVEL_MAP = {
  bajo: 1,
  medio: 2,
  alto: 3,
};

const EFFORT_BONUS = {
  facil: 0,
  pensado: 1,
  sorprendente: 2,
  potente: 1,
};

const SLOT_PRIORITY = [
  'apuesta_segura',
  'practico',
  'valor_percibido',
  'con_personalidad',
  'sorpresa',
  'premium',
];

const SLOT_STRENGTH = {
  apuesta_segura: 10,
  practico: 9,
  valor_percibido: 8,
  con_personalidad: 8,
  sorpresa: 7,
  premium: 6,
};

const PROFILE_LABEL_TO_ID = {
  'para tu pareja': 'pareja',
  'para mama': 'mama',
  'para mamá': 'mama',
  'para papa': 'papa',
  'para papá': 'papa',
  'para bebes / nuevos papas': 'bebes',
  'para bebes / nuevos papás': 'bebes',
  'para bebes': 'bebes',
  'para bebés / nuevos papás': 'bebes',
  'para ninos (5-12 anos)': 'ninos',
  'para ninos (5-12 años)': 'ninos',
  'para niños (5-12 años)': 'ninos',
  'para adolescentes': 'adolescentes',
  'para los abuelos': 'abuelos',
  'para tu mejor amigo/a': 'mejor_amigo',
  'para companero/a': 'companeros',
  'para compañero/a': 'companeros',
  'vida consciente': 'vidaconsciente',
  'para gente viajera': 'viajeros',
  'para videojugadores': 'para_videojugadores',
  'nuevo hogar': 'nuevo_hogar',
  'nueva etapa': 'nueva_etapa',
  'un detalle sin mas': 'sin_ocasion_especial',
  'un detalle sin más': 'sin_ocasion_especial',
};

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function unique(values) {
  return [...new Set((values || []).filter(Boolean))];
}

function toLevel(value) {
  return LEVEL_MAP[normalizeText(value)] || 0;
}

function invertRisk(riskLevel) {
  const risk = toLevel(riskLevel);
  return risk ? 4 - risk : 0;
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function normalizeArray(values) {
  if (!Array.isArray(values)) return [];
  return unique(values.map((value) => String(value).trim()).filter(Boolean));
}

function resolveProfileIdFromLabel(label) {
  const normalized = normalizeText(label);
  return PROFILE_LABEL_TO_ID[normalized] || null;
}

function getSearchHaystack(gift) {
  return [
    gift.product_name,
    gift.recipient,
    gift.justification,
    gift.why_it_works,
    Array.isArray(gift.searchTerms) ? gift.searchTerms.join(' ') : gift.searchTerms,
  ].filter(Boolean).join(' ').toLowerCase();
}

function inferPrimaryProfile(gift) {
  const manual = normalizeText(gift.classification?.primary_profile);
  if (manual) return manual;

  const byId = normalizeText(getProfileIdFromGiftId(gift.id));
  if (byId) return byId;

  const profileLabels = normalizeArray(gift.profiles);
  return normalizeText(resolveProfileIdFromLabel(profileLabels[0]));
}

function inferSecondaryProfiles(gift, primaryProfile) {
  const manual = normalizeArray(gift.classification?.secondary_profiles).map((value) => normalizeText(value));
  if (manual.length > 0) {
    return unique(manual.filter((value) => value && value !== primaryProfile));
  }

  const profileLabels = normalizeArray(gift.profiles);
  const inferred = profileLabels
    .map(resolveProfileIdFromLabel)
    .map((value) => normalizeText(value))
    .filter((value) => value && value !== primaryProfile);

  return unique(inferred);
}

function inferGiftType(gift) {
  const manual = normalizeText(gift.classification?.gift_type);
  if (manual) return manual;

  const haystack = getSearchHaystack(gift);

  if (/(smartbox|escapada|spa|experiencia|hotel|entrada|viaje|plan para dos)/.test(haystack)) return 'experiencia';
  if (/(masaje|difusor|vela|bano|baño|aceite|autocuidado|wellness|relax)/.test(haystack)) return 'autocuidado';
  if (/(teclado|raton|ratón|wifi|usb|bluetooth|altavoz|auriculares|camara|cámara|monitor|gadget)/.test(haystack)) return 'gadget';
  if (/(organizador|botella|mochila|maleta|soporte|funda|cargador|taza|termo)/.test(haystack)) return 'accesorio';
  if (/(libro|pintura|manualidad|puzzle|lego|juego|cocina|cuchillo|sarten|sartén)/.test(haystack)) return 'hobby';
  if (/(lampara|lámpara|escultura|marco|decoracion|decoración|figura)/.test(haystack)) return 'decorativo';

  return 'practico';
}

function inferUseContexts(gift) {
  const manual = normalizeArray(gift.classification?.use_contexts).map((value) => normalizeText(value));
  if (manual.length > 0) return manual;

  const haystack = getSearchHaystack(gift);
  const contexts = [];

  if (/(aniversario|romantico|romántico|plan para dos)/.test(haystack)) contexts.push('cumpleanos');
  if (/(navidad|amigo invisible)/.test(haystack)) contexts.push('navidad');
  if (/(detalle|pequeno regalo|pequeño regalo|sin ocasion|sin ocasión)/.test(haystack)) contexts.push('detalle');
  if (/(mudanza|nuevo hogar|nuevo trabajo|despedida|nueva etapa)/.test(haystack)) contexts.push('nueva_etapa');

  if (contexts.length === 0) contexts.push('cumpleanos');
  if (!contexts.includes('detalle') && gift.price_range === 'under15') contexts.push('detalle');

  return unique(contexts);
}

function inferEffortLevel(gift, giftType) {
  const manual = normalizeText(gift.classification?.effort_level);
  if (manual) return manual;

  const haystack = getSearchHaystack(gift);

  if (gift.price_range === '70-150') return 'potente';
  if (giftType === 'experiencia' || /(sorprende|especial|hallazgo|intencion|intención)/.test(haystack)) return 'sorprendente';
  if (/(practico|práctico|facil|fácil|rapido|rápido|seguro)/.test(haystack)) return 'facil';
  return 'pensado';
}

function inferRiskLevel(gift, giftType) {
  const manual = normalizeText(gift.classification?.risk_level);
  if (manual) return manual;

  if (giftType === 'decorativo' || giftType === 'experiencia') return 'medio';
  if (gift.price_range === '70-150') return 'medio';
  return 'bajo';
}

function inferNoveltyLevel(gift, giftType) {
  const manual = normalizeText(gift.classification?.novelty_level);
  if (manual) return manual;

  if (giftType === 'experiencia' || giftType === 'decorativo') return 'alto';
  if (giftType === 'gadget' || giftType === 'hobby') return 'medio';
  return 'bajo';
}

function inferPracticalityLevel(gift, giftType) {
  const manual = normalizeText(gift.classification?.practicality_level);
  if (manual) return manual;

  if (giftType === 'practico' || giftType === 'accesorio' || giftType === 'autocuidado') return 'alto';
  if (giftType === 'gadget' || giftType === 'hobby') return 'medio';
  return 'bajo';
}

function inferPerceivedValueLevel(gift) {
  const manual = normalizeText(gift.classification?.perceived_value_level);
  if (manual) return manual;

  if (gift.price_range === '70-150' || gift.price_range === '35-70') return 'alto';
  if (gift.price_range === '15-35') return 'medio';
  return 'bajo';
}

function inferPremiumLevel(gift) {
  const manual = normalizeText(gift.classification?.premium_level);
  if (manual) return manual;

  if (gift.price_range === '70-150') return 'alto';
  if (gift.price_range === '35-70') return 'medio';
  return 'bajo';
}

function computeSlotScores(classification) {
  const novelty = toLevel(classification.novelty_level);
  const practicality = toLevel(classification.practicality_level);
  const perceivedValue = toLevel(classification.perceived_value_level);
  const premium = toLevel(classification.premium_level);
  const riskInverse = invertRisk(classification.risk_level);
  const effortBonus = EFFORT_BONUS[normalizeText(classification.effort_level)] || 0;
  const hasSecondaryProfiles = classification.secondary_profiles.length > 0;
  const giftType = normalizeText(classification.gift_type);
  const contexts = classification.use_contexts;

  return {
    apuesta_segura:
      practicality * 2 +
      perceivedValue * 1.5 +
      riskInverse * 2 +
      (['facil', 'pensado'].includes(normalizeText(classification.effort_level)) ? 1 : 0),

    con_personalidad:
      novelty * 2 +
      (hasSecondaryProfiles ? 1 : 0) +
      (['autocuidado', 'gadget', 'hobby', 'experiencia'].includes(giftType) ? 1 : 0) +
      (['pensado', 'sorprendente'].includes(normalizeText(classification.effort_level)) ? 1 : 0),

    practico:
      practicality * 3 +
      riskInverse * 1.5 +
      ((contexts.includes('detalle') || contexts.includes('sin_ocasion')) ? 1 : 0),

    sorpresa:
      novelty * 3 +
      effortBonus +
      riskInverse,

    valor_percibido:
      perceivedValue * 3 +
      practicality +
      riskInverse,

    premium:
      premium * 3 +
      perceivedValue +
      (normalizeText(classification.effort_level) === 'potente' ? 1 : 0),
  };
}

function resolveEditorialSlot(classification) {
  const slotScores = computeSlotScores(classification);
  let winner = null;

  for (const slot of SLOT_PRIORITY) {
    if (!winner || slotScores[slot] > slotScores[winner]) {
      winner = slot;
      continue;
    }

    if (
      slotScores[slot] === slotScores[winner] &&
      slot === 'premium' &&
      normalizeText(classification.premium_level) === 'alto'
    ) {
      winner = slot;
    }
  }

  return { editorialSlot: winner, slotScores };
}

function computeFitScore(gift, classification) {
  let score = 0;

  if (classification.primary_profile) {
    score += getProfileIdFromGiftId(gift.id) === classification.primary_profile ? 3.5 : 2;
  }

  if (classification.secondary_profiles.length > 0) {
    score += classification.secondary_profiles.length <= 2 ? 1 : 0.5;
  }

  if (classification.use_contexts.length >= 2) score += 1.5;
  else if (classification.use_contexts.length === 1) score += 1;

  if (['autocuidado', 'gadget', 'hobby', 'experiencia'].includes(classification.gift_type)) score += 1.5;
  else score += 1;

  if (['pensado', 'sorprendente'].includes(classification.effort_level)) score += 1.5;
  else if (['facil', 'potente'].includes(classification.effort_level)) score += 1;
  else score += 0.5;

  if (classification.risk_level === 'bajo') score += 1;
  else if (classification.risk_level === 'medio') score += 0.6;
  else if (classification.risk_level === 'alto') score += 0.2;

  return Math.min(10, round1(score));
}

function computeConfidenceScore(gift, classification) {
  const manualFields = [
    classification.primary_profile === normalizeText(gift.classification?.primary_profile),
    classification.secondary_profiles.length > 0 && Array.isArray(gift.classification?.secondary_profiles),
    classification.gift_type === normalizeText(gift.classification?.gift_type),
    classification.use_contexts.length > 0 && Array.isArray(gift.classification?.use_contexts),
    classification.effort_level === normalizeText(gift.classification?.effort_level),
    classification.risk_level === normalizeText(gift.classification?.risk_level),
    classification.novelty_level === normalizeText(gift.classification?.novelty_level),
    classification.practicality_level === normalizeText(gift.classification?.practicality_level),
    classification.perceived_value_level === normalizeText(gift.classification?.perceived_value_level),
    classification.premium_level === normalizeText(gift.classification?.premium_level),
  ].filter(Boolean).length;

  return round1(Math.min(1, 0.25 + (manualFields / 10) * 0.75));
}

function computeOverlapCluster(classification, editorialSlot) {
  return [
    classification.primary_profile || 'sin-perfil',
    classification.gift_type || 'sin-tipo',
    editorialSlot || 'sin-slot',
  ].join('-');
}

function computeVisibilityScore(classification, derived) {
  const fitScore = derived.fit_score;
  const slotStrength = SLOT_STRENGTH[derived.editorial_slot] || 5;
  const lowRiskBonus = classification.risk_level === 'bajo' ? 10 : classification.risk_level === 'medio' ? 6 : 2;
  const nonOverlapBonus = 10;
  const catalogRoleBonus = ['apuesta_segura', 'practico'].includes(derived.editorial_slot) ? 10 : 7;

  return round1(
    fitScore * 0.45 +
    slotStrength * 0.2 +
    lowRiskBonus * 0.1 +
    nonOverlapBonus * 0.15 +
    catalogRoleBonus * 0.1,
  );
}

export function enrichGiftClassification(gift) {
  const primaryProfile = inferPrimaryProfile(gift);
  const giftType = inferGiftType(gift);

  const classification = {
    primary_profile: primaryProfile,
    secondary_profiles: inferSecondaryProfiles(gift, primaryProfile),
    gift_type: giftType,
    use_contexts: inferUseContexts(gift),
    effort_level: inferEffortLevel(gift, giftType),
    risk_level: inferRiskLevel(gift, giftType),
    novelty_level: inferNoveltyLevel(gift, giftType),
    practicality_level: inferPracticalityLevel(gift, giftType),
    perceived_value_level: inferPerceivedValueLevel(gift),
    premium_level: inferPremiumLevel(gift),
    editorial_note: String(gift.classification?.editorial_note || '').trim(),
  };

  const { editorialSlot, slotScores } = resolveEditorialSlot(classification);
  const effectiveEditorialSlot = gift.derived?.editorial_slot || editorialSlot;
  const fitScore = computeFitScore(gift, classification);
  const derived = {
    ...(gift.derived || {}),
    editorial_slot: effectiveEditorialSlot,
    slot_scores: gift.derived?.slot_scores || slotScores,
    fit_score: gift.derived?.fit_score || fitScore,
    overlap_cluster: gift.derived?.overlap_cluster || computeOverlapCluster(classification, effectiveEditorialSlot),
    confidence_score: gift.derived?.confidence_score || computeConfidenceScore(gift, classification),
  };

  derived.visibility_score = gift.derived?.visibility_score || computeVisibilityScore(classification, derived);

  return {
    ...gift,
    classification,
    derived,
  };
}