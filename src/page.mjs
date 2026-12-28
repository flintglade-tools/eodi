import { GROUPS, PLACES, CLOSED } from './places.mjs';

export const ORIGIN = 'https://eodi.flintglade-tools.workers.dev';
const CLOSES = Date.parse('2027-02-01T00:00:00+09:00');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const live = (list, now) => (list || []).filter(x => !x.until || now < Date.parse(x.until + 'T24:00:00+09:00')).map(x => x.t || x);
export const isClosed = now => now >= CLOSES;

const warning = s => s?.fails >= 2 ? '지금 접속이 안 돼요. 올리기 전에 열어 보세요.' : s?.miss >= 2 ? '조건이 바뀐 것 같아요. 조건 원문을 확인하세요.' : '';

const card = (p, state, now, open) => `
<details class="card" id="${p.id}" data-group="${p.group}"${open ? ' open' : ''}>
  <summary><span class="card-head"><span class="card-name">${esc(p.name)}</span><span class="stamp" aria-hidden="true">등록 완료</span></span>
    <span class="what">${esc(p.what)}</span>
    <span class="tags">${live(p.tags, now).map(t => `<span>${esc(t)}</span>`).join('')}</span></summary>
  <div class="card-body">
    ${warning(state) ? `<p class="warn">${warning(state)}</p>` : ''}
    <ul class="notes">${live(p.notes, now).map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    <div class="fields">${p.fields.map((f, i) => `
      <div class="fit" data-i="${i}"><label for="${p.id}-${i}">${esc(f.label)}</label><span class="count">${f.max ? `${f.max}자까지` : ''}</span>
        <textarea id="${p.id}-${i}" rows="1" spellcheck="false"></textarea>
        <button type="button" class="small" data-do="copy" disabled>복사</button><button type="button" class="small" data-do="trim" hidden>글자 수에 맞춰 줄이기</button></div>`).join('')}
    </div>
    <div class="card-foot"><a class="button primary" href="${p.submit}" target="_blank" rel="noopener" data-go="${p.id}" aria-label="${esc(p.name)} 등록 화면 열기">등록 화면 열기</a>
      <button type="button" class="button" data-do="done" aria-pressed="false">올렸어요</button>
      <a class="quiet" href="${p.rules}" target="_blank" rel="noopener">조건 원문 보기</a></div>
  </div>
</details>`;

