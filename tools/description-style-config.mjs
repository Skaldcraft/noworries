export const DIRECT_RANGE_RE = /\b(under15|15-35|35-70|70-150)\b/i;

export const COMMON_ASCII_SPANISH_PAIRS = [
  ['acompana', 'acompaña'],
  ['ademas', 'además'],
  ['autonomia', 'autonomía'],
  ['busqueda', 'búsqueda'],
  ['carino', 'cariño'],
  ['despues', 'después'],
  ['dia', 'día'],
  ['dias', 'días'],
  ['dificil', 'difícil'],
  ['energia', 'energía'],
  ['estetica', 'estética'],
  ['frio', 'frío'],
  ['friccion', 'fricción'],
  ['intencion', 'intención'],
  ['jardin', 'jardín'],
  ['lampara', 'lámpara'],
  ['laser', 'láser'],
  ['mas', 'más'],
  ['metalica', 'metálica'],
  ['nina', 'niña'],
  ['nino', 'niño'],
  ['ninos', 'niños'],
  ['opcion', 'opción'],
  ['papa', 'papá'],
  ['papas', 'papás'],
  ['pequena', 'pequeña'],
  ['pequeno', 'pequeño'],
  ['practica', 'práctica'],
  ['practico', 'práctico'],
  ['presion', 'presión'],
  ['rapida', 'rápida'],
  ['rapido', 'rápido'],
  ['repeticion', 'repetición'],
  ['rotacion', 'rotación'],
  ['sensacion', 'sensación'],
  ['simpatico', 'simpático'],
  ['tecnologico', 'tecnológico'],
  ['tipico', 'típico'],
  ['todavia', 'todavía'],
  ['tramite', 'trámite'],
  ['util', 'útil'],
];

export const GENERIC_CONVERSION_PHRASES = [
  'tiene sentido para',
  'funciona muy bien para',
  'es un acierto para',
  'encaja muy bien para',
  'su punto fuerte es',
  'aporta utilidad desde el primer dia',
  'utilidad real',
  'sin complicaciones',
  'se integra',
  'en la rutina',
  'valor de uso',
  'no depende de la novedad',
  'capricho puntual',
  'paso de las semanas',
  'friccion innecesaria',
  'uso repetido',
  'contextos reales',
  'resultado visible desde el primer uso',
];

export const HALLAZGO_PATTERNS = [
  /\b(?:es de esos regalos|tiene ese punto|entra muy bien|se siente bien traido|da gusto regalar|tranquiliza|alivia la busqueda|queda como un acierto|se nota pensado|hace pensar)\b/i,
  /\b(?:justo el tipo de regalo|no parece comprado con prisas|queda bien sin forzar|encaja solo|tiene algo especial|apetece regalar)\b/i,
  /\b(?:tiene muy buena entrada|la reaccion suele ser|hay detalles que|hay presentes que|sobre una estanteria|sobre la mesa|primero la risa|menos adorno y mas|no suena a detalle por cumplir)\b/i,
  /\b(?:la imagen aparece sola|pocas piezas consiguen|abres la caja|la ve, la abre|plan para dos o un objeto mas|sofa, libro, serie|una noche fuera|alivio inmediato y seguro)\b/i,
  /^\s*¿/i,
];

export const PRACTICAL_PATTERNS = [
  /\b(?:se usa|permite|sirve para|se guarda|se lleva|se limpia|se aplica|se reserva|se pliega|se carga|se coloca)\b/i,
  /\b(?:en minutos|a diario|despues de entrenar|en mesa|en casa|en coche|en el maletero|en escritorio|sin forzar|sin depender|desde el primer dia|en calendario|en el joyero|en cama|en sofa)\b/i,
  /\b(?:calor|postentreno|postura|cuello|espalda|lumbares|temperatura|autonomia|presion|lectura|tablet|recetas|fotos|series|siesta|cita real|joyero|pantalla|microfonos|reuniones|previas|pantalla)\b/i,
];

