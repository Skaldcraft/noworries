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
    homeLinkLabel: 'Ver más para mamá',
  },
};

export function getProfilePilotContent(slug) {
  return profilePilotContent[slug] || null;
}
