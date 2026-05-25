export const themePages = {
  'mundial-2026': {
    label: 'Mundial',
    groups: [
      {
        id: 'productos-casa',
        label: 'Selección para casa',
        title: 'Para ver el Mundial en casa',
        useCaseTags: ['ver-en-casa', 'ambiente'],
        profileTags: ['gente_tecnologica', 'basicos_utiles'],
        limit: 6,
      },
      {
        id: 'productos-viaje',
        label: 'Selección para viajar',
        title: 'Para viajar al Mundial',
        useCaseTags: ['viajar'],
        profileTags: ['viajeros', 'basicos_utiles'],
        limit: 6,
      },
      {
        id: 'productos-compartir',
        label: 'Selección para compartir',
        title: 'Para los ratos entre partidos',
        useCaseTags: ['entre-partidos', 'aficionado-experto'],
        profileTags: ['mejor_amigo', 'sin_ocasion_especial'],
        limit: 6,
      },
      {
        id: 'productos-animar',
        label: 'Selección para animar',
        title: 'Para animar cada partido',
        useCaseTags: ['animacion', 'recuerdos'],
        profileTags: ['adolescentes', 'bebes', 'pareja'],
        limit: 6,
      },
    ],
  },
};
