/**
 * Búsqueda y sugerencias en memoria sobre el catálogo local (gifts.json).
 * Sin base de datos: se reutiliza la lógica de sinónimos de searchSynonyms.js.
 */
import {
  SEARCH_STOP_TERMS,
  SEARCH_SYNONYMS_MAP,
  expandQueryTokens,
  inferRelatedProfiles,
  inferRequiredFeatureTerms,
  isLikelyTypoMatch,
  normalizeSpanishText,
  tokenizeQuery,
} from '../src/lib/searchSynonyms.js';

const PRICE_RANGE_TERMS = {
  under15: 'regalo barato pero resulton detalle economico',
  '15-35': 'detalle practico de presupuesto medio',
  '35-70': 'regalo especial sin pasarse de precio',
  '70-150': 'regalo potente para ocasion importante',
};

const TIER_TERMS = {
  occasion: 'cumpleanos navidad celebracion despedida',
  personality: 'aficiones estilo de vida gusto personal',
};

const ID_PROFILE_PREFIXES = [
  ['for-babies-', 'bebes'],
  ['for-kids-', 'ninos'],
  ['for-teens-', 'adolescentes'],
  ['for-grandparents-', 'abuelos'],
  ['for-mom-', 'mama'],
  ['for-dad-', 'papa'],
];

const SOURCE_PRIORITY = { tag: 0, synonym: 1, intent: 2 };

function inferProfileId(gift) {
  const fromClassification = gift?.classification?.primary_profile;
  if (fromClassification) return fromClassification;
  const id = String(gift?.id || '');
  for (const [prefix, profileId] of ID_PROFILE_PREFIXES) {
    if (id.startsWith(prefix)) return profileId;
  }
  return '';
}

function recipientAliases(recipientNorm) {
  if (recipientNorm.includes('amigo invisible')) return 'amigo invisible ultima hora detalle de compromiso';
  if (recipientNorm.includes('mama')) return 'regalo para madre regalo para mama';
  if (recipientNorm.includes('papa')) return 'regalo para padre regalo para papa';
  if (recipientNorm.includes('abuel')) return 'regalo para abuelos personas mayores';
  if (recipientNorm.includes('pareja')) return 'regalo para pareja aniversario romantico';
  return 'regalo para perfil concreto';
}

