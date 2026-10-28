const GUIDE_VISIBILITY = {
  // Guías temáticas publicadas actualmente.
  '/mundial-futbol-2026': false,
  '/eclipse-agosto-2026': false,
  '/regalos-contra-el-calor': false,
  '/disfrutar-del-otono': false,

  // Nuevas guías: añádelas aquí y activa/desactiva con true/false.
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