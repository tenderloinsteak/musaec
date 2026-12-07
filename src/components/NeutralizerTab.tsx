"use client";

import { Activity, Check, CircleAlert, Clock3, ExternalLink, RefreshCw, Rss } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import archivedNews from "@/data/neutralNews.json";
import editorialNews from "@/data/neutralNewsBriefs.json";
import type { NewsCategory, NewsEditorialBrief, NewsStory, NewsWatchData } from "@/types/news";
import { NewsCardConverter } from "./NewsCardConverter";
import "./neutral-news.css";

const refreshIntervalMs = 15 * 60 * 1000;
const articlesPerPage = 20;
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

function SourcedPoint({ text, sourceName, sourceUrl }: { text: string; sourceName: string; sourceUrl: string }) {
  return <li>
    <p>{text}</p>
    <a href={sourceUrl} target="_blank" rel="noreferrer">{sourceName} 원문 <ExternalLink size={13} aria-hidden="true" /></a>
  </li>;
}

function EditorialCard({ brief, onConvert }: { brief: NewsEditorialBrief; onConvert: (topic: string) => void }) {
  return <article className="panel news-story" aria-labelledby={`brief-${brief.id}`}>
    <header className="news-story-head">
      <div className="news-story-tags"><span>{brief.category}</span></div>
      <time dateTime={brief.reviewedAt}>검토 {brief.reviewedAt.replaceAll("-", ". ")}</time>
    </header>
    <h3 id={`brief-${brief.id}`}>{brief.title}</h3>
    <p className="news-brief-summary">{brief.summary}</p>
    <p className="news-event-date">{brief.eventLabel} · <time dateTime={brief.eventDate}>{brief.eventDate.replaceAll("-", ". ")}</time></p>
    <details className="news-source-details">
      <summary>사실과 입장, 출처 보기</summary>
      <div className="news-reviewed-brief">
        <div className="news-brief-block"><h4>보도에서 확인한 사실</h4><ul>{brief.facts.map(point => <SourcedPoint key={point.text} {...point} />)}</ul></div>
        {brief.positions.length > 0 && <div className="news-brief-block"><h4>주체별 입장</h4><ul>{brief.positions.map(point => <li key={point.text}>
          <strong>{point.speaker}</strong><p>{point.text}</p><a href={point.sourceUrl} target="_blank" rel="noreferrer">{point.sourceName} 원문 <ExternalLink size={13} aria-hidden="true" /></a>
        </li>)}</ul></div>}
        {brief.unknowns.length > 0 && <div className="news-brief-block"><h4>아직 확인되지 않은 점</h4><ul>{brief.unknowns.map(point => <li key={point.text}>
          <p>{point.text}</p>{point.sources?.map(source => <a key={source.sourceUrl} href={source.sourceUrl} target="_blank" rel="noreferrer">{source.sourceName} 원문 <ExternalLink size={13} aria-hidden="true" /></a>)}
        </li>)}</ul></div>}
      </div>
    </details>
    <button type="button" className="button small" onClick={() => onConvert(brief.policyTopic)}>이 쟁점으로 카드 만들기</button>
  </article>;
}

function StoryCard({ story }: { story: NewsStory }) {
  return <article className="panel news-story" aria-labelledby={`story-${story.id}`}>
    <header className="news-story-head">
      <div className="news-story-tags"><span>{story.category}</span><span>매체 {story.sourceCount}곳 · 보도 {story.articleCount}건</span></div>
      <time dateTime={story.latestAt ?? undefined}>최근 보도 {reportTime(story.latestAt)}</time>
    </header>
    <h4 id={`story-${story.id}`}>{story.title}</h4>
    {Boolean(story.comparisonTerms?.length) && <p className="news-common-terms">두 매체 제목에서 겹친 단어 · {story.comparisonTerms?.join(" · ")}</p>}
    <details className="news-source-details">
      <summary>매체별 원문 비교 <span>{story.articleCount}건</span></summary>
      <ul>{story.articles.map(article => <li key={article.id}>
        <div><strong>{article.sourceName}</strong><time dateTime={article.publishedAt ?? undefined}>{reportTime(article.publishedAt)}</time></div>
        <a href={article.url} target="_blank" rel="noreferrer">{article.title}<ExternalLink size={13} aria-hidden="true" /></a>
        {article.preview && <p className="news-feed-preview"><strong>매체 RSS 발췌</strong> {article.preview}</p>}
      </li>)}</ul>
    </details>
  </article>;
}

