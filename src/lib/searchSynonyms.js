export const SEARCH_SYNONYMS_MAP = {
  // Typo corrections
  jugete: ['juguete', 'juguetes'],
  abuea: ['abuela', 'abuelos'],
  regaol: ['regalo'],
  // Inflection / gender / number variants
  nina: ['nino', 'ninos'],
  nino: ['nina', 'ninos'],
  ninas: ['nina', 'nino', 'ninos'],
  ninos: ['nino', 'nina'],
  abuela: ['abuelo', 'abuelos'],
  abuelo: ['abuela', 'abuelos'],
  abuelas: ['abuela', 'abuelo', 'abuelos'],
  abuelos: ['abuela', 'abuelo'],
  // Vocabulary synonyms (same concept, different word)
  mama: ['madre'],
  madre: ['mama'],
  papa: ['padre'],
  padre: ['papa'],
  manta: ['frazada', 'cobija'],
  frazada: ['manta', 'cobija'],
  cobija: ['manta', 'frazada'],
  lampara: ['luz', 'iluminacion'],
  juguete: ['juguetes'],
  juguetes: ['juguete'],
  // Thematic clusters (product category)
  jardin: ['jardineria', 'plantas', 'semillas'],
  jardineria: ['jardin', 'plantas', 'huerto', 'semillas', 'maceta'],
  plantas: ['jardineria', 'huerto', 'macetas', 'semillas'],
  semilla: ['semillas', 'jardineria'],
  semillas: ['semilla', 'jardineria'],
  germinador: ['semillas', 'jardineria', 'plantas'],
  // Seasonal and campaign terms
  pascua: ['ninos', 'juegos', 'juguetes', 'primavera', 'chocolate', 'familia'],
  primavera: ['escapada', 'deporte', 'aire libre', 'bienestar', 'cuidarse', 'actividad'],
  reyes: ['ninos', 'juguete', 'juguetes', 'regalos', 'detalles'],
  magos: ['ninos', 'juguete', 'juguetes', 'regalos', 'detalles'],
  puente: ['viajes', 'viajero', 'escapada', 'vacaciones'],
  halloween: ['original', 'divertido', 'decorativo', 'creativos'],
  verano: ['viajes', 'viajero', 'escapada', 'vacaciones', 'piscina', 'playa', 'outdoor', 'aire libre'],
  agosto: ['viajes', 'viajero', 'escapada', 'vacaciones', 'piscina', 'playa'],
  otono: ['hogar', 'casa', 'acogedor', 'confort', 'cuidado personal'],
  otoño: ['hogar', 'casa', 'acogedor', 'confort', 'cuidado personal'],
  navidad: ['amigo invisible', 'regalos', 'detalles', 'sorpresa', 'casa', 'hogar'],
  valentin: ['pareja', 'romantico', 'aniversario', 'amor', 'plan para dos'],
};

export const SEARCH_STOP_TERMS = new Set([
  'regalo',
  'regalos',
  'idea',
  'ideas',
  'detalle',
  'detalles',
  'util',
  'original',
  'para',
]);

export const RELATED_PROFILE_TERMS = {
  ninos: ['juguete', 'juguetes', 'infantil', 'colegio', 'nino', 'nina', 'peque'],
  bebes: ['bebe', 'bebes', 'recien', 'nacido', 'nacimiento', 'mordedor', 'carrito'],
  adolescentes: ['teen', 'teens', 'adolescente', 'instituto', 'gaming', 'gamer'],
  abuelos: ['abuela', 'abuelo', 'abuelos', 'mayores', 'senior'],
  mama: ['mama', 'madre', 'mujer'],
  papa: ['papa', 'padre', 'hombre'],
  para_videojugadores: ['gamer', 'gamers', 'gaming', 'videojuegos', 'videojugador', 'videojugadores', 'jugador', 'jugadores', 'streamer', 'streaming', 'esports', 'consola', 'nintendo', 'playstation', 'xbox', 'steam', 'retrogaming', 'setup gamer', 'perifericos gaming', 'pc gaming'],
};

export const FEATURE_INTENT_RULES = {
  ecologico: ['ecologico', 'sostenible', 'reutilizable', 'recargable', 'organico', 'sin plastico'],
  ecologica: ['ecologico', 'sostenible', 'reutilizable', 'recargable', 'organico', 'sin plastico'],
  sostenible: ['sostenible', 'ecologico', 'reutilizable', 'recargable', 'duradero'],
  sostenibilidad: ['sostenible', 'ecologico', 'reutilizable', 'recargable', 'duradero'],
  renovable: ['renovable', 'reutilizable', 'recargable', 'sostenible', 'ecologico'],
  reutilizable: ['reutilizable', 'sostenible', 'ecologico', 'renovable'],
  recargable: ['recargable', 'reutilizable', 'sostenible', 'ecologico'],
};

export function normalizeSpanishText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeQuery(query) {
  return normalizeSpanishText(query)
    .split(' ')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function editDistance(a, b) {
  const s1 = String(a || '');
  const s2 = String(b || '');

  if (s1 === s2) return 0;
  if (!s1.length) return s2.length;
  if (!s2.length) return s1.length;

  const dp = Array.from({ length: s1.length + 1 }, () => Array(s2.length + 1).fill(0));

  for (let i = 0; i <= s1.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= s2.length; j += 1) dp[0][j] = j;

  for (let i = 1; i <= s1.length; i += 1) {
    for (let j = 1; j <= s2.length; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  return dp[s1.length][s2.length];
}

export function isLikelyTypoMatch(token, candidate) {
  if (!token || !candidate) return false;
  if (token === candidate) return true;
  if (Math.abs(token.length - candidate.length) > 1) return false;
  if (token.length < 4 || candidate.length < 4) return false;
  return editDistance(token, candidate) <= 1;
}

export function expandQueryTokens(tokens) {
  const expanded = new Set(tokens);

  tokens.forEach((token) => {
    const direct = SEARCH_SYNONYMS_MAP[token] || [];
    direct.forEach((syn) => expanded.add(syn));

    Object.entries(SEARCH_SYNONYMS_MAP).forEach(([key, synonyms]) => {
      if (synonyms.includes(token) || isLikelyTypoMatch(token, key)) {
        expanded.add(key);
        synonyms.forEach((syn) => expanded.add(syn));
      }
    });
  });

  return [...expanded];
}

export function inferRelatedProfiles(expandedTokens) {
  const profiles = new Set();

  Object.entries(RELATED_PROFILE_TERMS).forEach(([profileId, terms]) => {
    if (terms.some((term) => expandedTokens.some((token) => token === term || isLikelyTypoMatch(token, term)))) {
      profiles.add(profileId);
    }
  });

  return [...profiles];
}

export function inferRequiredFeatureTerms(tokens = []) {
  const required = new Set();

  tokens.forEach((token) => {
    Object.entries(FEATURE_INTENT_RULES).forEach(([intent, terms]) => {
      if (token === intent || isLikelyTypoMatch(token, intent)) {
        terms.forEach((term) => required.add(normalizeSpanishText(term)));
      }
    });
  });

  return [...required].filter(Boolean);
}
