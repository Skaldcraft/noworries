/**
 * Estado de los enlaces de Amazon de cada regalo (revisión periódica de disponibilidad).
 *
 * Cada regalo puede llevar:
 *   "link_check": {
 *     "status": "ok" | "gone" | "changed",   // gone: ya no está; changed: el enlace lleva a otro producto
 *     "checked_at": "2026-11-20",
 *     "source": "manual" | "api",             // quién lo comprobó (la API de Amazon, cuando haya acceso, usa "api")
 *     "note": "texto libre",
 *     "replaced_by": "<id del producto que lo sustituye>"
 *   }
 *
 * Los regalos "gone" o "changed" no se muestran en la web (isLinkUsable) hasta que se sustituyan o se
 * vuelvan a marcar "ok". Funciones puras: las usan tools/review-links.mjs, tools/validate-data.mjs y la web.
 * Un futuro comprobador con la API de Amazon solo tiene que llamar a applyLinkCheck({ source: 'api' }).
 */

export const LINK_STATUSES = ['ok', 'gone', 'changed'];
export const UNUSABLE_STATUSES = ['gone', 'changed'];
export const DEFAULT_REVIEW_DAYS = 35; // revisión mensual con margen

export const isLinkUsable = (gift) => !UNUSABLE_STATUSES.includes(gift?.link_check?.status);

/** Visible en la web: enlace utilizable y texto ya aprobado. */
export const isPublished = (gift) => isLinkUsable(gift) && gift?.copy_status !== 'pending';

/** Fecha local en formato AAAA-MM-DD. */
export function today(now = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function daysSince(date, now = new Date()) {
  const then = new Date(`${date}T00:00:00`);
  return Math.floor((now.getTime() - then.getTime()) / 86_400_000);
}

/** Pendiente de revisar: sin comprobar nunca o comprobado hace `days` días o más. Los retirados no se revisan. */
export function isLinkCheckDue(gift, { now = new Date(), days = DEFAULT_REVIEW_DAYS } = {}) {
  if (!isLinkUsable(gift)) return false;
  const checkedAt = gift?.link_check?.checked_at;
  return !checkedAt || daysSince(checkedAt, now) >= days;
}

export function applyLinkCheck(gift, { status, source = 'manual', note, replacedBy, date = today() } = {}) {
  if (!LINK_STATUSES.includes(status)) throw new Error(`Estado no válido: ${status} (usa ${LINK_STATUSES.join(' | ')})`);
  const check = { status, checked_at: date, source };
  if (note) check.note = note;
  if (replacedBy) check.replaced_by = replacedBy;
  return { ...gift, link_check: check };
}

/** Enlace sin etiqueta para comprobar la disponibilidad sin generar clics de afiliado. */
export const plainProductUrl = (gift) => `https://${gift.marketplace || 'www.amazon.es'}/dp/${gift.asin}`;

/** Ordena: primero los que nunca se han comprobado, luego los más antiguos. */
export function dueGifts(gifts, options) {
  return gifts
    .filter((gift) => isLinkCheckDue(gift, options))
    .sort((a, b) => String(a.link_check?.checked_at || '').localeCompare(String(b.link_check?.checked_at || '')));
}

export function summarizeLinkChecks(gifts, options) {
  const byStatus = (status) => gifts.filter((gift) => gift.link_check?.status === status);
  const retired = gifts.filter((gift) => !isLinkUsable(gift));
  return {
    total: gifts.length,
    unchecked: gifts.filter((gift) => !gift.link_check).length,
    ok: byStatus('ok').length,
    gone: byStatus('gone').length,
    changed: byStatus('changed').length,
    due: dueGifts(gifts, options).length,
    withoutReplacement: retired.filter((gift) => !gift.link_check?.replaced_by),
    replaced: retired.filter((gift) => gift.link_check?.replaced_by),
  };
}