export const SPECIFICITY_PATTERNS = [
  /\b\d+(?:[.,]\d+)?\s?(?:cm|mm|ml|l|g|kg|m|piezas|horas|dias|mAh|w|pulgadas?|grados?)\b/i,
  /\b(?:acero|madera|algodon|silicona|ceramica|soja|cristal|hierro|piel|cuero|metal|nogal|franela|sherpa|viscoelastica)\b/i,
  /\b(?:hecho a mano|hipoalergenic|sin niquel|vegana|impermeable|plegable|portatil|tactil|wifi|bluetooth|rfid|recargable|ergonomic[ao])\b/i,
  /\b(?:escritorio|estanteria|salon|dormitorio|oficina|maleta|coche|jardin|casa|viaje|spa|hotel|bolso|mesilla|armario|cajon|carrito|pared|parque|bano|joyero|muneca|cuello|espalda|lumbares)\b/i,
  /\b(?:aniversario|cumpleanos|madre|padre|ascenso|despedida|nuevo hogar|amigo invisible)\b/i,
  /\b(?:reserva|se reserva|se elige fecha|se lleva|se cuelga|se enciende|se coloca|se guarda|se pliega|se carga)\b/i,
];

const STOPWORDS = new Set([
  'a', 'al', 'algo', 'como', 'con', 'de', 'del', 'el', 'en', 'es', 'esta', 'este', 'la', 'las', 'lo', 'los',
  'mas', 'muy', 'no', 'para', 'por', 'que', 'se', 'sin', 'su', 'sus', 'un', 'una', 'uno', 'y'
]);

