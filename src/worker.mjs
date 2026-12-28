import { PLACES } from './places.mjs';
import { page, zipPage, placesJson, llms, ORIGIN } from './page.mjs';
import css from '../dist/style.css' with { type: 'text' };
import app from '../dist/app.js' with { type: 'text' };
import keep from '../dist/keep.js' with { type: 'text' };
import count from '../dist/count.js' with { type: 'text' };
import icon from '../site/icon.svg' with { type: 'text' };
import og from '../site/og.png';

const UA = `eodi-check/1.0 (+${ORIGIN})`;
const INDEXNOW = '5d0c7a1f4be94c0e8a6e2b7f93d1c846';
const EVENTS = new Set(['new', 'visit', 'view', 'read', 'zip', 'zipfail', 'save', 'copy', 'go', 'done']);
const ids = new Set(PLACES.map(p => p.id));
const kst = (t = Date.now()) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);

let cache = { at: 0, states: {} };
async function states(env) {
  if (Date.now() - cache.at < 600e3) return cache.states;
  try {
    const { results } = await env.DB.prepare('SELECT id, fails, miss FROM places').all();
    cache = { at: Date.now(), states: Object.fromEntries(results.map(r => [r.id, r])) };
  } catch { cache = { at: Date.now(), states: cache.states }; }
  return cache.states;
}

// 'down' means the page is gone or broken; a refusal to scripts (401, 403, 429) says nothing about people.
async function look(url) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'ko' }, signal: AbortSignal.timeout(20e3) });
    if (r.ok) return { state: 'up', text: await r.text() };
    return { state: [401, 403, 429].includes(r.status) ? 'refused' : 'down' };
  } catch { return { state: 'down' }; }
}

export async function check(env) {
  for (const p of PLACES.filter(p => p.check !== false)) {
    const rules = await look(p.rules);
    const submit = p.submit.split('#')[0] === p.rules ? rules : await look(p.submit);
    const down = submit.state === 'down', missing = rules.state === 'up' && p.expect && !rules.text.includes(p.expect);
    await env.DB.prepare(`INSERT INTO places (id, fails, miss, day, note) VALUES (?1, ?2, ?3, ?4, ?5)
      ON CONFLICT(id) DO UPDATE SET fails = CASE WHEN ?2 THEN fails + 1 ELSE 0 END, miss = CASE WHEN ?3 THEN miss + 1 ELSE 0 END, day = ?4, note = ?5`)
      .bind(p.id, down ? 1 : 0, missing ? 1 : 0, kst(), `form ${submit.state}, conditions ${rules.state}`).run();
  }
}

async function hit(req, env) {
  if (/bot|crawl|spider|headless|preview/i.test(req.headers.get('user-agent') || '')) return;
  const raw = await req.text();
  if (raw.length > 300) return;
  let b; try { b = JSON.parse(raw); } catch { return; }
  if (!EVENTS.has(b.e)) return;
  let detail = '';
  if (ids.has(b.p)) detail = b.p;
  else if (typeof b.r === 'string' && /^[a-z0-9.-]{1,60}$/i.test(b.r)) detail = b.r.toLowerCase();
  await env.DB.prepare('INSERT INTO hits (day, event, detail, n) VALUES (?, ?, ?, 1) ON CONFLICT(day, event, detail) DO UPDATE SET n = n + 1').bind(kst(), b.e, detail).run();
}

const CSP = "default-src 'none'; script-src 'self'; style-src 'self' https://cdn.jsdelivr.net; font-src https://cdn.jsdelivr.net; img-src 'self' data:; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";
const send = (body, type, age = 300, more = {}) => new Response(body, { headers: { 'content-type': type, 'cache-control': `public, max-age=${age}`, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', ...more } });

export default {
  async fetch(req, env, ctx) {
    const { pathname } = new URL(req.url);
    if (req.method === 'POST' && pathname === '/hit') { await hit(req, env).catch(() => {}); return new Response(null, { status: 204 }); }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 });
    switch (pathname) {
      case '/': return send(page(await states(env)), 'text/html; charset=utf-8', 60, { 'content-security-policy': CSP });
      case '/zip': return send(zipPage(), 'text/html; charset=utf-8', 300, { 'content-security-policy': CSP });
      case '/count.js': return send(count, 'text/javascript; charset=utf-8');
      case '/style.css': return send(css, 'text/css; charset=utf-8');
      case '/app.js': return send(app, 'text/javascript; charset=utf-8');
      case '/keep.js': return send(keep, 'text/javascript; charset=utf-8');
      case '/icon.svg': return send(icon, 'image/svg+xml', 86400);
      case '/og.png': return send(og, 'image/png', 86400);
      case '/places.json': return send(JSON.stringify(placesJson(await states(env), Date.now()), null, 1), 'application/json; charset=utf-8', 300, { 'access-control-allow-origin': '*' });
      case '/llms.txt': return send(llms(await states(env), Date.now()), 'text/plain; charset=utf-8');
      case '/robots.txt': return send(`User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`, 'text/plain; charset=utf-8');
      case '/sitemap.xml': return send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${ORIGIN}/</loc></url><url><loc>${ORIGIN}/zip</loc></url></urlset>\n`, 'application/xml');
      case `/${INDEXNOW}.txt`: return send(INDEXNOW, 'text/plain');
      default: return new Response('없는 주소예요.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  },
  scheduled: (_, env, ctx) => ctx.waitUntil(check(env)),
};
