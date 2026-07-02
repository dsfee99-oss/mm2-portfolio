# Architecture

이 문서는 공개용 포트폴리오 버전의 구조를 설명합니다. 운영 프로젝트의 실제 설정, 원천 파일, 업무 규칙, 회사별 예외값은 포함하지 않았습니다.

## 전체 구조

```mermaid
flowchart LR
    A["sample_data/*.csv"] --> B["sample_loader.py"]
    B --> C["validation.py"]
    C --> D["Flask API"]
    C --> E["reports.py"]
    D --> F["Browser UI"]
    E --> G["outputs/*.xlsx"]
```

## 폴더 역할

| 경로 | 역할 |
|---|---|
| `app.py` | Flask 진입점입니다. 화면, 검증 API, Excel 다운로드 API를 제공합니다. |
| `mm2_portfolio/sample_loader.py` | 샘플 CSV를 읽고 필수 컬럼을 확인합니다. |
| `mm2_portfolio/validation.py` | 금액 차이, 손익, 재고 차이를 계산하고 상태값을 분류합니다. |
| `mm2_portfolio/reports.py` | 검증 결과를 Excel workbook으로 작성합니다. |
| `sample_data/` | 공개 가능한 임의 샘플 CSV만 보관합니다. |
| `templates/`, `static/` | 샘플 검증 화면을 구성합니다. |
| `tests/` | 핵심 검증 로직과 Excel 시트 계약을 확인합니다. |

## 데이터 흐름

1. 사용자가 화면에서 샘플 검증을 실행합니다.
2. Flask가 `sample_data/`의 CSV 파일을 읽습니다.
3. loader가 필수 컬럼 누락 여부를 먼저 확인합니다.
4. validation 계층이 결산 명세서, 선박별 손익, 재고 차이를 계산합니다.
5. API는 요약 건수와 상세 결과를 JSON으로 반환합니다.
6. Excel 다운로드 API는 같은 검증 결과를 workbook으로 저장합니다.
7. 생성된 `outputs/*.xlsx`는 실행 결과이므로 Git에 포함하지 않습니다.

## 상태 분류 기준

| 상태 | 의미 |
|---|---|
| `ok` | 차이가 없거나 계산 결과가 정상 범위입니다. |
| `within_tolerance` | 결산 담당자가 정한 허용 차이 안에 있습니다. |
| `review` | 금액 또는 수량 차이를 담당자가 확인해야 합니다. |
| `blocked` | 산출물 확정 전 원천 자료 재확인이 필요한 중요 차이입니다. |

## 운영 프로젝트와 분리한 이유

운영 프로젝트에는 실제 결산 자료, 업무 설정, 업로드 이력, 로그, 산출물, 회사별 예외 규칙이 함께 존재합니다. 채용 포트폴리오에서는 업무 문제 해결 방식과 자동화 구조만 보여주는 것이 목적이므로, 실제 자료를 제외하고 샘플 데이터 기반 데모로 분리했습니다.
