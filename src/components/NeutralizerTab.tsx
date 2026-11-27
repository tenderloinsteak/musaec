"use client";

import { Activity, ArrowRight, Check, CircleAlert, Clock3, ExternalLink, RefreshCw, Rss, ScanSearch, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import archivedNews from "@/data/neutralNews.json";
import editorialNews from "@/data/neutralNewsBriefs.json";
import type { NewsCategory, NewsEditorialBrief, NewsStory, NewsWatchData } from "@/types/news";

const refreshIntervalMs = 15 * 60 * 1000;
const categories: Array<{ id: "all" | NewsCategory; label: string }> = [
  { id: "all", label: "전체" }, { id: "정치", label: "정치" }, { id: "경제", label: "경제" },
  { id: "사회", label: "사회" }, { id: "국제", label: "국제" }, { id: "기타", label: "기타" },
];
const briefList = (editorialNews as { briefs: NewsEditorialBrief[] }).briefs;

function reportTime(value: string | null | undefined) {
  if (!value) return "확인 중";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "확인 중";
  return new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Seoul" }).format(date);
}

function briefForStory(story: NewsStory) {
  const articleIds = new Set(story.articles.map(article => article.id));
  return briefList.find(brief => brief.articleIds.some(id => articleIds.has(id)));
}

function SourcedPoint({ text, sourceName, sourceUrl }: { text: string; sourceName: string; sourceUrl: string }) {
  return <li>
    <p>{text}</p>
    <a href={sourceUrl} target="_blank" rel="noreferrer">{sourceName} 원문 <ExternalLink size={13} aria-hidden="true" /></a>
  </li>;
}

function StoryCard({ story }: { story: NewsStory }) {
  const brief = briefForStory(story);
  return <article className="panel news-story" aria-labelledby={`story-${story.id}`}>
    <header className="news-story-head">
      <div className="news-story-tags"><span>{story.category}</span><span>매체 {story.sourceCount}곳 · 보도 {story.articleCount}건</span></div>
      <time dateTime={story.latestAt ?? undefined}>최근 보도 {reportTime(story.latestAt)}</time>
    </header>
    <h3 id={`story-${story.id}`}>{story.title}</h3>

    {brief ? <section className="news-reviewed-brief" aria-label="출처를 확인한 뉴스 브리프">
      <div className="news-reviewed-label"><ShieldCheck size={16} aria-hidden="true" /><strong>검수 브리프</strong><span>검토 {reportTime(brief.reviewedAt)}</span></div>
      <p className="news-brief-summary">{brief.summary}</p>
      {brief.facts.length > 0 && <div className="news-brief-block"><h4>확인된 사실</h4><ul>{brief.facts.map((point, index) => <SourcedPoint key={`${point.sourceUrl}-${index}`} {...point} />)}</ul></div>}
      {brief.positions.length > 0 && <div className="news-brief-block"><h4>주체별 입장</h4><ul>{brief.positions.map((point, index) => <li key={`${point.sourceUrl}-${index}`}>
        <strong>{point.speaker}</strong><p>{point.text}</p><a href={point.sourceUrl} target="_blank" rel="noreferrer">{point.sourceName} 원문 <ExternalLink size={13} aria-hidden="true" /></a>
      </li>)}</ul></div>}
      {brief.unknowns.length > 0 && <div className="news-brief-block news-unknowns"><h4>아직 확인되지 않은 점</h4><ul>{brief.unknowns.map((point, index) => <li key={`${point.text}-${index}`}>
        <p>{point.text}</p>{point.sources?.map(source => <a key={source.sourceUrl} href={source.sourceUrl} target="_blank" rel="noreferrer">{source.sourceName} 원문 <ExternalLink size={13} aria-hidden="true" /></a>)}
      </li>)}</ul></div>}
    </section> : <div className="news-unreviewed"><CircleAlert size={16} aria-hidden="true" /><p><strong>원문 비교용 자동 묶음 · 검수 요약 없음</strong><span>제목이 비슷한 보도를 모았어요. 제목만으로 사실이나 입장을 추정하지 않습니다.</span></p></div>}

    <details className="news-source-details">
      <summary>매체별 원문 비교 <span>{story.articleCount}건</span></summary>
      <ul>{story.articles.map(article => <li key={article.id}>
        <div><strong>{article.sourceName}</strong><time dateTime={article.publishedAt ?? undefined}>{reportTime(article.publishedAt)}</time></div>
        <a href={article.url} target="_blank" rel="noreferrer">{article.title}<ExternalLink size={13} aria-hidden="true" /></a>
      </li>)}</ul>
    </details>
  </article>;
}

export function NeutralizerTab() {
  const [data, setData] = useState<NewsWatchData>(archivedNews as NewsWatchData);
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | NewsCategory>("all");
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);

  const update = useCallback(async (refresh = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    if (refresh) setRefreshing(true);
    setError("");
    try {
      const response = await fetch(`/api/news-watch${refresh ? "?refresh=1" : ""}`, {
        signal: controller.signal,
        cache: refresh ? "no-store" : "default",
      });
      if (!response.ok) throw new Error("news feed unavailable");
      const incoming = await response.json() as NewsWatchData;
      if (!controller.signal.aborted) setData(incoming);
    } catch {
      if (!controller.signal.aborted) setError("최신 보도에 연결하지 못했어요. 저장된 자료가 있으면 계속 보여드려요.");
    } finally {
      if (!controller.signal.aborted) {
        setBusy(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => { void update(); }, 0);
    const interval = window.setInterval(() => { void update(); }, refreshIntervalMs);
    return () => { window.clearTimeout(first); window.clearInterval(interval); request.current?.abort(); };
  }, [update]);

  const availableSources = data.sources.filter(source => source.ok).length;
  const stories = data.stories.filter(story => filter === "all" || story.category === filter);
  const latestArticles = data.articles
    .filter(article => filter === "all" || article.category === filter)
    .slice(0, 6);
  const allFeedsUnavailable = data.sources.length > 0 && availableSources === 0;

  return <section className="news" aria-labelledby="main-title" aria-busy={busy}>
    <header className="news-hero">
      <div>
        <div className="section-label"><Rss size={17} aria-hidden="true" /> 중립 뉴스</div>
        <h1 id="main-title" tabIndex={-1}>같은 사건인데,<br />뉴스마다 왜 다르게 들릴까요?</h1>
        <p>여러 매체의 보도를 사건별로 모아, 제목과 원문을 나란히 비교해요.</p>
      </div>
      <div className="news-update-panel" aria-label="뉴스 수집 상태">
        <div className="news-update-title"><Activity size={17} aria-hidden="true" /><strong>자동 수집 현황</strong></div>
        <div className="news-update-metrics">
          <div><span>연결된 매체</span><strong>{data.sources.length ? `${availableSources} / ${data.sources.length}` : "확인 중"}</strong></div>
          <div><span>겹친 보도</span><strong>{data.stories.length.toLocaleString("ko-KR")} 묶음</strong></div>
          <div><span>최근 확인</span><strong>{reportTime(data.checkedAt)}</strong></div>
        </div>
        <button type="button" className="button small" onClick={() => void update(true)} disabled={busy}>
          <RefreshCw size={15} aria-hidden="true" className={refreshing ? "news-refreshing" : undefined} /> 지금 확인
        </button>
      </div>
    </header>

    <ol className="news-flow" aria-label="뉴스를 모아 읽는 과정">
      <li><span>01</span><div><strong>자동 수집</strong><small>공식 RSS · 15분마다 확인</small></div></li>
      <li><ArrowRight size={16} aria-hidden="true" /> <span>02</span><div><strong>사건별 묶기</strong><small>비슷한 제목을 자동 비교</small></div></li>
      <li><ArrowRight size={16} aria-hidden="true" /> <span>03</span><div><strong>원문 확인</strong><small>매체별 보도를 직접 대조</small></div></li>
    </ol>

    <section className="news-method" aria-labelledby="news-method-title">
      <div className="news-method-icon"><ScanSearch size={18} aria-hidden="true" /></div>
      <div><h2 id="news-method-title">제목만으로 사실을 만들지 않아요</h2>
        <p>자동 묶음은 원문을 비교하기 위한 시작점이에요. 검수 브리프가 있을 때만 확인된 사실, 주체별 주장, 아직 모르는 점을 출처와 함께 보여줘요.</p></div>
    </section>

    <div className="news-section-heading">
      <div><h2>최근 보도</h2><p>기사 제목과 링크를 수집해요. 기사 본문은 원문에서 확인하세요.</p></div>
      <div className="news-source-state" role="status" aria-live="polite">
        {busy ? <><Clock3 size={15} aria-hidden="true" /> 최신 보도 확인 중</> : allFeedsUnavailable ? <><CircleAlert size={15} aria-hidden="true" /> 저장 자료 표시 중</> : <><Check size={15} aria-hidden="true" /> {availableSources}개 매체 연결</>}
      </div>
    </div>

    <div className="chips news-filters" role="group" aria-label="뉴스 분야 필터">
      {categories.map(category => <button key={category.id} type="button" className="chip" aria-pressed={filter === category.id} onClick={() => setFilter(category.id)}>{category.label}</button>)}
    </div>
    {error && <p className="news-error" role="status">{error}</p>}

    {latestArticles.length > 0 && <section className="news-latest-section" aria-labelledby="news-latest-title">
      <div className="news-section-heading"><div><h2 id="news-latest-title">최신 기사</h2><p>여러 매체가 함께 다루지 않은 기사도 최근순으로 보여드려요.</p></div><span className="news-source-state">{latestArticles.length}건</span></div>
      <ul className="news-latest-list">{latestArticles.map(article => <li key={article.id}>
        <div><span>{article.sourceName}</span><time dateTime={article.publishedAt ?? undefined}>{reportTime(article.publishedAt)}</time><span>{article.category}</span></div>
        <a href={article.url} target="_blank" rel="noreferrer">{article.title}<ExternalLink size={14} aria-hidden="true" /></a>
      </li>)}</ul>
    </section>}

    {stories.length > 0 ? <>
      <div className="news-section-heading"><div><h2>여러 매체가 함께 다룬 사건</h2><p>비슷한 제목의 보도를 모아 원문을 비교해요.</p></div></div>
      <div className="news-story-list">{stories.map(story => <StoryCard key={story.id} story={story} />)}</div>
    </> : latestArticles.length > 0 ? null : data.articles.length > 0 ? <section className="news-empty panel" aria-live="polite">
      <CircleAlert size={20} aria-hidden="true" />
      <div><strong>{filter === "all" ? "아직 여러 매체에서 겹친 보도를 찾지 못했어요." : `${filter} 분야의 여러 매체 보도가 아직 모이지 않았어요.`}</strong>
        <p>서로 다른 매체의 제목이 충분히 비슷할 때만 한 묶음으로 보여줘요.</p></div>
    </section> : <section className="news-empty panel" aria-live="polite">
      <Rss size={20} aria-hidden="true" />
      <div><strong>{busy ? "최신 보도를 모으고 있어요." : "표시할 기사가 아직 없어요."}</strong>
        <p>수집이 끝나면 여러 매체가 함께 다룬 사건부터 보여드려요.</p></div>
    </section>}

    <p className="news-footnote"><ShieldCheck size={15} aria-hidden="true" /> 수집 시각과 연결 상태를 공개해요. 기사 원문과 검수된 요약을 구분해 보여드려요.</p>
  </section>;
}
