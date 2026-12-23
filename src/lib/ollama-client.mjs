// Generación de textos de NoWorries con Ollama (modelo local fijo: qwen3:4b).
// Configurable por entorno: OLLAMA_URL, OLLAMA_MODEL, OLLAMA_TIMEOUT_MS, OLLAMA_DEBUG=1.
// No hay fallback ni selección automática de modelos: todas las solicitudes usan OLLAMA_MODEL.
//
// generateCopyWithOllama(gift, profile, useCase, features, extra?)
//   extra.sourceText       descripción de Amazon o artículo ya publicado (opcional)
//   extra.recipientGender  'm' | 'f' | 'plural' (opcional; si falta se toma del perfil o el modelo lo deduce)
//   extra.keyword          palabra clave principal (opcional; si falta, el modelo propone una)
//   extra.seo              false para saltarse la segunda llamada de metadatos SEO
//
// "profile" puede ser el id del perfil ('papa'), su nombre visible ('papá'), un objeto { id | name } o, si no
// se reconoce, un texto libre. Si no se reconoce, se intenta con gift.id (prefijo 'for-dad...').
// Los perfiles se leen de src/lib/profiles.js (ruta propia: variable de entorno PROFILES_MODULE,
// con ruta absoluta o URL file://).
//
// Devuelve { justification, why_it_works, seo } o null.
//   seo = { keyword, meta_title, meta_description, summary, faq: [{ question, answer }, ...] } o null
//   Dos llamadas al modelo: primero el texto, después los metadatos SEO a partir del texto ya validado.

// Sin imports de Node (node:path, node:url...): Vite empaqueta este archivo para el navegador
// y esos módulos no existen allí. Las variables de entorno se leen de forma segura.
const ENV = typeof process !== 'undefined' && process.env ? process.env : {};

export const OLLAMA_URL = ENV.OLLAMA_URL || 'http://localhost:11434';
// Modelo único, sin fallback ni descubrimiento automático.
export const OLLAMA_MODEL = String(ENV.OLLAMA_MODEL || 'qwen3:4b').trim() || 'qwen3:4b';
const DEBUG = ENV.OLLAMA_DEBUG === '1';

// Reintentos de validación sobre el mismo modelo (no cambia de modelo).
const MAX_ATTEMPTS = 3;
// En CPU un prompt real (guía de estilo + descripción) tarda 2-5 min; 180 s no alcanza.
// Ajustable con OLLAMA_TIMEOUT_MS.
const REQUEST_TIMEOUT_MS = Number(ENV.OLLAMA_TIMEOUT_MS) || 600_000;
const SOURCE_MAX_CHARS = 3000;

// qwen3 y similares razonan antes de responder. Ese razonamiento consume tokens del
// presupuesto de num_predict y dispara el tiempo por petición hasta agotar el timeout.
// En modelos sin capacidad de thinking el parámetro no aplica y se omite.
const THINKING_MODEL_RE = /qwen3|deepseek-r1|qwq|magistral/i;

// Objetivo en el prompt: justification 75-90 palabras, why_it_works 55-70.
// Qwen escribe ~30 % menos de lo que se le pide y no cuenta con exactitud (medido en tu ejecución:
// pedidas 130-160 palabras salieron 87-111), así que la validación es más ancha que el objetivo.
const LIMITS = {
  justification: { min: 45, max: 115 },
  why_it_works: { min: 32, max: 90 },
};

const SEO_LIMITS = {
  meta_title: { max: 60 },
  // Qwen se queda ~30 % por debajo de lo que se le pide (medido: 101-107 caracteres, 18-19 palabras),
  // así que el prompt pide más y la validación admite menos.
  meta_description: { min: 90, max: 155 },  // el prompt pide 125-155 caracteres
  summary: { min: 16, max: 45 },            // el prompt pide 30-40 palabras
  faq_answer: { min: 16, max: 65 },         // el prompt pide 35-50 palabras
};

// Repeticiones máximas por texto: el sustantivo del producto y cualquier otra palabra de contenido.
const REPEAT_MAIN = { maxProduct: 2, maxAny: 3 };
const REPEAT_MAIN_COMBINED = { maxProduct: 3, maxAny: Infinity };
const REPEAT_SEO = { maxProduct: 1, maxAny: 2 };

// Longitud de secuencia de palabras idéntica que se considera copia.
const COPY_SOURCE_WORDS = 12;    // frente a la fuente (Amazon / artículo previo); permite nombres de características
const COPY_OTHER_WORDS = 8;      // frente a otros artículos de la misma ejecución y a los ejemplos del prompt
const COPY_FIELDS_WORDS = 5;     // entre justification y why_it_works

const FORBIDDEN_PHRASES = [
  'ideal para', 'regalo ideal', 'regalo perfecto', 'imprescindible', 'indispensable', 'increíble',
  'sin complicaciones', 'perfectamente', 'encaja bien', 'propuesta útil', 'suma confianza',
  'te encantará', 'no podrás',
];

// Afirmaciones que no se pueden verificar o que cambian con el tiempo.
const UNVERIFIABLE_CLAIMS = [
  'el mejor', 'la mejor', 'los mejores', 'las mejores', 'número 1', 'nº 1',
  'garantiz', '100%', '100 %', 'clínicamente', 'milagro',
  '€', 'euros', 'estrellas', 'valoraciones', 'reseñas',
];

// El texto puede tutear a quien busca el regalo (tú, te, tu); no se admite usted ni vosotros.
const FORMAL_OR_PLURAL_ADDRESS = /(?<![\p{L}])(?:usted|ustedes|vosotros|vosotras|vuestro|vuestra|vuestros|vuestras)(?![\p{L}])/iu;
const EXCLAMATION = /[¡!]/;
// Qwen a veces mezcla caracteres chinos, japoneses o coreanos en mitad del español.
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
const STARTS_WITH_DEMONSTRATIVE = /^(este|esta|estos|estas)(?![\p{L}])/iu;