function stripAccents(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function normalizeText(value) {
  return stripAccents(value)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function countGenericPhraseHits(text) {
  const normalized = normalizeText(text);
  return GENERIC_CONVERSION_PHRASES.reduce((count, phrase) => (
    normalized.includes(normalizeText(phrase)) ? count + 1 : count
  ), 0);
}

export function hasSpecificitySignal(text) {
  return SPECIFICITY_PATTERNS.some((pattern) => pattern.test(normalizeText(text)));
}

export function hasHallazgoSignal(text) {
  return HALLAZGO_PATTERNS.some((pattern) => pattern.test(normalizeText(text)));
}

export function hasPracticalSignal(text) {
  return PRACTICAL_PATTERNS.some((pattern) => pattern.test(normalizeText(text)));
}

export function hasAsciiSpanishWords(text) {
  const rawTokens = String(text || '')
    .toLowerCase()
    .split(/[^\p{L}0-9]+/u)
    .filter(Boolean);

  const rawSet = new Set(rawTokens);
  return COMMON_ASCII_SPANISH_PAIRS.some(([ascii, accented]) => rawSet.has(ascii) && !rawSet.has(accented));
}

function meaningfulTokens(text) {
  return normalizeText(text)
    .split(/[^a-z0-9]+/)
    .filter((token) => token && token.length > 2 && !STOPWORDS.has(token));
}

export function textSimilarity(a, b) {
  const left = new Set(meaningfulTokens(a));
  const right = new Set(meaningfulTokens(b));

  if (!left.size || !right.size) return 0;

  let intersection = 0;
  for (const token of left) {
    if (right.has(token)) intersection += 1;
  }

  return intersection / Math.min(left.size, right.size);
}

export function audienceFromRecipient(recipient) {
  const raw = normalizeText(recipient);

  if (!raw) return 'la persona destinataria';
  if (raw.includes('amigo invisible')) return 'un amigo invisible';
  if (raw.includes('tu pareja')) return 'tu pareja';
  if (raw.includes('mama')) return 'mamá';
  if (raw.includes('papa')) return 'papá';
  if (raw.includes('abuelos')) return 'los abuelos';
  if (raw.includes('bebes')) return 'unos nuevos papás';
  if (raw.includes('ninos')) return 'un niño o niña';
  if (raw.includes('adolescentes')) return 'un adolescente';
  if (raw.includes('companero')) return 'un compañero o compañera';
  if (raw.includes('viajera')) return 'alguien que viaja mucho';
  if (raw.includes('tecnolog')) return 'alguien muy tecnológico';
  if (raw.includes('videojug')) return 'alguien que juega mucho';
  if (raw.includes('deport')) return 'alguien deportista';
  if (raw.includes('vida consciente')) return 'alguien que valora el autocuidado';

  return raw.replace(/^para\s+/i, '') || 'la persona destinataria';
}

export function inferProductType(item) {
  const source = `${item.product_name || ''} ${(item.searchTerms || []).join(' ')}`;
  const normalized = normalizeText(source);

  if (/(smartbox|escapada|spa|hotel|plan para dos|masaje|experiencia)/.test(normalized)) return 'experience';
  if (/(collar|pulsera|joya|pendiente|cristal|piedra de nacimiento|anillo)/.test(normalized)) return 'jewelry';
  if (/(vela|portavelas|marco|lampara|escultura|maceta|cojin|foto|decor)/.test(normalized)) return 'decor';
  if (/(balsamo|spa relajante|autocuidado|relajante|masajeador|hidratante)/.test(normalized)) return 'wellness';
  if (/(wifi|bluetooth|usb|webcam|microfono|teclado|digital|rfid|pantalla tactil)/.test(normalized)) return 'tech';
  if (/(organizador|termo|picadora|rallador|maleta|portadocumentos|cargador|protector|mesa auxiliar)/.test(normalized)) return 'practical';
  if (/(senderismo|gorra|deporte|fitness|camiseta|botella termica)/.test(normalized)) return 'sport';
  if (/(perro|gato|mascota)/.test(normalized)) return 'pet';
  if (/(juego|quiz|karaoke|burbujas|tirolesa)/.test(normalized)) return 'fun';

  return 'general';
}

function pick(seed, options) {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return options[hash % options.length];
}

function countMatches(text, re) {
  return (String(text || '').match(re) || []).length;
}

export function shouldWarnGiftWordOveruse(justification, whyItWorks) {
  const justCount = countMatches(normalizeText(justification), /\bregalos?\b/g);
  const whyCount = countMatches(normalizeText(whyItWorks), /\bregalos?\b/g);
  return justCount >= 2 || (justCount + whyCount) >= 3;
}

function templateMap(type, audience) {
  const byType = {
    experience: {
      justification: [
        `¿Y si esta vez lo que recibe ${audience} no es un objeto más, sino un plan ya medio hecho? Ahí es donde esta opción suele entrar especialmente bien.`,
        `La reacción suele ser parecida: sonrisa rápida, mirada al plan y ganas de buscar fecha. Para ${audience}, tiene mucha más fuerza que un detalle correcto pero pasivo.`,
        `Tiene ese punto de hallazgo que hace pensar "esto está muy bien traído". Para ${audience}, entra especialmente bien porque se transforma enseguida en experiencia compartida.`,
        `Hay propuestas que alivian la búsqueda porque ya vienen con tiempo juntos dentro. Para ${audience}, esta se siente menos como compra y más como acierto con intención.`,
      ],
      why: [
        `Funciona porque empuja a poner fecha, reservar y vivirlo. Eso reduce mucho el riesgo de que se quede en intención y deja un recuerdo más fuerte que la sorpresa inicial.`,
        `Su punto fuerte es que se transforma rápido en experiencia real: se organiza, se disfruta y lo que queda después es el recuerdo del momento, no solo el envoltorio.`,
      ],
    },
    jewelry: {
      justification: [
        `Abres la caja y se entiende enseguida por qué tiene buena entrada: luce, favorece y no se ve nada improvisado. Para ${audience}, suma presencia sin irse a lo obvio.`,
        `Pocas piezas consiguen ese equilibrio entre verse especiales y seguir siendo fáciles de llevar. Para ${audience}, ahí está buena parte del acierto.`,
        `Da gusto entregarlo porque se ve cuidado desde el primer segundo. Para ${audience}, tiene el equilibrio bueno entre detalle bonito y gesto con intención.`,
        `Hay detalles que no necesitan explicación larga: entran por los ojos y dejan sensación de haber afinado. Para ${audience}, este va justo por ahí.`,
      ],
      why: [
        `Se usa con facilidad en el día a día o en momentos un poco más especiales, y justo por eso no depende de un solo contexto para tener sentido.`,
        `Cuando una pieza sienta bien, no molesta y combina fácil, acaba saliendo del joyero. Esa facilidad de uso es lo que la convierte en un acierto agradecido de verdad.`,
      ],
    },
    decor: {
      justification: [
        `Sobre una estantería o una mesilla se entiende rápido el encanto: se ve bonito, tiene presencia y no necesita mucha explicación. Para ${audience}, eso juega muy a favor.`,
        `Hay detalles que cambian un rincón sin hacer ruido y, justo por eso, dejan mejor impresión que otros mucho más aparatosos. Para ${audience}, este encaja muy bien ahí.`,
        `Tiene ese punto de hallazgo que hace quedar bien sin complicarse demasiado: se ve bonito, se coloca fácil y deja recuerdo. Para ${audience}, eso juega mucho a favor.`,
        `No parece algo cogido a última hora porque tiene presencia y un punto personal. Para ${audience}, encaja especialmente bien cuando quieres algo visible pero nada cargante.`,
      ],
      why: [
        `Funciona porque siempre queda a la vista: en escritorio, estantería o salón sigue recordando el gesto cada vez que se mira.`,
        `No depende de una rutina exigente para tener sentido. Si acompaña un espacio y suma presencia cada día, la pieza se sostiene sola con el tiempo.`,
      ],
    },
    wellness: {
      justification: [
        `Un rato de calma, una pausa corta o una sensación de mimo: a veces con eso basta para acertar. Para ${audience}, esta opción suele entrar especialmente bien por ahí.`,
        `¿Qué suele agradecer más ${audience} que algo que invita a parar de verdad sin montar un plan enorme? Ese es justo el tipo de acierto que hay aquí.`,
        `Tiene un punto de mimo muy fácil de acertar. Cuando buscas algo que haga sentir cuidado a ${audience} sin sonar excesivo, este tipo de hallazgo funciona especialmente bien.`,
        `Hay presentes pequeños que bajan revoluciones en cuanto aparecen. Para ${audience}, este tiene justo esa entrada serena y agradecida.`,
      ],
      why: [
        `Se aprovecha sin preparación compleja y encaja fácil en la semana, así que tiene más opciones de usarse de verdad que de quedarse para un día ideal que nunca llega.`,
        `Cuando ayuda a descansar, cuidarse o parar un momento sin esfuerzo, suele repetir uso. Esa repetición es la que lo hace rentable como elección.`,
      ],
    },
    tech: {
      justification: [
        `Lo normal es que piense "esto me lo quedo cerca" porque mejora algo cotidiano sin hacer ruido. Para ${audience}, ahí está buena parte del acierto.`,
        `Menos adorno y más mejora concreta: cuando una pieza tecnológica entra por ahí, suele funcionar mejor. Para ${audience}, eso reduce mucho el riesgo de fallar.`,
        `Tiene buen punto de hallazgo porque no suena grandilocuente, pero sí útil de verdad. Para ${audience}, eso reduce mucho el riesgo de irte a algo demasiado genérico.`,
        `Hay aparatos que se entienden en diez segundos y por eso tienen muy buena entrada. Para ${audience}, este va justo por ese camino.`,
      ],
      why: [
        `Cuando ahorra pasos, tiempo o pequeñas molestias, termina entrando en la rutina sin esfuerzo. Esa facilidad es la que convierte un gadget en compra acertada.`,
        `Su fuerza está en el uso repetido: si mejora algo que ya se hace a menudo, deja de parecer capricho y pasa a ser herramienta habitual.`,
      ],
    },
    practical: {
      justification: [
        `Hay aciertos que no hacen ruido, pero se agradecen enseguida. Para ${audience}, este entra justo por ahí: útil, claro y con bastante más recorrido del que parece.`,
        `Abres el paquete y la utilidad se entiende sola. Para ${audience}, eso suele valer más que un detalle vistoso con poco uso real.`,
        `Es el tipo de hallazgo que da alivio cuando buscas algo útil pero con sentido: no impresiona por ruido, sino porque encaja y se agradece. Para ${audience}, eso suele ser mejor compra que algo aparente sin recorrido.`,
        `Tiene ese punto de acierto silencioso que hace quedar bien: no parece un apaño rápido, pero tampoco una elección rebuscada. Para ${audience}, entra muy bien cuando quieres resolver con criterio.`,
      ],
      why: [
        `Se usa en situaciones repetidas y aporta comodidad inmediata, así que no necesita mucho empuje para quedarse en el día a día.`,
        `Su mejor argumento es simple: hace una tarea más fácil o más cómoda, y eso se nota cada vez que vuelve a usarse.`,
      ],
    },
    sport: {
      justification: [
        `La gracia está en que no apunta a "deporte" en abstracto, sino a una rutina real que ya existe. Para ${audience}, eso se nota desde el primer momento.`,
        `Entrena, sale o se mueve mucho: por eso esta opción suele entrar mejor que otra más genérica. Para ${audience}, tiene un encaje bastante natural.`,
        `Tiene un punto de hallazgo muy claro: acompaña entrenamiento, recuperación o comodidad de verdad. Para ${audience}, eso lo hace mucho más acertado que algo deportivo genérico.`,
        `Hay aciertos que funcionan porque se pegan a una afición concreta y no a una idea vaga. Para ${audience}, este va justo por ahí.`,
      ],
      why: [
        `Funciona porque entra en una rutina que ya existe: si se entrena o se sale a menudo, el regalo encuentra sitio solo.`,
        `Cuando mejora comodidad o rendimiento sin meter pasos extra, tiene muchas más opciones de repetirse y de dejar sensación de acierto.`,
      ],
    },
    pet: {
      justification: [
        `En casas con perro o gato, los detalles útiles se notan enseguida. Para ${audience}, este tiene además la ventaja de tocar la fibra emocional correcta.`,
        `La reacción suele ser clara: sonrisa por la mascota y alivio por lo práctico. En perfiles como ${audience}, esa mezcla suele funcionar muy bien.`,
        `Tiene mucho de hallazgo porque mejora algo del día a día con la mascota y, además, toca una fibra emocional fuerte. Para ${audience}, eso suele sentirse como acierto rápido.`,
        `Hay elecciones que hacen sonreír y a la vez tienen sentido. En perfiles como ${audience}, esa mezcla entre cariño y utilidad suele entrar mejor que un capricho sin recorrido.`,
      ],
      why: [
        `Si hace más cómodo cuidar, jugar o convivir con la mascota, se usa con frecuencia y deja de ser un detalle simpático para convertirse en algo útil.`,
        `La repetición viene sola cuando mejora una situación diaria con el animal. Esa frecuencia de uso es lo que lo sostiene como buena elección.`,
      ],
    },
    fun: {
      justification: [
        `Primero la risa; después el plan. Cuando una opción entra así, suele dejar mucha más huella que algo simplemente correcto.`,
        `¿Qué suele funcionar mejor con ${audience}: otro objeto más o algo que apetece sacar esa misma tarde? Aquí hay bastante de lo segundo.`,
        `Tiene chispa y deja sensación de haber afinado con algo que apetece sacar y compartir. En perfiles como ${audience}, esa energía suele convertirse en mejor recuerdo.`,
        `Hay hallazgos que despejan la duda porque prometen momento, no solo objeto. Para ${audience}, eso tiene bastante más tirón que una compra plana.`,
      ],
      why: [
        `Se disfruta mejor cuando se saca, se comparte o se repite, y precisamente por eso deja más huella que otros regalos de uso pasivo.`,
        `Cuando invita a jugar, probar o montarse un plan, hay menos riesgo de que quede guardado y más opciones de que se recuerde.`,
      ],
    },
    general: {
      justification: [
        `A veces lo que mejor entra no necesita explicación larga: se entiende rápido, queda bien y no da sensación de compra por compromiso. Para ${audience}, eso suma mucho.`,
        `La primera impresión aquí suele ser buena porque no se va ni a lo frío ni a lo exagerado. Para ${audience}, tiene un equilibrio muy fácil de agradecer.`,
        `Tiene ese punto de hallazgo que hace respirar cuando llevas rato buscando: se entiende rápido, queda bien y no se siente forzado. Para ${audience}, eso pesa bastante.`,
        `Hay presentes que no necesitan ruido para acertar. Para ${audience}, esta opción juega precisamente a favor de esa naturalidad.`,
      ],
      why: [
        `No pide demasiada adaptación y aporta algo claro desde el principio, así que tiene más opciones de quedarse que de acabar olvidado.`,
        `Cuando se entiende rápido, se usa fácil y deja una pequeña mejora visible, suele funcionar mejor que otra opción más espectacular pero menos clara.`,
      ],
    },
  };

  return byType[type] || byType.general;
}

export function rewriteJustification(item) {
  const audience = audienceFromRecipient(item.recipient);
  const type = inferProductType(item);
  return pick(item.id || item.product_name || 'just', templateMap(type, audience).justification);
}

export function rewriteWhy(item) {
  const audience = audienceFromRecipient(item.recipient);
  const type = inferProductType(item);
  return pick(`${item.id || item.product_name || 'why'}-why`, templateMap(type, audience).why);
}

export function removeDirectRanges(text) {
  return String(text || '')
    .replace(/\bunder15\b/gi, 'presupuesto ajustado')
    .replace(/\b15-35\b/gi, 'opción equilibrada')
    .replace(/\b35-70\b/gi, 'regalo con presencia')
    .replace(/\b70-150\b/gi, 'detalle de impacto');
}

export function shouldWarnGenericCopy(justification, whyItWorks) {
  return countGenericPhraseHits(justification) + countGenericPhraseHits(whyItWorks) >= 3;
}

export function shouldWarnMissingSpecificity(justification, whyItWorks) {
  return !hasSpecificitySignal(justification)
    && !hasSpecificitySignal(whyItWorks)
    && !(hasHallazgoSignal(justification) && hasPracticalSignal(whyItWorks));
}

export function shouldWarnFieldSimilarity(justification, whyItWorks) {
  return textSimilarity(justification, whyItWorks) >= 0.72;
}

export function shouldWarnWeakJustification(justification) {
  return !hasHallazgoSignal(justification)
    && countGenericPhraseHits(justification) >= 1
    && !hasSpecificitySignal(justification);
}

export function shouldWarnWeakWhy(whyItWorks) {
  return !hasPracticalSignal(whyItWorks)
    && countGenericPhraseHits(whyItWorks) >= 1
    && !hasSpecificitySignal(whyItWorks);
}

export function shouldRewriteForConversion(item) {
  return shouldWarnGenericCopy(item.justification, item.why_it_works)
    || shouldWarnMissingSpecificity(item.justification, item.why_it_works)
    || shouldWarnFieldSimilarity(item.justification, item.why_it_works);
}

export function startsWithTitleStem(text, title) {
  const stemTokens = meaningfulTokens(title).slice(0, 5);
  if (stemTokens.length < 3) return false;

  return normalizeText(text).startsWith(stemTokens.join(' '));
}