export function createGiftSearchEngine(gifts = []) {
  const list = Array.isArray(gifts) ? gifts : [];

  const entries = list.map((gift) => {
    const searchTermsArr = Array.isArray(gift.searchTerms) ? gift.searchTerms.map(String) : [];
    const profilesArr = Array.isArray(gift.profiles) ? gift.profiles.map(String) : [];
    const productName = String(gift.product_name || '');
    const coreRaw = [
      productName,
      gift.recipient,
      searchTermsArr.join(' '),
      gift.justification,
      gift.why_it_works,
    ].filter(Boolean).join(' ');
    const coreText = normalizeSpanishText(coreRaw);
    const recipientNorm = normalizeSpanishText(gift.recipient);
    const indexedText = normalizeSpanishText([
      coreRaw,
      PRICE_RANGE_TERMS[gift.price_range] || 'regalo util',
      recipientAliases(recipientNorm),
      TIER_TERMS[gift.tier] || 'regalo para persona concreta',
      profilesArr.join(' '),
      'ahorrar tiempo y estres al elegir regalo',
    ].join(' '));

    return {
      gift,
      asin: String(gift.asin || '').trim(),
      nameNorm: normalizeSpanishText(productName),
      tier: gift.tier || '',
      priceRange: gift.price_range || '',
      recipientNorm,
      coreText,
      coreWords: new Set(coreText.split(' ').filter(Boolean)),
      indexedText,
      profileId: inferProfileId(gift),
    };
  });

  // Candidatos de autocompletado: keywords del catálogo + diccionario de sinónimos.
  const candidateMap = new Map();
  const addCandidate = (rawText, source, cleanSeparators = false) => {
    const cleaned = String(rawText || '')
      .replace(cleanSeparators ? /[-_]+/g : /$^/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const norm = normalizeSpanishText(cleaned);
    if (!norm || norm.length < 2 || SEARCH_STOP_TERMS.has(norm)) return;
    const existing = candidateMap.get(norm);
    if (!existing || SOURCE_PRIORITY[source] < SOURCE_PRIORITY[existing.source]) {
      candidateMap.set(norm, { text: existing ? existing.text : cleaned, norm, source });
    }
  };

  for (const gift of list) {
    if (Array.isArray(gift.searchTerms)) {
      for (const term of gift.searchTerms) addCandidate(term, 'tag');
    }
    for (const field of ['useCaseTags', 'eventTags', 'profileTags']) {
      if (Array.isArray(gift[field])) {
        for (const tag of gift[field]) addCandidate(tag, 'tag', true);
      }
    }
  }
  for (const [key, synonyms] of Object.entries(SEARCH_SYNONYMS_MAP)) {
    addCandidate(key, 'synonym');
    for (const syn of synonyms) addCandidate(syn, 'synonym');
  }
  const baseCandidates = [...candidateMap.values()];

  function strictTermMatches(entry, alternatives) {
    for (const alt of alternatives) {
      if (!alt) continue;
      if (entry.coreWords.has(alt) || entry.coreText.includes(alt)) return true;
      if (alt.length >= 4) {
        for (const word of entry.coreWords) {
          if (isLikelyTypoMatch(alt, word)) return true;
        }
      }
    }
    return false;
  }

  function termScore(entry, term) {
    if (entry.coreWords.has(term)) return 1;
    if (term.includes(' ')) {
      return entry.coreText.includes(term) ? 0.9 : (entry.indexedText.includes(term) ? 0.5 : 0);
    }
    let score = 0;
    if (term.length >= 4) {
      for (const word of entry.coreWords) {
        if (word.startsWith(term)) score = Math.max(score, 0.8);
        else if (isLikelyTypoMatch(term, word)) score = Math.max(score, 0.7);
        if (score === 0.8) break;
      }
    }
    if (score === 0 && entry.indexedText.includes(term)) return 0.5;
    return score;
  }

  function search({ q = '', tier = '', priceRange = '', recipient = '', limit = 24, offset = 0 } = {}) {
    const queryTokens = tokenizeQuery(q);
    const expandedTokens = expandQueryTokens(queryTokens);
    const expandedQuery = expandedTokens.join(' ');
    const normalizedQuery = normalizeSpanishText(q);
    const strictGroups = queryTokens
      .filter((t) => t.length >= 3 && !SEARCH_STOP_TERMS.has(t))
      .map((t) => [...new Set(expandQueryTokens([t]).map((alt) => normalizeSpanishText(alt)).filter(Boolean))]);
    const minStrictHits = strictGroups.length > 0 ? Math.max(1, Math.ceil(strictGroups.length * 0.6)) : 0;
    const searchTerms = [...new Set(
      expandedTokens.map((t) => normalizeSpanishText(t)).filter((t) => t.length >= 2 && !SEARCH_STOP_TERMS.has(t))
    )];
    const requiredFeatureTerms = inferRequiredFeatureTerms(expandedTokens);
    const relatedProfiles = inferRelatedProfiles(expandedTokens);
    const recipientFilterNorm = normalizeSpanishText(recipient);

    const matched = [];
    for (const entry of entries) {
      if (tier && entry.tier !== tier) continue;
      if (priceRange && entry.priceRange !== priceRange) continue;
      if (recipientFilterNorm && !entry.recipientNorm.includes(recipientFilterNorm)) continue;
      if (requiredFeatureTerms.length > 0 && !requiredFeatureTerms.some((t) => entry.coreText.includes(t))) continue;

      let strictHits = 0;
      for (const group of strictGroups) {
        if (strictTermMatches(entry, group)) strictHits += 1;
      }
      if (strictHits < minStrictHits) continue;

      let score = 0;
      let termsMatched = 0;
      if (normalizedQuery) {
        if (entry.nameNorm.includes(normalizedQuery)) score += 4;
        else if (entry.coreText.includes(normalizedQuery)) score += 2;
      }
      for (const term of searchTerms) {
        const ts = termScore(entry, term);
        if (ts > 0) termsMatched += 1;
        score += ts;
      }

      if (searchTerms.length > 0 && termsMatched === 0) continue;
      if (relatedProfiles.length > 0 && relatedProfiles.includes(entry.profileId)) score += 0.25;

      matched.push({ entry, score });
    }

    // Deduplicar por ASIN (o nombre normalizado si no hay ASIN) quedándonos con el mejor score.
    const bestByKey = new Map();
    for (const item of matched) {
      const key = item.entry.asin || item.entry.nameNorm || item.entry.gift.id;
      const prev = bestByKey.get(key);
      if (!prev || item.score > prev.score) bestByKey.set(key, item);
    }

    const ranked = [...bestByKey.values()].sort(
      (a, b) => b.score - a.score || a.entry.nameNorm.localeCompare(b.entry.nameNorm, 'es')
    );
    const total = ranked.length;
    const page = ranked.slice(offset, offset + limit).map((item) => item.entry.gift);

    return {
      query: q,
      expanded_query: expandedQuery || q,
      filters: {
        tier: tier || null,
        price_range: priceRange || null,
        recipient: recipient || null,
      },
      pagination: { limit, offset, total },
      gifts: page,
    };
  }

  function suggest({ q = '', limit = 8 } = {}) {
    const qNorm = normalizeSpanishText(q);
    if (qNorm.length < 2) return { query: q, suggestions: [] };

    const expanded = [...new Set(expandQueryTokens(tokenizeQuery(q)).map((t) => normalizeSpanishText(t)).filter(Boolean))];
    const expandedSet = new Set(expanded);
    const candidates = [...baseCandidates];
    const knownNorms = new Set(baseCandidates.map((c) => c.norm));
    for (const term of expanded) {
      if (term.length >= 2 && !knownNorms.has(term) && !SEARCH_STOP_TERMS.has(term)) {
        candidates.push({ text: term, norm: term, source: 'intent' });
      }
    }

    const scored = [];
    for (const c of candidates) {
      let score = 0;
      if (c.norm === qNorm) score = 1;
      else if (c.norm.startsWith(qNorm)) score = c.source === 'tag' ? 0.95 : 0.9;
      else if (c.norm.split(' ').some((w) => w.startsWith(qNorm))) score = 0.75;
      else if (c.norm.includes(qNorm)) score = 0.6;
      else if (expandedSet.has(c.norm)) score = 0.8;
      else if (qNorm.length >= 3 && c.norm.length >= 3 && isLikelyTypoMatch(qNorm, c.norm)) score = 0.45;

      if (c.source === 'intent') score = Math.min(score, 0.8);
      if (score >= 0.22) scored.push({ ...c, score });
    }

    scored.sort((a, b) =>
      b.score - a.score
      || SOURCE_PRIORITY[a.source] - SOURCE_PRIORITY[b.source]
      || a.text.localeCompare(b.text, 'es')
    );

    const seen = new Set();
    const suggestions = [];
    for (const item of scored) {
      if (seen.has(item.norm)) continue;
      seen.add(item.norm);
      suggestions.push({ text: item.text, source: item.source, score: Math.round(item.score * 100) / 100 });
      if (suggestions.length >= limit) break;
    }

    return { query: q, suggestions };
  }

  return { search, suggest };
}