// Palabras comunes que no cuentan como repetición machacona.
const STOPWORDS = new Set([
  'además', 'también', 'cuando', 'donde', 'porque', 'entre', 'sobre', 'desde', 'hasta',
  'aunque', 'mientras', 'siempre', 'nunca', 'puede', 'pueden', 'permite', 'permiten',
  'facilita', 'facilitan', 'tiene', 'tienen', 'hacer', 'otras', 'otros', 'estos', 'estas',
  'mismo', 'misma', 'antes', 'después', 'durante', 'menos', 'mucho', 'mucha', 'muchos',
  'muchas', 'todos', 'todas', 'quien', 'quienes', 'alguien', 'ahora', 'cuanto', 'tanto',
  'hacia', 'según', 'sería', 'conviene', 'resulta', 'ayuda', 'forma', 'manera',
  // 4 letras: no cuentan como repetición, pero sí hay que descartarlas como palabras del producto
  'para', 'como', 'pero', 'sino', 'esto', 'esta', 'este', 'esos', 'esas', 'cada', 'otra',
  'otro', 'solo', 'sola', 'unos', 'unas', 'ante', 'bajo', 'tras', 'algo', 'todo', 'toda',
  'ella', 'ellos', 'ellas', 'suya', 'suyo', 'suyos', 'suyas', 'cual', 'cuya', 'cuyo', 'tipo',
]);
const IGNORED_REPEATS = new Set(['regalo', 'regalar', 'regalado']);

// --- Naturalidad -----------------------------------------------------------
// El enfoque, la apertura y el ejemplo de estilo rotan de forma estable según
// el producto (mismo ASIN, mismo enfoque), para que los artículos no suenen iguales.

const ANGLES = [
  'utilidad diaria: qué pequeño problema resuelve y cómo cambia una rutina concreta del destinatario.',
  'detalle pensado: cómo demuestra que quien regala ha prestado atención a los gustos o hábitos del destinatario.',
  'sorpresa: qué descubrirá el destinatario al usarlo y que quizá no esperaba.',
  'uso a largo plazo: cómo seguirá siendo útil o agradable pasadas las primeras semanas.',
];

const OPENINGS = [
  'una situación concreta del día a día del destinatario',
  'una característica específica del producto y lo que permite hacer',
  'el momento exacto en que se usará por primera vez',
  'un hábito o una afición del perfil',
];

// Ejemplos de estilo: otro producto, otro destinatario y otra estructura.
// Solo ilustran el registro; el prompt indica que no se copien (y se rechaza la copia).
const EXAMPLES = [
  {
    asin: 'B0HGQH82M5',
    product: 'Pack de dos luces de lectura recargables con clip, cuello flexible y brillo regulable',
    recipient: 'una persona lectora (regalo sin ocasión concreta)',
    justification:
      'Un capítulo más en la cama o en el sofá, antes de dormir. También para quien siempre lleva un libro en la maleta. Iluminan las páginas de forma uniforme y permiten ajustar el tono y la intensidad para leer sin molestar a quien duerme al lado. Con cuello de cisne flexible de 360° y clip antideslizante resistente. Se sujetan al libro y se pliegan para llevarlas de viaje, con batería para muchas noches de lectura.',
    why_it_works:
      'Un detalle que demuestra que conoces su afición, sin tener que acertar con su próxima novela. Vienen dos: puede dejar una en la mesilla y otra en la mochila, o compartirla. Tanto el color como el brillo admiten un ajuste continuo. Se recargan por USB-C y acompañan muchas lecturas, en casa o de escapada.',
  },
  {
    product: 'Termo de acero inoxidable con doble pared aislante, cierre hermético y tapa que funciona como taza',
    recipient: 'un compañero de trabajo que madruga (amigo invisible)',
    justification:
      'El café de primera hora se enfría antes de llegar a la mesa, y un termo bien aislado evita justo eso: la doble pared mantiene la temperatura durante la mañana y la tapa hace de taza. Cierra con hermeticidad, así que cabe en la mochila junto al portátil sin miedo a goteos. Es un regalo fácil de acertar con alguien a quien no conoces a fondo, porque se integra en una rutina que ya tiene.',
    why_it_works:
      'En un amigo invisible lo difícil es que no parezca comprado a última hora. Aquí el gesto se nota cada mañana: lo saca de la mochila, lo usa y se acuerda de quién se lo dio. No exige estrenar ningún hábito ni dar explicaciones, y con los meses acaba siendo su termo de siempre.',
  },
];

// Muletillas que el modelo repite aunque se le prohíban: se sustituyen por equivalentes neutros
// antes de validar, para no gastar un reintento (minutos en CPU) por una sola expresión.
function softenCliches(text) {
  return text
    .replace(/(^|[.!?]\s+)perfectamente\s+(\p{L})/giu, (_, start, letter) => `${start}${letter.toUpperCase()}`)
    .replace(/\s+perfectamente(?=[\s.,;:])/gi, '')
    .replace(/\bideal para\b/gi, (match) => (match[0] === 'I' ? 'Útil para' : 'útil para'))
    .replace(/\bsin complicaciones\b/gi, 'con facilidad');
}

