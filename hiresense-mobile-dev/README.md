# Hiresense Mobile

Hiresense AI 면접 채용 플랫폼의 Expo 기반 모바일 클라이언트입니다.

지원자는 이력서를 작성하고 AI 면접에 응시하며, 기업은 채용공고를 등록하고 지원자 랭킹을 확인할 수 있습니다. 백엔드 API와 JWT 인증으로 연동됩니다.

## 목차

- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [사전 요구사항](#사전-요구사항)
- [빠른 시작](#빠른-시작)
- [환경 변수](#환경-변수)
- [사용자 역할 및 화면 흐름](#사용자-역할-및-화면-흐름)
- [화면 / 라우트 맵](#화면--라우트-맵)
- [프로젝트 구조](#프로젝트-구조)
- [API 연동](#api-연동)
- [개발 명령어](#개발-명령어)
- [트러블슈팅](#트러블슈팅)
- [관련 프로젝트](#관련-프로젝트)

---

## 주요 기능

| 역할 | 기능 |
|------|------|
| **지원자 (`APPLICANT`)** | 회원가입·로그인, 4단계 이력서 작성, 채용공고 선택, AI 면접 채팅, 면접 기록·점수 조회 |
| **기업 (`COMPANY`)** | 회원가입·로그인, 채용공고 작성·수정, 내 공고 관리, 지원자 랭킹 조회 |
| **공통** | JWT 자동 갱신, 로컬 초안 저장(이력서·채용공고), 채용공고 검색·목록 |

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | Expo SDK ~54, React Native 0.81.4 |
| 언어 | TypeScript 5.9 (`strict: true`) |
| 라우팅 | Expo Router ~6 (파일 기반) |
| 네비게이션 | React Navigation (native-stack) |
| 상태 저장 | AsyncStorage (JWT, 사용자 정보, 폼 초안) |
| UI | React Native, lucide-react-native, @expo/vector-icons |
| 애니메이션 | react-native-reanimated, react-native-gesture-handler |
| 린트 | ESLint 9 + eslint-config-expo |

**실험 기능:** `typedRoutes`, `reactCompiler`, `newArchEnabled`

---

## 사전 요구사항

| 항목 | 설명 |
|------|------|
| Node.js | 18 이상 권장 |
| npm | 패키지 설치 및 스크립트 실행 |
| 백엔드 | [`hiresense-backend-dev`](../hiresense-backend-dev) 실행 (포트 **8000**) |
| MySQL + Redis | 백엔드 로컬 실행에 필요 |
| (선택) Android Studio / Xcode | 에뮬레이터·시뮬레이터 |
| (선택) Expo Go | 실기기에서 빠른 테스트 |

---

## 빠른 시작

### 1. 백엔드 실행

모바일 앱보다 먼저 백엔드를 실행합니다.

```powershell
# Windows
cd ..\hiresense-backend-dev
.\gradlew.bat bootRun
```

```bash
# macOS / Linux
cd ../hiresense-backend-dev
./gradlew bootRun
```

Swagger UI: `http://localhost:8000/swagger-ui/index.html`

### 2. 모바일 앱 설치 및 환경 설정

```bash
cd hiresense-mobile-dev
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

`.env` 파일을 열어 API URL을 설정합니다.

```env
# 에뮬레이터 (Android)
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000

# iOS 시뮬레이터 / 웹
EXPO_PUBLIC_API_URL=http://localhost:8000

# 실기기 (PC와 같은 Wi-Fi, PC 내부 IP 사용)
EXPO_PUBLIC_API_URL=http://192.168.0.10:8000
```

> `EXPO_PUBLIC_API_URL`이 없으면 앱 시작 시 즉시 에러가 발생합니다.

### 3. 개발 서버 실행

```bash
npm start
```

터미널에서 다음 중 하나를 선택합니다.

- `a` — Android 에뮬레이터
- `i` — iOS 시뮬레이터
- `w` — 웹 브라우저
- QR 코드 — Expo Go (실기기)

---

## 환경 변수

| 변수 | 필수 | 설명 |
|------|------|------|
| `EXPO_PUBLIC_API_URL` | ✅ | 백엔드 API 기본 URL (포트 8000) |

**실기기 테스트 시 주의**
- `localhost`는 기기 자신을 가리키므로 PC의 **내부 IP**를 사용해야 합니다.
- PC와 기기가 같은 네트워크에 있어야 합니다.
- Windows 방화벽에서 8000 포트 인바운드를 허용해야 할 수 있습니다.

**Android 에뮬레이터**
- 호스트 PC의 `localhost`는 `10.0.2.2`로 접근합니다.

`.env`는 `.gitignore`에 포함되어 있으므로 `.env.example`을 참고해 로컬에서만 관리합니다.

---

## 사용자 역할 및 화면 흐름

### 지원자 (`APPLICANT`)

```text
회원가입 → 로그인
  → 이력서 작성 (/resume, 4단계 위저드)
  → 면접 공고 선택 (/select-job)
  → AI 면접 (/chat)
  → 채점 결과 확인 (/interview-detail)
  → 내 면접 목록 (/interviews), 내 이력서 (/my-resume)
```

### 기업 (`COMPANY`)

```text
회원가입 → 로그인
  → 채용공고 작성 (/job-posting)
  → 내 공고 관리 (/my-job-postings)
  → 지원자 랭킹 (/ranking)
```

### 비로그인

- 홈(`/`)에서 채용공고 목록·검색 조회 가능
- 면접·이력서·공고 작성 등은 로그인 필요

---

## 화면 / 라우트 맵

Expo Router 파일 기반 라우팅 (`app/` 디렉터리 = URL 경로)

| 파일 | 라우트 | 설명 |
|------|--------|------|
| `app/index.tsx` | `/` | 홈 — 채용공고 목록, 검색, 역할별 메뉴 |
| `app/login.tsx` | `/login` | 로그인 |
| `app/signup.tsx` | `/signup` | 회원가입 (APPLICANT / COMPANY 선택) |
| `app/resume.tsx` | `/resume` | 이력서 4단계 작성 (개인정보 → 학력 → 희망직종 → 근무조건) |
| `app/my-resume.tsx` | `/my-resume` | 내 이력서 조회·수정 진입 |
| `app/select-job.tsx` | `/select-job` | 면접할 채용공고 선택 |
| `app/chat.tsx` | `/chat` | AI 면접 채팅 (질문·답변, 종료 후 채점 폴링) |
| `app/interviews.tsx` | `/interviews` | 내 면접 세션 목록 |
| `app/interview-detail.tsx` | `/interview-detail` | 면접 상세 (답변, 점수, 피드백) |
| `app/job-detail.tsx` | `/job-detail` | 채용공고 상세, 면접 시작 |
| `app/job-list.tsx` | `/job-list` | 채용공고 목록 |
| `app/job-posting.tsx` | `/job-posting` | 기업 채용공고 작성·수정 |
| `app/my-job-postings.tsx` | `/my-job-postings` | 내 채용공고 목록 |
| `app/ranking.tsx` | `/ranking` | 공고별 지원자 랭킹 |

네비게이션은 `app/_layout.tsx`의 Stack 네비게이터로 구성됩니다. (`chat` 화면만 헤더 표시)

---

## 프로젝트 구조

```text
hiresense-mobile-dev/
├── app/                    # 화면 (Expo Router)
│   ├── _layout.tsx         # Stack 네비게이터
│   ├── index.tsx           # 홈
│   ├── login.tsx
│   ├── signup.tsx
│   ├── resume.tsx
│   ├── chat.tsx
│   └── ...
├── components/
│   ├── ResumeApp/          # 이력서·채용공고 폼 공통 스타일
│   └── ui/                 # 공통 UI 컴포넌트
├── services/
│   └── api.ts              # 백엔드 API 클라이언트 (핵심)
├── hooks/
│   ├── useJobPostings.ts
│   └── useMyJobPostings.ts
├── utils/
│   ├── errorHandler.ts     # API 에러 처리
│   └── logger.ts           # 개발 전용 로거 (__DEV__)
├── types/
│   └── navigation.ts       # 라우트 파라미터 타입
├── constants/
│   └── theme.ts            # 테마·색상
├── .env.example
├── app.json                # Expo 앱 설정
├── package.json
└── tsconfig.json           # @/* → 프로젝트 루트
```

### AsyncStorage 키

| 키 | 용도 |
|----|------|
| `authToken` | JWT Access Token |
| `refreshToken` | JWT Refresh Token |
| `userId`, `userEmail`, `userName`, `userRole` | 로그인 사용자 정보 |
| `resumeEmail` | 이력서 연동 이메일 |
| `resumeDraft` | 이력서 작성 초안 |
| `jobPostingDraft` | 채용공고 작성 초안 |

---

## API 연동

모든 API 호출은 `services/api.ts`에서 관리합니다.

| API 그룹 | 주요 엔드포인트 |
|----------|----------------|
| `authApi` | `/api/auth/signup`, `/login`, `/refresh`, `/logout` |
| `jobPostingApi` | `/api/v1/job-postings`, `/my`, `/{id}` CRUD |
| `resumeApi` | `/api/v1/resumes`, `/email/{email}` |
| `interviewApi` | `/interview/start`, `/answer`, `/score`, `/session/{id}`, `/sessions` |
| `rankingApi` | `/api/rankings/{jobId}` |

**인증 처리**
- 요청 시 `Authorization: Bearer {token}` 자동 첨부
- `401` 응답 시 Refresh Token으로 자동 갱신 후 재시도
- fetch 타임아웃: 30초

**AI 면접 채점**
- 면접 종료 후 백엔드가 비동기 채점을 수행합니다.
- `chat.tsx`에서 `SCORING` 상태일 때 점수 API를 폴링해 결과를 표시합니다.

---

## 개발 명령어

| 명령 | 설명 |
|------|------|
| `npm start` | Expo 개발 서버 시작 |
| `npm run android` | Android 에뮬레이터에서 실행 |
| `npm run ios` | iOS 시뮬레이터에서 실행 |
| `npm run web` | 웹 브라우저에서 실행 |
| `npm run lint` | ESLint 실행 |

> `npm run reset-project`는 Expo 템플릿 초기화 스크립트입니다. 기존 `app/` 화면이 삭제되므로 **실행하지 마세요.**

---

## 트러블슈팅

### `EXPO_PUBLIC_API_URL 환경 변수가 설정되지 않았습니다`

`.env` 파일을 생성하고 `EXPO_PUBLIC_API_URL`을 설정한 뒤 개발 서버를 재시작하세요.

```bash
npx expo start -c   # 캐시 클리어 후 재시작
```

### 실기기에서 API 연결 실패

1. 백엔드가 `0.0.0.0:8000`에서 실행 중인지 확인
2. `.env`의 IP가 PC 내부 IP인지 확인 (`ipconfig` / `ifconfig`)
3. 방화벽에서 8000 포트 허용
4. PC와 기기가 동일 Wi-Fi에 연결되어 있는지 확인

### 웹에서 CORS 오류

백엔드 `CORS_ALLOWED_ORIGINS`에 Expo 웹 개발 서버 Origin(예: `http://localhost:8081`)을 추가하세요.

### iOS HTTP 연결 오류

`app.json`의 `NSAppTransportSecurity`에 운영 서버 IP 예외가 설정되어 있습니다. 로컬 개발 시에도 HTTP를 사용하므로 시뮬레이터에서는 `localhost`가 동작합니다. 실기기·운영 IP 사용 시 ATS 설정을 확인하세요.

### 테스트

현재 모바일 앱에는 Jest / React Native Testing Library 등 테스트 인프라가 구성되어 있지 않습니다. 백엔드 테스트는 [`hiresense-backend-dev`](../hiresense-backend-dev)에서 `./gradlew test`로 실행합니다.

---

## 관련 프로젝트

| 프로젝트 | 경로 | 설명 |
|----------|------|------|
| Hiresense Backend | [`../hiresense-backend-dev`](../hiresense-backend-dev) | Spring Boot API 서버 (포트 8000) |

**백엔드 Swagger:** `http://localhost:8000/swagger-ui/index.html`
