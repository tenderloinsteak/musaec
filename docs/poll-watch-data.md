# 여론조사 자료 갱신

여론조사 화면은 자료 유형마다 갱신 경로가 다릅니다.

| 자료 | 편집·수집 위치 | 갱신 방법 |
| --- | --- | --- |
| 주제별 정책 이슈 추이 | `src/data/pollWatchHighlights.json` | 주제 하나를 객체 하나로 추가하거나 해당 주제의 조사 시점·수치·원문 URL을 수정합니다. |
| 전국 정당 지지율 누적 자료 | `src/data/nationalPartyPolls.json` | 직접 편집하지 않습니다. `scripts/collect-party-polls.py`가 중앙여심위 주간 XLSX를 읽어 갱신합니다. |
| 최신 등록 조사 | `src/data/registeredPolls.json` | 실시간 목록을 읽지 못할 때 쓰는 대체 자료입니다. 등록 목록은 화면에서 5분마다 확인합니다. |

공개 Sites Worker는 페이지가 요청될 때 중앙여심위의 최신 주간 공고와 XLSX를 직접 읽고, 성공한 파일을 6시간 동안 재사용합니다. 원자료 서버에 연결하지 못하면 빌드에 포함한 `nationalPartyPolls.json` 스냅샷을 사용합니다. 따라서 누적 그래프의 최신 자료 시각과 최근 등록 조사 목록의 확인 시각은 별도로 봐야 합니다.

저장용 백업 수집 작업은 매일 오전 10시 17분(한국 시간)에 실행됩니다. GitHub Actions의 `Collect election polling data` 워크플로를 수동 실행할 수도 있습니다. 새 데이터는 `nationalPartyPolls.json`에 조사 ID 기준으로 병합되므로 다시 실행해도 같은 조사가 중복 저장되지 않습니다. 백업 JSON은 다음 배포 때 포함되며, 공개 화면의 빠른 반영은 Worker가 원자료를 직접 확인하는 경로가 담당합니다.

주제별 추이를 추가할 때는 `id`, `title`, `points`를 사용합니다. 각 `points` 항목에는 `date`, `support`, `url`을 넣습니다. 수치는 원문에 실린 퍼센트 값을 사용하고, 조사기관·원문이 분명하지 않은 값은 추가하지 않습니다.
