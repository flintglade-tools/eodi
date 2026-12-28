# 어디올리지

한국 메이커가 제품을 올릴 수 있는 13곳과 그 조건을 모으고, 한 번 적은 소개를 곳마다 등록 칸에 맞춰 나눠 주는 웹페이지예요. 디스콰이엇은 2027년 1월 31일에 문을 닫아요.

**쓰기:** https://eodi.flintglade-tools.workers.dev

## 하는 일

- 제품 이름, 주소, 한 줄 소개, 소개 글을 적으면 첫선은 70자와 400자, 선봄은 80자와 1,200자처럼 곳마다 정해진 글자 수에 맞춰 보여 줘요. 넘치면 몇 자가 넘었는지 알려 주고, 문장 단위로 줄일 수 있어요.
- 디스콰이엇의 ‘내 데이터 내보내기’로 받은 ZIP을 열면 제품 정보를 채워 줘요. 압축은 브라우저 안에서 풀고, 파일을 어디에도 보내지 않아요.
- 같은 ZIP에서 고른 글과 제품을 웹페이지 파일 하나로 저장해요. 임시저장 글, 비공개 글, 그룹 멤버 전용 글은 처음에 빠져 있고, 이메일과 전화번호와 이력서는 들어가지 않아요.

글 속 사진은 ZIP에 주소만 들어 있어서 디스콰이엇이 문을 닫으면 보이지 않아요. 그 전에 저장한 파일을 크롬에서 열고 ‘웹페이지, 전부’로 한 번 더 저장하세요.

## 조건이 틀렸거나 빠진 곳이 있다면

목록은 [src/places.mjs](src/places.mjs)에 있어요. 고친 내용과 확인할 수 있는 주소를 이슈나 PR로 보내 주세요. 메일은 eodi@draconitic.com으로 받아요.

다른 도구에서 쓸 때는 [places.json](https://eodi.flintglade-tools.workers.dev/places.json)을 읽으세요.

## 직접 실행하기

Node.js 22 이상과 Chrome이 필요해요.

```sh
npm install
npm run build
npm run serve
npm test
```

`npm run serve`는 주소를 하나 출력해요. 브라우저에서 그 주소를 열면 돼요. `npm test`는 지어낸 ZIP으로 화면을 끝까지 눌러 봐요.

배포는 Cloudflare Workers와 D1을 써요. `wrangler.jsonc`의 `account_id`와 `database_id`를 바꾸고 `schema.sql`을 D1에 넣은 뒤 `npx wrangler deploy`를 실행하세요.

## 라이선스

MIT. ZIP 안의 파일 구조는 [disquiet-export-skill](https://github.com/haryai-com/disquiet-export-skill)(MIT)을 보고 알았어요.
