import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');

describe('agent readability', () => {
  it('publishes a truthful llms.txt', () => {
    const llms = read('public/llms.txt');
    expect(llms).toMatch(/noworries\.gift/);
    expect(llms).toMatch(/skald@skaldcraft\.com/);
    expect(llms).toMatch(/No hay una API pública ni un servidor MCP/);
  });

  it('keeps one h1, the about-page link and machine-readable contact in the initial HTML', () => {
    const html = read('index.html');
    expect((html.match(/<h1[\s>]/g) || []).length).toBe(1);
    expect(html).toMatch(/href="\/sobre-nosotros"/);
    expect(html).not.toMatch(/mailto:skald@skaldcraft\.com/);
    expect(html).toMatch(/href="\/aviso-legal"/);
    expect(html).toMatch(/href="\/llms\.txt"/);
    expect(html).toMatch(/"@type": "Organization"/);
    expect(html).toMatch(/"email": "skald@skaldcraft\.com"/);
    expect(html).not.toMatch(/"telephone"/);
    expect(html).not.toMatch(/"sameAs"/);
  });

  it('serves sitemap lastmod, real 404 and Markdown negotiation', () => {
    const server = read('server/static-server.js');
    expect(server).toMatch(/<lastmod>/);
    expect(server).toMatch(/isKnownRoute/);
    expect(server).toMatch(/status\(404\)/);
    expect(server).toMatch(/text\/markdown/);
    expect(server).toMatch(/rel="alternate"/);
  });
});