function hash(value) {
  let h = 0;
  for (const ch of String(value)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function recipientNote(gender, segment) {
  switch (gender) {
    case 'm':
      return 'El destinatario es masculino singular: usa él, su y le, con concordancia masculina.';
    case 'f':
      return 'El destinatario es femenino singular: usa ella, su y le, con concordancia femenina.';
    case 'plural':
      return 'El destinatario es plural: usa ellos o ellas, sus y les, con concordancia en plural.';
    default:
      if (segment === 'occasion' || segment === 'personality') {
        return 'No asumas género ni número del destinatario: usa expresiones neutras (la persona, quien lo reciba) y mantén la concordancia.';
      }
      return 'Deduce el género y el número del destinatario a partir del perfil y mantén la concordancia en todo el texto. Si no se puede deducir, usa expresiones neutras (la persona, quien lo reciba).';
  }
}

// --- Perfiles (profiles.js) ------------------------------------------------
// Carga diferida y tolerante: si no se encuentra el módulo, todo sigue funcionando
// con el perfil como texto libre y se avisa una sola vez.
const PROFILES_MODULE_CANDIDATES = ['../src/lib/profiles.js', './profiles.js', '../lib/profiles.js'];

// profiles.js no define género; solo se fija donde es inequívoco.
const RECIPIENT_GENDER = { mama: 'f', papa: 'm', abuelos: 'plural', bebes: 'plural' };

const SEGMENT_NOTES = {
  person: 'perfil de persona: el texto se escribe pensando en esa persona concreta.',
  personality: 'perfil por afición o forma de ser: el texto se escribe pensando en alguien definido por ese interés, sin asumir edad ni género.',
  occasion: 'perfil por ocasión: no se conoce al destinatario; el texto habla de la ocasión y de cómo se recibirá el regalo, sin asumir edad ni género.',
};

// Notas propias para perfiles cuyo segmento en profiles.js no describe bien su situación.
const PROFILE_NOTES = {
  quien_lo_tiene_todo:
    'perfil de persona difícil de sorprender: ya tiene casi todo, así que el texto se centra en la originalidad y en lo que quizá no tenga, sin asumir edad ni género.',
};

// Menciones mínimas para que el copy nombre al destinatario/perfil (evita textos genéricos).
const PROFILE_MENTIONS = {
  pareja: ['pareja'],
  mama: ['mamá', 'mama', 'madre'],
  papa: ['papá', 'papa', 'padre'],
  bebes: ['bebé', 'bebe', 'bebés', 'bebes', 'recien nacido', 'recién nacido'],
  ninos: ['niño', 'nina', 'niños', 'ninas', 'peque'],
  adolescentes: ['adolescente', 'chico', 'chica', 'joven'],
  abuelos: ['abuelo', 'abuela', 'abuelos', 'yayo', 'yaya'],
  mejor_amigo: ['amigo', 'amiga'],
  companeros: ['compañero', 'companera', 'compañeros', 'companeros', 'colega'],
  deportistas: ['deportista', 'entrena', 'deporte'],
  viajeros: ['viajero', 'viajera', 'viaje', 'viajar'],
  mascotas: ['mascota', 'perro', 'gato', 'dueño', 'dueno'],
  cocinillas: ['cocinillas', 'cocina', 'cocinar'],
  creativos: ['creativo', 'creativa', 'creativos'],
  videojugadores: ['gamer', 'videojuego', 'jugador', 'jugadora'],
  tecnologicos: ['tecnológico', 'tecnologico', 'tecnología', 'tecnologia', 'tech'],
  vidaconsciente: ['autocuidado', 'bienestar', 'cuidarse'],
  amigo_invisible: ['amigo invisible'],
  nueva_etapa: ['nueva etapa', 'mudanza', 'despedida', 'nuevo trabajo'],
};

let profilesModule; // undefined = sin intentar; null = no disponible

// Ruta absoluta (C:\\...\\profiles.js o /ruta/profiles.js) o URL file:// -> URL de módulo.
function toModuleUrl(value) {
  if (/^(file|https?):/i.test(value)) return new URL(value);
  const normalized = value.replace(/\\/g, '/');
  return new URL(encodeURI(/^[a-zA-Z]:/.test(normalized) ? `file:///${normalized}` : `file://${normalized}`));
}

async function loadProfilesModule() {
  if (profilesModule !== undefined) return profilesModule;

  const candidates = ENV.PROFILES_MODULE
    ? [toModuleUrl(ENV.PROFILES_MODULE)]
    : PROFILES_MODULE_CANDIDATES.map((rel) => new URL(rel, import.meta.url));

  const errors = [];
  for (const url of candidates) {
    try {
      profilesModule = await import(/* @vite-ignore */ url.href);
      return profilesModule;
    } catch (error) {
      errors.push(error.message.split('\n')[0]);
    }
  }

  console.error(`[ollama-client] No se pudo cargar profiles.js; se continúa sin contexto de perfil. Indica la ruta con PROFILES_MODULE. Detalle: ${errors.join(' | ')}`);
  profilesModule = null;
  return null;
}

function resolveProfileId(mod, profile, gift) {
  const raw = profile && typeof profile === 'object' ? (profile.id ?? profile.name ?? '') : profile;
  const text = String(raw ?? '').trim();
  const known = mod.profileSEOTitles || mod.profileMetaDescriptions || {};

  if (text) {
    const key = normalizeKey(text).replace(/[\s-]+/g, '_');
    if (known[key]) return key;

    const legacy = mod.normalizeProfileId?.(key);
    if (legacy && known[legacy]) return legacy;

    const mapped = mod.idToProfileMap?.[text.toLowerCase()]; // 'for-dad' -> 'papa'
    if (mapped && known[mapped]) return mapped;

    const byLabel = Object.entries(mod.profileDisplayLabels || {})
      .find(([, label]) => normalizeKey(String(label)) === normalizeKey(text));
    if (byLabel) return byLabel[0];
  }

  const fromGift = mod.getProfileIdFromGiftId?.(gift?.id);
  return fromGift && known[fromGift] ? fromGift : null;
}

// 'Regalos para papá — ideas...' -> 'papá'; 'Regalos para tu pareja — ...' -> 'pareja'.
function labelFromSeoTitle(title) {
  return String(title || '')
    .split(/\s[—–-]\s/)[0]
    .replace(/^Regalos\s+/i, '')
    .replace(/^para\s+/i, '')
    .trim();
}

const withoutSecondPerson = (label) => String(label || '').replace(/^(tu|tus)\s+/i, '').trim();

async function buildProfileContext(profile, gift) {
  const mod = await loadProfilesModule();
  if (!mod) return null;

  const id = resolveProfileId(mod, profile, gift);
  if (!id) return null;

  const seoTitle = mod.profileSEOTitles?.[id] || '';
  const display = mod.profileDisplayLabels?.[id];
  const label = withoutSecondPerson(display && display !== id ? display : labelFromSeoTitle(seoTitle)) || id;
  const segment = mod.profileSegmentById?.[id] || null;
  const info = mod.profiles?.[id];

  return {
    id,
    label,
    seoTitle,
    segment,
    segmentNote: PROFILE_NOTES[id] || SEGMENT_NOTES[segment] || '',
    gender: RECIPIENT_GENDER[id],
    context: info?.context || '',
    keywords: Array.isArray(info?.keywords) ? info.keywords : [],
    editorial: mod.profileMetaDescriptions?.[id] || '',
    // Se omite si cita importes o cifras: el modelo las repetiría y la validación las rechaza.
    criterion: [mod.profileFAQ?.[id]?.[0]?.a].filter((a) => a && !/\d|€|euros/i.test(a))[0] || '',
  };
}

// Memoria de la ejecución, para no repetir arranques, textos ni títulos entre artículos.
const recentOpenings = [];
const recentTexts = [];
const recentTitles = [];
const MEMORY_SIZE = 30;
const remember = (list, item) => {
  list.push(item);
  while (list.length > MEMORY_SIZE) list.shift();
};

// --- Prompts ---------------------------------------------------------------

const SYSTEM_PROMPT =
  'Eres redactor de contenidos de NoWorries, un sitio en español de recomendaciones de regalos. ' +
  'Escribes siempre en español de España, con un tono cercano, sobrio y creíble, como lo haría una persona con criterio. ' +
  'Escribes para quien busca un regalo, como alguien de confianza que se lo recomienda, sin tono publicitario ni de teletienda. ' +
  'Respondes únicamente con un objeto JSON válido, sin texto antes ni después.';

const SEO_SYSTEM_PROMPT =
  'Eres especialista en SEO de contenidos en español de España para NoWorries, un sitio de recomendaciones de regalos. ' +
  'Escribes metadatos naturales, veraces y sin relleno. ' +
  'Respondes únicamente con un objeto JSON válido, sin texto antes ni después.';

function buildUserPrompt({ productName, profile, profileCtx, useCase, featuresList, sourceText, keyword, angle, opening, example, genderNote }) {
  const profileLines = profileCtx
    ? `- Perfil: ${profileCtx.label}${profileCtx.segmentNote ? `\n- Tipo de perfil: ${profileCtx.segmentNote}` : ''}`
    : `- Destinatario: ${profile}`;

  const editorialLines = profileCtx
    ? [
        profileCtx.editorial && `- Línea del sitio: ${profileCtx.editorial}`,
        profileCtx.criterion && `- Criterio del sitio: ${profileCtx.criterion}`,
        profileCtx.keywords.length && `- Ideas clave (úsalas solo si los datos del producto las respaldan; no son características del producto): ${profileCtx.keywords.join(', ')}`,
      ].filter(Boolean)
    : [];

  const editorialBlock = editorialLines.length
    ? `\nCRITERIO EDITORIAL DE ESTE PERFIL (orienta prioridades y vocabulario; estas líneas pueden estar redactadas en segunda persona; no copies sus frases ni te dirijas al destinatario):\n${editorialLines.join('\n')}\n`
    : '';

  const sourceBlock = sourceText
    ? `\n- Descripción de la fuente (usa solo sus datos, con palabras propias):\n"""\n${sourceText}\n"""`
    : '';

  const keywordBlock = keyword
    ? `\nPALABRA CLAVE: "${keyword}". Inclúyela una vez, de forma natural, en las dos primeras frases de "justification" (se admiten pequeños cambios de género o número). No la repitas más.\n`
    : '';

  const exampleJson = JSON.stringify({
    justification: example.justification,
    why_it_works: example.why_it_works,
  });

  return `CONTEXTO:
- Producto: ${productName}
${profileLines}
- Uso: ${useCase}
- Características: ${featuresList}${sourceBlock}
${editorialBlock}
ENFOQUE DE ESTE TEXTO: ${angle}
APERTURA DE "justification": empieza por ${opening}. No empieces con "Este" ni "Esta" ni con el nombre del producto.
APERTURA DE "why_it_works": empieza con una idea distinta a la de "justification".
${keywordBlock}
INSTRUCCIONES:
1. VOZ. Hablas con la persona que busca el regalo, que es quien lo regala. Puedes tutearla (tú, te, tu) solo cuando suene natural y siempre desde su punto de vista (lo que consigue o demuestra al regalarlo); en la mayoría de los casos basta con hablar del perfil y de por qué este regalo le va bien. Nunca te dirijas al destinatario ni escribas como si él leyera el texto. No uses usted ni vosotros.
   ${genderNote}
   ✓ CORRECTO: "Un detalle que demuestra que conoces su afición."
   ✓ CORRECTO: "Resulta útil porque le facilita su día a día."
   ✗ INCORRECTO: "Te va a encantar tener luz para leer." (habla al destinatario)
   ✗ INCORRECTO: "Un regalo para ti."

2. SIN EXCLAMACIONES. No uses "¡" ni "!".

3. REFERENCIAS AL PRODUCTO SIN MACHACONERÍA. Nombra el tipo de producto con su denominación natural (no con el título de Amazon) una sola vez, en la primera frase de "justification". Después alterna formas distintas de referirte a él: un pronombre o el sujeto sobrentendido, la función que cumple ("lo que mantiene el café caliente"), un rasgo distintivo ("la doble pared"), su uso ("al llevarlo a la oficina") o fórmulas como "Con esto", "De esta manera", "Así se logra". El sustantivo del producto no puede aparecer más de 2 veces en cada campo, ni más de 3 entre los dos. Evita también repetir "el regalo" o "el producto".

4. CREDIBILIDAD:
   - Usa solo datos presentes en CARACTERÍSTICAS y en la descripción. No inventes medidas, materiales, duración, certificaciones, compatibilidades ni marcas.
   - No menciones precios, valoraciones, reseñas, ofertas ni disponibilidad. Evita superlativos como "el mejor" o "número 1".
   - No hagas promesas médicas, de seguridad ni de resultados garantizados. Prefiere verbos prudentes: puede, permite, facilita.
   - No copies frases de la descripción: reformula con palabras propias.
   - Convierte las afirmaciones comerciales en efectos concretos (qué permite hacer o evitar) y deja fuera porcentajes, lúmenes, mAh, certificados, garantías y frases como "regalo ideal".

5. CONTENIDO (dos campos con funciones distintas):
   - "justification": entre 75 y 90 palabras, en 4 o 5 frases cortas. Es el razonamiento: abre con una situación concreta de uso, di para quién funciona y conecta las características del producto con lo que permiten hacer. Si el producto tiene una limitación real que se deduzca de los datos (tamaño, compatibilidad, uso previsto), menciónala en una frase breve; si no, no inventes ninguna.
   - "why_it_works": entre 55 y 70 palabras. Explica por qué acierta con este perfil: el riesgo que evita al regalar, cómo se usará o se compartirá y un dato concreto del producto. Sin repetir frases de "justification".

6. PROHIBIDO: "ideal para", "regalo ideal", "regalo perfecto", "imprescindible", "indispensable", "increíble", "sin complicaciones", "perfectamente", "encaja bien", "propuesta útil", "suma confianza", "te encantará", "no podrás".

ESTILO:
- Tono de persona de confianza que recomienda algo a quien tiene que elegir regalo: realista, cercano, sin anuncio ni teletienda, sin urgencias ni tópicos.
- Voz de alguien que conoce el producto y lo recomienda con criterio: concreta, serena y cercana.
- Alterna frases cortas y de longitud media; cada frase aporta un dato, un beneficio o una situación concreta.
- Prefiere verbos y sustantivos concretos a adjetivos genéricos.
- Cierra cada párrafo con una idea propia, no con un resumen de lo ya dicho.

EJEMPLO DE ESTILO (otro producto, otro destinatario y otro enfoque; no copies sus frases ni sus datos):
Producto: ${example.product}
Destinatario: ${example.recipient}
Respuesta: ${exampleJson}

Responde solo con este JSON (válido, sin markdown):
{"justification": "...", "why_it_works": "..."}`;
}

function buildSeoPrompt({ productName, profile, useCase, seoTitle, keyword, justification, whyItWorks }) {
  const categoryLine = seoTitle
    ? `\n- Página de categoría del perfil: "${seoTitle}". La palabra clave de esta ficha debe ser más específica que ese título y no copiarlo.`
    : '';

  const keywordRule = keyword
    ? `usa exactamente "${keyword}".`
    : 'una búsqueda natural en español que haría quien busca este regalo, de 3 a 6 palabras, con la forma "regalo para [destinatario]" o "[tipo de producto] para [ocasión]". Sin marcas ni precios.';

  return `CONTEXTO:
- Producto: ${productName}
- Destinatario: ${profile}
- Uso: ${useCase}${categoryLine}

TEXTO YA REDACTADO (única fuente de datos; no añadas hechos nuevos):
Justificación: ${justification}
Por qué funciona: ${whyItWorks}

TAREA: genera los metadatos SEO de la ficha de este regalo.

REGLAS:
1. "keyword": ${keywordRule}
2. "meta_title": máximo 60 caracteres. Incluye la palabra clave tal cual. Redacción natural, sin marca, precio, exclamaciones ni superlativos.
3. "meta_description": entre 125 y 155 caracteres. Incluye la palabra clave tal cual y explica para quién es y qué aporta. Puedes dirigirte a quien busca el regalo (tú), nunca al destinatario.
4. "summary": entre 30 y 40 palabras para las tarjetas de listado. Debe decir algo distinto de "meta_description".
5. "faq": exactamente 2 preguntas reales de quien busca este regalo, cada una con su respuesta de 35 a 50 palabras. Una sobre la ocasión o el destinatario y otra sobre qué conviene comprobar antes de comprar. Las respuestas salen solo del texto ya redactado.
6. Sin usted ni vosotros, sin dirigirte al destinatario, sin exclamaciones, sin precios, valoraciones ni superlativos.
7. Sin machaconería: el tipo de producto puede aparecer una sola vez en cada campo. Para el resto usa pronombres, su función o un rasgo distintivo.

Responde solo con este JSON (válido, sin markdown):
{"keyword": "...", "meta_title": "...", "meta_description": "...", "summary": "...", "faq": [{"question": "¿...?", "answer": "..."}, {"question": "¿...?", "answer": "..."}]}`;
}

// --- Ollama ----------------------------------------------------------------

// Con stream:false Ollama no envía ni las cabeceras hasta terminar, y el fetch de Node corta a los
// 300 s por defecto (UND_ERR_HEADERS_TIMEOUT) antes de que llegue nada. Pidiendo la respuesta en
// streaming (NDJSON) las cabeceras llegan al instante y el único límite real es nuestro timeout.
async function readStreamedContent(body) {
  const decoder = new TextDecoder();
  let buffer = '';
  let content = '';
  let stats = null;

  for await (const chunk of body) {
    buffer += decoder.decode(chunk, { stream: true });

    let newline;
    while ((newline = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (!line) continue;

      const event = JSON.parse(line);
      if (event.error) throw new Error(event.error);
      content += event.message?.content ?? '';
      if (event.done) stats = event;
    }
  }

  if (DEBUG && stats) {
    console.error(
      `[ollama-client] ${stats.model}: prompt ${stats.prompt_eval_count ?? '?'} tok en ` +
        `${((stats.prompt_eval_duration ?? 0) / 1e9).toFixed(1)} s, ` +
        `salida ${stats.eval_count ?? '?'} tok en ${((stats.eval_duration ?? 0) / 1e9).toFixed(1)} s`,
    );
  }

  return content.trim();
}

async function callOllama(messages, model = OLLAMA_MODEL) {
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      format: 'json',
      ...(THINKING_MODEL_RE.test(model) ? { think: false } : {}),
      keep_alive: '10m',
      // En la API de Ollama los parámetros de muestreo van dentro de "options".
      options: {
        temperature: 0.5,
        top_p: 0.9,
        top_k: 40,
        repeat_penalty: 1.1,
        num_predict: 1024,
        num_ctx: 6144,
      },
    }),
  });

  if (response.status === 404) {
    throw new Error(`El modelo "${model}" no está disponible en Ollama (${OLLAMA_URL}). Instálalo o ajusta OLLAMA_MODEL.`);
  }

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!response.body) throw new Error('respuesta sin cuerpo');
  return readStreamedContent(response.body);
}

