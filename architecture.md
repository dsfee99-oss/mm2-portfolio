# Architecture

이 문서는 실제 운영 프로젝트의 구조를 공개 가능한 수준으로 요약한 자료입니다. 회사별 설정, 실제 원천 파일, 계정별 세부 규칙, 거래처/선박/금액 정보는 포함하지 않았습니다.

## 운영본 전체 구조

```mermaid
flowchart TD
    User["사용자 / 브라우저"] --> UI["static/\n화면, 메뉴, 업로드, 진행률 UI"]
    UI --> Routes["routes/\nFlask API endpoint"]
    Routes --> Services["services/\n업무 흐름 조립, 검증, 상태 관리"]
    Services --> Queue["작업 큐\n긴 작업 진행률과 순서 관리"]
    Queue --> Engines["engines/\n계산, Excel/PPT 생성, 결과 검증"]
    Routes -. 일부 legacy helper .-> Engines

    Engines --> Statement["결산 명세서 엔진"]
    Engines --> PnL["선박별 손익 엔진"]
    Engines --> Inventory["재고 검증 엔진"]
    Engines --> PPT["보고용 PPT 엔진"]
    Engines --> Tax["세금계산서/세무 대사 엔진"]
    Engines --> Verify["원장/결과 검증 엔진"]
    Engines --> OutputAudit["산출물 검증과 이력 메타"]

    Services --> Runtime["runtime/\n업로드, 산출물, 사용자 상태"]
    Engines --> Runtime
    Services --> Config["config/, data/\n업무 규칙과 매핑"]
    Engines --> Config

    Tests["tests/\n업무 로직, API, 산출물 회귀 테스트"] --> Routes
    Tests --> Services
    Tests --> Engines
```

## 운영본 파일 구조도

```text
original-project/
+-- mm2.py                 Flask 앱 진입점, 라우트 등록, 작업 큐 초기화
+-- routes/                화면 버튼과 API 요청을 받는 HTTP 경계
+-- services/              업로드, 상태, 설정, 이력, 실행 흐름 조립
|   +-- statement_*         결산 명세서 실행과 계정별 입력 상태 관리
|   +-- account_file_*      원천 파일 업로드/다운로드/상태 응답 관리
|   +-- history_*           실행 이력과 재현성 패키지 관리
|   +-- settings/           규칙, 설정, 변경 이력 관리
|   +-- task_queue*         긴 작업 큐와 진행률 관리
+-- engines/               실제 계산과 산출물 생성 계층
|   +-- statement/          결산 명세서 시트 생성
|   +-- statement_render/   결산 명세서 Excel 렌더링
|   +-- pnl_analysis/       선박별 손익 분석
|   +-- inventory/          재고 명세서와 비교 검증
|   +-- ppt/                보고용 PPT 숫자 매핑과 생성
|   +-- tax_recon/          세금계산서/세무 대사
|   +-- verify/             원장과 산출물 검증
|   +-- output/             산출물 manifest와 검증 리포트
+-- static/                단일 페이지 화면과 기능별 JavaScript/CSS
|   +-- index_parts/        화면 영역별 HTML 조각
|   +-- ui/                 기능별 프론트엔드 모듈
+-- config/, data/         업무 규칙과 매핑 파일
+-- runtime/               실행 중 생성되는 업로드, 산출물, 사용자 상태
+-- tests/                 업무 로직, API, Excel/PPT 산출물 회귀 테스트
+-- docs/                  구조, 품질, 운영 기준 문서
```

## 주요 책임 경계

| 계층 | 운영본 역할 | 포트폴리오에서 보여주는 부분 |
|---|---|---|
| 화면 | 결산 명세서, 손익, 재고, PPT, 세금계산서, 주석 작성 등 업무 메뉴 제공 | 대표 화면 스크린샷과 샘플 검증 UI |
| Routes | 버튼/API 요청 검증, 응답 형식 유지 | `app.py`의 축약 API |
| Services | 파일 상태, 실행 흐름, 이력, 설정, 작업 큐 조립 | 샘플 데이터 로드와 검증 흐름 |
| Engines | 실제 계산, Excel/PPT 산출물 생성, 결과 검증 | 금액 차이, 손익, 재고 검증 로직 |
| Runtime | 실제 업로드 파일, 산출물, 사용자 상태 저장 | 공개본에서는 제외 |
| Config/Data | 계정별 규칙, 매핑, 회사별 예외값 관리 | 공개본에서는 제외 |
| Tests | 숫자 계산, API 계약, 산출물 구조 회귀 방지 | 샘플 검증 테스트 |

## 포트폴리오 공개본 대응 관계

| 운영본 구조 | 공개본 대체 방식 |
|---|---|
| `mm2.py`, `routes/` | `app.py`에 화면/API/다운로드 흐름을 축약 |
| `services/` | `mm2_portfolio/sample_loader.py`로 입력 확인 흐름 축약 |
| `engines/` | `mm2_portfolio/validation.py`, `reports.py`로 계산과 Excel 생성 흐름 축약 |
| `static/` | `templates/index.html`, `static/app.js`, `static/app.css`로 대표 화면만 재구성 |
| `runtime/`, 실제 업로드/산출물 | 공개본에서 제외하고 실행 결과는 `.gitignore`로 차단 |
| `config/`, `data/`, 회사별 규칙 | 공개본에서 제외 |
| 실제 테스트 fixture | 임의 샘플 CSV와 최소 테스트로 대체 |

## 데이터 흐름

1. 사용자가 브라우저 화면에서 업무를 선택하고 실행합니다.
2. 화면은 `/api/*` endpoint로 요청을 보냅니다.
3. route 계층은 요청을 검증하고 service 계층으로 넘깁니다.
4. service 계층은 업로드 상태, 설정, 실행 이력, 작업 큐를 조립합니다.
5. engine 계층은 원천 파일을 읽고 업무별 계산과 산출물 생성을 수행합니다.
6. 결과 파일과 실행 메타는 runtime 영역에 저장됩니다.
7. 화면은 진행률, 검증 결과, 다운로드 링크를 다시 표시합니다.

## 공개본에서 제외한 이유

운영본 구조에는 실제 결산 자료, 회사별 규칙, 사용자별 업로드 이력, 산출물, 로그, 설정값이 함께 존재합니다. 이 저장소는 채용 포트폴리오용이므로 전체 구조와 문제 해결 방식은 보여주되, 실제 데이터와 내부 규칙은 제외했습니다.
