// Reads a Disquiet export (.zip) in the browser. Nothing is sent anywhere.
const u16 = (v, o) => v.getUint16(o, true), u32 = (v, o) => v.getUint32(o, true);

export async function openZip(blob) {
  const tail = new DataView(await blob.slice(Math.max(0, blob.size - 65557)).arrayBuffer());
  let e = tail.byteLength - 22;
  while (e >= 0 && u32(tail, e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  const count = u16(tail, e + 10), size = u32(tail, e + 12), start = u32(tail, e + 16);
  if (start === 0xffffffff || count === 0xffff) throw new Error('zip64');
  const dir = new DataView(await blob.slice(start, start + size).arrayBuffer());
  const files = new Map(), dec = new TextDecoder();
  for (let p = 0, i = 0; i < count && u32(dir, p) === 0x02014b50; i++) {
    const method = u16(dir, p + 10), csize = u32(dir, p + 20), nlen = u16(dir, p + 28), at = u32(dir, p + 42);
    const name = dec.decode(new Uint8Array(dir.buffer, p + 46, nlen)).normalize('NFC').replaceAll('\\', '/');
    if (!name.endsWith('/') && !name.startsWith('__MACOSX/')) files.set(name, { method, csize, at });
    p += 46 + nlen + u16(dir, p + 30) + u16(dir, p + 32);
  }
  // Some tools wrap everything in one folder; read from where products.json or profile.json sits.
  const key = [...files.keys()].filter(n => /(^|\/)(products|profile)\.json$/.test(n)).sort((a, b) => a.length - b.length)[0];
  const root = key ? key.replace(/[^/]+$/, '') : '';
  const bytes = async name => {
    const f = files.get(root + name);
    if (!f) return null;
    const head = new DataView(await blob.slice(f.at, f.at + 30).arrayBuffer());
    const from = f.at + 30 + u16(head, 26) + u16(head, 28);
    const raw = blob.slice(from, from + f.csize);
    return f.method === 8 ? new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob() : raw;
  };
  return {
    names: [...files.keys()].filter(n => n.startsWith(root)).map(n => n.slice(root.length)),
    has: name => files.has(root + name),
    blob: bytes,
    text: async name => { const b = await bytes(name); return b ? (await b.text()).replace(/^\uFEFF/, '') : ''; },
  };
}

const unquote = v => /^(['"]).*\1$/.test(v) ? v.slice(1, -1) : v;

export function frontMatter(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([\w가-힣 _-]+):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1].trim()] = unquote(kv[2].trim());
  }
  return { meta, body: raw.slice(m[0].length) };
}

const PICTURE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const plain = md => md.replace(/```[\s\S]*?```/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/^\s{0,3}(#{1,6}|>)\s+/gm, '').replace(/^\s{0,3}[*+]\s+/gm, '- ').replace(/(\*\*|__|`|~~)/g, '');

export const toPlain = md => plain(md.replace(/\r\n/g, '\n')).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

// Everything in the export, with `open: true` only on what was public on the site.
export async function readExport(blob) {
  const zip = await openZip(blob);
  const json = async n => { try { return JSON.parse(await zip.text(n)); } catch { return null; } };
  const profile = (await json('profile.json')) || {}, raw = await json('products.json');
  const products = (Array.isArray(raw) ? raw : []).map(p => ({
    kind: 'product', title: p.name || '', tagline: p.tagline || '', url: /^https?:\/\//.test(p.url || '') ? p.url : '',
    body: (p.description || '').replace(/\r\n/g, '\n'), format: 'markdown', dir: '',
    pictures: [p.thumbnail, ...(p.gallery || [])].map(v => typeof v === 'string' ? v : v?.file || v?.path).filter(Boolean).map(n => n.normalize('NFC')).filter(n => zip.has(n) && PICTURE.test(n)),
    open: p.status === 'approved', why: p.status === 'approved' ? '' : '승인되지 않은 제품',
  }));
  const posts = [];
  for (const name of zip.names.filter(n => /^posts\/[^/]+\.(md|markdown)$/i.test(n))) {
    const { meta, body } = frontMatter(await zip.text(name));
    const draft = meta.status && meta.status !== 'published', hidden = meta.visibility && meta.visibility !== 'public';
    const known = meta.status === 'published' && !hidden;
    const dir = name.replace(/\.[^.]+$/, '') + '/';
    const first = toPlain(body).split('\n').find(l => l.trim()) || '제목 없는 글';
    posts.push({
      kind: 'post', title: meta.title || (first.length > 60 ? first.slice(0, 60) + '…' : first), named: !!meta.title,
      date: (meta.published_at || meta.created_at || '').slice(0, 10), product: meta.product || '',
      body, format: meta.body_format === 'html' ? 'html' : 'markdown', dir: 'posts/',
      pictures: zip.names.filter(n => n.startsWith(dir) && PICTURE.test(n)).sort(),
      open: known, why: draft ? '임시저장' : hidden ? '비공개' : known ? '' : '공개 여부를 알 수 없음',
    });
  }
  for (const name of zip.names.filter(n => /^articles\/[^/]+\.html?$/i.test(n))) {
    const html = await zip.text(name);
    const pick = re => (re.exec(html)?.[1] || '').replace(/<[^>]+>/g, '').trim();
    const intro = html.replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').slice(0, 400);
    const closed = /멤버\s*전용|비공개|임시\s*저장|초안/.exec(intro)?.[0] || '';
    posts.push({
      kind: 'article', title: pick(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || pick(/<title[^>]*>([\s\S]*?)<\/title>/i) || '제목 없는 글', named: true,
      date: /\d{4}-\d{2}-\d{2}/.exec(intro)?.[0] || '', product: '',
      body: (/<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] || html).replace(/<h1[^>]*>[\s\S]*?<\/h1>/i, ''),
      format: 'html', dir: 'articles/', pictures: [], open: !closed, why: closed,
    });
  }
  posts.sort((a, b) => b.date.localeCompare(a.date));
  return { zip, profile, products, posts };
}
