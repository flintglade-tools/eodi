// Opens the built site in Chrome with a made-up Disquiet export and checks what a maker would see.
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve, db } from './serve.mjs';
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eodi-')), src = path.join(dir, 'export'), shots = process.argv[2] || dir;
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const w = (n, d) => { const f = path.join(src, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); };
const story = '퇴근하면 냉장고에 뭐가 있었는지 늘 잊어버려서 만들었어요. 영수증 사진을 찍으면 재료와 유통기한을 적어 두고, 사흘 안에 먹어야 할 것을 아침마다 알려 줘요.\r\n\r\n- 영수증 한 장에 5초\r\n- 가족과 함께 쓰기\r\n\r\n**무료**로 쓸 수 있어요. 남은 재료로 만들 수 있는 요리도 세 가지씩 골라 줘요. 처음에는 저 혼자 쓰려고 엑셀로 적던 목록이었는데, 같이 사는 동생이 자꾸 물어봐서 앱으로 옮겼어요. 알림 시간은 바꿀 수 있고, 유통기한이 지난 재료는 색으로 구분돼요. 다음 달에는 장보기 목록을 붙일 생각이에요. 써 보시고 불편한 점을 알려 주시면 빠르게 고칠게요. 특히 영수증 글씨가 흐릴 때 어떻게 되는지 궁금해요. 마트마다 영수증 모양이 달라서 아직 못 읽는 것이 있어요. 읽지 못한 영수증은 사진을 보내 주시면 하나씩 고쳐 나갈게요. 고맙습니다.';
w('README.txt', '내보내기');
w('profile.json', JSON.stringify({ account: { email: 'secret@example.com' }, profile: { name: '김메이커', bio: '퇴근하고 만들어요', phone_number: '010-1234-5678', resume: 'files/resume.pdf' }, social_links: [{ platform: 'GitHub', url: 'https://github.com/example' }, { url: 'javascript:alert(1)' }] }));
w('files/resume.pdf', 'RESUME');
w('products.json', JSON.stringify([
  { name: '반려된 앱', slug: 'two', status: 'disapproved', description: 'REJECTED' },
  { name: '냉장고 수첩', slug: 'one', tagline: '영수증만 찍으면 유통기한을 챙겨 주는 앱', description: story, url: 'https://example.com', status: 'approved', thumbnail: 'products/one/t.png', gallery: ['products/one/gallery/01.png'] }]));
w('products/one/t.png', png); w('products/one/gallery/01.png', png);
w('posts/2026-12-24-9024.md', "---\nstatus: published\nvisibility: public\npublished_at: '2026-12-24T00:55:58+09:00'\nurl: https://disquiet.io/posts/x\nproduct: 냉장고 수첩\nbody_format: markdown\nupvotes: 0\ncomments: 0\n---\n\n첫 문장이에요.\n\n둘째 문단과 ![그림](https://img.example.com/a.png)\n");
w('posts/2026-12-24-9024/01.png', png);
w('posts/draft.md', "---\nstatus: draft\nvisibility: public\npublished_at:\nbody_format: markdown\n---\n\nDRAFTBODY\n");
w('posts/private.md', "---\nstatus: published\nvisibility: private\npublished_at: '2025-01-01T00:00:00+09:00'\nbody_format: markdown\n---\nPRIVATEBODY");
w('posts/html.md', "---\nstatus: published\nvisibility: public\npublished_at: '2021-05-06T00:00:00+09:00'\nbody_format: html\n---\n<p onclick=\"x()\">옛 <b>HTML</b></p><script>alert(1)</script>");
w('posts/unknown.md', 'UNKNOWNBODY');
w('articles/a.html', '<!doctype html><html><head><title>아티클</title></head><body><h1>아티클 제목</h1><p>발행일 2025-06-07</p><p>ARTICLEBODY</p><img src="a/pic.png"></body></html>');
w('articles/a/pic.png', png);
w('articles/m.html', '<html><body><h1>멤버글</h1><p>그룹 멤버 전용 · 2025-06-07</p><p>MEMBERBODY</p></body></html>');
execFileSync('zip', ['-qr', '../plain.zip', '.'], { cwd: src }); execFileSync('zip', ['-qr', 'nested.zip', 'export'], { cwd: dir });
fs.writeFileSync(path.join(dir, 'broken.zip'), 'nope');

const server = await serve(), url = `http://127.0.0.1:${server.address().port}/`;
const b = await puppeteer.launch({ executablePath: chrome, headless: true });
const p = await b.newPage(), errors = [];
p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
await p.setViewport({ width: 1280, height: 800 });
await p.goto(url, { waitUntil: 'networkidle0' });
await p.screenshot({ path: path.join(shots, 'desk-empty.png') });
const val = s => p.$eval(s, e => e.value ?? e.textContent), txt = s => p.$eval(s, e => e.textContent);
const upload = async f => { await (await p.$('#zip')).uploadFile(path.join(dir, f)); await new Promise(r => setTimeout(r, 700)); };