const describeError = (error) => `${error.message}${error.cause?.code ? ` (${error.cause.code})` : ''}`;

// Usa exclusivamente OLLAMA_MODEL. Si la salida no valida, reintenta sobre el mismo modelo.
// No hay fallback a otros modelos.
export async function generateValidated(gift, label, baseMessages, validateFn, retryInstruction, maxAttempts = MAX_ATTEMPTS) {
  const model = OLLAMA_MODEL;
  const messages = baseMessages.map((message) => ({ ...message })); // parte del prompt original

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let raw;
    try {
      raw = await callOllama(messages, model);
    } catch (error) {
      console.error(`[ollama-client] ${gift.asin} (${label}, ${model}): ${describeError(error)}`);
      return null;
    }

    if (DEBUG) console.error(`[ollama-client] Raw response for ${gift.asin} (${label}, ${model}, intento ${attempt}):\n${raw.substring(0, 800)}`);

    const { value, problems } = validateFn(raw);
    if (problems.length === 0) return value;

    console.error(`[ollama-client] ${gift.asin} (${label}, ${model}): intento ${attempt}/${maxAttempts} rechazado: ${problems.join('; ')}`);

    messages.push(
      { role: 'assistant', content: raw },
      {
        role: 'user',
        content:
          (typeof retryInstruction === 'function'
            ? retryInstruction(attempt)
            : retryInstruction || 'El resultado no es válido por estos motivos:\n') +
          problems.map((p) => `- ${p}`).join('\n') +
          (retryInstruction
            ? '\nReturn the complete corrected JSON only, strictly following the word-count ranges and every rule above.'
            : '\nReescribe el JSON completo corrigiendo esos problemas y manteniendo todas las instrucciones anteriores.'),
      },
    );
  }

  console.error(`[ollama-client] ${gift.asin} (${label}): sin resultado válido con ${model} tras ${maxAttempts} intentos`);
  return null;
}

