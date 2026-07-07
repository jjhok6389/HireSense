# Hiresense

AWS Bedrock 기반 맞춤형 AI 면접 및 자동 채점 채용 플랫폼입니다.

지원자는 이력서를 작성하고 AI 면접에 응시하며, 기업은 채용공고를 등록하고 지원자를 자동 채점·랭킹으로 비교할 수 있습니다. 서버리스 MVP에서 Spring Boot + MySQL 백엔드로 재설계했으며, Expo 기반 모바일 앱이 API와 연동됩니다.

## 목차

- [프로젝트 구성](#프로젝트-구성)
- [주요 기능](#주요-기능)
- [시스템 아키텍처](#시스템-아키텍처)
- [기술 스택](#기술-스택)
- [빠른 시작](#빠른-시작)
- [사용자 흐름](#사용자-흐름)
- [환경 변수 요약](#환경-변수-요약)
- [문서](#문서)
- [Portfolio Highlights](#portfolio-highlights)

---

## 프로젝트 구성

```text
Hiresense/
├── hiresense-backend-dev/    # Spring Boot API 서버 (포트 8000)
├── hiresense-mobile-dev/     # Expo 모바일 클라이언트
└── README.md                 # 이 문서
```

| 프로젝트 | 설명 | 상세 문서 |
|----------|------|-----------|
| **Backend** | REST API, JWT 인증, AI 질문 생성·채점, 랭킹 | [hiresense-backend-dev/README.md](hiresense-backend-dev/README.md) |
| **Mobile** | 지원자·기업용 모바일 UI, AI 면접 채팅 | [hiresense-mobile-dev/README.md](hiresense-mobile-dev/README.md) |

---

## 주요 기능

| 영역 | 기능 |
|------|------|
| **인증** | 이메일 회원가입·로그인, JWT Access/Refresh Token, Redis 기반 토큰 관리 |
| **이력서** | 지원자 4단계 이력서 작성, AI 맞춤 면접 질문 생성 |
| **채용공고** | 기업 채용공고 CRUD, AI 인재상 맞춤 질문 생성 |
| **AI 면접** | 채팅형 면접 진행, 답변 저장, 비동기 자동 채점 |
| **평가·랭킹** | 점수·피드백 조회, 공고별 Standard Competition Ranking |

**사용자 역할**

| 역할 | 값 | 설명 |
|------|-----|------|
| 지원자 | `APPLICANT` | 이력서 작성, AI 면접 응시, 결과 조회 |
| 기업 | `COMPANY` | 채용공고 등록, 지원자 랭킹 조회 |

---

## 시스템 아키텍처

```text
┌─────────────────────────────────────────────────────────────┐
│                    hiresense-mobile-dev                     │
│              Expo · React Native · TypeScript               │
│         (JWT 저장, API 호출, AI 면접 채팅 UI)                │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP (포트 8000)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   hiresense-backend-dev                     │
│                  Spring Boot · Java 17                      │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐ │
│  │ JWT Filter  │→ │ Controllers  │→ │ Services / JPA      │ │
│  └─────────────┘  └──────────────┘  └──────────┬──────────┘ │
│         │                                        │          │
│         ▼                                        ▼          │
│  ┌─────────────┐                        ┌───────────────┐   │
│  │    Redis    │                        │    MySQL 8    │   │
│  │ Token 관리  │                        │  면접·이력서  │   │
│  └─────────────┘                        └───────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  @Async InterviewScoringService → AWS Bedrock       │   │
│  │  (Claude 3 Haiku — 질문 생성 · 답변 채점)            │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 면접 세션 상태 흐름

```text
IN_PROGRESS → COMPLETED → SCORING → SCORED
                              ↓
                        SCORING_FAILED
```

면접 종료 시 API는 즉시 응답하고, AI 채점은 백그라운드에서 비동기로 처리됩니다. 모바일 앱은 `SCORING` 상태에서 점수 API를 폴링합니다.

---

## 기술 스택

### Backend — `hiresense-backend-dev`

| 구분 | 기술 |
|------|------|
| 언어 / 프레임워크 | Java 17, Spring Boot 3.5.6 |
| DB / 캐시 | MySQL 8, Redis |
| 보안 | Spring Security, JWT, BCrypt |
| AI | AWS Bedrock — Claude 3 Haiku |
| API 문서 | SpringDoc OpenAPI (Swagger UI) |
| 빌드 | Gradle 8.14.3 |

### Mobile — `hiresense-mobile-dev`

| 구분 | 기술 |
|------|------|
| 프레임워크 | Expo SDK ~54, React Native 0.81.4 |
| 언어 | TypeScript 5.9 |
| 라우팅 | Expo Router (파일 기반) |
| 상태 저장 | AsyncStorage |
| 패키지 관리 | npm |

---

## 빠른 시작

전체 스택을 로컬에서 실행하는 최소 절차입니다. 상세 설정은 각 프로젝트 README를 참고하세요.

### 사전 요구사항

| 항목 | 용도 |
|------|------|
| Java 17 | 백엔드 실행 |
| MySQL 8 | 백엔드 DB (`hiresense`) |
| Redis | Refresh Token, Token Blacklist |
| Node.js 18+ | 모바일 앱 |
| AWS Credentials (선택) | Bedrock AI 질문 생성·채점 |

### 1. 백엔드 실행

```powershell
# Windows
cd hiresense-backend-dev

# .env 파일 생성 (예시)
# SPRING_PROFILES_ACTIVE=dev
# DB_PASSWORD=your-local-db-password
# JWT_SECRET=your-256-bit-secret-key-here

.\gradlew.bat bootRun
```

```bash
# macOS / Linux
cd hiresense-backend-dev
./gradlew bootRun
```

- API: `http://localhost:8000`
- Swagger: `http://localhost:8000/swagger-ui/index.html`

### 2. 모바일 앱 실행

```bash
cd hiresense-mobile-dev
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

`.env` 설정:

```env
# 에뮬레이터
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000        # Android
EXPO_PUBLIC_API_URL=http://localhost:8000       # iOS / 웹

# 실기기 — PC 내부 IP 사용
EXPO_PUBLIC_API_URL=http://192.168.0.10:8000
```

```bash
npm start
```

### 3. 동작 확인

1. 모바일 앱에서 **회원가입** (지원자 또는 기업)
2. 지원자: 이력서 작성 → 채용공고 선택 → AI 면접 진행
3. 기업: 채용공고 등록 → 랭킹 화면에서 지원자 확인

---

## 사용자 흐름

### 지원자 (`APPLICANT`)

```text
회원가입 → 로그인
  → 이력서 작성 (4단계)
  → 면접할 채용공고 선택
  → AI 면접 채팅
  → 채점 결과·피드백 확인
```

### 기업 (`COMPANY`)

```text
회원가입 → 로그인
  → 채용공고 작성
  → 지원자 AI 면접 결과 수집
  → 공고별 랭킹 조회
```

---

## 환경 변수 요약

### Backend (`hiresense-backend-dev/.env`)

| 변수 | 필수 | 설명 |
|------|------|------|
| `DB_PASSWORD` | ✅ | MySQL 비밀번호 |
| `JWT_SECRET` | ✅ | JWT 서명 키 |
| `CORS_ALLOWED_ORIGINS` | - | 허용 Origin (기본: localhost:3000, 5173) |
| `SPRING_PROFILES_ACTIVE` | - | `dev` (기본) / `prod` |

### Mobile (`hiresense-mobile-dev/.env`)

| 변수 | 필수 | 설명 |
|------|------|------|
| `EXPO_PUBLIC_API_URL` | ✅ | 백엔드 URL (예: `http://localhost:8000`) |

운영 환경 변수 전체 목록은 [Backend README — 환경 변수](hiresense-backend-dev/README.md#환경-변수)를 참고하세요.

---

## 문서

| 문서 | 내용 |
|------|------|
| [Backend README](hiresense-backend-dev/README.md) | API 명세, 아키텍처, Portfolio Summary, 테스트, 운영 배포 |
| [Mobile README](hiresense-mobile-dev/README.md) | 화면·라우트 맵, API 연동, 트러블슈팅 |
| [Swagger UI](http://localhost:8000/swagger-ui/index.html) | API 인터랙티브 문서 (로컬 실행 시) |

---

## Portfolio Highlights

서버리스 MVP에서 Spring Boot로 전환하며 해결한 핵심 과제입니다. 상세 내용은 [Backend README — Portfolio Summary](hiresense-backend-dev/README.md#portfolio-summary)를 참고하세요.

| 주제 | 요약 |
|------|------|
| **트랜잭션 정합성** | DynamoDB MVP 한계 → MySQL + `@Transactional`, 50명 채점 정합성 검증 |
| **비동기 AI 채점** | Bedrock 채점 지연(~6초) → `@Async` + `afterCommit`, 응답 ms 수준 단축 |
| **쿼리 최적화** | N+1(22→1 쿼리), 랭킹 반정규화 + 복합 인덱스 |
| **JWT 보안** | Redis blacklist, Refresh Token Rotation, TTL 자동 정리 |

---

## 테스트

```bash
# 백엔드 (H2 in-memory, test 프로필)
cd hiresense-backend-dev
./gradlew test          # Windows: .\gradlew.bat test

# 모바일 — 현재 테스트 인프라 미구성
cd hiresense-mobile-dev
npm run lint
```

---

## 라이선스

이 프로젝트의 라이선스 정보는 저장소 설정을 확인하세요.