export function page(states = {}, now = Date.now()) {
  const closed = isClosed(now);
  const n = PLACES.length;
  const title = closed ? `디스콰이엇 다음, 제품 올릴 곳 ${n}곳 | 어디올리지` : `디스콰이엇 종료, 제품 옮길 곳 ${n}곳 | 어디올리지`;
  const desc = `디스콰이엇은 2027년 1월 31일에 문을 닫${closed ? '았어요' : '아요'}. 긱뉴스, 사이드독, 첫선처럼 지금 제품을 올릴 수 있는 ${n}곳의 조건을 보고, 한 번 적은 소개를 곳마다 글자 수에 맞춰 복사하세요.`;
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${ORIGIN}/">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="어디올리지">
<meta property="og:title" content="디스콰이엇 다음, 어디에 올리지?"><meta property="og:description" content="${desc}"><meta property="og:url" content="${ORIGIN}/"><meta property="og:image" content="${ORIGIN}/og.png">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#f7f4f1">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', name: '한국어로 제품을 올릴 수 있는 곳', itemListElement: PLACES.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${ORIGIN}/#${p.id}` })) })}</script>
</head>
<body>
<header class="bar"><div class="container bar-in"><a class="mark" href="/">어디올리지</a><nav><a href="#places">올릴 곳</a><a href="#keep">디스콰이엇 글 보관</a></nav></div></header>
<main class="container">
  <div class="intro"><h1>디스콰이엇 다음, 어디에 올리지?</h1>
    <p class="lead">디스콰이엇은 2027년 1월 31일에 문을 닫${closed ? '았어요' : '아요'}. 제품 소개를 한 번 적으면 다른 ${n}곳의 등록 칸에 맞게 나눠 드려요.</p></div>
  <div class="work">
    <form class="sheet" id="mine" autocomplete="off">
      <h2>내 제품</h2>
      <div class="zip"><label class="button" for="zip">디스콰이엇 ZIP 열기</label><input class="visually-hidden" type="file" id="zip" accept=".zip,application/zip">
        <p class="hint" id="zip-note" role="status">파일은 이 기기 안에서만 열려요. <a href="#keep">ZIP 받는 법</a></p></div>
      <div class="field" id="pick-box" hidden><label for="pick">불러온 제품</label><select id="pick"></select></div>
      <div class="field"><label for="f-name">제품 이름</label><input id="f-name" name="name" type="text"></div>
      <div class="field"><label for="f-url">주소</label><input id="f-url" name="url" type="url" inputmode="url" placeholder="https://"></div>
      <div class="field"><label for="f-tagline">한 줄 소개</label><input id="f-tagline" name="tagline" type="text"></div>
      <div class="field"><label for="f-story">소개 글</label><textarea id="f-story" name="story" rows="7"></textarea></div>
      <div class="field"><label for="f-maker">만든 사람</label><input id="f-maker" name="maker" type="text"></div>
      <fieldset class="field"><legend>AI로 만들었나요?</legend><div class="groove"><label><input type="radio" name="made" value="yes" checked><span>네</span></label><label><input type="radio" name="made" value="no"><span>아니요</span></label></div></fieldset>
      <div class="field" id="ai-box"><label for="f-ai">사용한 AI</label><input id="f-ai" name="ai" type="text"></div>
      <details class="more"><summary>영어 소개도 적기</summary>
        <div class="field"><label for="f-en1">영어 한 줄 소개</label><input id="f-en1" name="en1" type="text" lang="en"></div>
        <div class="field"><label for="f-en2">영어 설명</label><textarea id="f-en2" name="en2" rows="4" lang="en"></textarea></div></details>
      <button type="button" class="quiet" id="clear">모두 지우기</button>
    </form>
    <div class="places" id="places">
      <div class="places-top"><h2>지금 올릴 수 있는 곳</h2><p class="hint" id="progress" role="status"></p></div>
      ${GROUPS.map(g => `<section class="group" data-group="${g.id}"><h3>${esc(g.title)}</h3>${PLACES.filter(p => p.group === g.id).map(p => card(p, states[p.id], now, p.id === 'sidedock')).join('')}</section>`).join('')}
      <p class="hint shut">지금은 올릴 수 없는 곳: ${CLOSED.map(c => `${esc(c.name)}(${esc(c.why)})`).join(', ')}</p>
    </div>
  </div>
  <section class="keep" id="keep">
    <div class="keep-text"><h2>디스콰이엇에 쓴 글 보관하기</h2>
      <ol class="steps">
        ${closed ? '<li>문을 닫기 전에 받아 둔 ZIP 파일을 찾으세요.</li>' : '<li>디스콰이엇 왼쪽 메뉴 맨 위 ‘내 데이터 내보내기’에서 신청하세요. 준비되면 메일이 와요. ZIP은 7일 뒤에 지워지니 바로 받아 두세요.</li>'}
        <li>받은 ZIP을 열어 남길 글을 고르면 웹페이지 파일 하나로 묶어 드려요. 이메일, 전화번호, 이력서는 넣지 않아요.</li>
        ${closed ? '' : '<li>글 속 사진은 디스콰이엇 서버에 있어서 문을 닫으면 사라져요. 1월 31일 전에, 저장한 파일을 크롬에서 열고 Ctrl+S(맥은 ⌘S)를 눌러 ‘웹페이지, 전부’로 한 번 더 저장하세요. 그러면 사진도 함께 남아요.</li>'}
        <li>저장한 파일을 GitHub Pages나 내 홈페이지에 올리면 글을 계속 보여 줄 수 있어요.</li>
      </ol>
      ${closed ? '' : '<p>ZIP에 댓글은 없었다는 후기가 있어요. 남기고 싶은 댓글은 화면을 따로 저장해 두세요. 깃허브, 블로그, 이력서에 적어 둔 디스콰이엇 주소도 미리 바꿔 두세요.</p>'}</div>
    <div class="sheet" id="keeper">
      <div id="keep-empty"><p>ZIP을 열면 글 목록이 여기에 나와요.</p><label class="button primary" for="zip">디스콰이엇 ZIP 열기</label></div>
      <div id="keep-full" hidden><p id="keep-sum"></p><div class="picklist" id="keep-list" tabindex="0" role="group" aria-label="남길 글 고르기"></div>
        <button type="button" class="button primary" id="save">웹페이지로 저장</button><p class="hint" id="save-note" role="status"></p></div>
    </div>
  </section>
</main>
<footer class="container foot"><p>Flintglade가 운영하고, 디스콰이엇과는 관계없는 사이트예요. 적은 내용은 이 브라우저에만 저장되고, 방문 수와 버튼을 누른 횟수만 집계해요.</p>
<p>조건이 바뀌었거나 빠진 곳이 있으면 <a href="mailto:eodi@draconitic.com">eodi@draconitic.com</a>이나 <a href="https://github.com/flintglade-tools/eodi">깃허브</a>로 알려 주세요.</p></footer>
<script type="module" src="/app.js"></script>
</body></html>`;
}

export const placesJson = (states, now) => PLACES.map(p => ({
  id: p.id, name: p.name, group: GROUPS.find(g => g.id === p.group).title, what: p.what, tags: live(p.tags, now), notes: live(p.notes, now),
  submit: p.submit, rules: p.rules, fields: p.fields.map(f => ({ label: f.label, max: f.max || null })), warning: warning(states[p.id]) || null,
}));

export const llms = (states, now) => `# 어디올리지

> 한국 메이커가 제품을 올릴 수 있는 곳 ${PLACES.length}곳의 조건과 등록 주소. 디스콰이엇(disquiet.io)은 2027년 1월 31일에 문을 닫는다.

기계가 읽는 목록: ${ORIGIN}/places.json

${GROUPS.map(g => `## ${g.title}\n\n${PLACES.filter(p => p.group === g.id).map(p => `- [${p.name}](${p.submit}): ${p.what} ${live(p.tags, now).join(', ')}. ${live(p.notes, now).join(' ')} 조건: ${p.rules}${warning(states[p.id]) ? ' 주의: ' + warning(states[p.id]) : ''}`).join('\n')}`).join('\n\n')}

운영: Flintglade, eodi@draconitic.com
`;
