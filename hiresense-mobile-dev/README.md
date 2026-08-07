<div align="center">

# Hiresense Mobile

### Expo 클라이언트 · AI Interview · Role-based Hiring UX

[![Expo](https://img.shields.io/badge/Expo-54-000020?style=flat-square&logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Expo Router](https://img.shields.io/badge/Expo%20Router-6-000020?style=flat-square&logo=expo&logoColor=white)](https://docs.expo.dev/router/introduction/)
[![AsyncStorage](https://img.shields.io/badge/Storage-AsyncStorage-orange?style=flat-square)](#api-연동)

<br />

지원자는 이력서를 쓰고 AI 면접을 보고,  
기업은 채용공고를 올리고 지원자 랭킹을 확인합니다.

Spring Boot 백엔드와 JWT로 연동되는 Expo 모바일 앱입니다.

<br />

[전체 프로젝트](../README.md) · [Backend](../hiresense-backend-dev/README.md) · [Swagger](http://localhost:8000/swagger-ui/index.html)

</div>

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Environment](#environment)
- [User Flows](#user-flows)
- [Screens](#screens)
- [Project Structure](#project-structure)
- [API Client](#api-client)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)

---

## Features

<table>
<tr>
<td width="50%" valign="top">

### 지원자 `APPLICANT`

- 회원가입 · JWT 로그인
- 4단계 이력서 위저드
- 채용공고 탐색 · 선택
- AI 면접 채팅
- 점수 · 피드백 · 면접 기록

</td>
<td width="50%" valign="top">

### 기업 `COMPANY`

- 기업 계정 가입
- 채용공고 작성 · 수정
- 내 공고 관리
- 지원자 랭킹 조회

</td>
</tr>
</table>

**공통:** JWT 자동 갱신 · 이력서/공고 로컬 초안 · 공고 검색

---

## Tech Stack

| | |
|:---|:---|
| Framework | Expo SDK ~54 · React Native 0.81.4 |
| Language | TypeScript 5.9 (`strict`) |
| Routing | Expo Router ~6 (file-based) |
| Navigation | React Navigation (native-stack) |
| Storage | AsyncStorage — JWT · 사용자 · 초안 |
| UI | RN · lucide-react-native · vector-icons |
| Motion | reanimated · gesture-handler |
| Lint | ESLint 9 + eslint-config-expo |

Experiments: `typedRoutes` · `reactCompiler` · `newArchEnabled`

---

## Quick Start

### Prerequisites

| | |
|:---|:---|
| Node.js | 18+ |
| Backend | [`hiresense-backend-dev`](../hiresense-backend-dev) · port **8000** |
| Infra | MySQL + Redis (백엔드용) |
| Optional | Android Studio / Xcode / Expo Go |

### 1. Backend first

```powershell
cd ..\hiresense-backend-dev
.\gradlew.bat bootRun
```

```bash
cd ../hiresense-backend-dev
./gradlew bootRun
```

### 2. Install & configure

```bash
cd hiresense-mobile-dev
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

```env
EXPO_PUBLIC_API_URL=http://localhost:8000       # iOS Simulator / Web
# EXPO_PUBLIC_API_URL=http://10.0.2.2:8000      # Android Emulator
# EXPO_PUBLIC_API_URL=http://192.168.x.x:8000   # Physical device
```

> `EXPO_PUBLIC_API_URL` 미설정 시 앱 시작 즉시 에러

### 3. Start

```bash
npm start
```

| Key | Target |
|:---|:---|
| `a` | Android |
| `i` | iOS |
| `w` | Web |
| QR | Expo Go |

---

## Environment

| Variable | Required | |
|:---|:---|:---|
| `EXPO_PUBLIC_API_URL` | Yes | Backend base URL (port 8000) |

**실기기:** `localhost` 대신 PC 내부 IP · 동일 Wi-Fi · 방화벽 8000 허용  
**Android Emulator:** 호스트 `localhost` → `10.0.2.2`  
`.env`는 gitignore — `.env.example` 참고

---

## User Flows

```mermaid
flowchart LR
  subgraph Applicant["APPLICANT"]
    A1[가입] --> A2[이력서 4단계]
    A2 --> A3[공고 선택]
    A3 --> A4[AI 면접]
    A4 --> A5[점수 · 피드백]
  end

  subgraph Company["COMPANY"]
    C1[가입] --> C2[공고 작성]
    C2 --> C3[공고 관리]
    C3 --> C4[랭킹]
  end
```

```text
지원자:  /signup → /resume → /select-job → /chat → /interview-detail
기업:    /signup → /job-posting → /my-job-postings → /ranking
게스트:  / 에서 공고 목록·검색 (면접·작성은 로그인 필요)
```

---

## Screens

Expo Router — `app/` = route

| Route | Screen | |
|:---|:---|:---|
| `/` | Home | 공고 목록 · 검색 · 역할별 메뉴 |
| `/login` · `/signup` | Auth | APPLICANT / COMPANY |
| `/resume` | Resume wizard | 개인정보 → 학력 → 희망직종 → 근무조건 |
| `/my-resume` | My resume | 조회 · 수정 |
| `/select-job` | Job select | 면접 공고 선택 |
| `/chat` | AI interview | Q&A · 채점 폴링 |
| `/interviews` · `/interview-detail` | History | 세션 · 점수 · 피드백 |
| `/job-detail` · `/job-list` | Jobs | 상세 · 목록 |
| `/job-posting` · `/my-job-postings` | Company | 공고 CRUD |
| `/ranking` | Ranking | 공고별 지원자 순위 |

Stack: `app/_layout.tsx` (`chat`만 헤더 표시)

---

## Project Structure

```text
hiresense-mobile-dev/
├── app/                 # Screens (Expo Router)
├── components/
│   ├── ResumeApp/       # Form styles
│   └── ui/
├── services/api.ts      # API client (core)
├── hooks/               # useJobPostings · useMyJobPostings
├── utils/               # errorHandler · logger
├── types/navigation.ts
├── constants/theme.ts
├── .env.example
├── app.json
└── package.json
```

### AsyncStorage

| Key | |
|:---|:---|
| `authToken` · `refreshToken` | JWT |
| `userId` · `userEmail` · `userName` · `userRole` | Session user |
| `resumeEmail` · `resumeDraft` · `jobPostingDraft` | Drafts |

---

## API Client

`services/api.ts` — Bearer 자동 첨부 · 401 시 refresh 재시도 · timeout 30s

| Module | Endpoints |
|:---|:---|
| `authApi` | `/api/auth/signup` · `login` · `refresh` · `logout` |
| `jobPostingApi` | `/api/v1/job-postings` CRUD · `/my` |
| `resumeApi` | `/api/v1/resumes` · `/email/{email}` |
| `interviewApi` | `/interview/start` · `answer` · `score` · `session` · `sessions` |
| `rankingApi` | `/api/rankings/{jobId}` |

**채점 UX:** 면접 종료 → 백엔드 `@Async` 채점 → `chat`이 `SCORING`을 폴링

---

## Scripts

| Command | |
|:---|:---|
| `npm start` | Expo dev server |
| `npm run android` / `ios` / `web` | Platform run |
| `npm run lint` | ESLint |

> `npm run reset-project`는 템플릿 초기화 — **실행하지 마세요** (`app/` 삭제)

---

## Troubleshooting

<details>
<summary><b>EXPO_PUBLIC_API_URL 미설정</b></summary>

`.env` 작성 후 캐시 클리어:

```bash
npx expo start -c
```

</details>

<details>
<summary><b>실기기 API 연결 실패</b></summary>

1. 백엔드 `0.0.0.0:8000`
2. `.env` = PC 내부 IP (`ipconfig` / `ifconfig`)
3. 방화벽 8000 허용
4. 동일 Wi-Fi

</details>

<details>
<summary><b>웹 CORS</b></summary>

백엔드 `CORS_ALLOWED_ORIGINS`에 `http://localhost:8081` 등 Expo web origin 추가

</details>

<details>
<summary><b>iOS HTTP / ATS</b></summary>

`app.json` → `NSAppTransportSecurity`에 운영 IP 예외 있음. 실기기·운영 IP 사용 시 확인

</details>

모바일 단위 테스트는 아직 미구성입니다. 백엔드: [`../hiresense-backend-dev`](../hiresense-backend-dev) → `./gradlew test`

---

## Related

| | |
|:---|:---|
| [Hiresense (root)](../README.md) | 전체 아키텍처 · Quick Start |
| [Hiresense Backend](../hiresense-backend-dev/README.md) | API · Portfolio Summary |

<div align="center">

**Hiresense Mobile** — Applicant · Company · AI Interview Chat

</div>
