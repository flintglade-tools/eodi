// Turns the chosen parts of an export into one self-contained web page.
import DOMPurify from 'dompurify';
import { marked } from 'marked';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml' };

const dataUrl = (blob, name) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result); r.onerror = no;
  r.readAsDataURL(new Blob([blob], { type: TYPES[name.split('.').pop().toLowerCase()] || 'application/octet-stream' }));
});

const resolve = (dir, src) => {
  const out = [];
  let path; try { path = decodeURIComponent(src); } catch { path = src; }
  for (const part of (dir + path.split(/[?#]/)[0]).split('/')) { if (part === '..') out.pop(); else if (part && part !== '.') out.push(part); }
  return out.join('/').normalize('NFC');
};

async function bodyHtml(item, zip) {
  const html = item.format === 'html' ? item.body : marked.parse(item.body, { gfm: true, breaks: true });
  const frag = DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true, FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'video', 'audio', 'source'], FORBID_ATTR: ['style', 'class', 'id', 'srcset'] });
  const used = new Set();
  for (const img of frag.querySelectorAll('img')) {
    const src = img.getAttribute('src') || '';
    if (/^https?:/i.test(src)) continue;
    if (src.startsWith('data:')) continue;
    const name = [resolve(item.dir, src), resolve('', src)].find(n => zip.has(n));
    if (name) { used.add(name); img.setAttribute('src', await dataUrl(await zip.blob(name), name)); } else img.remove();
  }
  const box = document.createElement('div');
  box.append(frag);
  let extra = '';
  // Attachments the text does not show by name. They may repeat a remote picture, but they are the copy that survives.
  for (const n of item.pictures) if (!used.has(n)) extra += `<img src="${await dataUrl(await zip.blob(n), n)}" alt="">`;
  return box.innerHTML + extra;
}

export function countRemote(items) {
  const urls = new Set();
  for (const i of items) {
    for (const m of i.body.matchAll(/!\[[^\]]*\]\(\s*<?(https?:[^)\s>]+)/g)) urls.add(m[1]);
    for (const m of i.body.matchAll(/<img[^>]+src=["'](https?:[^"']+)/gi)) urls.add(m[1]);
  }
  return urls.size;
}

export async function buildPage({ zip, profile, products, posts }) {
  const who = profile.profile?.name || '', bio = profile.profile?.bio || '';
  const links = (profile.social_links || []).map(l => typeof l === 'string' ? { url: l } : l).filter(l => /^https?:\/\//.test(l.url || ''));
  const parts = [];
  if (products.length) {
    parts.push('<section><h2>만든 것</h2>');
    for (const p of products) {
      const html = await bodyHtml(p, zip);
      parts.push(`<article><h3>${p.url ? `<a href="${esc(p.url)}">${esc(p.title)}</a>` : esc(p.title)}</h3>${p.tagline ? `<p class="sub">${esc(p.tagline)}</p>` : ''}${html}</article>`);
    }
    parts.push('</section>');
  }
  if (posts.length) {
    parts.push('<section><h2>글</h2>');
    if (posts.length > 5) parts.push(`<ul class="toc">${posts.map((p, i) => `<li><a href="#p${i + 1}">${esc(p.title)}</a> <time>${esc(p.date)}</time></li>`).join('')}</ul>`);
    for (const [i, p] of posts.entries()) {
      const html = await bodyHtml(p, zip);
      parts.push(`<article id="p${i + 1}">${p.named ? `<h3>${esc(p.title)}</h3>` : ''}<p class="sub"><time>${esc(p.date)}</time>${p.product ? ` ${esc(p.product)}` : ''}</p>${html}</article>`);
    }
    parts.push('</section>');
  }
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(who ? `${who}의 기록` : '만든 것과 쓴 글')}</title>
<style>
body{margin:0;background:#fbfaf8;color:#231f1d;font:17px/1.75 Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}
main{max-width:42rem;margin:0 auto;padding:4rem 1.25rem 6rem}h1,h2,h3{line-height:1.3;margin:0}h1{font-size:2rem}h2{font-size:1.4rem;margin-top:4rem;padding-bottom:.6rem;border-bottom:1px solid #d9d4cf}
article{padding:2.5rem 0;border-bottom:1px solid #e6e1dc}h3{font-size:1.25rem}.sub,time{color:#6d6560;font-size:.95rem}img{max-width:100%;height:auto;border-radius:6px;margin:.75rem 0}
pre{overflow:auto;background:#f0ece8;padding:1rem;border-radius:6px;font-size:.9rem}blockquote{margin:1rem 0;padding-left:1rem;border-left:2px solid #cfc8c2;color:#4d4641}a{color:#9d3a26}.toc{padding-left:1.2rem}
</style></head><body><main><header><h1>${esc(who || '만든 것과 쓴 글')}</h1>${bio ? `<p>${esc(bio)}</p>` : ''}${links.length ? `<p>${links.map(l => `<a href="${esc(l.url)}">${esc(l.platform || l.label || l.name || new URL(l.url).hostname)}</a>`).join(', ')}</p>` : ''}</header>
${parts.join('\n')}
</main></body></html>`;
}
