# 중립 뉴스 자료 갱신

## 뉴스 브리프

중립 뉴스 탭은 `src/data/neutralNewsBriefs.json`에 등록한 브리프부터 보여줍니다. 브리프는 RSS 수집 기간과 별개로 유지합니다. 업데이트할 때 기사 원문을 확인하고 사실, 입장, 확인할 점을 각각 정리합니다. 각 항목에 근거가 되는 원문을 연결합니다. 비교할 입장이 없으면 `positions` 배열을 비워 둡니다.

```json
{
  "id": "editorial-id",
  "title": "쟁점을 설명하는 제목",
  "category": "사회",
  "eventDate": "2026-11-27",
  "eventLabel": "보고 일자",
  "reviewedAt": "2026-11-27",
  "policyTopic": "블라인드 카드로 검토할 한 가지 정책",
  "summary": "보도에서 확인한 핵심을 간단히 요약합니다.",
  "facts": [
    { "text": "확인한 사실", "sourceName": "매체 또는 기관", "sourceUrl": "https://..." }
  ],
  "positions": [
    { "speaker": "발언 주체", "text": "출처에 실린 입장", "sourceName": "매체 또는 기관", "sourceUrl": "https://..." }
  ],
  "unknowns": [
    { "text": "아직 확인되지 않은 점", "sources": [] }
  ]
}
```

`policyTopic`은 브리프에서 블라인드 카드로 이동할 때 사용합니다. 변환기는 `POST /api/neutralize`로 제목이나 공약을 받아 기대와 우려를 한 카드에 담습니다. 환경에 OpenAI 키가 없거나 응답을 만들 수 없으면 쟁점 자료집이나 공통 검토 질문을 사용합니다. 화면에 카드 생성 방식을 표시합니다.

## 수집 기사

1. `src/lib/newsWatch.mjs`가 연합뉴스와 MBN의 공개 RSS를 읽습니다.
2. 수집기는 제목, 원문 URL, 매체, 게시 시각을 기록합니다. RSS가 설명을 제공하면 출처를 표시한 짧은 발췌를 덧붙입니다.
3. 서로 다른 매체에서 제목이 비슷한 보도를 묶고 제목에 겹치는 단어를 표시합니다. 검수 브리프는 원문을 확인하고 별도로 작성합니다.
4. 수집 기사 화면은 `/api/news-watch`에서 최신 피드를 15분 간격으로 확인합니다. 공개 Sites Worker도 같은 API를 제공합니다. 피드 연결이 끊기면 저장된 자료와 연결 상태를 보여줍니다.
5. 저장소의 GitHub Actions는 30분 간격으로 `src/data/neutralNews.json`의 대체 스냅샷을 확인합니다. 공개 사이트는 Worker에서 RSS를 직접 확인합니다.

| 매체 | 공개 피드 |
| --- | --- |
| 연합뉴스 | <https://www.yna.co.kr/rss/news.xml> |
| MBN | <https://www.mbn.co.kr/rss/> |

피드 주소 및 수집 매체는 `src/lib/newsWatch.mjs`에서 관리합니다. 예약 작업 주기는 `.github/workflows/collect-neutral-news.yml`에서 관리합니다.