function NewsArchive() {
  const [data, setData] = useState<NewsWatchData>(archivedNews as NewsWatchData);
  const [busy, setBusy] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | NewsCategory>("all");
  const [articlePage, setArticlePage] = useState(0);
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
  const filteredArticles = data.articles.filter(article => filter === "all" || article.category === filter);
  const articlePageCount = Math.ceil(filteredArticles.length / articlesPerPage);
  const currentPage = Math.min(articlePage, Math.max(0, articlePageCount - 1));
  const visibleArticles = filteredArticles.slice(currentPage * articlesPerPage, (currentPage + 1) * articlesPerPage);
  const allFeedsUnavailable = data.sources.length > 0 && availableSources === 0;

  return <section aria-labelledby="news-archive-title" aria-busy={busy}>
    <div className="news-section-heading">
      <div><h2 id="news-archive-title">수집 기사</h2><p>공개 RSS 기사와 제목이 비슷한 보도 묶음을 확인하세요.</p></div>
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
    <div className="news-section-heading">
      <div><h3>기사 원문</h3><p>{filteredArticles.length.toLocaleString("ko-KR")}건 · 최신순</p></div>
      <div className="news-source-state" role="status" aria-live="polite">
        {busy ? <><Clock3 size={15} aria-hidden="true" /> 최신 보도 확인 중</> : allFeedsUnavailable ? <><CircleAlert size={15} aria-hidden="true" /> 저장 자료 표시 중</> : <><Check size={15} aria-hidden="true" /> {availableSources}개 매체 연결</>}
      </div>
    </div>

    <div className="chips news-filters" role="group" aria-label="뉴스 분야 필터">
      {categories.map(category => <button key={category.id} type="button" className="chip" aria-pressed={filter === category.id} onClick={() => { setFilter(category.id); setArticlePage(0); }}>{category.label}</button>)}
    </div>
    {error && <p className="news-error" role="status">{error}</p>}

    {visibleArticles.length > 0 && <div className="news-latest-section">
      <ul className="news-latest-list">{visibleArticles.map(article => <li key={article.id}>
        <div><span>{article.sourceName}</span><time dateTime={article.publishedAt ?? undefined}>{reportTime(article.publishedAt)}</time><span>{article.category}</span></div>
        <a href={article.url} target="_blank" rel="noreferrer">{article.title}<ExternalLink size={14} aria-hidden="true" /></a>
        {article.preview && <p className="news-feed-preview"><strong>매체 RSS 발췌</strong> {article.preview}</p>}
      </li>)}</ul>
      {articlePageCount > 1 && <nav className="panel-actions news-pagination" aria-label="기사 페이지 이동">
        <button type="button" className="button quiet small" disabled={currentPage === 0} onClick={() => setArticlePage(currentPage - 1)}>이전</button>
        <span aria-live="polite">{currentPage + 1} / {articlePageCount}페이지</span>
        <button type="button" className="button quiet small" disabled={currentPage + 1 >= articlePageCount} onClick={() => setArticlePage(currentPage + 1)}>다음</button>
      </nav>}
    </div>}

    {stories.length > 0 ? <>
      <div className="news-section-heading"><div><h3>제목이 비슷한 보도 묶음</h3><p>기사 제목을 기준으로 묶었어요.</p></div></div>
      <div className="news-story-list">{stories.map(story => <StoryCard key={story.id} story={story} />)}</div>
    </> : filteredArticles.length > 0 ? null : data.articles.length > 0 ? <section className="news-empty panel" aria-live="polite">
      <CircleAlert size={20} aria-hidden="true" />
      <div><strong>{filter} 분야에서 수집한 기사가 없어요.</strong></div>
    </section> : <section className="news-empty panel" aria-live="polite">
      <Rss size={20} aria-hidden="true" />
      <div><strong>{busy ? "최신 보도를 모으고 있어요." : "표시할 기사가 아직 없어요."}</strong></div>
    </section>}
  </section>;
}

const views = [
  { id: "briefs", label: "뉴스 브리프" },
  { id: "converter", label: "블라인드 카드 만들기" },
  { id: "archive", label: "수집 기사" },
] as const;

export function NeutralizerTab() {
  const [view, setView] = useState<typeof views[number]["id"]>("briefs");
  const [initialTopic, setInitialTopic] = useState("");
  const converterControl = useRef<HTMLButtonElement>(null);

  function convert(topic: string) {
    setInitialTopic(topic);
    setView("converter");
    converterControl.current?.focus();
  }

  return <section className="news" aria-labelledby="main-title">
    <header className="news-hero news-hero-briefs">
      <div>
        <div className="section-label"><Rss size={17} aria-hidden="true" /> 중립 뉴스</div>
        <h1 id="main-title" tabIndex={-1}>뉴스의 쟁점을 한눈에</h1>
        <p>원문을 확인해 핵심 사실과 주체별 입장, 아직 알 수 없는 점을 정리했어요.</p>
      </div>
    </header>
    <div className="chips news-filters" role="group" aria-label="중립 뉴스 보기">
      {views.map(item => <button key={item.id} type="button" className="chip" aria-pressed={view === item.id}
        ref={item.id === "converter" ? converterControl : undefined} onClick={() => setView(item.id)}>{item.label}</button>)}
    </div>
    {view === "briefs" && <section aria-labelledby="news-briefs-title">
      <h2 className="sr-only" id="news-briefs-title">뉴스 브리프</h2>
      <div className="news-story-list">{briefList.map(brief => <EditorialCard key={brief.id} brief={brief} onConvert={convert} />)}</div>
    </section>}
    {view === "converter" && <NewsCardConverter key={initialTopic} initialTopic={initialTopic} />}
    {view === "archive" && <NewsArchive />}
  </section>;
}