// --- Utilidades de texto ---------------------------------------------------

function parseJson(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(raw.substring(start, end + 1));
    } catch {
      return null;
    }
  }
}

const countWords = (text) => text.split(/\s+/).filter(Boolean).length;
const countChars = (text) => [...text].length;
const normalizeSpaces = (text) => text.replace(/\s+/g, ' ').trim();
const normalizeKey = (text) =>
  text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, ' ').trim();
const extractNumbers = (text) =>
  (text.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(',', '.'));
const tokens = (text) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
const stem = (word) => (word.length > 4 && word.endsWith('s') ? word.slice(0, -1) : word);

// Primera secuencia de n palabras que aparece en ambos textos, o null.
function sharedSequence(a, b, n) {
  const ta = tokens(a);
  const tb = tokens(b);
  const seen = new Set();
  for (let i = 0; i + n <= ta.length; i++) seen.add(ta.slice(i, i + n).join(' '));
  for (let j = 0; j + n <= tb.length; j++) {
    const seq = tb.slice(j, j + n).join(' ');
    if (seen.has(seq)) return seq;
  }
  return null;
}

const openingKey = (field, text) => `${field}:${tokens(text).slice(0, 3).join(' ')}`;

// Palabras del nombre del producto (en su forma sin plural) para vigilar su repetición.
function productWordsOf(productName) {
  const words = tokens(String(productName))
    .filter((w) => w.length >= 4 && !/^\d/.test(w) && !STOPWORDS.has(w) && !IGNORED_REPEATS.has(stem(w)))
    .map(stem);
  return new Set(words);
}

