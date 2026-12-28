import { PLACES } from './places.mjs';
import { fill, trimTo } from './fit.mjs';
import { readExport, toPlain } from './zip.mjs';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('eodi-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('eodi-' + k, JSON.stringify(v)); } catch {} },
};
if (location.hash === '#own') store.set('own', true);
const hit = (e, more = {}) => { if (!store.get('own') && !navigator.webdriver) navigator.sendBeacon('/hit', JSON.stringify({ e, ...more })); };

const form = $('#mine'), KEYS = ['name', 'url', 'tagline', 'story', 'maker', 'ai', 'en1', 'en2'];
let edits = store.get('edits', {});
const done = new Set(store.get('done', []));
const answers = () => Object.fromEntries(KEYS.map(k => [k, form.elements[k].value.trim()]));
const byAI = () => form.elements.made.value === 'yes';
const grow = t => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 320) + 'px'; };

function showField(box, place, i) {
  const f = place.fields[i], t = $('textarea', box), n = t.value.length, over = f.max && n > f.max;
  $('.count', box).textContent = f.max ? (n ? `${n} / ${f.max}자${over ? `, ${n - f.max}자 넘어요` : ''}` : `${f.max}자까지`) : n ? `${n}자` : '';
  box.classList.toggle('over', !!over);
  $('[data-do=trim]', box).hidden = !over;
  $('[data-do=copy]', box).disabled = !n || !!over;
  grow(t);
}

function show() {
  const a = answers();
  for (const p of PLACES) for (const box of $$('.fit', document.getElementById(p.id))) {
    const i = +box.dataset.i, t = $('textarea', box);
    if (document.activeElement !== t) t.value = edits[`${p.id}.${i}`] ?? fill(p.fields[i].k, a);
    showField(box, p, i);
  }
  const ai = byAI();
  $('#ai-box').hidden = !ai;
  $('.group[data-group=ai]').hidden = !ai;
  for (const p of PLACES) {
    const el = document.getElementById(p.id), on = done.has(p.id);
    el.classList.toggle('done', on);
    const b = $('[data-do=done]', el);
    b.setAttribute('aria-pressed', on); b.textContent = on ? '완료 표시 지우기' : '올렸어요';
  }
  const open = PLACES.filter(p => ai || p.group !== 'ai');
  $('#progress').textContent = done.size ? `${open.length}곳 중 ${open.filter(p => done.has(p.id)).length}곳에 올렸어요.` : '';
}
const save = () => store.set('mine', { ...answers(), made: form.elements.made.value });

form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('input', () => { save(); show(); });
$('#clear').addEventListener('click', () => {
  if (!confirm('적은 내용과 완료 표시를 모두 지울까요?')) return;
  form.reset(); edits = {}; done.clear(); store.set('edits', {}); store.set('done', []); save(); show();
});

$('#places').addEventListener('input', e => {
  const box = e.target.closest('.fit'); if (!box) return;
  const p = PLACES.find(p => p.id === box.closest('.card').id), i = +box.dataset.i, key = `${p.id}.${i}`;
  if (e.target.value.trim() && e.target.value !== fill(p.fields[i].k, answers())) edits[key] = e.target.value; else delete edits[key];
  store.set('edits', edits); showField(box, p, i);
});
$('#places').addEventListener('toggle', e => { if (e.target.open) $$('textarea', e.target).forEach(grow); }, true);
$('#places').addEventListener('click', async e => {
  const link = e.target.closest('[data-go]'); if (link) return hit('go', { p: link.dataset.go });
  const b = e.target.closest('[data-do]'); if (!b) return;
  const p = PLACES.find(p => p.id === b.closest('.card').id), box = b.closest('.fit'), t = box && $('textarea', box);
  if (b.dataset.do === 'copy') {
    try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
    b.textContent = '복사했어요'; setTimeout(() => (b.textContent = '복사'), 1600);
    hit('copy', { p: p.id });
  } else if (b.dataset.do === 'trim') {
    const i = +box.dataset.i;
    t.value = edits[`${p.id}.${i}`] = trimTo(t.value, p.fields[i].max);
    store.set('edits', edits); showField(box, p, i); t.focus();
  } else if (b.dataset.do === 'done') {
    if (done.has(p.id)) done.delete(p.id); else { done.add(p.id); hit('done', { p: p.id }); }
    store.set('done', [...done]); show();
  }
});

