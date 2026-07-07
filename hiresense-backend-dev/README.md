# Hiresense Backend

AWS Bedrock 기반 맞춤형 AI 면접 및 자동 채점 채용 플랫폼의 Spring Boot 백엔드입니다.

서버리스 MVP에서 출발한 프로젝트를 Spring Boot + MySQL 구조로 재설계하며, 면접 세션의 데이터 정합성, AI 채점 지연 시간, 랭킹 조회 성능, JWT 보안 한계를 개선하는 데 집중했습니다.

## 목차

- [Portfolio Summary](#portfolio-summary)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [프로젝트 구조](#프로젝트-구조)
- [아키텍처](#아키텍처)
- [도메인 흐름](#도메인-흐름)
- [API 명세](#api-명세)
- [로컬 실행](#로컬-실행)
- [환경 변수](#환경-변수)
- [테스트](#테스트)
- [운영 배포](#운영-배포)
- [관련 프로젝트](#관련-프로젝트)

---

## Portfolio Summary

### 1. Serverless MVP 한계 개선

**문제**
- DynamoDB 기반 MVP에서는 이력서, 질문, 답변, 점수처럼 여러 데이터가 함께 변경되는 흐름에서 트랜잭션 관리가 어려웠습니다.
- 랭킹, 복합 필터링처럼 정렬과 조건 조회가 필요한 기능에서 Scan 기반 처리가 늘어났습니다.

**해결**
- Spring Boot + MySQL(RDS) 기반으로 전환하고, 면접 세션·답변·점수의 관계를 RDB 모델로 재설계했습니다.
- `@Transactional`을 적용해 세션 단위 저장 흐름의 원자성을 확보했습니다.

**검증**
- 50명 채점 결과 저장 테스트에서 데이터 유실과 중복이 발생하지 않음을 검증했습니다.
- 동일 세션 중복 채점은 DB Unique 제약으로 차단됩니다.

### 2. 비동기 AI 채점 파이프라인

**문제**
- AWS Bedrock 기반 AI 채점은 수 초의 지연 시간이 발생해, 동기 처리 시 사용자가 면접 종료 응답을 오래 기다려야 했습니다.
- `@Async` 적용 시 기존 영속성 컨텍스트가 다른 스레드로 전파되지 않아 `LazyInitializationException` 위험이 있었습니다.

**해결**
- 면접 종료 API는 답변 저장과 세션 상태 변경 후 즉시 응답합니다.
- 비동기 채점 메서드에는 엔티티가 아니라 `sessionId`, `jobPostingId`, `applicantEmail`만 전달합니다.
- 비동기 스레드 내부에서 새 트랜잭션으로 필요한 엔티티를 재조회합니다.
- 답변 저장 트랜잭션이 커밋된 뒤 채점이 시작되도록 `afterCommit` 시점에 비동기 작업을 등록했습니다.
- 면접 상태를 `IN_PROGRESS → COMPLETED → SCORING → SCORED / SCORING_FAILED`로 분리했습니다.

**검증**
- 시뮬레이션 테스트 기준, 동기 채점 응답 약 6초를 비동기 응답 수 ms 수준으로 단축했습니다.
- 채점 실패 시 세션 상태를 `SCORING_FAILED`로 남겨 클라이언트가 조회 가능한 상태를 유지합니다.

### 3. N+1 및 랭킹 조회 최적화

**문제**
- 면접 세션 목록 조회 시 `JobPosting`, `Resume` 연관관계로 인해 N+1 쿼리 문제가 발생할 수 있었습니다.
- 랭킹 조회에서 매번 여러 테이블을 조인하면 데이터 증가 시 병목이 커질 수 있었습니다.

**해결**
- `@EntityGraph`로 세션 목록 조회 시 필요한 연관 엔티티를 한 번에 로딩합니다.
- `InterviewScore`에 랭킹 조회용 필드인 `jobPostingId`, `applicantEmail`, `applicantName`을 반정규화했습니다.
- `job_posting_id, overall_score` 복합 인덱스를 추가해 공고별 점수 정렬 조회에 맞췄습니다.
- 세션 목록의 질문 개수 조회는 세션별 count 반복 대신 `GROUP BY` 집계 쿼리로 처리합니다.

**검증**
- 세션 조회 쿼리 수를 22회에서 1회로 줄이는 시나리오를 테스트로 검증했습니다.
- 랭킹 조회는 조인 기반 조회 대신 단일 테이블 조회 구조로 단순화했습니다.

### 4. JWT + Redis 인증 보안

**문제**
- JWT는 Stateless 특성상 로그아웃 이후에도 토큰 만료 전까지 재사용될 수 있습니다.
- Refresh Token 탈취 시 Access Token을 반복 발급받을 위험이 있습니다.

**해결**
- 로그아웃 시 Access Token을 Redis blacklist에 저장하고, 인증 필터에서 재사용을 차단합니다.
- blacklist TTL은 Access Token의 남은 만료 시간으로 설정해 자동 정리됩니다.
- Refresh Token Rotation을 적용해 재발급 시 기존 Refresh Token을 폐기합니다.

**검증**
- 로그아웃 후 Access Token 재사용 차단, Refresh Token Rotation, Redis TTL 자동 정리 시나리오를 테스트로 검증했습니다.

---

## 주요 기능

| 영역 | 기능 |
|------|------|
| **인증** | 이메일 기반 회원가입·로그인, JWT Access/Refresh Token, Redis 기반 토큰 관리 |
| **이력서** | 지원자 이력서 CRUD, AI 맞춤 질문 생성 |
| **채용공고** | 기업 채용공고 CRUD, AI 인재상 맞춤 질문 생성 |
| **면접** | 세션 시작, 답변 제출, 이어하기 조회, 비동기 AI 자동 채점 |
| **평가** | 점수·정성 피드백 조회, 공고별 Standard Competition Ranking |

**사용자 역할**

| 역할 | 값 | 설명 |
|------|-----|------|
| 지원자 | `APPLICANT` | 이력서 작성, AI 면접 응시 |
| 기업 | `COMPANY` | 채용공고 등록, 지원자 랭킹 조회 |

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| 언어 | Java 17 |
| 프레임워크 | Spring Boot 3.5.6 |
| 빌드 | Gradle 8.14.3 (Wrapper 포함) |
| ORM | Spring Data JPA (Hibernate) |
| DB | MySQL 8 (개발/운영), H2 (테스트) |
| 캐시 | Redis (Refresh Token, Access Token Blacklist) |
| 보안 | Spring Security, JWT (jjwt 0.12.3), BCrypt |
| AI | AWS Bedrock — Claude 3 Haiku |
| API 문서 | SpringDoc OpenAPI 2.8.9 |
| 유틸 | Lombok, spring-dotenv 4.0.0, Bean Validation |

> Docker 구성은 포함되어 있지 않습니다. 로컬에서 MySQL·Redis를 직접 실행해야 합니다.

---

## 프로젝트 구조

```text
hiresense-backend-dev/
├── build.gradle
├── settings.gradle
├── gradlew / gradlew.bat
└── src/
    ├── main/
    │   ├── java/com/hiresense/
    │   │   ├── HiresenseBackendApplication.java
    │   │   ├── ai/              # AWS Bedrock (질문 생성, 채점)
    │   │   ├── auth/            # JWT 인증, Redis 토큰 관리
    │   │   ├── config/          # Security, Redis, Swagger, JWT Filter
    │   │   ├── global/          # 예외 처리, BaseEntity, Async, DataInitializer
    │   │   ├── interview/       # 면접 세션, 답변, 점수, 랭킹
    │   │   ├── jobPosting/      # 채용공고 CRUD
    │   │   ├── question/        # 질문 (COMMON / JOB_POSTING / RESUME)
    │   │   ├── resume/          # 이력서 CRUD
    │   │   └── user/            # User 엔티티, UserRole
    │   └── resources/
    │       ├── application.yml
    │       ├── application-dev.yml
    │       └── application-prod.yml
    └── test/
        ├── java/com/hiresense/
        │   ├── HiresenseBackendApplicationTests.java
        │   ├── interview/domain/
        │   └── performance/     # 성능·보안 검증 테스트
        └── resources/application-test.yml
```

도메인별 패키지 패턴: `controller` → `service` → `repository` → `domain` + `dto/request|response`

---

## 아키텍처

```text
Client
  → Spring Security JWT Filter
  → Controller
  → Service
  → Repository
  → MySQL

Auth Service
  → Redis Refresh Token
  → Redis Access Token Blacklist

Interview Service
  → Save answer and set session status to SCORING
  → @Async InterviewScoringService
  → AWS Bedrock
  → Save InterviewScore
  → Set session status to SCORED or SCORING_FAILED
```

---

## 도메인 흐름

### 면접 세션 상태

```text
IN_PROGRESS
  → answer submitted
  → COMPLETED
  → SCORING
  → SCORED

SCORING
  → Bedrock / API / parsing error
  → SCORING_FAILED
```

### 질문 유형 (`QuestionType`)

| 유형 | 설명 |
|------|------|
| `COMMON` | 공통 면접 질문 (dev 프로필 시작 시 6개 자동 시드) |
| `JOB_POSTING` | 채용공고 인재상 기반 AI 생성 질문 |
| `RESUME` | 이력서 기반 AI 생성 질문 |

---

## API 명세

기본 URL: `http://localhost:8000`

Swagger UI: `http://localhost:8000/swagger-ui/index.html`

> 면접 API(`/interview`)만 `/api/v1` prefix가 없습니다.

### 인증 — `/api/auth`

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `POST` | `/api/auth/signup` | 공개 | 회원가입 (`role`: `APPLICANT` \| `COMPANY`) |
| `POST` | `/api/auth/login` | 공개 | 로그인 |
| `POST` | `/api/auth/refresh` | 공개 | Refresh Token Rotation |
| `POST` | `/api/auth/logout` | 필요 | Access Token Redis blacklist 등록 |

### 이력서 — `/api/v1/resumes`

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `POST` | `/api/v1/resumes` | 필요 | 이력서 생성 |
| `PATCH` | `/api/v1/resumes/{id}` | 필요 | 이력서 수정 |
| `GET` | `/api/v1/resumes` | 필요 | 이력서 목록 |
| `GET` | `/api/v1/resumes/{id}` | 필요 | 이력서 상세 |
| `GET` | `/api/v1/resumes/email/{email}` | 필요 | 이메일로 이력서 조회 |
| `DELETE` | `/api/v1/resumes/{id}` | 필요 | 이력서 삭제 |
| `GET` | `/api/v1/resumes/{id}/questions` | 필요 | AI 이력서 맞춤 질문 |

### 채용공고 — `/api/v1/job-postings`

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `POST` | `/api/v1/job-postings` | 필요 (기업) | 채용공고 생성 |
| `GET` | `/api/v1/job-postings` | 공개 | 채용공고 목록 |
| `GET` | `/api/v1/job-postings/{id}` | 공개 | 채용공고 상세 |
| `PATCH` | `/api/v1/job-postings/{id}` | 필요 | 채용공고 수정 |
| `DELETE` | `/api/v1/job-postings/{id}` | 필요 | 채용공고 삭제 |
| `GET` | `/api/v1/job-postings/my` | 필요 | 내 채용공고 목록 |
| `GET` | `/api/v1/job-postings/{id}/questions` | 필요 | AI 인재상 맞춤 질문 |

### 질문 — `/api/v1/questions`

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `GET` | `/api/v1/questions/type/{type}` | 필요 | 유형별 질문 (`COMMON` \| `JOB_POSTING` \| `RESUME`) |
| `GET` | `/api/v1/questions/job-posting/{jobPostingId}` | 필요 | 공고별 질문 |
| `GET` | `/api/v1/questions/resume/{resumeId}` | 필요 | 이력서별 질문 |

### 면접 — `/interview`

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `POST` | `/interview/start` | 필요 | 면접 세션 시작 |
| `POST` | `/interview/answer` | 필요 | 답변 제출 (비동기 채점 트리거) |
| `GET` | `/interview/score?sessionId=` | 필요 | 채점 결과 조회 |
| `GET` | `/interview/session/{sessionId}` | 필요 | 세션 상세 |
| `GET` | `/interview/session/{sessionId}/answers` | 필요 | 세션 답변 목록 |
| `GET` | `/interview/sessions` | 필요 | 세션 목록 (`applicantEmail` 또는 `jobPostingId`) |
| `DELETE` | `/interview/session/{sessionId}` | 필요 | 세션 삭제 |

### 랭킹 — `/api/rankings`

| Method | Path | 인증 | 설명 |
|--------|------|------|------|
| `GET` | `/api/rankings/{jobId}` | 필요 | 공고별 Standard Competition Ranking |

---

## 로컬 실행

### 사전 요구사항

| 항목 | 버전/설명 |
|------|-----------|
| Java | 17 |
| MySQL | 8.x (`hiresense` DB, 없으면 자동 생성) |
| Redis | localhost:6379 |
| AWS (선택) | Bedrock 사용 시 credential 및 권한 필요 |

### 1. MySQL·Redis 실행

```bash
# MySQL — DB 이름: hiresense (application-dev.yml에서 자동 생성)
# Redis — 기본 포트 6379
```

### 2. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하거나 셸 환경 변수로 설정합니다. (`spring-dotenv`가 `.env`를 자동 로드합니다.)

```bash
# .env 예시
SPRING_PROFILES_ACTIVE=dev
DB_PASSWORD=your-local-db-password
JWT_SECRET=your-256-bit-secret-key-here
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

로컬 오버라이드가 필요하면 `src/main/resources/application-local.properties`를 추가할 수 있습니다. (`.gitignore` 대상)

### 3. 서버 실행

**Windows (PowerShell)**

```powershell
cd hiresense-backend-dev
.\gradlew.bat bootRun
```

**macOS / Linux**

```bash
cd hiresense-backend-dev
./gradlew bootRun
```

서버가 시작되면 `http://localhost:8000` 에서 API를 사용할 수 있습니다.

### 4. AWS Bedrock (AI 기능)

- `dev` 프로필 기본값: `bedrock.enabled=true`
- 인증: `DefaultCredentialsProvider` (AWS CLI 프로필, 환경 변수, IAM Role 등)
- 모델: `anthropic.claude-3-haiku-20240307-v1:0` (리전: `us-east-1`)

Bedrock 없이 서버만 실행하려면 `application-local.properties`에 `bedrock.enabled=false`를 설정하세요. (질문 생성·채점 API는 실패할 수 있습니다.)

---

## 환경 변수

### dev 프로필 (로컬 개발)

| 변수 | 필수 | 기본값 | 설명 |
|------|------|--------|------|
| `SPRING_PROFILES_ACTIVE` | - | `dev` | 활성 프로필 |
| `DB_PASSWORD` | ✅ | - | MySQL root 비밀번호 |
| `JWT_SECRET` | ✅ | - | JWT 서명 키 (256-bit 권장) |
| `CORS_ALLOWED_ORIGINS` | - | `http://localhost:3000,http://localhost:5173` | 허용 Origin |

### prod 프로필 (운영)

| 변수 | 필수 | 기본값 | 설명 |
|------|------|--------|------|
| `SPRING_PROFILES_ACTIVE` | ✅ | - | `prod` |
| `DB_URL` | ✅ | - | JDBC URL |
| `DB_USERNAME` | ✅ | - | DB 사용자 |
| `DB_PASSWORD` | ✅ | - | DB 비밀번호 |
| `REDIS_HOST` | ✅ | - | Redis 호스트 |
| `REDIS_PORT` | - | `6379` | Redis 포트 |
| `REDIS_PASSWORD` | - | - | Redis 비밀번호 |
| `JWT_SECRET` | ✅ | - | JWT 서명 키 |
| `CORS_ALLOWED_ORIGINS` | ✅ | - | 허용 Origin |
| `SERVER_PORT` | - | `8000` | 서버 포트 |
| `BEDROCK_ENABLED` | - | `true` | Bedrock 활성화 |
| `BEDROCK_MODEL_ID` | - | Claude 3 Haiku | Bedrock 모델 ID |
| `BEDROCK_REGION` | - | `us-east-1` | Bedrock 리전 |

### JWT 설정 (`application.yml`)

| 항목 | 값 |
|------|-----|
| Access Token 만료 | 1시간 (3,600,000ms) |
| Refresh Token 만료 | 7일 (604,800,000ms) |

---

## 테스트

테스트는 `test` 프로필과 H2 in-memory DB로 독립 실행됩니다.

```bash
# Windows
.\gradlew.bat test

# macOS / Linux
./gradlew test
```

| 테스트 | 검증 내용 |
|--------|-----------|
| `HiresenseBackendApplicationTests` | Spring 컨텍스트 로드 |
| `InterviewSessionStatusTest` | 면접 상태 전이 |
| `AsyncScoringPerformanceTest` | 동기 vs 비동기 채점 응답 시간 |
| `JwtSecurityTest` | blacklist, Refresh Rotation, TTL |
| `NPlus1OptimizationTest` | EntityGraph 쿼리 최적화 (22→1) |
| `RankingPerformanceTest` | 반정규화 랭킹 조회 |
| `TransactionConsistencyTest` | Unique 제약, 50명 채점 정합성 |

---

## 운영 배포

`prod` 프로필은 환경 변수 기반 설정을 사용하며, `ddl-auto=validate`로 스키마 자동 변경을 막습니다.

```bash
export SPRING_PROFILES_ACTIVE=prod
export DB_URL=jdbc:mysql://your-host:3306/hiresense?serverTimezone=Asia/Seoul&characterEncoding=UTF-8
export DB_USERNAME=your-username
export DB_PASSWORD=your-password
export REDIS_HOST=your-redis-host
export REDIS_PORT=6379
export JWT_SECRET=your-production-secret
export CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com

./gradlew bootJar
java -jar build/libs/hiresense-0.0.1-SNAPSHOT.jar
```

---

## 관련 프로젝트

| 프로젝트 | 경로 | 설명 |
|----------|------|------|
| Hiresense Mobile | [`../hiresense-mobile-dev`](../hiresense-mobile-dev) | Expo 기반 모바일 클라이언트 |

모바일 앱 연동 시 CORS에 Expo 개발 서버 Origin을 추가하거나, 네이티브 앱은 `EXPO_PUBLIC_API_URL`로 백엔드 주소를 직접 지정합니다.
