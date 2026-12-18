// Pilot profile pages: editorial content shared by the React page,
// the initial HTML served for crawlers and the sitemap.
// Add a slug here to roll the same pattern out to another profile.
export const profilePilotContent = {
  mama: {
    slug: 'mama',
    canonicalPath: '/perfil/mama/',
    heading: 'Regalos para mamá',
    metaTitle: 'Regalos para mamá: ideas según tu presupuesto | noworries.gift',
    metaDescription:
      'Ideas de regalos para mamá para su cumpleaños, el Día de la Madre o Navidad: detalles para leer, descansar y cuidarse, con filtro por presupuesto.',
    introParagraphs: [
      'A muchas madres les hace más ilusión un detalle pensado para ellas que un objeto grande para la casa. Suelen funcionar los regalos de uso diario con un punto especial: algo bonito para leer, una vela o un aroma agradable, una taza que apetezca estrenar o un pequeño capricho para cuidarse sin prisa.',
      'Conviene evitar lo que suena a obligación o a recambio: utensilios de cocina sin más, productos de limpieza, ropa de una talla incierta o aparatos que exijan aprender a usarlos. Si dudas entre dos opciones, elige la que pueda disfrutar desde el primer día y no la que le deje una tarea pendiente.',
      'Con menos de 15 € ya hay detalles con encanto, y entre 15 € y 35 € está la franja más cómoda para acertar sin gastar de más. A partir de 35 €, reserva el presupuesto para algo que use a menudo o que le dure. Usa el filtro de esta página para ver solo las ideas de tu franja.',
    ],
    relatedLinks: [
      { href: '/perfil/abuelos', label: 'Regalos para los abuelos' },
      { href: '/?profile=mejor_amigo', label: 'Regalos para una amiga' },
    ],
  },
  papa: {
    slug: 'papa',
    canonicalPath: '/perfil/papa/',
    heading: 'Regalos para papá',
    metaTitle: 'Regalos para papá: ideas según tu presupuesto | noworries.gift',
    metaDescription:
      'Ideas de regalos para papá para su cumpleaños, el Día del Padre o Navidad: mejoras para lo que usa cada día, herramientas y detalles útiles, con filtro por presupuesto.',
    introParagraphs: [
      'Cuando buscas un regalo para un padre que dice que no necesita nada, lo que suele funcionar es mejorar algo que ya usa: una linterna que alumbra de verdad, un termo que aguanta el día entero, una herramienta robusta o un accesorio ligado a su afición. No hace falta que encaje en un estereotipo; basta con que resuelva algo que él ya nota y pueda usar desde el primer día.',
      'Descarta corbatas, colonias genéricas y sets de herramientas baratos que fallan al primer uso. Tampoco es buena idea acertar con ropa ni con aparatos que exigen configuración, app o aprendizaje. Si dudas entre dos opciones, elige la que no necesite instrucciones y no le deje una tarea pendiente.',
      'Por menos de 15 € hay detalles pequeños con criterio; entre 15 € y 35 € es la franja más cómoda para mejorar un objeto de uso diario sin gastar de más. De 35 € a 70 € empiezan a tener sentido las herramientas y accesorios de calidad, y por encima de ahí conviene reservarlo para algo duradero que no se compraría por su cuenta. Usa el filtro de esta página para ver solo las ideas de tu franja.',
    ],
    relatedLinks: [
      { href: '/perfil/bebes', label: 'Regalos para nuevos papás' },
      { href: '/?profile=deportistas', label: 'Ideas para un papá que hace deporte' },
    ],
  },
  pareja: {
    slug: 'pareja',
    canonicalPath: '/perfil/pareja/',
    heading: 'Regalos para tu pareja',
    metaTitle: 'Regalos para tu pareja: ideas según tu presupuesto | noworries.gift',
    metaDescription:
      'Ideas de regalos para tu pareja para aniversarios, San Valentín o Navidad: experiencias para dos, escapadas y detalles personales, con filtro por presupuesto.',
    introParagraphs: [
      'En esta selección conviven planes para compartir y detalles personales: una escapada corta, una experiencia para dos o un objeto que acompañe lo que ya hacéis juntos. Lo útil no es buscar el regalo “de pareja” ideal, sino elegir según vuestro momento: si os falta tiempo fuera, un plan acierta más que otra cosa para casa; si ya tenéis rutina, un detalle personal tiene más peso.',
      'Descarta electrodomésticos, menaje, ropa y perfumes genéricos: son salidas cómodas, pero casi nunca cuentan algo sobre vuestra relación. Si eliges una experiencia, revisa antes las condiciones y que se pueda disfrutar con flexibilidad, sin convertir el regalo en una agenda que organizar.',
      'Por debajo de 35 € las opciones son limitadas y conviene que el detalle tenga un significado claro; entre 35 € y 70 € está la franja más equilibrada para una experiencia compartida o un objeto con presencia. A partir de 70 € tiene sentido una escapada o estancia para dos, siempre que encaje con vuestros planes. Usa el filtro de esta página para ver solo las ideas de tu franja.',
    ],
    relatedLinks: [
      { href: '/perfil/regalos-bienestar-autocuidado', label: 'Bienestar para compartir en casa' },
      { href: '/?profile=viajeros', label: 'Escapadas y planes para dos' },
    ],
  },
};

export function getProfilePilotContent(slug) {
  return profilePilotContent[slug] || null;
}