// The export
let box = null;
const note = $('#zip-note');
const pickProduct = i => {
  const p = box.products[i]; if (!p) return;
  form.elements.name.value = p.title; form.elements.url.value = p.url; form.elements.tagline.value = p.tagline; form.elements.story.value = toPlain(p.body);
  if (!form.elements.maker.value) form.elements.maker.value = box.profile.profile?.name || '';
  edits = {}; store.set('edits', edits); save(); show();
};
$('#pick').addEventListener('change', e => { e.stopPropagation(); pickProduct(+e.target.value); });

$('#zip').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  note.textContent = '여는 중이에요.';
  try { box = await readExport(file); if (!box.products.length && !box.posts.length) throw new Error('empty'); }
  catch { box = null; note.textContent = '디스콰이엇에서 받은 ZIP이 아닌 것 같아요. 압축을 풀지 않은 파일을 골라 주세요.'; hit('zipfail'); e.target.value = ''; return; }
  e.target.value = '';
  hit('zip');
  note.textContent = `제품 ${box.products.length}개, 글 ${box.posts.length}개를 찾았어요.`;
  $('#pick').replaceChildren(...box.products.map((p, i) => new Option(p.title, i)));
  $('#pick-box').hidden = box.products.length < 2;
  const first = Math.max(0, box.products.findIndex(p => p.open));
  $('#pick').value = first; pickProduct(first);
  list();
});

const all = () => [...box.products, ...box.posts];
const chosen = () => { const on = new Set($$('#keep-list input:checked').map(i => +i.value)); return all().filter((_, i) => on.has(i)); };
async function sum() {
  const { countRemote } = await import('/keep.js');
  const c = chosen(), n = countRemote(c);
  $('#keep-sum').textContent = `${all().length}개 중 ${c.length}개를 골랐어요.${n ? ` 글 속 사진 ${n}장은 디스콰이엇 서버에 있어요.` : ''}`;
  $('#save').disabled = !c.length;
}
function list() {
  $('#keep-empty').hidden = true; $('#keep-full').hidden = false;
  $('#keep-list').replaceChildren(...all().map((item, i) => {
    const l = document.createElement('label'), c = document.createElement('input'), t = document.createElement('span'), m = document.createElement('small');
    c.type = 'checkbox'; c.value = i; c.checked = item.open;
    t.textContent = item.title; m.textContent = [item.kind === 'product' ? '제품' : item.date, item.why].filter(Boolean).join(', ');
    l.append(c, t, m); return l;
  }));
  sum();
}
$('#keep-list').addEventListener('change', sum);
$('#save').addEventListener('click', async () => {
  const out = $('#save-note'); out.textContent = '묶는 중이에요.';
  try {
    const { buildPage } = await import('/keep.js'), c = chosen();
    const html = await buildPage({ ...box, products: c.filter(x => x.kind === 'product'), posts: c.filter(x => x.kind !== 'product') });
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.href = url; a.download = '디스콰이엇-기록.html'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60e3);
    out.textContent = '저장했어요. 다운로드 폴더의 ‘디스콰이엇-기록.html’을 열어 보세요.'; hit('save');
  } catch { out.textContent = '저장하지 못했어요. 글을 조금 줄여서 다시 해 보세요.'; }
});

// Start
const saved = store.get('mine', {});
for (const k of KEYS) if (saved[k]) form.elements[k].value = saved[k];
if (saved.made) form.elements.made.value = saved.made;
if (saved.en1 || saved.en2) $('.more').open = true;
show();
const openHash = () => { const el = document.getElementById(location.hash.slice(1)); if (el?.matches('details')) el.open = true; };
addEventListener('hashchange', openHash); openHash();

let from = '';
try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) from = h; } catch {}
from = new URLSearchParams(location.search).get('from') || from;
setTimeout(() => {
  if (document.hidden) return;
  const today = new Date().toDateString(), last = store.get('seen', '');
  if (!last) hit('new', { r: from });
  if (last !== today) { hit('visit', { r: from }); store.set('seen', today); }
  hit('view');
}, 2500);
