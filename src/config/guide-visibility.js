const GUIDE_VISIBILITY = {
  // Guias tematicas publicadas actualmente.
  '/mundial-futbol-2026': true,
  '/eclipse-agosto-2026': true,
  '/regalos-contra-el-calor': true,

  // Nuevas guias: anadelas aqui y activa/desactiva con true/false.
  // '/mi-nueva-guia': false,
};

const normalizePath = (path) => {
  const value = String(path || '').trim();
  if (!value) return '/';
  const withSlash = value.startsWith('/') ? value : `/${value}`;
  return withSlash.replace(/\/+$/, '') || '/';
};

export function isGuideVisible(path) {
  const key = normalizePath(path);
  return GUIDE_VISIBILITY[key] !== false;
}

export { GUIDE_VISIBILITY };