// Repeticiones machaconas: el sustantivo del producto y cualquier palabra de contenido.
function repetitionProblems(label, text, productWords, { maxProduct, maxAny }) {
  const counts = new Map();
  for (const w of tokens(text)) {
    if (w.length < 4 || STOPWORDS.has(w)) continue;
    const s = stem(w);
    counts.set(s, (counts.get(s) || 0) + 1);
  }

  const problems = [];
  for (const [s, n] of counts) {
    const isProduct = productWords.has(s);
    const limit = isProduct
      ? maxProduct
      : s.length >= 5 && !IGNORED_REPEATS.has(s) ? maxAny : Infinity;
    if (n > limit) {
      problems.push(`${label} repite "${s}" ${n} veces (máximo ${limit}); alterna con pronombres, la función o un rasgo distintivo en lugar de repetir la palabra`);
    }
  }
  return problems;
}

// Comprobaciones comunes a todos los textos generados.
function commonProblems(label, text, knownNumbers) {
  const problems = [];
  const lower = text.toLowerCase();

  if (FORMAL_OR_PLURAL_ADDRESS.test(text)) problems.push(`${label} usa usted o vosotros; si te diriges al lector, tutéalo (tú) y solo a quien regala`);
  if (EXCLAMATION.test(text)) problems.push(`${label} contiene exclamaciones`);
  if (CJK.test(text)) problems.push(`${label} contiene caracteres no españoles; debe estar solo en español`);

  const phrases = FORBIDDEN_PHRASES.filter((p) => lower.includes(p));
  if (phrases.length) problems.push(`${label} usa expresiones prohibidas: ${phrases.join(', ')}`);

  const claims = UNVERIFIABLE_CLAIMS.filter((c) => lower.includes(c));
  if (claims.length) problems.push(`${label} incluye afirmaciones no verificables o que cambian con el tiempo: ${claims.join(', ')}`);

  const invented = [...new Set(extractNumbers(text).filter((n) => !knownNumbers.has(n)))];
  if (invented.length) problems.push(`${label} incluye cifras que no aparecen en los datos: ${invented.join(', ')}`);

  return problems;
}

