import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');

describe('agent readability', () => {
  it('publishes a truthful llms.txt', () => {
    const llms = read('public/llms.txt');
    assert.match(llms, /noworries\.gift/);
    assert.match(llms, /skald@skaldcraft\.com/);
    assert.match(llms, /No hay una API pública ni un servidor MCP/);
  });

  it('keeps one h1 and machine-readable contact in the initial HTML', () => {
    const html = read('index.html');
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.match(html, /mailto:skald@skaldcraft\.com/);
    assert.match(html, /href="\/aviso-legal"/);
    assert.match(html, /href="\/llms\.txt"/);
    assert.match(html, /"@type": "Organization"/);
    assert.match(html, /"email": "skald@skaldcraft\.com"/);
    assert.doesNotMatch(html, /"telephone"/);
    assert.doesNotMatch(html, /"sameAs"/);
  });

  it('serves sitemap lastmod, real 404 and Markdown negotiation', () => {
    const server = read('server/static-server.js');
    assert.match(server, /<lastmod>/);
    assert.match(server, /isKnownRoute/);
    assert.match(server, /status\(404\)/);
    assert.match(server, /text\/markdown/);
    assert.match(server, /rel="alternate"/);
  });
});
