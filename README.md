<div align="center">

# Hiresense

### AI가 면접하고, 점수를 매기고, 순위를 매기는 채용 플랫폼

[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.6-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)
[![AWS Bedrock](https://img.shields.io/badge/AWS%20Bedrock-Claude%203%20Haiku-FF9900?style=flat-square&logo=amazonwebservices&logoColor=white)](https://aws.amazon.com/bedrock/)
[![Expo](https://img.shields.io/badge/Expo-54-000020?style=flat-square&logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

<br />

**지원자**는 이력서를 쓰고 AI 면접을 보고 · **기업**은 채용공고를 올리고 지원자를 자동 채점·랭킹으로 비교합니다.

서버리스 MVP → Spring Boot + MySQL 재설계 · Expo 모바일 클라이언트 연동

<br />

[백엔드 문서](hiresense-backend-dev/README.md) · [모바일 문서](hiresense-mobile-dev/README.md) · [Swagger (로컬)](http://localhost:8000/swagger-ui/index.html)

</div>

---

## Why Hiresense?

| | Before (Serverless MVP) | After (Spring Boot) |
|---|---|---|
| **정합성** | DynamoDB — 다중 엔티티 트랜잭션 한계 | MySQL + `@Transactional` |
| **채점 UX** | 동기 Bedrock 호출 → 응답 ~6초 | `@Async` + `afterCommit` → 응답 ms |
| **조회 성능** | N+1 · Scan 기반 랭킹 | EntityGraph · 반정규화 · 복합 인덱스 |
| **토큰 보안** | Stateless JWT 한계 | Redis blacklist · Refresh Rotation |

---

## Highlights

| 메트릭 | 결과 | 어떻게 |
|:---:|:---:|:---|
| **~6s → ms** | 면접 종료 응답 시간 | 비동기 AI 채점 파이프라인 |
| **22 → 1** | 세션 목록 쿼리 수 | `@EntityGraph` + 집계 쿼리 |
| **50명** | 채점 저장 정합성 검증 | Unique 제약 + 트랜잭션 |
| **TTL** | 로그아웃 토큰 자동 만료 | Redis blacklist |

상세 문제·해결·검증 과정은 [Backend Portfolio Summary](hiresense-backend-dev/README.md#portfolio-summary)에 정리했습니다.

---

## Architecture

<div align="center">

![Hiresense Architecture](docs/images/architecture.png)

</div>

### 면접 세션 상태

<div align="center">

![Interview Session State](docs/images/interview-session-state.png)

</div>

면접 종료 API는 **즉시 응답**하고, 채점은 백그라운드에서 처리됩니다. 모바일은 `SCORING` 상태를 폴링해 결과를 표시합니다.

---

## Features

<table>
<tr>
<td width="50%">

### 지원자 `APPLICANT`

- 이메일 회원가입 · JWT 로그인
- 4단계 이력서 위저드
- 채용공고 탐색 · 면접 선택
- AI 면접 채팅
- 점수 · 피드백 · 면접 기록

</td>
<td width="50%">

### 기업 `COMPANY`

- 기업 계정 회원가입
- 채용공고 작성 · 수정 · 관리
- 인재상 기반 AI 질문 생성
- 지원자 자동 채점 결과
- Standard Competition Ranking

</td>
</tr>
</table>

---

## Tech Stack

| Layer | Stack |
|:---|:---|
| **Backend** | Java 17 · Spring Boot 3.5.6 · Spring Security · JPA · Gradle |
| **Data** | MySQL 8 · Redis |
| **AI** | AWS Bedrock · Claude 3 Haiku |
| **Mobile** | Expo 54 · React Native 0.81 · TypeScript 5.9 · Expo Router |
| **Docs** | SpringDoc OpenAPI · Swagger UI |

---

## Repository Structure

```text
Hiresense/
├── hiresense-backend-dev/   # REST API · JWT · AI 채점 · 랭킹
├── hiresense-mobile-dev/    # Expo 클라이언트 · 역할별 UI
└── README.md
```

| Module | Role | Docs |
|:---|:---|:---|
| [`hiresense-backend-dev`](hiresense-backend-dev) | API · 인증 · Bedrock · 랭킹 | [README](hiresense-backend-dev/README.md) |
| [`hiresense-mobile-dev`](hiresense-mobile-dev) | 지원자·기업 앱 | [README](hiresense-mobile-dev/README.md) |

---

## User Journey

<div align="center">

![User Journey](docs/images/user-journey.png)

</div>

---

## Quick Start

### Prerequisites

Java 17 · MySQL 8 · Redis · Node.js 18+ · (선택) AWS Credentials

### 1. Backend

```powershell
cd hiresense-backend-dev
# .env: DB_PASSWORD, JWT_SECRET 설정
.\gradlew.bat bootRun
```

```bash
cd hiresense-backend-dev
./gradlew bootRun
```

API `http://localhost:8000` · Swagger `http://localhost:8000/swagger-ui/index.html`

### 2. Mobile

```bash
cd hiresense-mobile-dev
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

```env
EXPO_PUBLIC_API_URL=http://localhost:8000          # iOS / Web
# EXPO_PUBLIC_API_URL=http://10.0.2.2:8000         # Android Emulator
# EXPO_PUBLIC_API_URL=http://192.168.x.x:8000      # 실기기
```

```bash
npm start
```

### 3. Smoke check

1. 회원가입 (지원자 / 기업)
2. 지원자: 이력서 → 공고 선택 → AI 면접
3. 기업: 공고 등록 → 랭킹 확인

환경 변수 전체 목록은 [Backend](hiresense-backend-dev/README.md#환경-변수) · [Mobile](hiresense-mobile-dev/README.md#환경-변수) README를 참고하세요.

---

## Test

```bash
cd hiresense-backend-dev && ./gradlew test   # Windows: .\gradlew.bat test
cd hiresense-mobile-dev  && npm run lint
```

백엔드 테스트: 비동기 채점 · N+1 · 랭킹 · 트랜잭션 정합성 · JWT/Redis 보안

---

## Docs

| | |
|:---|:---|
| [Backend README](hiresense-backend-dev/README.md) | Portfolio Summary · API · 아키텍처 · 배포 |
| [Mobile README](hiresense-mobile-dev/README.md) | 화면 맵 · API 연동 · 트러블슈팅 |
| [Swagger UI](http://localhost:8000/swagger-ui/index.html) | 로컬 API 인터랙티브 문서 |

---

<div align="center">

**Hiresense** — AI Interview · Auto Scoring · Ranking

</div>
