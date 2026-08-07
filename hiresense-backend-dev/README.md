<div align="center">

# Hiresense Backend

### Spring Boot API for AI Interview · Auto Scoring · Ranking

[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.6-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![AWS Bedrock](https://img.shields.io/badge/AWS%20Bedrock-Claude%203%20Haiku-FF9900?style=flat-square&logo=amazonwebservices&logoColor=white)](https://aws.amazon.com/bedrock/)
[![Gradle](https://img.shields.io/badge/Gradle-8.14-02303A?style=flat-square&logo=gradle&logoColor=white)](https://gradle.org/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20Redis-000000?style=flat-square)](#4-jwt--redis-인증-보안)

<br />

서버리스 MVP의 한계를 Spring Boot + MySQL로 재설계하며  
**데이터 정합성 · AI 채점 지연 · 랭킹 성능 · JWT 보안**에 집중했습니다.

<br />

[전체 프로젝트](../README.md) · [Mobile](../hiresense-mobile-dev/README.md) · [Swagger](http://localhost:8000/swagger-ui/index.html)

</div>

---

## Table of Contents

- [Portfolio Summary](#portfolio-summary)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Domain Flow](#domain-flow)
- [API](#api)
- [Local Run](#local-run)
- [Environment](#environment)
- [Tests](#tests)
- [Production](#production)

---

## Portfolio Summary

서버리스 MVP → RDB 전환 과정에서 실제로 맞닥뜨린 문제와 해결·검증입니다.

### 1. Serverless MVP 한계 개선

<table>
<tr>
<td width="33%" valign="top">

**Problem**

- DynamoDB에서 이력서·질문·답변·점수가 함께 바뀌는 흐름의 트랜잭션 관리가 어려움
- 랭킹·복합 필터링에서 Scan 기반 처리 증가

</td>
<td width="33%" valign="top">

**Solution**

- Spring Boot + MySQL(RDS)로 RDB 모델 재설계
- `@Transactional`로 세션 단위 원자성 확보

</td>
<td width="33%" valign="top">

**Validation**

- 50명 채점 저장 — 유실·중복 없음
- 동일 세션 중복 채점 → Unique 제약 차단

</td>
</tr>
</table>

### 2. 비동기 AI 채점 파이프라인

<table>
<tr>
<td width="33%" valign="top">

**Problem**

- Bedrock 채점 수 초 지연 → 동기 처리 시 면접 종료 응답이 느림
- `@Async` 시 영속성 컨텍스트 미전파 → `LazyInitializationException` 위험

</td>
<td width="33%" valign="top">

**Solution**

- 종료 API는 저장·상태 변경 후 **즉시 응답**
- 비동기에는 ID만 전달, 스레드 내 재조회
- `afterCommit` 이후 채점 시작
- 상태: `IN_PROGRESS → COMPLETED → SCORING → SCORED / SCORING_FAILED`

</td>
<td width="33%" valign="top">

**Validation**

- 동기 ~6초 → 비동기 **수 ms** 응답
- 실패 시 `SCORING_FAILED`로 클라이언트 조회 가능

</td>
</tr>
</table>

### 3. N+1 및 랭킹 조회 최적화

<table>
<tr>
<td width="33%" valign="top">

**Problem**

- 세션 목록의 `JobPosting`·`Resume` 연관 → N+1
- 랭킹마다 다중 조인 → 데이터 증가 시 병목

</td>
<td width="33%" valign="top">

**Solution**

- `@EntityGraph`로 연관 일괄 로딩
- `InterviewScore` 반정규화 (`jobPostingId`, `applicantEmail`, `applicantName`)
- `(job_posting_id, overall_score)` 복합 인덱스
- 질문 개수 → `GROUP BY` 집계

</td>
<td width="33%" valign="top">

**Validation**

- 세션 조회 쿼리 **22 → 1**
- 랭킹 = 단일 테이블 정렬 조회

</td>
</tr>
</table>

### 4. JWT + Redis 인증 보안

<table>
<tr>
<td width="33%" valign="top">

**Problem**

- 로그아웃 후에도 Access Token 만료 전까지 재사용 가능
- Refresh Token 탈취 시 Access 반복 발급 위험

</td>
<td width="33%" valign="top">

**Solution**

- 로그아웃 → Redis Access Token blacklist
- blacklist TTL = Access 남은 만료 시간
- Refresh Token Rotation (재발급 시 기존 폐기)

</td>
<td width="33%" valign="top">

**Validation**

- 로그아웃 후 재사용 차단
- Rotation · Redis TTL 자동 정리 시나리오 테스트

</td>
</tr>
</table>

---

## Features

| Area | Capability |
|:---|:---|
| **Auth** | 이메일 회원가입·로그인 · JWT Access/Refresh · Redis 토큰 관리 |
| **Resume** | 지원자 이력서 CRUD · AI 맞춤 질문 |
| **Job Posting** | 기업 채용공고 CRUD · AI 인재상 질문 |
| **Interview** | 세션 시작 · 답변 · 이어하기 · **비동기 AI 채점** |
| **Ranking** | 점수·피드백 · Standard Competition Ranking |

| Role | Value | |
|:---|:---|:---|
| 지원자 | `APPLICANT` | 이력서 · AI 면접 |
| 기업 | `COMPANY` | 공고 · 랭킹 |

---

## Tech Stack

| | |
|:---|:---|
| Language | Java 17 |
| Framework | Spring Boot 3.5.6 |
| Build | Gradle 8.14.3 (Wrapper) |
| ORM | Spring Data JPA (Hibernate) |
| DB | MySQL 8 (dev/prod) · H2 (test) |
| Cache | Redis — Refresh Token · Access Blacklist |
| Security | Spring Security · JWT (jjwt 0.12.3) · BCrypt |
| AI | AWS Bedrock — Claude 3 Haiku |
| API Docs | SpringDoc OpenAPI 2.8.9 |
| Utils | Lombok · spring-dotenv · Bean Validation |

> Docker 미포함 — 로컬에서 MySQL · Redis를 직접 실행합니다.

---

## Architecture

```mermaid
flowchart LR
  C[Client] --> F[JWT Filter]
  F --> CTL[Controller]
  CTL --> SVC[Service]
  SVC --> REPO[Repository]
  REPO --> DB[(MySQL)]

  AUTH[Auth Service] --> RT[(Redis Refresh)]
  AUTH --> BL[(Redis Blacklist)]

  INT[Interview Service] --> ASYNC["@Async Scoring"]
  ASYNC --> BR[AWS Bedrock]
  BR --> SCORE[InterviewScore]
  SCORE --> ST[SCORED / SCORING_FAILED]
```

```text
Client → Security Filter → Controller → Service → Repository → MySQL

Interview
  → 답변 저장 + status = SCORING
  → @Async InterviewScoringService
  → Bedrock → InterviewScore
  → SCORED | SCORING_FAILED
```

---

## Project Structure

```text
hiresense-backend-dev/
├── build.gradle
├── gradlew / gradlew.bat
└── src/
    ├── main/java/com/hiresense/
    │   ├── ai/           # Bedrock — 질문 생성 · 채점
    │   ├── auth/         # JWT · Redis 토큰
    │   ├── config/       # Security · Redis · Swagger · Filter
    │   ├── global/       # 예외 · BaseEntity · Async · Seed
    │   ├── interview/    # 세션 · 답변 · 점수 · 랭킹
    │   ├── jobPosting/   # 채용공고
    │   ├── question/     # COMMON / JOB_POSTING / RESUME
    │   ├── resume/       # 이력서
    │   └── user/         # User · UserRole
    ├── main/resources/   # application.yml · -dev · -prod
    └── test/             # 단위 · 성능 · 보안 테스트
```

패키지 패턴: `controller` → `service` → `repository` → `domain` + `dto`

---

## Domain Flow

### Interview status

```mermaid
stateDiagram-v2
  [*] --> IN_PROGRESS
  IN_PROGRESS --> COMPLETED: answer submitted
  COMPLETED --> SCORING
  SCORING --> SCORED: success
  SCORING --> SCORING_FAILED: Bedrock / parse error
```

### Question types

| Type | Description |
|:---|:---|
| `COMMON` | 공통 질문 (dev 기동 시 6개 시드) |
| `JOB_POSTING` | 인재상 기반 AI 생성 |
| `RESUME` | 이력서 기반 AI 생성 |

---

## API

Base: `http://localhost:8000` · Swagger: `/swagger-ui/index.html`

> `/interview`만 `/api/v1` prefix 없음

### Auth — `/api/auth`

| Method | Path | Auth | |
|:---|:---|:---|:---|
| `POST` | `/api/auth/signup` | Public | `APPLICANT` \| `COMPANY` |
| `POST` | `/api/auth/login` | Public | |
| `POST` | `/api/auth/refresh` | Public | Rotation |
| `POST` | `/api/auth/logout` | Required | Blacklist |

### Resume — `/api/v1/resumes`

| Method | Path | Auth |
|:---|:---|:---|
| `POST` | `/api/v1/resumes` | Required |
| `PATCH` | `/api/v1/resumes/{id}` | Required |
| `GET` | `/api/v1/resumes` · `/{id}` · `/email/{email}` | Required |
| `DELETE` | `/api/v1/resumes/{id}` | Required |
| `GET` | `/api/v1/resumes/{id}/questions` | Required · AI |

### Job Posting — `/api/v1/job-postings`

| Method | Path | Auth |
|:---|:---|:---|
| `POST` | `/api/v1/job-postings` | Company |
| `GET` | `/api/v1/job-postings` · `/{id}` | **Public** |
| `PATCH` / `DELETE` | `/api/v1/job-postings/{id}` | Required |
| `GET` | `/api/v1/job-postings/my` | Required |
| `GET` | `/api/v1/job-postings/{id}/questions` | Required · AI |

### Question — `/api/v1/questions`

| Method | Path |
|:---|:---|
| `GET` | `/type/{type}` · `/job-posting/{id}` · `/resume/{id}` |

### Interview — `/interview`

| Method | Path | |
|:---|:---|:---|
| `POST` | `/interview/start` · `/answer` | `/answer` → 비동기 채점 |
| `GET` | `/score` · `/session/{id}` · `/answers` · `/sessions` | |
| `DELETE` | `/interview/session/{sessionId}` | |

### Ranking — `/api/rankings`

| Method | Path |
|:---|:---|
| `GET` | `/api/rankings/{jobId}` |

---

## Local Run

### Requirements

| | |
|:---|:---|
| Java | 17 |
| MySQL | 8.x · DB `hiresense` (없으면 자동 생성) |
| Redis | `localhost:6379` |
| AWS | Bedrock 사용 시 credential 필요 |

### Environment

```bash
SPRING_PROFILES_ACTIVE=dev
DB_PASSWORD=your-local-db-password
JWT_SECRET=your-256-bit-secret-key-here
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

`.env`는 `spring-dotenv`로 로드됩니다. 로컬 오버라이드: `application-local.properties` (gitignore)

### Run

```powershell
.\gradlew.bat bootRun
```

```bash
./gradlew bootRun
```

→ `http://localhost:8000`

### Bedrock

- `dev` 기본: `bedrock.enabled=true`
- Model: `anthropic.claude-3-haiku-20240307-v1:0` · `us-east-1`
- 비활성: `application-local.properties`에 `bedrock.enabled=false`

---

## Environment

### `dev`

| Variable | Required | Default |
|:---|:---|:---|
| `DB_PASSWORD` | Yes | — |
| `JWT_SECRET` | Yes | — |
| `CORS_ALLOWED_ORIGINS` | No | `localhost:3000,5173` |
| `SPRING_PROFILES_ACTIVE` | No | `dev` |

### `prod`

| Variable | Required | Default |
|:---|:---|:---|
| `SPRING_PROFILES_ACTIVE` | Yes | `prod` |
| `DB_URL` · `DB_USERNAME` · `DB_PASSWORD` | Yes | — |
| `REDIS_HOST` | Yes | — |
| `REDIS_PORT` / `REDIS_PASSWORD` | No | `6379` / — |
| `JWT_SECRET` · `CORS_ALLOWED_ORIGINS` | Yes | — |
| `SERVER_PORT` | No | `8000` |
| `BEDROCK_*` | No | Haiku · `us-east-1` |

**JWT:** Access 1h · Refresh 7d

---

## Tests

`test` 프로필 · H2 in-memory

```powershell
.\gradlew.bat test
```

```bash
./gradlew test
```

| Test | Focus |
|:---|:---|
| `AsyncScoringPerformanceTest` | 동기 vs 비동기 응답 |
| `InterviewSessionStatusTest` | 상태 전이 |
| `NPlus1OptimizationTest` | 22 → 1 쿼리 |
| `RankingPerformanceTest` | 반정규화 랭킹 |
| `TransactionConsistencyTest` | Unique · 50명 정합성 |
| `JwtSecurityTest` | Blacklist · Rotation · TTL |

---

## Production

`ddl-auto=validate` — 스키마 자동 변경 없음

```bash
export SPRING_PROFILES_ACTIVE=prod
# DB_* REDIS_* JWT_SECRET CORS_ALLOWED_ORIGINS ...

./gradlew bootJar
java -jar build/libs/hiresense-0.0.1-SNAPSHOT.jar
```

---

## Related

| | |
|:---|:---|
| [Hiresense (root)](../README.md) | 전체 아키텍처 · Quick Start |
| [Hiresense Mobile](../hiresense-mobile-dev/README.md) | Expo 클라이언트 |

<div align="center">

**Hiresense Backend** — Consistency · Async Scoring · Ranking · Secure JWT

</div>
