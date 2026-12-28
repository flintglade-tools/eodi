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

const shell = ({ title, desc, path, og, script, data }, main) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${ORIGIN}${path}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="어디올리지">
<meta property="og:title" content="${og}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${ORIGIN}${path}"><meta property="og:image" content="${ORIGIN}/og.png">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#f7f4f1">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/style.css">
${data ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data })}</script>` : ''}
</head>
<body>
<header class="bar"><div class="container bar-in"><a class="mark" href="/">어디올리지</a><nav><a href="/#places">올릴 곳</a><a href="/#keep">디스콰이엇 글 보관</a></nav></div></header>
${main}
<footer class="container foot"><p>Flintglade가 운영하고, 디스콰이엇과는 관계없는 사이트예요. 적은 내용은 이 브라우저에만 저장되고, 방문 수와 버튼을 누른 횟수만 집계해요.</p>
<p>조건이 바뀌었거나 빠진 곳이 있으면 <a href="mailto:eodi@draconitic.com">eodi@draconitic.com</a>이나 <a href="https://github.com/flintglade-tools/eodi">깃허브</a>로 알려 주세요.</p></footer>
<script type="module" src="/${script ? 'app' : 'count'}.js"></script>
</body></html>`;

export function page(states = {}, now = Date.now()) {
  const closed = isClosed(now);
  const n = PLACES.length;
  const title = closed ? `디스콰이엇 다음, 제품 올릴 곳 ${n}곳 | 어디올리지` : `디스콰이엇 종료, 제품 옮길 곳 ${n}곳 | 어디올리지`;
  const desc = `디스콰이엇은 2027년 1월 31일에 문을 닫${closed ? '았어요' : '아요'}. 긱뉴스, 사이드독, 첫선처럼 지금 제품을 올릴 수 있는 ${n}곳의 조건을 보고, 한 번 적은 소개를 곳마다 글자 수에 맞춰 복사하세요.`;
  return shell({ title, desc, path: '/', og: '디스콰이엇 다음, 어디에 올리지?', script: true, data: { '@type': 'ItemList', name: '한국어로 제품을 올릴 수 있는 곳', itemListElement: PLACES.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${ORIGIN}/#${p.id}` })) } }, `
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
      ${closed ? '' : '<p>댓글은 ZIP에 들어 있지 않아요. 남기고 싶은 댓글은 화면을 따로 저장해 두세요. <a href="/zip">ZIP에 남는 것과 사라지는 것</a></p><p>깃허브, 블로그, 이력서에 적어 둔 디스콰이엇 주소도 미리 바꿔 두세요.</p>'}</div>
    <div class="sheet" id="keeper">
      <div id="keep-empty"><p>ZIP을 열면 글 목록이 여기에 나와요.</p><label class="button primary" for="zip">디스콰이엇 ZIP 열기</label></div>
      <div id="keep-full" hidden><p id="keep-sum"></p><div class="picklist" id="keep-list" tabindex="0" role="group" aria-label="남길 글 고르기"></div>
        <button type="button" class="button primary" id="save">웹페이지로 저장</button><p class="hint" id="save-note" role="status"></p></div>
    </div>
  </section>
</main>
`);
}

export function zipPage(now = Date.now()) {
  const closed = isClosed(now);
  const rows = [
    ['제품 이름, 한 줄 소개, 설명, 주소', '있어요', '새로 올릴 때 그대로 쓸 수 있어요.'],
    ['썸네일, 갤러리, 글에 첨부한 사진', '파일로 있어요', '따로 할 일은 없어요.'],
    ['포스트와 아티클', '있어요', '포스트는 마크다운(예전 글은 HTML), 아티클은 HTML이에요. 웹페이지로 묶어 두면 읽기 편해요.'],
    ['글 본문 속 사진', '주소만 있어요', closed ? '디스콰이엇 서버에 있던 사진이라 이제 보이지 않을 수 있어요.' : '디스콰이엇 서버에 있는 사진이라 문을 닫으면 사라져요. 그 전에 저장하세요.'],
    ['내가 쓴 댓글, 내 글에 달린 댓글', '없어요', closed ? '화면을 저장해 둔 것이 있는지 찾아보세요.' : '남기고 싶은 댓글은 화면을 저장하세요.'],
    ['임시저장 글, 비공개 글', '있어요', 'ZIP을 통째로 공개하지 마세요.'],
    ['이메일, 전화번호, 이력서', '있어요', 'ZIP을 통째로 공개하지 마세요.'],
  ];
  return shell({ title: '디스콰이엇 ZIP에 남는 것, 사라지는 것 | 어디올리지', desc: '디스콰이엇 데이터 내보내기로 받은 ZIP에는 제품과 글이 들어 있지만 댓글은 없고, 글 본문 속 사진은 주소만 있어요. 1월 31일 전에 따로 저장할 것을 정리했어요.', path: '/zip', og: '디스콰이엇 ZIP에 남는 것, 사라지는 것' }, `<main class="container read">
  <div class="intro"><h1>디스콰이엇 ZIP에 남는 것, 사라지는 것</h1>
    <p class="lead">‘내 데이터 내보내기’로 받은 ZIP에는 제품과 글이 들어 있어요. 댓글은 없고, 글 본문 속 사진은 주소만 있어요.</p></div>
  <table><thead><tr><th scope="col">무엇</th><th scope="col">ZIP에 있나요?</th><th scope="col">할 일</th></tr></thead>
  <tbody>${rows.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table>
  <p>ZIP을 직접 열어 본 메이커가 쓴 <a href="https://velog.io/@sunsiyuan/disquiet-export" rel="noopener">디스콰이엇 데이터 내보내기, ZIP만 받으면 끝일까</a>에 더 자세한 설명이 있어요.</p>
  ${closed ? '' : `<h2>언제 받을까요?</h2>
  <p>지금 한 번, 1월 말에 한 번 더 받으세요. 하루에 세 번까지 신청할 수 있고, 만든 파일은 7일 뒤에 지워져요. 다 되면 메일이 와요.</p>`}
  <h2>글 속 사진 저장하기</h2>
  <ul><li>브라우저만 쓴다면 <a href="/#keep">ZIP을 여기서 열어</a> 웹페이지로 저장하세요. 그 파일을 크롬에서 열고 Ctrl+S(맥은 ⌘S)를 눌러 ‘웹페이지, 전부’로 저장하면 사진도 함께 남아요.</li>
  <li>터미널이 익숙하다면 같은 메이커가 만든 <a href="https://github.com/haryai-com/disquiet-export-skill" rel="noopener">disquiet-export-skill</a>이 편해요. 사진까지 한 번에 내려받아 웹사이트 폴더로 만들어 줘요.</li></ul>
  <p><a class="button primary" href="/#places">제품 올릴 곳 보기</a></p>
</main>`);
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
