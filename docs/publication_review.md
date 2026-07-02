# Publication Review

GitHub 공개 전 확인용 문서입니다.

## 공개 가능한 파일

| 구분 | 파일/폴더 | 공개 사유 |
|---|---|---|
| 실행 코드 | `app.py`, `mm2_portfolio/` | 샘플 데이터만 읽는 포트폴리오용 축약 코드입니다. |
| 화면 | `templates/`, `static/` | 샘플 검증 화면입니다. |
| 샘플 데이터 | `sample_data/*.csv` | 임의 금액과 가명만 포함한 공개용 데이터입니다. |
| 문서 | `README.md`, `docs/architecture.md` | 공개용 설명 문서입니다. |
| 테스트 | `tests/` | 샘플 검증 로직과 Excel 출력 구조를 확인합니다. |
| 안전장치 | `.gitignore` | 민감 파일과 실행 결과가 커밋되지 않도록 차단합니다. |

## 제외한 민감 파일

| 구분 | 원본 위치 예시 | 제외 이유 |
|---|---|---|
| 운영 설정 | `config/`, `config.py`, `config.yaml`, `app_settings.json` | 회사별 업무 규칙, 계정/선박/거래처 설정이 포함될 수 있습니다. |
| 원본 데이터 | `runtime/uploads/`, `runtime/userdata/`, `userdata/` | 실제 업로드 파일과 사용자별 작업 상태가 포함될 수 있습니다. |
| 산출물 | `runtime/output/`, `runtime/userdata/*/output/` | 실제 결산 명세서, PPT, 검증 결과가 포함될 수 있습니다. |
| 로그 | `logs/`, `runtime/logs/`, `debug.log` | 파일명, 사용자명, 로컬 경로, 오류 내용이 포함될 수 있습니다. |
| 실제 fixture | `tests/fixtures/real_world/` | 익명화 이름이어도 실제 구조와 금액 패턴이 남을 수 있어 제외했습니다. |
| 템플릿/참고자료 | `templates/`, `resources/templates/`, `reference_workbooks/` | 회사 양식 또는 업무 산출물 형식이 포함될 수 있습니다. |
| 빌드/배포 파일 | `specs/`, `.venv/`, build 결과 | 로컬 실행 환경과 배포 설정이 포함될 수 있습니다. |

## GitHub 공개 전 체크리스트

- [ ] `git status --short`로 `mm2-portfolio/` 외 파일이 섞이지 않았는지 확인합니다.
- [ ] `mm2-portfolio` 안에서 `python -m pytest -q`가 통과하는지 확인합니다.
- [ ] `git check-ignore -v`로 Excel, PPT, 로그, 설정 파일이 무시되는지 확인합니다.
- [ ] `rg`로 실제 회사명, 거래처명, 선박명, 사용자명, 로컬 경로가 남아 있지 않은지 확인합니다.
- [ ] `sample_data/`의 금액과 이름이 모두 임의값인지 다시 확인합니다.
- [ ] GitHub 저장소를 public으로 바꾸기 전, 웹 화면에서 README와 파일 목록을 한 번 더 검토합니다.
