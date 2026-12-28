// Counts visits by day. No identifiers leave the browser: only an event name, and the site the visitor came from.
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('eodi-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('eodi-' + k, JSON.stringify(v)); } catch {} },
};
if (location.hash === '#own') store.set('own', true);
export const hit = (e, more = {}) => { if (!store.get('own') && !navigator.webdriver) navigator.sendBeacon('/hit', JSON.stringify({ e, ...more })); };

let from = '';
try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) from = h; } catch {}
from = new URLSearchParams(location.search).get('from') || from;
const count = () => {
  const today = new Date().toDateString(), last = store.get('seen', '');
  if (!last) hit('new', { r: from });
  if (last !== today) { hit('visit', { r: from }); store.set('seen', today); }
  hit(location.pathname === '/' ? 'view' : 'read');
};
// A tab opened in the background counts once somebody looks at it.
setTimeout(() => {
  if (!document.hidden) return count();
  document.addEventListener('visibilitychange', count, { once: true });
}, 2500);
