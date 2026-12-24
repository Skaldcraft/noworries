import { describe, expect, it } from 'vitest';
import {
  applyLinkCheck,
  dueGifts,
  isLinkCheckDue,
  isLinkUsable,
  isPublished,
  plainProductUrl,
  summarizeLinkChecks,
  today,
} from './linkCheck.js';

const NOW = new Date('2026-12-01T10:00:00');
const gift = (id, link_check) => ({ id, asin: `B${id}`, ...(link_check ? { link_check } : {}) });

describe('linkCheck', () => {
  it('solo gone y changed se consideran no utilizables', () => {
    expect(isLinkUsable(gift('1'))).toBe(true);
    expect(isPublished({ ...gift('1'), copy_status: 'pending' })).toBe(false);
    expect(isLinkUsable(gift('1', { status: 'ok' }))).toBe(true);
    expect(isLinkUsable(gift('1', { status: 'gone' }))).toBe(false);
    expect(isLinkUsable(gift('1', { status: 'changed' }))).toBe(false);
  });

  it('está pendiente si nunca se comprobó o pasaron 35 días; los retirados no se revisan', () => {
    expect(isLinkCheckDue(gift('1'), { now: NOW })).toBe(true);
    expect(isLinkCheckDue(gift('2', { status: 'ok', checked_at: '2026-11-20' }), { now: NOW })).toBe(false);
    expect(isLinkCheckDue(gift('3', { status: 'ok', checked_at: '2026-10-20' }), { now: NOW })).toBe(true);
    expect(isLinkCheckDue(gift('4', { status: 'gone', checked_at: '2026-01-01' }), { now: NOW })).toBe(false);
  });

  it('dueGifts ordena primero los nunca comprobados y luego los más antiguos', () => {
    const list = [gift('a', { status: 'ok', checked_at: '2026-10-10' }), gift('b'), gift('c', { status: 'ok', checked_at: '2026-09-01' })];
    expect(dueGifts(list, { now: NOW }).map((item) => item.id)).toEqual(['b', 'c', 'a']);
  });

  it('applyLinkCheck sustituye el registro anterior y valida el estado', () => {
    const marked = applyLinkCheck(gift('1', { status: 'gone', note: 'viejo', replaced_by: 'x' }), { status: 'ok', date: '2026-12-01' });
    expect(marked.link_check).toEqual({ status: 'ok', checked_at: '2026-12-01', source: 'manual' });
    const gone = applyLinkCheck(gift('1'), { status: 'gone', note: 'ya no existe', replacedBy: 'nuevo', source: 'api', date: '2026-12-01' });
    expect(gone.link_check).toEqual({ status: 'gone', checked_at: '2026-12-01', source: 'api', note: 'ya no existe', replaced_by: 'nuevo' });
    expect(() => applyLinkCheck(gift('1'), { status: 'roto' })).toThrow(/Estado no válido/);
  });

  it('el enlace de comprobación no lleva etiqueta de afiliado', () => {
    expect(plainProductUrl({ asin: 'B1' })).toBe('https://www.amazon.es/dp/B1');
    expect(plainProductUrl({ asin: 'B1' })).not.toContain('tag=');
  });

  it('resume estados, pendientes y retirados sin sustituto', () => {
    const list = [
      gift('1'),
      gift('2', { status: 'ok', checked_at: '2026-11-25' }),
      gift('3', { status: 'gone', checked_at: '2026-11-25' }),
      gift('4', { status: 'changed', checked_at: '2026-11-25', replaced_by: '1' }),
    ];
    const summary = summarizeLinkChecks(list, { now: NOW });
    expect(summary).toMatchObject({ total: 4, unchecked: 1, ok: 1, gone: 1, changed: 1, due: 1 });
    expect(summary.withoutReplacement.map((item) => item.id)).toEqual(['3']);
    expect(summary.replaced.map((item) => item.id)).toEqual(['4']);
  });

  it('today devuelve la fecha local', () => {
    expect(today(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
