# AGENTS.md

이 저장소는 회계 결산 자동화 경험을 보여주기 위한 공개용 포트폴리오 데모입니다. 실제 운영 프로젝트의 원본 코드, 회사별 설정, 원천자료, 산출물은 포함하지 않습니다.

## 공개 범위

- 샘플 CSV와 축약된 데모 코드만 사용합니다.
- 실제 회사명, 거래처명, 선박명, 사용자명, 금액, ERP 관련 정보는 추가하지 않습니다.
- 감사, 세무, 거래처, 원장, 실제 엑셀 원본, 실제 PPT 원본, 실제 산출 파일은 추가하지 않습니다.
- `runtime/`, `userdata/`, `uploads/`, `outputs/`, `logs/`, `config/`, `.env`는 커밋하지 않습니다.
- 화면이나 문서에 사내망 IP, 로컬 사용자 경로, 개인 토큰, API 키를 남기지 않습니다.

## 프로젝트 구조

| 경로 | 역할 |
|---|---|
| `app.py` | Flask 진입점입니다. 화면, 검증 API, Excel 다운로드 API를 제공합니다. |
| `mm2_portfolio/sample_loader.py` | 공개 샘플 CSV를 읽고 필수 컬럼을 확인합니다. |
| `mm2_portfolio/validation.py` | 명세서 대사, 선박별 손익, 재고 차이를 계산하고 상태값을 분류합니다. |
| `mm2_portfolio/reports.py` | 검증 결과를 샘플 Excel workbook으로 작성합니다. |
| `templates/`, `static/` | 포트폴리오 데모 화면을 구성합니다. |
| `sample_data/` | 실제 자료와 무관한 임의 샘플 데이터만 보관합니다. |
| `docs/` | 공개 가능한 구조 설명과 공개 전 점검 문서를 둡니다. |
| `tests/` | 샘플 검증 로직과 Excel 출력 구조를 확인합니다. |

## 작업 원칙

- 공개본의 목적은 완전한 운영 제품 공개가 아니라, 결산 업무 자동화와 데이터 검증 경험을 설명하는 것입니다.
- 기능을 추가할 때는 먼저 실제 자료가 필요하지 않은 샘플 흐름인지 확인합니다.
- 샘플 데이터가 필요한 경우 이름과 금액은 모두 임의값으로 작성합니다.
- 실행 중 생성되는 `outputs/*.xlsx`는 결과물 확인용이며 Git에 포함하지 않습니다.
- 문서나 화면 문구를 추가할 때는 내부 회사명, 실제 거래명, 실제 선박명처럼 추적 가능한 정보를 쓰지 않습니다.

## 실행과 확인

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

```powershell
.\.venv\Scripts\python.exe -m pytest -q
```

## 공개 전 점검

- `git status --short`로 의도하지 않은 파일이 섞이지 않았는지 확인합니다.
- `rg`로 회사명, 거래처명, 선박명, 사용자명, 로컬 경로, IP 주소가 남아 있지 않은지 확인합니다.
- Excel, PPT, PDF, 로그, 설정 파일이 커밋 대상에 들어가지 않았는지 확인합니다.
- GitHub public 전환 전 README, `docs/architecture.md`, `docs/publication_review.md`를 웹 화면에서 다시 확인합니다.
