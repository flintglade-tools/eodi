// Where a Korean maker can post a product. Conditions were read on each site on 2026-12-28.
// field: { k: which answer fills it, label, max }. `check: false` = the site does not want scripts, so it is never polled.
// `expect`: words on the `rules` page that the notes rest on; the daily check flags the card when they disappear.
// A tag or note may be { t, until } and drops off by itself after that date (Korean time).

export const GROUPS = [
  { id: 'page', title: '제품 페이지가 남는 곳' },
  { id: 'talk', title: '글로 소개하고 의견을 받는 곳' },
  { id: 'ai', title: 'AI로 만든 것을 받는 곳' },
  { id: 'test', title: '써 볼 사람을 모으는 곳' },
  { id: 'en', title: '영어로 올리는 곳' },
];

const story = (max, label = '소개 글') => ({ k: 'story', label, max });

export const PLACES = [
  {
    id: 'sidedock', group: 'page', name: 'Sidedock', submit: 'https://sidedock.io/submit', rules: 'https://sidedock.io/guidelines',
    what: '제품 소개와 제작 기록(Dev Log)을 한곳에 쌓는 한국어 사이트예요.',
    tags: ['무료', '구글·카카오 로그인', '심사 1~3일'], expect: '1~3일',
    notes: [
      '실제로 써 볼 수 있는 제품만 받아요. 소개 페이지만 있으면 반려돼요.',
      '썸네일은 1200×630px, 5MB 이하를 권하고 화면 사진은 5장까지 올릴 수 있어요.',
      'Dev Log는 심사 없이 바로 공개돼요. 디스콰이엇에 쓰던 제작 기록을 이어 쓰기 좋아요.',
      'AI가 쓴 글을 그대로 붙여 넣은 Dev Log는 받지 않아요.',
    ],
    fields: [{ k: 'name', label: '제품 이름' }, { k: 'tagline', label: '한 줄 소개' }, story(0, '제품 설명')],
  },
  {
    id: 'eggly', group: 'page', name: 'Eggly', submit: 'https://eggly.dev/submit', rules: 'https://eggly.dev/about',
    what: '1인 개발자의 프로젝트를 모아 두는 곳이에요. 검색에 잡히는 소개 페이지가 생겨요.',
    tags: ['무료', 'GitHub 로그인', '바로 공개'], expect: '무료',
    notes: [
      '분류는 3개까지 고르고, 월 운영 비용을 적는 칸이 있어요.',
      '썸네일은 2MB 이하, 화면 사진은 5장까지예요. 설명에 마크다운을 쓸 수 있어요.',
    ],
    fields: [{ k: 'name', label: '프로젝트 이름' }, { k: 'tagline', label: '한 줄 설명' }, { k: 'url', label: '프로젝트 URL' }, story(0, '상세 설명')],
  },
  {
    id: 'mango', group: 'page', name: '검은망고', submit: 'https://www.mangomarket.ai.kr/submit', rules: 'https://www.mangomarket.ai.kr/for-makers',
    what: '웹서비스, 앱, 게임, PC 프로그램을 함께 늘어놓은 서비스 마켓이에요.',
    tags: ['무료', '카카오·네이버·구글·이메일 로그인', '검수 1~2일'], expect: '등록·노출 무료',
    notes: [
      '주소를 넣으면 이름, 소개, 이미지를 먼저 채워 줘요. 로그인은 신청할 때만 해요.',
      '분류를 하나 고르고, 이용 방법 세 단계를 80자씩 적을 수 있어요.',
      '상단 고정 같은 유료 상품은 고르지 않아도 돼요.',
    ],
    fields: [{ k: 'url', label: '서비스 주소' }, { k: 'name', label: '서비스명', max: 40 }, { k: 'tagline', label: '한 줄 설명', max: 60 }, story(300, '소개')],
  },
  {
    id: 'yozm', group: 'page', name: '요즘IT 프로덕트 밸리', submit: 'https://yozm.wishket.com/magazine/product-valley/list/', rules: 'https://yozm.wishket.com/magazine/product-valley/list/',
    what: '요즘IT 독자가 별점과 리뷰를 남기는 IT 제품 목록이에요.',
    tags: ['담당자 연락처 필요'], expect: '프로덕트 추가 신청',
    notes: ['목록 아래쪽의 ‘프로덕트 추가 신청’을 누르면 신청 창이 열려요.', '회사명, 담당자 이름, 전화번호, 이메일을 모두 적어야 해요.'],
    fields: [{ k: 'name', label: '프로덕트명' }, { k: 'body', label: '요청 내용', max: 1000 }],
  },
  {
    id: 'geeknews', group: 'talk', name: '긱뉴스 Show', submit: 'https://news.hada.io/write', rules: 'https://news.hada.io/guidelines', check: false,
    what: '개발자가 많이 읽는 뉴스 사이트의 ‘직접 만든 것’ 자리예요.',
    tags: ['회원 가입', '같은 제품은 한동안 다시 못 올림'],
    notes: [
      '직접 써 볼 수 있는 것만 받아요. 블로그 글이나 소개 페이지, 유튜브 링크는 안 돼요.',
      '새 계정은 한동안 글을 올릴 수 없어요. 남은 기간은 글 등록 화면에 나와요. 미리 가입해 두세요.',
      '가입 없이 바로 써 볼 수 있게 해 두기를 권해요.',
      'AI 에이전트나 봇으로 올리는 것은 금지예요. 직접 올리세요.',
    ],
    fields: [{ k: 'title', label: '제목' }, { k: 'url', label: '주소' }, story(0, '본문')],
  },
  {
    id: 'okky', group: 'talk', name: 'OKKY 피드백', submit: 'https://okky.kr/community/request-for-comments', rules: 'https://okky.kr/community/request-for-comments',
    what: '개발자 커뮤니티 OKKY에서 사이드 프로젝트와 서비스를 보여 주고 의견을 받는 게시판이에요.',
    tags: ['회원 가입'],
    notes: ['무엇이 궁금한지 한 가지를 정해 물어보는 글이 어울리는 자리예요.'],
    fields: [{ k: 'title', label: '제목' }, { k: 'body', label: '본문' }],
  },
  {
    id: 'eopla', group: 'talk', name: '이오플래닛', submit: 'https://eopla.net/', rules: 'https://eopla.net/',
    what: '창업자가 많이 읽는 곳이에요. 제품 소개 글은 ‘모집/홍보’ 분류로 올라와요.',
    tags: ['회원 가입'],
    notes: ['만든 이유와 겪은 일을 담은 긴 글이 많이 올라와요.'],
    fields: [{ k: 'title', label: '제목' }, { k: 'body', label: '본문' }],
  },
  {
    id: 'cheotseon', group: 'ai', name: '첫선', submit: 'https://cheotseon.com/expo#apply', rules: 'https://cheotseon.com/expo/welcome-makers',
    what: '방문자 투표와 심사로 수상작을 뽑는 전시예요. 앱뿐 아니라 글, 음악, 그림도 받아요.',
    tags: ['무료', '가입 없음', '검수 1~2일'], expect: '1~2일',
    notes: [
      '사용한 AI를 꼭 적어야 해요. 만 14세 이상만 낼 수 있어요.',
      { t: '1회차는 1월 31일에 마감하고 총상금은 20만 원이에요.', until: '2027-01-31' },
      '매월 새 회차를 열어 수상작을 뽑아요.',
    ],
    fields: [{ k: 'name', label: '작품 이름', max: 40 }, { k: 'tagline', label: '한 줄 소개', max: 70 }, { k: 'url', label: '주소' }, story(400, '작품 소개'), { k: 'maker', label: '만든 사람', max: 40 }, { k: 'ai', label: '사용한 AI', max: 120 }],
  },
  {
    id: 'seonbom', group: 'ai', name: '선봄', submit: 'https://seonbom.com/apply', rules: 'https://seonbom.com/guide',
    what: 'AI로 만든 서비스와 부업 상품을 부스로 여는 전시예요. 영어판을 자동으로 만들어 줘요.',
    tags: ['무료', '가입 없음', '하루 안에 확인'], expect: '로그인 없이 열리는 주소',
    notes: ['로그인 없이 열리는 주소가 필요해요.', '만든 기간과 수익은 적지 않아도 돼요. 사진은 3장까지예요.'],
    fields: [{ k: 'name', label: '이름', max: 40 }, { k: 'tagline', label: '한 줄 소개', max: 80 }, { k: 'url', label: '주소' }, { k: 'ai', label: '사용한 AI', max: 120 }, story(1200, '만든 이야기'), { k: 'maker', label: '만든 사람', max: 30 }],
  },
  {
    id: 'vibeshelf', group: 'ai', name: 'VibeShelf', submit: 'https://getvibeshelf.com/submit', rules: 'https://getvibeshelf.com/ko/guide',
    what: '브라우저에서 바로 실행되는 AI 웹앱을 모아 둔 곳이에요. 한국어와 영어로 보여요.',
    tags: ['구글·GitHub 로그인', '바로 공개'], expect: '랜딩',
    notes: [
      '주소만 넣으면 화면 사진과 설명을 자동으로 만들어요.',
      '회사 소개 페이지, 쇼핑몰, 기능 없는 랜딩 페이지는 받지 않아요. 설치하는 앱도 맞지 않아요.',
    ],
    fields: [{ k: 'url', label: '주소' }, { k: 'name', label: '앱 이름' }, story(0, '설명')],
  },
  {
    id: 'oriber', group: 'test', name: 'Oriber', submit: 'https://oriber.co.kr/', rules: 'https://oriber.co.kr/pricing',
    what: '써 본 사람에게 혜택을 주고 첫 사용자를 모으는 곳이에요. 구글 플레이 비공개 테스트(12명, 14일)도 채울 수 있어요.',
    tags: [{ t: '2월 28일까지 전부 무료', until: '2027-02-28' }, '회원 가입'], expect: '계속 무료',
    notes: ['써 본 사람에게 줄 혜택을 하나 정해야 해요. 유료 기능 한 달 이용권 같은 것도 돼요.', '3월부터는 무료로 여는 캠페인이 한 번에 1개로 줄고, 유료 상품이 생길 예정이에요.'],
    fields: [{ k: 'name', label: '이름' }, { k: 'tagline', label: '한 줄 소개' }, { k: 'url', label: '공식 링크' }],
  },
  {
    id: 'producthunt', group: 'en', name: 'Product Hunt', submit: 'https://www.producthunt.com/posts/new', rules: 'https://help.producthunt.com/en/articles/479557-how-to-post-a-product', check: false,
    what: '하루 단위로 순위를 매기는 해외 런칭 사이트예요.',
    tags: ['개인 계정만', '새 계정은 등록 권한 필요'],
    notes: ['회사 계정으로는 올릴 수 없어요.', '로고 240×240px, 화면 사진 1270×760px가 한 장 이상 필요해요.'],
    fields: [{ k: 'name', label: 'Name', max: 40 }, { k: 'en1', label: 'Tagline', max: 60 }, { k: 'en2', label: 'Description', max: 500 }],
  },
  {
    id: 'showhn', group: 'en', name: 'Show HN', submit: 'https://news.ycombinator.com/submit', rules: 'https://news.ycombinator.com/showhn.html', check: false,
    what: '개발자들이 새로 만든 것을 직접 써 보고 댓글로 의견을 남기는 해외 게시판이에요.',
    tags: ['회원 가입', '가입 없이 써 볼 수 있으면 좋음'],
    notes: ['소개 페이지, 모금, 블로그 글은 안 돼요.', '제목은 ‘Show HN:’으로 시작해요.'],
    fields: [{ k: 'enTitle', label: 'Title' }, { k: 'url', label: 'URL' }],
  },
];

export const CLOSED = [
  { name: 'Cozit', why: '운영이 멈춰 접속되지 않아요.' },
  { name: '요즘IT 작가 지원', why: '정비 중이고 1월에 다시 연다고 해요.' },
];