// --- Validación del texto principal ----------------------------------------
// ctx: { sourceCorpus, productWords, exampleTexts }
function validate(raw, ctx) {
  const parsed = parseJson(raw);
  if (!parsed || typeof parsed !== 'object') {
    return { value: null, problems: ['la respuesta no es un JSON válido'] };
  }

  const problems = [];
  const copy = {};
  for (const field of Object.keys(LIMITS)) {
    if (typeof parsed[field] !== 'string') {
      problems.push(`falta el campo "${field}" o no es texto`);
      continue;
    }
    copy[field] = softenCliches(normalizeSpaces(parsed[field]));
  }
  if (problems.length) return { value: null, problems };

  const knownNumbers = new Set(extractNumbers(ctx.sourceCorpus));

  for (const [field, text] of Object.entries(copy)) {
    const label = `"${field}"`;
    const words = countWords(text);
    const { min, max } = LIMITS[field];

    if (words < min) problems.push(`${label} tiene ${words} palabras y necesita al menos ${min}`);
    if (words > max) problems.push(`${label} tiene ${words} palabras y no debe pasar de ${max}`);
    if (STARTS_WITH_DEMONSTRATIVE.test(text)) problems.push(`${label} empieza con "Este/Esta"; debe abrir con otra construcción`);
    if (ctx.productName && openingKey('x', text) === openingKey('x', ctx.productName)) problems.push(`${label} empieza con el nombre del producto; debe abrir con otra construcción`);
    if (recentOpenings.includes(openingKey(field, text))) problems.push(`${label} abre igual que otro texto reciente; cambia el arranque`);

    problems.push(...commonProblems(label, text, knownNumbers));
    problems.push(...repetitionProblems(label, text, ctx.productWords, REPEAT_MAIN));

    // Contenido duplicado: frente a la fuente, a los ejemplos del prompt y a otros artículos.
    const fromSource = sharedSequence(text, ctx.sourceCorpus, COPY_SOURCE_WORDS);
    if (fromSource) problems.push(`${label} copia literalmente de la fuente ("${fromSource}"); reformula con palabras propias`);

    const fromOthers = [...ctx.exampleTexts, ...recentTexts]
      .map((other) => sharedSequence(text, other, COPY_OTHER_WORDS))
      .find(Boolean);
    if (fromOthers) problems.push(`${label} repite una secuencia de otro texto ("${fromOthers}"); redáctalo de forma distinta`);
  }

  problems.push(
    ...repetitionProblems('los dos campos juntos', `${copy.justification} ${copy.why_it_works}`, ctx.productWords, REPEAT_MAIN_COMBINED),
  );

  const repeated = sharedSequence(copy.justification, copy.why_it_works, COPY_FIELDS_WORDS);
  if (repeated) problems.push(`los dos campos repiten la secuencia "${repeated}"; cada uno debe aportar ideas distintas`);

  const mentions = Array.isArray(ctx.recipientMentions) ? ctx.recipientMentions : [];
  if (mentions.length) {
    const combined = normalizeKey(`${copy.justification} ${copy.why_it_works}`);
    const mentioned = mentions.some((term) => combined.includes(normalizeKey(term)));
    if (!mentioned) {
      problems.push(`el texto debe mencionar al destinatario/perfil (${mentions.slice(0, 3).join(', ')}) de forma natural al menos una vez`);
    }
  }

  return { value: copy, problems };
}

