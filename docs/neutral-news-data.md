# 중립 뉴스 자료 갱신

## 수집 흐름

1. `src/lib/newsWatch.mjs`가 연합뉴스·MBN의 공개 RSS를 읽습니다.
2. 수집기는 제목, 원문 URL, 매체, 게시 시각만 보관합니다. 본문, RSS 요약문, 이미지, 댓글은 저장하지 않습니다.
3. 같은 분야에서 제목의 문자 유사도가 높은 기사를 자동으로 묶습니다. 두 개 이상 매체가 포함된 묶음만 사건 후보로 보여줍니다.
4. 앱은 `/api/news-watch`에서 최신 피드를 최대 15분 간격으로 확인합니다. 공개 Sites Worker에도 같은 API 경로가 있습니다. 서버가 피드에 연결하지 못하면 저장된 스냅샷을 유지하고 연결 상태를 표시합니다.
5. GitHub Actions는 30분마다 `src/data/neutralNews.json`에 최근 기사와 수집 상태를 보관합니다. 기사나 연결 상태가 바뀌지 않으면 매번 커밋하지 않습니다.

GitHub Actions는 저장소의 대체 스냅샷을 갱신하며 사이트를 배포하지는 않습니다. 공개 화면은 Worker가 RSS를 직접 확인해 새 기사를 보여주고, 피드 연결이 끊겼을 때 저장된 스냅샷으로 이어집니다.

## 중립 브리프 작성

자동 묶음은 기사 제목이 비슷하다는 뜻입니다. 사건의 사실이나 매체의 관점이 같다는 뜻은 아닙니다. 제목만으로 사실 요약을 만들지 않습니다.

검수된 브리프는 `src/data/neutralNewsBriefs.json`의 `briefs` 배열에 추가합니다. 항목 하나는 다음 구조를 사용합니다.

```json
{
  "id": "editorial-id",
  "articleIds": ["neutralNews.json에 있는 기사 id"],
  "reviewedAt": "2026-11-27T10:00:00+09:00",
  "summary": "확인된 사실만 짧게 요약합니다.",
  "facts": [
    { "text": "확인된 사실", "sourceName": "매체 또는 기관", "sourceUrl": "https://..." }
  ],
  "positions": [
    { "speaker": "발언 주체", "text": "출처에 실린 입장", "sourceName": "매체 또는 기관", "sourceUrl": "https://..." }
  ],
  "unknowns": [
    { "text": "아직 확인되지 않은 점", "sources": [] }
  ]
}
```

사실과 입장은 각각 원문 URL을 연결합니다. 서로 다른 입장이 확인되지 않으면 빈 배열로 둡니다. 양측의 비중을 맞추기 위해 주장을 만들지 않습니다. 업데이트는 이 JSON 파일과 매체별 원문 확인만으로 할 수 있습니다.

## 수집 설정

| 매체 | 공개 피드 |
| --- | --- |
| 연합뉴스 | <https://www.yna.co.kr/rss/news.xml> |
| MBN | <https://www.mbn.co.kr/rss/> |

피드 주소나 수집 매체를 바꿀 때는 `src/lib/newsWatch.mjs`의 `newsSources`를 수정합니다. 예약 작업은 `.github/workflows/collect-neutral-news.yml`의 cron으로 조정합니다. workflow는 기본 브랜치에 있어야 예약 실행됩니다. GitHub Actions 일정은 부하에 따라 늦어질 수 있으므로 앱에는 실제 확인 시각을 표시합니다.