await upload('broken.zip'); assert.match(await txt('#zip-note'), /아닌 것 같아요/);
await upload('nested.zip'); assert.match(await txt('#zip-note'), /제품 2개, 글 7개/);
await upload('plain.zip'); assert.match(await txt('#zip-note'), /제품 2개, 글 7개/);
assert.equal(await val('#f-name'), '냉장고 수첩'); assert.equal(await val('#f-maker'), '김메이커');
assert.ok(!/\*\*/.test(await val('#f-story')) && /^- 가족과 함께 쓰기$/m.test(await val('#f-story')), 'bold marks gone, lists kept');
assert.equal(await val('#sidedock-1'), '영수증만 찍으면 유통기한을 챙겨 주는 앱');
assert.equal(await val('#geeknews-0'), '냉장고 수첩 - 영수증만 찍으면 유통기한을 챙겨 주는 앱');
const over = '#cheotseon .fit[data-i="3"]';
await p.$eval('#cheotseon', d => (d.open = true));
assert.match(await txt(over + ' .count'), /넘어요/); assert.equal(await p.$eval(over + ' [data-do=copy]', e => e.disabled), true);
await (await p.$('#cheotseon')).screenshot({ path: path.join(shots, 'card-over.png') });
await p.click(over + ' [data-do=trim]');
const fitted = await val('#cheotseon-3'); assert.ok(fitted.length <= 400 && /[.]$/.test(fitted), fitted); assert.equal(await p.$eval(over + ' [data-do=copy]', e => e.disabled), false);
await p.click('#sidedock [data-do=done]'); assert.match(await txt('#progress'), /13곳 중 1곳/);
await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(shots, 'desk-full.png') });
await p.click('input[name=made][value=no]'); assert.equal(await p.$eval('.group[data-group=ai]', e => e.hidden), true); assert.match(await txt('#progress'), /10곳 중 1곳/);
await p.reload({ waitUntil: 'networkidle0' }); assert.equal(await val('#f-name'), '냉장고 수첩'); assert.equal((await val('#cheotseon-3')), fitted); await p.click('input[name=made][value=yes]');

await upload('plain.zip');
assert.match(await txt('#keep-sum'), /9개 중 4개를 골랐어요. 글 속 사진 1장/);
await (await p.$('#keep')).screenshot({ path: path.join(shots, 'keep.png') });
const cdp = await p.createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir });
await p.click('#save'); await p.waitForFunction(() => /저장했어요/.test(document.querySelector('#save-note').textContent)); let saved; for (let i = 0; i < 50 && !saved; i++) { await new Promise(r => setTimeout(r, 200)); saved = fs.readdirSync(dir).find(f => f.normalize('NFC').startsWith('디스콰이엇') && f.endsWith('.html')); }
const html = fs.readFileSync(path.join(dir, saved), 'utf8');
assert.ok(!/secret@example|010-1234|resume|DRAFTBODY|PRIVATEBODY|MEMBERBODY|UNKNOWNBODY|REJECTED|<script|onclick|javascript:/i.test(html), 'nothing private or active');
assert.ok(/첫 문장이에요/.test(html) && /ARTICLEBODY/.test(html) && /옛 <b>HTML/.test(html) && /<strong>무료/.test(html));
assert.equal((html.match(/src="data:image\/png/g) || []).length, 4, 'two product pictures, one attachment, one article picture');
await p.goto('file://' + path.join(dir, saved)); await p.screenshot({ path: path.join(shots, 'saved.png') });

for (const [name, width] of [['phone', 390], ['small', 320]]) {
  await p.setViewport({ width, height: 844, isMobile: true, hasTouch: true }); await p.goto(url, { waitUntil: 'networkidle0' });
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ' fits');
  await p.screenshot({ path: path.join(shots, name + '.png'), fullPage: name === 'phone' });
}
await p.goto(url + 'zip', { waitUntil: 'networkidle0' }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.screenshot({ path: path.join(shots, 'zip-phone.png'), fullPage: true });
await p.setViewport({ width: 1280, height: 800 }); await p.reload({ waitUntil: 'networkidle0' }); await p.screenshot({ path: path.join(shots, 'zip.png') });
// counting: a script's visit is not counted, a person's is
assert.equal(db.prepare('SELECT count(*) c FROM hits').get().c, 0);
await fetch(url + 'hit', { method: 'POST', body: JSON.stringify({ e: 'visit', r: 'threads.net' }), headers: { 'user-agent': 'Mozilla/5.0' } });
await fetch(url + 'hit', { method: 'POST', body: JSON.stringify({ e: 'x' }), headers: { 'user-agent': 'Mozilla/5.0' } });
assert.deepEqual({ ...db.prepare('SELECT event, detail, n FROM hits').get() }, { event: 'visit', detail: 'threads.net', n: 1 });
assert.deepEqual(errors.filter(e => !/img\.example\.com|ERR_NAME/.test(e)), []);
await b.close(); server.close(); if (shots !== dir) console.log('screenshots in', shots);
fs.rmSync(dir, { recursive: true }); console.log('all passed');