// --- Validación de los metadatos SEO ---------------------------------------
// ctx: { keyword (opcional), knownNumbers, productWords }
function validateSeo(raw, ctx) {
  const parsed = parseJson(raw);
  if (!parsed || typeof parsed !== 'object') {
    return { value: null, problems: ['la respuesta no es un JSON válido'] };
  }

  const str = (v) => (typeof v === 'string' ? softenCliches(normalizeSpaces(v)) : '');
  const keyword = ctx.keyword || str(parsed.keyword);
  const metaTitle = str(parsed.meta_title);
  const metaDescription = str(parsed.meta_description);
  const summary = str(parsed.summary);
  const faq = (Array.isArray(parsed.faq) ? parsed.faq : []).map((item) => ({
    question: str(item?.question),
    answer: str(item?.answer),
  }));

  const problems = [];
  const keyNorm = normalizeKey(keyword);

  if (!keyword) {
    problems.push('falta "keyword"');
  } else {
    const kw = countWords(keyword);
    if (kw < 2 || kw > 8) problems.push(`"keyword" tiene ${kw} palabras; debe tener entre 2 y 8`);
    problems.push(...commonProblems('"keyword"', keyword, ctx.knownNumbers));
  }

  if (!metaTitle) {
    problems.push('falta "meta_title"');
  } else {
    const len = countChars(metaTitle);
    if (len > SEO_LIMITS.meta_title.max) problems.push(`"meta_title" tiene ${len} caracteres y no debe pasar de ${SEO_LIMITS.meta_title.max}`);
    if (keyNorm && !normalizeKey(metaTitle).includes(keyNorm)) problems.push(`"meta_title" no contiene la palabra clave "${keyword}" tal cual`);
    if (recentTitles.includes(normalizeKey(metaTitle))) problems.push('"meta_title" es idéntico al de otro artículo; hazlo distinto');
  }

  if (!metaDescription) {
    problems.push('falta "meta_description"');
  } else {
    const len = countChars(metaDescription);
    const { min, max } = SEO_LIMITS.meta_description;
    if (len < min || len > max) problems.push(`"meta_description" tiene ${len} caracteres y debe tener entre ${min} y ${max}`);
    if (keyNorm && !normalizeKey(metaDescription).includes(keyNorm)) problems.push(`"meta_description" no contiene la palabra clave "${keyword}" tal cual`);
  }

  if (!summary) {
    problems.push('falta "summary"');
  } else {
    const words = countWords(summary);
    const { min, max } = SEO_LIMITS.summary;
    if (words < min || words > max) problems.push(`"summary" tiene ${words} palabras y debe tener entre ${min} y ${max}`);
  }

  if (faq.length !== 2) {
    problems.push(`"faq" debe tener exactamente 2 preguntas y tiene ${faq.length}`);
  } else {
    faq.forEach((item, i) => {
      const n = i + 1;
      if (!item.question.startsWith('¿') || !item.question.endsWith('?')) problems.push(`la pregunta ${n} de "faq" debe ir entre ¿ y ?`);
      const words = countWords(item.answer);
      const { min, max } = SEO_LIMITS.faq_answer;
      if (words < min || words > max) problems.push(`la respuesta ${n} de "faq" tiene ${words} palabras y debe tener entre ${min} y ${max}`);
    });
  }

  // Comprobaciones comunes y repeticiones sobre cada texto generado.
  const texts = [
    ['"meta_title"', metaTitle],
    ['"meta_description"', metaDescription],
    ['"summary"', summary],
    ...faq.flatMap((item, i) => [
      [`la pregunta ${i + 1} de "faq"`, item.question],
      [`la respuesta ${i + 1} de "faq"`, item.answer],
    ]),
  ];
  for (const [label, text] of texts) {
    if (!text) continue;
    problems.push(...commonProblems(label, text, ctx.knownNumbers));
    problems.push(...repetitionProblems(label, text, ctx.productWords, REPEAT_SEO));
  }

  return {
    value: { keyword, meta_title: metaTitle, meta_description: metaDescription, summary, faq },
    problems,
  };
}

// --- API pública -----------------------------------------------------------

export async function generateCopyWithOllama(gift, profile, useCase, features, extra = {}) {
  const featuresList = features.slice(0, 3).join(' | ');

  // Texto fuente opcional: descripción de Amazon o artículo ya publicado.
  const sourceText = normalizeSpaces(String(extra.sourceText ?? gift.description ?? ''))
    .substring(0, SOURCE_MAX_CHARS);

  const sourceCorpus = `${gift.product_name} ${featuresList} ${sourceText}`;
  const productWords = productWordsOf(gift.product_name);
  const keyword = extra.keyword ? normalizeSpaces(String(extra.keyword)) : '';

  // Contexto del perfil (profiles.js). Sin él, se usa el perfil recibido como texto libre.
  const profileCtx = await buildProfileContext(profile, gift);
  const profileLabel = profileCtx?.label ?? (typeof profile === 'string' ? profile : String(profile?.name ?? ''));
  const effectiveUseCase = useCase || profileCtx?.context || 'uso cotidiano';

  // Variación estable por producto: mismo ASIN, mismo enfoque y mismo ejemplo.
  const seed = hash(gift.asin ?? gift.product_name);
  const angle = ANGLES[seed % ANGLES.length];
  const opening = OPENINGS[Math.floor(seed / ANGLES.length) % OPENINGS.length];
  // El ejemplo nunca es el propio producto: el modelo vería su respuesta y la copia se rechazaría.
  const examplePool = EXAMPLES.filter((item) => !item.asin || item.asin !== gift.asin);
  const example = examplePool[Math.floor(seed / 16) % examplePool.length];

  // 1) Texto principal.
  const copy = await generateValidated(
    gift,
    'texto',
    [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: buildUserPrompt({
          productName: gift.product_name,
          profile: profileLabel,
          profileCtx,
          useCase: effectiveUseCase,
          featuresList,
          sourceText,
          keyword,
          angle,
          opening,
          example,
          genderNote: recipientNote(extra.recipientGender ?? profileCtx?.gender, profileCtx?.segment),
        }),
      },
    ],
    (raw) =>
      validate(raw, {
        productName: gift.product_name,
        sourceCorpus,
        productWords,
        recipientMentions: profileCtx?.id ? (PROFILE_MENTIONS[profileCtx.id] || []) : [],
        exampleTexts: [
          example.justification,
          example.why_it_works,
          ...(profileCtx ? [profileCtx.editorial, profileCtx.criterion].filter(Boolean) : []),
        ],
      }),
  );

  if (!copy) return null;

  for (const field of Object.keys(LIMITS)) {
    remember(recentOpenings, openingKey(field, copy[field]));
    remember(recentTexts, copy[field]);
  }

  // 2) Metadatos SEO a partir del texto ya validado. Si falla, el texto se conserva con seo: null.
  let seo = null;
  if (extra.seo !== false) {
    const knownNumbers = new Set(extractNumbers(`${sourceCorpus} ${copy.justification} ${copy.why_it_works}`));
    seo = await generateValidated(
      gift,
      'seo',
      [
        { role: 'system', content: SEO_SYSTEM_PROMPT },
        {
          role: 'user',
          content: buildSeoPrompt({
            productName: gift.product_name,
            profile: profileLabel,
            useCase: effectiveUseCase,
            seoTitle: profileCtx?.seoTitle,
            keyword,
            justification: copy.justification,
            whyItWorks: copy.why_it_works,
          }),
        },
      ],
      (raw) => validateSeo(raw, { keyword, knownNumbers, productWords }),
    );
    if (seo) remember(recentTitles, normalizeKey(seo.meta_title));
  }

  return {
    justification: copy.justification,
    why_it_works: copy.why_it_works,
    seo,
  };
}
