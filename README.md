# local-bistro-onepage

소상공인·매장용 반응형 원페이지 비즈니스 웹사이트 템플릿입니다.
프레임워크·CDN·외부 폰트 없이 순수 HTML / CSS / JavaScript로 만들었고,
`index.html`을 열면 바로 동작합니다.

> 데모입니다. 등장하는 상호(온기 키친)·주소·메뉴·연락처·사진은 모두 가상의 내용이며,
> 실제 매장이 아닙니다.

## 미리보기

| 라이트 모드 (히어로) | 다크 모드 (메뉴) |
| --- | --- |
| ![라이트 모드 데모](docs/preview-light.jpg) | ![다크 모드 데모](docs/preview-dark.jpg) |

- 라이브 데모: https://eunbino.github.io/local-bistro-onepage/

## 구성

| 영역 | 내용 |
| --- | --- |
| 히어로 | 대표 사진 위에 헤드라인·CTA·핵심 정보(영업 상태·시간·휴무·예약 규칙) |
| 실시간 영업 상태 | 방문자의 시간으로 영업 중 / 브레이크 타임 / 영업 종료 / 정기 휴무 판정 (1분마다 갱신) |
| 메뉴 탭 | 시그니처·브런치·디저트·음료 4개 탭, 키보드(←/→/Home/End) 전환 지원 |
| 공간 갤러리 | 대표 사진과 캡션 |
| 오시는 길 | 주소 복사, 요일별 영업시간 표, 외부 지도 API 없이 인라인 SVG 약도 |
| 예약 문의 폼 | 필수값·전화번호 형식·지난 날짜·휴무일(월) 검증 후 문의 요약 생성, 클립보드 복사 |
| 테마 | 시스템 라이트/다크 설정 반영, 수동 전환 시 `localStorage`에 저장 |
| 반응형 | 360px 모바일부터 와이드 데스크톱까지, `clamp()` 유동형 타이포와 모바일 드로어 |
| 접근성 | 시맨틱 마크업, 스킵 링크, `aria-*` 상태, 포커스 링, `prefers-reduced-motion` 존중 |
| SEO/공유 | 메타 description, Open Graph, `Restaurant` JSON-LD, SVG 파비콘 |
| 성능 | 외부 요청 없음, 이미지 `lazy` 로딩·압축(총 약 830KB) |

## 기술 스택

- HTML5 (시맨틱 마크업, JSON-LD)
- CSS3 (CSS 변수 기반 테마, Grid/Flex, `clamp()`, `color-mix()`)
- Vanilla JavaScript (ES2019, IIFE 모듈, IntersectionObserver, Clipboard API)
- 빌드 도구나 `npm install`이 필요 없습니다.

## 실행

```bash
# 1) 파일 열기
open index.html            # macOS (Windows: start index.html)

# 2) 로컬 서버로 확인
python3 -m http.server 8000
# → http://localhost:8000
```

## 구조

```
local-bistro-onepage/
├── index.html              # 페이지 전체 (히어로·소개·메뉴·공간·오시는 길·예약)
├── assets/
│   ├── css/style.css       # 디자인 토큰 + 컴포넌트 + 반응형
│   ├── js/main.js          # 테마·메뉴·영업상태·폼 검증 등 7개 모듈
│   └── img/                # 데모용 사진
├── docs/                   # README용 스크린샷
└── LICENSE
```

## 매장 정보 바꾸기

| 바꿀 것 | 위치 |
| --- | --- |
| 상호·슬로건·소개 문구 | `index.html`의 `.brand`, `.hero`, `#story` 섹션 |
| 메뉴와 가격 | `index.html`의 `#menu` 안 `.dish` 카드 (탭별 `menu-panel`) |
| 영업시간 표시 | `#visit` 섹션의 `.hours` 표 |
| 영업시간 판정 로직 | `assets/js/main.js` 상단 `HOURS` 객체 (분 단위, 월요일 휴무) |
| 주소·연락처 | `#visit` 섹션, `mailto:` 링크, JSON-LD, 푸터 |
| 색상 | `assets/css/style.css`의 `:root` / `[data-theme="dark"]` 변수 (`--accent`로 브랜드 색 변경) |
| 사진 | `assets/img/` 파일 교체 (권장: 가로 1600px, JPEG 85% 이하) |

예약 폼은 별도 백엔드 없이 입력값을 검증해 문의 요약을 만들고 클립보드로 복사합니다.
실제 전송이 필요하면 Formspree·Google Apps Script·자체 API 등으로 `main.js`의 `submit` 핸들러를 교체하면 됩니다.

## GitHub Pages 배포

```bash
gh repo create local-bistro-onepage --public --source=. --push
# GitHub 저장소 → Settings → Pages → Source: Deploy from a branch → main / (root)
```

## 검증

- Chrome 렌더링 확인: 히어로, 메뉴 탭 전환(마우스·키보드), 공간 갤러리, 오시는 길, 예약 폼
- 폼: 빈 값 제출 시 5개 항목 오류 메시지 표시, 정상 입력 시 문의 요약 생성 확인
- 라이트·다크 테마 전환 및 새로고침 후 테마 유지(`localStorage`) 확인
- 실시간 영업 상태 표시 확인
- HTML5 파서·JS 문법 검사 통과, 참조 이미지·CSS·JS 경로 누락 없음
- 외부 네트워크 요청 0건 (폰트·아이콘·이미지 모두 로컬)
- 모바일 레이아웃은 360·390·768·1024px 브레이크포인트로 구성 (CSS 미디어 쿼리 3단)

## 라이선스

MIT © eunbino

---

### English summary

A responsive single-page business website template for small businesses, built with
plain HTML, CSS and vanilla JavaScript: no frameworks, no CDN, no build step.
It includes a live open/closed status widget, tabbed menu, inline-SVG map, a client-side
reservation form with validation and a copyable summary, light/dark theming with
`localStorage`, accessibility affordances and JSON-LD structured data. The brand, menu,
address and contact details are fictional demo content.
