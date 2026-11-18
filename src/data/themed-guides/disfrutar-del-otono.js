import { defineGuide } from '@/lib/guides';

const raw = {
  slug: 'disfrutar-del-otono',
  kind: 'season',
  status: 'archived',
  card: {
    tag: 'TEMPORADA · OTOÑO 2026',
    emoji: '🍂',
    title: 'Regalos para disfrutar del otoño',
    desc: 'Ideas para cocinar, leer, salir y compartir cuando llega el fresco.',
    bg: '#5a3e2b',
    text: '#FFFFFF',
  },
  seo: {
    title: 'Regalos para disfrutar del otoño',
    description: 'Ideas de regalo para vivir el otoño: cocinar sin prisas, tardes de lectura y juegos, días de lluvia, paseos y nuevas aficiones.',
    keywords: 'regalos otoño, ideas otoño, regalos temporada',
  },
  hero: {
    tagline: 'Guía de otoño',
    title: 'Ideas para regalar un otoño que apetezca vivir',
    introHtml: 'El otoño no es solo quedarse en casa cuando empieza a refrescar. Es volver a cocinar sin prisas, recuperar libros y juegos, salir a caminar sin el calor del verano y encontrar pequeños planes para los días de lluvia. La lógica de esta guía es sencilla: regalar según cómo disfruta cada persona de la temporada —en casa, alrededor de la mesa, al aire libre, empezando una afición o compartiendo el sofá con su mascota.',
  },
  sections: [
    {
      "id": "basicos",
      "type": "products",
      "layout": "grid",
      "label": "Simple y útil",
      "title": "Básicos que mejoran cualquier día de otoño",
      "introHtml": "Hay regalos que no necesitan una afición concreta ni una ocasión especial. Resuelven pequeños cambios de la temporada: la bebida que se enfría, la tarde que oscurece demasiado pronto o el calzado que no termina de secarse.",
      "items": [
        {
          "id": "guide-hervidor-russell-hobbs-adventure-de-1-litro",
          "note": "Calienta solo el agua necesaria para una o dos bebidas sin tener que llenar un hervidor grande. Tiene 1 litro de capacidad, 2400 W, filtro extraíble, base giratoria de 360 grados y una zona de ebullición rápida capaz de preparar una taza en algo más de 50 segundos. Una buena opción para quien encadena infusiones, café soluble o chocolate caliente durante el otoño."
        },
        {
          "id": "guide-termo-stanley-classic-legendary-de-1-9-litros",
          "note": "Un termo grande para llevar café, caldo o una bebida caliente a una excursión, una jornada de trabajo o un día de campo. Está fabricado en acero inoxidable 18/8, utiliza aislamiento al vacío de doble pared y dispone de una tapa aislada que también sirve como taza. Su cierre está diseñado para evitar fugas y puede lavarse en el lavavajillas."
        },
        {
          "id": "guide-secador-electrico-de-zapatos",
          "note": "El regalo que parece innecesario hasta que llegan varios días seguidos de lluvia. Introduce calor constante en el interior del calzado y lo distribuye en 360 grados para ayudar a secar zapatos, botas o zapatillas sin recurrir al radiador. Especialmente útil para familias con niños, senderistas, ciclistas y personas que trabajan al aire libre."
        },
        {
          "id": "for-grandparents-15-35-lampara-cuello",
          "context": "lectura y casa"
        },
        {
          "id": "basicos-utiles-35-70-glocusent-paquete-de-2-luces-de-libro-pa",
          "context": "lectura y casa"
        }
      ],
      "navLabel": "Básicos que mejoran cualquier día de otoño"
    },
    {
      "id": "para-que-quedarse-en-casa-no-sea-hacer-siempre-lo-mismo",
      "type": "products",
      "layout": "grid",
      "label": "Plan de interior",
      "title": "Para que quedarse en casa no sea hacer siempre lo mismo",
      "introHtml": "Las tardes largas funcionan mejor cuando hay algo que hacer, no solo algo con lo que taparse. Estos regalos convierten una tarde cualquiera en una partida, un rato de lectura, un pequeño proyecto creativo o una excusa para mirar por la ventana con más atención.",
      "items": [
        {
          "id": "guide-codigo-secreto-de-devir",
          "note": "Juego de asociación de palabras en el que dos equipos intentan localizar a sus agentes a partir de pistas de una sola palabra. Mezcla deducción, intuición y estrategia, pero se explica con rapidez y no exige pasar media tarde aprendiendo reglas. Funciona especialmente bien en reuniones familiares, sobremesas y grupos de amigos."
        },
        {
          "id": "for-creative-persons-35-70-prensa-para-flores-secas-grande",
          "note": "Una forma de hacer que los paseos de otoño continúen al volver a casa. El sistema de madera con capas apilables y cierre ajustable permite prensar hojas y flores para utilizarlas después en marcapáginas, láminas, tarjetas o composiciones decorativas. Es un regalo sencillo para personas creativas, familias y aficionados a la naturaleza."
        },
        {
          "id": "guide-comedero-transparente-para-pajaros",
          "note": "Se instala en el cristal para observar de cerca a las aves que se acercan a comer. El pack incluye dos comederos acrílicos plegables de aproximadamente 30 × 12 × 15 cm, pensados para fijarse directamente a la ventana. Acerca un poco de naturaleza a casa y puede interesar tanto a niños como a personas mayores o amantes de los animales."
        },
        {
          "id": "guide-manta-electrica-beurer-waffle",
          "note": "Manta eléctrica ligera con acabado de textura gofre para calentar el sofá o la cama sin tener que elevar la temperatura de toda la habitación. Ofrece tres niveles de calor, incorpora sistema de seguridad y puede lavarse a 30 °C. El color verde salvia evita la estética excesivamente invernal y permite utilizarla como una manta decorativa cuando está apagada."
        }
      ],
      "navLabel": "Para que quedarse en casa no sea hacer siempre lo mismo"
    },
    {
      "id": "cuando-vuelve-a-apetecer-que-la-casa-huela-a-comida",
      "type": "products",
      "layout": "grid",
      "label": "Cocina sin prisas",
      "title": "Cuando vuelve a apetecer que la casa huela a comida",
      "introHtml": "El otoño recupera las sopas, los guisos, el café recién hecho y las sobremesas sin mirar tanto el reloj. Son regalos para quien disfruta cocinando, pero también para quien quiere comer bien sin pasar toda la tarde pendiente de los fogones.",
      "items": [
        {
          "id": "guide-cafetera-bialetti-venus-de-6-tazas",
          "note": "Cafetera italiana de acero inoxidable para preparar hasta seis tazas pequeñas de café. Es apta para inducción y otros tipos de placa, incorpora mango antiescaldaduras y conserva el ritual de la moka tradicional en un diseño más actual. Un regalo fácil de utilizar a diario y con más presencia que una cafetera genérica."
        },
        {
          "id": "guide-crock-pot-digital-de-4-7-litros",
          "note": "Se prepara por la mañana, se programa y deja que el guiso avance mientras se hace otra cosa. Su recipiente de 4,7 litros permite cocinar aproximadamente para cuatro o cinco personas; el temporizador puede ajustarse entre 30 minutos y 20 horas y, al terminar, activa automáticamente la función de mantenimiento del calor. Encaja con sopas, carnes, legumbres y recetas que ganan con una cocción lenta."
        },
        {
          "id": "guide-tefal-ingenio-emotion-con-mango-extraible",
          "note": "Set de tres cazos de acero inoxidable de 16, 18 y 20 cm que pueden apilarse sin ocupar el espacio de los mangos convencionales. El mango desmontable permite llevar cada recipiente de la placa al horno y guardarlo después con más facilidad. Es compatible con inducción y resulta especialmente práctico en cocinas pequeñas."
        },
        {
          "id": "guide-tarro-termico-stanley-classic-para-comida",
          "note": "Recipiente de 0,4 litros para llevar sopa, crema, guiso o cualquier comida caliente al trabajo, a clase o a una salida. Está fabricado en acero inoxidable de uso alimentario, utiliza aislamiento al vacío de doble pared e incluye un tenedor integrado. El cierre antifugas permite transportarlo dentro de la mochila sin depender de otro recipiente."
        }
      ],
      "navLabel": "Cuando vuelve a apetecer que la casa huela a comida"
    },
    {
      "id": "para-que-un-dia-gris-no-complique-todo-el-dia",
      "type": "products",
      "layout": "grid",
      "label": "Lluvia afuera",
      "title": "Para que un día gris no complique todo el día",
      "introHtml": "La lluvia no solo moja durante el paseo: deja zapatos húmedos, suelos marcados y cosas que no terminan de secarse. Estos productos no hacen que deje de llover, pero resuelven bastante bien lo que ocurre después.",
      "items": [
        {
          "id": "guide-secador-silencioso-airthereal-sd36",
          "note": "Seca zapatos, botas y guantes mediante convección natural, sin ventilador y con un funcionamiento silencioso. El calor suave está pensado para tratar materiales como cuero y tejido sin someterlos a una corriente agresiva de aire caliente. Una opción más cuidada para quien utiliza calzado técnico o varios pares durante la semana.",
          "context": "Para que un día gris no lo empañe todo"
        },
        {
          "id": "guide-mochila-fjallraven-kanken-de-16-litros",
          "note": "Mochila de formato clásico que sirve tanto para ir al trabajo como para una escapada o un paseo largo. Cuenta con 16 litros de capacidad, correas convertibles para llevarla como mochila o bolsa y un tejido exterior ligero y resistente al agua. Sus bolsillos laterales y el compartimento frontal mantienen a mano los objetos pequeños.",
          "context": "Para que un día gris no lo empañe todo"
        },
        {
          "id": "guide-linterna-frontal-petzl-tikka",
          "note": "Cuando las tardes se acortan, deja las manos libres para caminar, sacar al perro, revisar el coche o montar algo en el exterior. Proporciona 350 lúmenes, pesa 94 gramos y proyecta un haz amplio y uniforme para ver cómodamente a corta distancia. También incorpora luz roja para evitar deslumbrar a otras personas.",
          "context": "Para que un día gris no lo empañe todo"
        },
        {
          "id": "guide-victorinox-ranger-grip-55",
          "note": "Navaja suiza de 130 mm con 12 funciones para pequeños trabajos, excursiones y acampadas. Incluye una hoja grande con bloqueo, sierra para madera, abrelatas, destornilladores y otras herramientas en un mango de buen agarre. Es un regalo duradero para quien suele ser la persona que resuelve lo que nadie había previsto.",
          "context": "Para que un día gris no lo empañe todo"
        }
      ],
      "navLabel": "Para que un día gris no complique todo el día"
    },
    {
      "id": "el-otono-tambien-esta-al-otro-lado-de-la-puerta",
      "type": "products",
      "layout": "grid",
      "label": "Todavía apetece salir",
      "title": "El otoño también está al otro lado de la puerta",
      "introHtml": "Temperaturas más suaves y paisajes que cambian hacen que esta sea una buena época para caminar, viajar y pasar el día fuera. La diferencia está en llevar cosas que no pesen demasiado y sigan siendo útiles cuando llegue el invierno.",
      "items": [
        {
          "id": "guide-petzl-tikka-core-recargable",
          "note": "Versión recargable de la linterna frontal Tikka, con 450 lúmenes y tres niveles de iluminación. Ofrece un haz homogéneo para caminar y una luz roja que conserva la visión nocturna sin molestar al resto del grupo. Resulta adecuada para rutas, campamentos y paseos frecuentes al anochecer."
        },
        {
          "id": "guide-stanley-classic-food-jar-de-0-68-litros",
          "note": "Tarro térmico con capacidad suficiente para llevar una ración generosa de comida caliente o fría. Su cuerpo de acero inoxidable y el aislamiento al vacío están pensados para conservar la temperatura durante horas. Funciona bien para rutas, jornadas largas, picnics o comidas fuera cuando ya no apetece depender de bocadillos fríos."
        },
        {
          "id": "guide-fjallraven-kanken-mini-de-7-litros",
          "note": "La versión compacta de la Kånken para quien prefiere llevar solo lo imprescindible. Tiene 7 litros de capacidad y mantiene el formato rectangular y las asas superiores del modelo original. Sirve para paseos urbanos, visitas, viajes y salidas cortas en las que una mochila convencional resulta excesiva."
        }
      ],
      "navLabel": "El otoño también está al otro lado de la puerta"
    },
    {
      "id": "aficiones-que-empiezan-en-otono-y-continuan-despues",
      "type": "products",
      "layout": "grid",
      "label": "Algo nuevo entre manos",
      "title": "Aficiones que empiezan en otoño y continúan después",
      "introHtml": "Cuando llueve más y anochece antes, un regalo con proyecto propio da más juego que otro objeto decorativo. Cultivar, montar y observar ofrece un resultado visible y una razón para volver a ello durante varias semanas.",
      "items": [
        {
          "id": "guide-kit-de-terrario-oasis-of-life",
          "note": "Incluye una cúpula de cristal, plantas y musgo para crear un pequeño jardín de botellas. Una vez montado, el conjunto funciona como un mini biotopo autosuficiente que cambia poco a poco y necesita menos atención que una colección de macetas. Es a la vez una actividad, una planta y un elemento decorativo."
        },
        {
          "id": "guide-click-grow-smart-garden-3",
          "note": "Huerto interior con iluminación LED y sistema de riego automático para cultivar hierbas, flores o pequeñas hortalizas durante todo el año. El kit utiliza cápsulas con semillas y nutrientes e incluye tres unidades de albahaca para empezar. Permite tener plantas en la cocina incluso cuando no hay terraza o la luz natural empieza a escasear."
        },
        {
          "id": "guide-kit-de-terrario-con-luz-de-crecimiento",
          "note": "Combina un recipiente de escritorio con iluminación LED regulable para favorecer el crecimiento de las plantas. Puede utilizarse como pequeño terrario vegetal y permite ajustar la luz cuando la ubicación recibe pocas horas de sol. Encaja con quien disfruta creando paisajes en miniatura y observando su evolución."
        }
      ],
      "navLabel": "Aficiones que empiezan en otoño y continúan después"
    },
    {
      "id": "cuando-el-paseo-termina-dentro-de-casa",
      "type": "products",
      "layout": "grid",
      "label": "Patas mojadas",
      "title": "Cuando el paseo termina dentro de casa",
      "introHtml": "Quien convive con un perro sabe que el otoño continúa en el recibidor: barro en las patas, pelo mojado y un sofá que necesita protección. Estos regalos están pensados para reducir esa pequeña operación de limpieza después de cada paseo.",
      "items": [
        {
          "id": "guide-vaso-limpiador-de-patas-con-mango",
          "note": "Se llena con agua y permite introducir cada pata para retirar barro y suciedad antes de que el perro recorra la casa. Las cerdas flexibles de silicona limpian alrededor de las almohadillas y entre los dedos sin utilizar una superficie rígida. El mango facilita sujetarlo mientras se gira suavemente."
        },
        {
          "id": "guide-albornoz-de-microfibra-para-perro",
          "note": "Se coloca después del baño o de un paseo bajo la lluvia para absorber la humedad mientras el animal se mueve por casa. El tejido de microfibra suave está pensado para acelerar el secado y el ajuste evita tener que perseguir al perro con una toalla. Conviene comprobar el contorno y la longitud antes de elegir la talla."
        },
        {
          "id": "guide-manta-impermeable-para-sofa",
          "note": "Protege el sofá o la cama frente a humedad, barro, pelo y pequeños accidentes. Combina una superficie de microfibra, relleno suave y una capa interior impermeable, de modo que también funciona como zona de descanso para la mascota. Se coloca y retira con mucha más facilidad que una funda completa."
        },
        {
          "id": "guide-funda-impermeable-de-cuatro-capas",
          "note": "Funda acolchada para muebles pensada para resistir humedad, saliva, patas sucias y arañazos cotidianos. Sus cuatro capas incluyen una barrera de TPU para impedir que los líquidos alcancen el sofá. Es una solución más robusta para cachorros, perros mayores o animales que suben habitualmente a los muebles."
        }
      ],
      "navLabel": "Cuando el paseo termina dentro de casa"
    },
    {
      "id": "premium",
      "type": "products",
      "layout": "featured",
      "label": "De disfrutar a aprovecharlo",
      "title": "Para quien quiere sacarle mucho más partido al otoño",
      "subtitle": "Si el presupuesto lo permite y quieres ir un paso más allá.",
      "introHtml": "No todos los regalos de temporada tienen que ser pequeños detalles. Cuando el presupuesto lo permite y existe un hábito real detrás, hay productos que cambian la manera de cocinar, cultivar o reunirse durante el otoño y siguen teniendo sentido el resto del año.",
      "items": [
        {
          "id": "guide-ninja-foodi-max-dual-zone-de-9-5-litros",
          "note": "Freidora de aire con dos cajones independientes para preparar alimentos distintos con temperaturas y tiempos diferentes. La función de sincronización hace que ambos compartimentos terminen a la vez, evitando servir una parte de la comida mientras la otra sigue cocinándose. Cuenta con seis modos de cocción y una capacidad orientada a comidas familiares o reuniones."
        },
        {
          "id": "guide-crock-pot-digital-de-7-5-litros",
          "note": "Olla de cocción lenta de gran formato para cocinar para diez personas o preparar varias raciones de una vez. Su recipiente puede utilizarse en el horno y lavarse en lavavajillas, lo que facilita terminar recetas o guardar grandes cantidades. Tiene más sentido para familias numerosas, reuniones habituales o personas que preparan menús para varios días."
        },
        {
          "id": "guide-tefal-ingenio-emotion-de-13-piezas",
          "note": "Batería de cocina con sartenes y cazos apilables, asas desmontables y compatibilidad con inducción. El sistema permite cocinar en la placa, pasar determinados recipientes al horno y guardarlos ocupando menos espacio. Es un regalo importante para una cocina nueva o para sustituir varias piezas desordenadas por un conjunto coherente."
        }
      ],
      "navLabel": "Para quien quiere sacarle mucho más partido al otoño"
    },
    {
      "id": "criterio",
      "type": "criterio",
      "label": "CRITERIO DE SELECCIÓN",
      "title": "Lo que sí tiene sentido regalar aquí",
      "html": "<p>Elige según cómo disfruta cada persona del otoño: en casa, cocinando, saliendo o compartiendo con su mascota.</p>"
    },
  ],
};

export const disfrutarDelOtonoGuide = {
  ...defineGuide(raw),
  guideCard: {
    url: `/${raw.slug}`,
    tag: raw.card.tag,
    emoji: raw.card.emoji,
    title: raw.card.title,
    desc: raw.card.desc,
    highlight: false,
  },
};