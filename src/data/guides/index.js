/**
 * Registro de guías: carga todos los src/data/guides/*.json y los completa con defineGuide().
 * Una guía solo es visible si está `published` y dentro de su ventana de fechas (isGuideLive).
 */
import { defineGuide, isGuideLive } from '@/lib/guides';

const modules = import.meta.glob('./*.json', { eager: true, import: 'default' });

export const guides = Object.fromEntries(
  Object.values(modules)
    .filter((guide) => guide?.slug)
    .map((guide) => [guide.slug, defineGuide(guide)]),
);

export const getGuide = (slug) => guides[slug] || null;

export const liveGuides = (now = new Date()) => Object.values(guides).filter((guide) => isGuideLive(guide, now));

/** Tarjetas para GuidesSection (mismo formato que el antiguo guideCards de themed-guides). */
export const guideCards = (now = new Date()) =>
  liveGuides(now).map(({ slug, card = {} }) => ({
    url: `/${slug}`,
    tag: card.tag,
    emoji: card.emoji,
    title: card.title,
    desc: card.desc,
    highlight: false,
    cardBg: card.bg,
    cardText: card.text,
    cardTagBg: 'transparent',
    cardTagBorder: 'rgba(255, 255, 255, 0.3)',
    cardTagText: '#e3d4b8',
  }));
