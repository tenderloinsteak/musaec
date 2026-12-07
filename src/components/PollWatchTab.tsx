"use client";

import { ChevronDown, ExternalLink, RefreshCw, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { registryUrl, snapshotPolls, trendSeries, webhookSpec, type NationalPartyPoll, type PartyPollSummary, type PollWatch } from "@/data/pollWatch";

import "./poll-watch.css";

const archiveUrl = "https://www.nesdc.go.kr/portal/bbs/B0000025/list.do?menuNo=200500";

type Channel = (typeof webhookSpec.channels)[number];
type Preview = { label: string; title: string; summary: string; url: string };

function reportDate(value: string | null | undefined) {
  if (!value) return "자료 확인 중";
  const date = new Date(value.length === 10 ? `${value}T12:00:00+09:00` : value);
  if (!Number.isFinite(date.getTime())) return "자료 확인 중";
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" }).format(date);
}

function reportDateTime(value: string | null | undefined) {
  if (!value) return "자료 확인 중";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "자료 확인 중";
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" }).format(date);
}

function IssueTrend({ series }: { series: typeof trendSeries[number] }) {
  const [active, setActive] = useState(-1);
  const dates = series.points.map(point => Date.parse(point.date.slice(0, 10).replaceAll(".", "-")));
  const first = dates[0];
  const duration = (dates.at(-1) ?? first) - first;
  const coords = series.points.map((point, index) => [
    37 + (duration > 0 && Number.isFinite(dates[index])
      ? (dates[index] - first) / duration
      : index / Math.max(1, series.points.length - 1)) * 279,
    110 - point.support,
  ]);
  return <article className="poll-issue">
    <h3>{series.title}</h3>
    {series.points.length > 0 && <svg className="poll-issue-plot" viewBox="0 0 330 123" role="img"
      aria-label={series.points.map(point => `${point.date} ${point.support}%`).join(", ")}>
      {[0, 50, 100].map(value => <g key={value}>
        <text x="0" y={114 - value} fontSize="12">{value}%</text>
        <line x1="37" x2="316" y1={110 - value} y2={110 - value} />
      </g>)}
      <polyline fill="none" strokeWidth="2" points={coords.map(point => point.join(",")).join(" ")} />
      {coords.map(([x, y], index) => <g key={series.points[index].url} onPointerEnter={() => setActive(index)} onPointerLeave={() => setActive(-1)} onClick={() => setActive(index)}>
        <circle cx={x} cy={y} r={active === index ? 6 : 4} />
        <circle className="poll-point-target" cx={x} cy={y} r="14" />
        <title>{series.points[index].date}: {series.points[index].support}%</title>
      </g>)}
    </svg>}
    <ol aria-label="조사별 결과">
      {series.points.map((point, index) => <li key={point.url}>
        <a href={point.url} target="_blank" rel="noreferrer" className="poll-issue-reading" data-highlight={active === index}
          onFocus={() => setActive(index)} onBlur={() => setActive(-1)} onPointerEnter={() => setActive(index)} onPointerLeave={() => setActive(-1)}>
          <strong>{point.support}%</strong>
          <span>{point.date}</span>
          <span className="poll-issue-source">한국갤럽 원문 <ExternalLink size={13} aria-hidden="true" /></span>
        </a>
      </li>)}
    </ol>
    {!series.points.length && <p className="empty">공개 조사 자료가 아직 없어요.</p>}
  </article>;
}

function PartySupportTrend({ polls, updatedAt, summary, busy }: {
  polls: NationalPartyPoll[]; updatedAt: string; summary?: PartyPollSummary; busy: boolean;
}) {
  const [requestedParty, setRequestedParty] = useState("더불어민주당");
  const partyOptions = [...new Set(polls.flatMap(poll => Object.keys(poll.partySupport)))];
  const party = partyOptions.includes(requestedParty) ? requestedParty : partyOptions[0] ?? "";
  const points = polls.flatMap(poll => {
    const time = Date.parse(poll.surveyDate ?? "");
    const support = poll.partySupport[party];
    return Number.isFinite(time) && Number.isFinite(support) ? [{ poll, time, support }] : [];
  }).sort((left, right) => left.time - right.time).slice(-24);
  const first = points[0];
  const latest = points.at(-1);
  const duration = first && latest ? latest.time - first.time : 0;
  const chartMaximum = Math.max(50, Math.ceil(Math.max(...points.map(point => point.support), 0) / 10) * 10);
  const recentReadings = points.slice(-8).map(point => point.support);
  const recentMin = Math.min(...recentReadings);
  const recentMax = Math.max(...recentReadings);
  const recentRange = recentMin === recentMax ? `${recentMax}%` : `${recentMin}~${recentMax}%`;
  const coords = points.map(({ time, support }) => [
    duration && first ? 41 + ((time - first.time) / duration) * 377 : 418,
    115 - (support / chartMaximum) * 100,
  ]);
  return <section className="panel result-panel poll-report-section poll-party-panel" id="party-trends" aria-labelledby="party-support-title">
    <div className="poll-section-heading">
      <div>
        <h2 id="party-support-title">정당 지지도</h2>
        <p className="section-description">중앙여심위 공개 자료 · 전국 단위 조사</p>
      </div>
      {partyOptions.length > 0 && <div className="poll-party-selector">
        <label className="select-label" htmlFor="party-support-select">정당 선택</label>
        <select id="party-support-select" value={party} onChange={event => setRequestedParty(event.target.value)}>
          {partyOptions.map(option => <option value={option} key={option}>{option}</option>)}
        </select>
      </div>}
    </div>
    {latest && first ? <>
      <div className="poll-chart-layout">
        <div className="poll-reading" aria-live="polite" aria-atomic="true">
          <div className="poll-reading-value">
            <p>가장 최근 조사</p>
            <strong>{latest.support}<span>%</span></strong>
            <p className="poll-reading-party">{party}</p>
          </div>
          <div className="poll-reading-context">
            <p>{latest.poll.pollster}<br />{latest.poll.surveyDateLabel}</p>
            <p>{latest.poll.method}{latest.poll.sampleSize ? ` · ${latest.poll.sampleSize.toLocaleString("ko-KR")}명` : ""}</p>
            <p className="poll-reading-range">최근 {recentReadings.length}건 범위 {recentRange}</p>
            <a className="source" href={latest.poll.sourceUrl} target="_blank" rel="noreferrer">
              {latest.poll.sourceUrl === registryUrl ? "중앙여심위 등록 목록" : "조사 원문"} <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
        <figure className="poll-plot">
          <figcaption>지지도 추이 <span>최근 {points.length}건</span></figcaption>
          <svg viewBox="0 0 432 133" role="img" aria-label={`${party} 최근 조사 ${points.length}건의 지지도 추이. 세로축은 0%부터 ${chartMaximum}%까지입니다. 아래 표에서 조사별 값을 볼 수 있습니다.`}>
            {[0, chartMaximum / 2, chartMaximum].map(grid => {
              const y = 115 - (grid / chartMaximum) * 100;
              return <g key={grid}>
                <text x="1" y={y + 4} fontSize="14">{grid}%</text>
                <line x1="41" x2="418" y1={y} y2={y} />
              </g>;
            })}
            {duration > 0 && <polyline fill="none" strokeWidth="1.8" points={coords.map(point => point.join(",")).join(" ")} />}
            {coords.map(([x, y], index) => <circle key={points[index].poll.id} cx={x} cy={y} r={index === points.length - 1 ? 5 : 3}>
              <title>{points[index].poll.surveyDateLabel} · {points[index].poll.pollster} · {points[index].support}%</title>
            </circle>)}
          </svg>
          <div className="poll-plot-dates">
            {first.time !== latest.time && <span>{reportDate(first.poll.surveyDate)}</span>}
            <span>{reportDate(latest.poll.surveyDate)}</span>
          </div>
          <p className="fine">각 점은 개별 조사 결과예요. 조사기관과 방식에 따라 수치가 달라질 수 있어요.</p>
        </figure>
      </div>
      <details className="poll-disclosure">
        <summary>조사별 결과 {points.length}건 <ChevronDown size={16} aria-hidden="true" /></summary>
        <div className="table-responsive" role="region" aria-label={`${party} 최근 조사 결과 표`} tabIndex={0}>
          <table className="poll-history">
            <thead><tr><th scope="col">조사기관·조사일</th><th scope="col" className="text-end">지지도</th><th scope="col" className="text-end">표본</th></tr></thead>
            <tbody>{points.slice().reverse().map(({ poll, support }) => <tr key={poll.id}>
              <th scope="row">
                {poll.sourceUrl === registryUrl ? poll.pollster : <a href={poll.sourceUrl} target="_blank" rel="noreferrer">{poll.pollster}</a>}
                <small>{poll.surveyDateLabel} · {poll.method}</small>
              </th>
              <td className="text-end">{support}%</td>
              <td className="text-end">{poll.sampleSize ? `${poll.sampleSize.toLocaleString("ko-KR")}명` : "미확인"}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </details>
    </> : <p className="empty" role="status">{busy ? "정당 지지도 자료를 불러오고 있어요." : polls.length ? "선택한 정당의 조사 자료가 없어요." : "정당 지지도 자료를 가져올 수 없어요. 최근 등록 조사에서 다시 확인해 주세요."}</p>}
    <footer className="poll-archive-note">
      {summary && <p>누적 {summary.count.toLocaleString("ko-KR")}건 · {reportDate(summary.startDate)} ~ {reportDate(summary.endDate)}<br />자료 수집 {reportDateTime(updatedAt)}</p>}
      <a className="source" href={archiveUrl} target="_blank" rel="noreferrer">주간 원자료 <ExternalLink size={13} aria-hidden="true" /></a>
    </footer>
  </section>;
}

export function PollWatchTab() {
  const [data, setData] = useState<PollWatch>();
  const [busy, setBusy] = useState(true);
  const [filter, setFilter] = useState("all");
  const [status, setStatus] = useState("");
  const [channel, setChannel] = useState<Channel>("discord");
  const [method, setMethod] = useState<"ALL" | "INTERVIEW_ONLY">("ALL");
  const [url, setUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [payload, setPayload] = useState<unknown>();
  const [preview, setPreview] = useState<Preview>();
  const [sendStatus, setSendStatus] = useState("");
  const live = useRef<AbortController | null>(null);
  const update = useCallback(async (refresh = false) => {
    live.current?.abort();
    const request = new AbortController();
    live.current = request;
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch(`/api/poll-watch${refresh ? "?refresh=1" : ""}`, { signal: request.signal, cache: refresh ? "no-store" : "default" });
      if (!response.ok) throw new Error("Registry unavailable");
      const incoming = await response.json();
      if (!request.signal.aborted) setData(incoming);
    } catch {
      if (!request.signal.aborted) setStatus("등록현황에 연결할 수 없어 저장된 공개 자료를 보여드려요.");
    } finally {
      if (!request.signal.aborted) setBusy(false);
    }
  }, []);
  useEffect(() => {
    const first = window.setTimeout(() => { void update(); }, 0);
    const timer = window.setInterval(() => { void update(); }, webhookSpec.intervalMs);
    return () => { window.clearTimeout(first); window.clearInterval(timer); live.current?.abort(); };
  }, [update]);

  async function test(dryRun: boolean) {
    setSending(true);
    setSendStatus("");
    setPayload(undefined);
    setPreview(undefined);
    try {
      const response = await fetch("/api/poll-watch/webhook", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelType: channel, methodFilter: method, dryRun, webhookUrl: dryRun ? undefined : url.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setSendStatus(result.dispatched ? `테스트 발송 완료 · HTTP ${result.statusCode}` : "최신 등록 조사로 미리보기를 만들었어요.");
      setPayload(result.payload);
      setPreview(result.preview);
    } catch (error) {
      setSendStatus(error instanceof Error ? error.message : "웹훅 요청을 처리할 수 없어요.");
    } finally {
      setSending(false);
    }
  }

  const entries = (data?.latestPolls ?? snapshotPolls).filter(item => filter === "all" || item.method.includes(filter));
  const checked = data ? reportDateTime(data.checkedAt) : null;
  return <section className="poll-watch" aria-labelledby="main-title">
    <header className="poll-report-hero">
      <h1 id="main-title" tabIndex={-1}>여론조사 경향</h1>
      <p>정당 지지도와 정책 응답이 어떻게 달라졌는지 확인하세요.</p>
    </header>

    <nav className="poll-toc" aria-label="여론조사 항목">
      <a href="#party-trends">정당 지지도</a>
      <a href="#issue-trends">정책 이슈</a>
      <a href="#recent-polls">최근 등록 조사</a>
      <a href="#poll-method">자료 안내</a>
    </nav>

    <PartySupportTrend polls={data?.partyPolls ?? []} updatedAt={data?.partyPollsUpdatedAt ?? ""} summary={data?.partyPollSummary} busy={busy} />

    <section className="panel result-panel poll-report-section" id="issue-trends" aria-labelledby="issue-trends-title">
      <h2 id="issue-trends-title">정책 이슈의 응답 추이</h2>
      <p className="section-description">한국갤럽이 같은 주제를 반복 조사한 결과예요.</p>
      <div className="poll-issue-grid">
        {(data?.trendSeries ?? trendSeries).map(series => <IssueTrend key={series.id} series={series} />)}
      </div>
    </section>

    <section className="panel result-panel poll-report-section" id="recent-polls" aria-labelledby="recent-polls-title">
      <div className="poll-panel-head">
        <h2 id="recent-polls-title">최근 등록 조사</h2>
        <button type="button" className="button small" disabled={busy} onClick={() => void update(true)}><RefreshCw size={16} aria-hidden="true" /> 지금 확인</button>
      </div>
      <p className="section-description" role="status">{busy ? "중앙여심위 등록현황 확인 중" : status || `${data?.liveConnected ? "중앙여심위 목록 연결" : "저장된 중앙여심위 등록 내역"}${checked ? ` · 마지막 확인 ${checked}` : ""}`}</p>
      <div className="chips" role="group" aria-label="조사 방식 필터">
        {([["all", "전체"], ["면접", "전화면접"], ["ARS", "ARS"]] as const).map(([value, label]) => <button key={value} type="button" className="chip" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
      </div>
      {entries.length ? <ul className="poll-list">{entries.map(poll => <li key={poll.id}>
        <details className="poll-registration">
          <summary>
            <div>
              <p className="poll-registration-meta">{poll.pollster} · {poll.method || "방식 미확인"} · {reportDate(poll.registeredAt)} 등록</p>
              <h3>{poll.title}</h3>
            </div>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <dl><div><dt>의뢰기관</dt><dd>{poll.sponsor || "원문 확인"}</dd></div>
            <div><dt>조사기간</dt><dd>{poll.period ?? "원문 확인"}</dd></div>
            <div><dt>표본 규모</dt><dd>{poll.sample ? `${poll.sample.replace(/명\s*$/, "")}명` : "원문 확인"}</dd></div>
            <div><dt>표본오차</dt><dd>{poll.margin ?? "원문 확인"}</dd></div>
            <div><dt>응답률</dt><dd>{poll.responseRate ?? "원문 확인"}</dd></div></dl>
          <a className="source" href={poll.detailUrl} target="_blank" rel="noreferrer">등록 원문 <ExternalLink size={14} aria-hidden="true" /></a>
        </details>
      </li>)}</ul> : <p className="empty">이 조사 방식에 해당하는 항목이 없어요.</p>}
      <a className="source" href={registryUrl} target="_blank" rel="noreferrer">중앙여심위 등록현황 전체 보기 <ExternalLink size={13} aria-hidden="true" /></a>
    </section>

    <section className="panel result-panel poll-report-section poll-method" id="poll-method" aria-labelledby="poll-method-title">
      <h2 id="poll-method-title">자료 안내</h2>
      <dl>
        <div><dt>정당 지지도</dt><dd>중앙여심위가 매주 공개하는 전국 조사 원자료를 사용해요. 조사별 수치를 그대로 표시해요. 한 번 확인한 자료는 최대 6시간 동안 재사용하고, 매일 오전 10시 17분(한국 시간)에 백업 자료를 수집해요.</dd></div>
        <div><dt>정책 이슈</dt><dd>한국갤럽 공개 보고서에서 같은 주제를 반복 조사한 결과를 발췌했어요.</dd></div>
        <div><dt>최근 등록 조사</dt><dd>중앙여심위 등록 목록을 사용해요. 화면을 열어 두면 5분마다 새로 확인해요.</dd></div>
      </dl>
    </section>

    <details className="poll-webhook">
      <summary><Send size={18} /> 웹훅 알림 설정</summary>
      <section className="panel result-panel webhook" aria-label="웹훅 테스트">
        <p className="section-description">최신 등록 조사 한 건을 미리 보거나 웹훅으로 테스트 발송할 수 있어요.</p>
        <label htmlFor="webhook-channel">채널</label><select id="webhook-channel" value={channel} onChange={event => { setChannel(event.target.value as Channel); setUrl(""); }}>
          <option value="discord">Discord</option><option value="slack">Slack</option><option value="custom">사용자 지정 JSON</option></select>
        <label htmlFor="webhook-method">조사방식</label><select id="webhook-method" value={method} onChange={event => setMethod(event.target.value as typeof method)}>
          <option value="ALL">전체 조사</option><option value="INTERVIEW_ONLY">전화면접만</option></select>
        <label htmlFor="webhook-url">웹훅 URL</label><input id="webhook-url" type="password" autoComplete="off" maxLength={500} value={url} onChange={event => setUrl(event.target.value)} placeholder="https://" />
        <div className="webhook-actions"><button type="button" className="button" disabled={sending} onClick={() => void test(true)}>미리보기</button>
          <button type="button" className="button primary" disabled={sending || !url.trim()} onClick={() => void test(false)}>테스트 발송</button></div>
        <p role="status" className={sendStatus ? "section-description" : "sr-only"}>{sendStatus}</p>
        {preview && <div className="webhook-preview"><strong>{preview.label}</strong><p>{preview.title}</p><p>{preview.summary}</p><a href={preview.url} target="_blank" rel="noreferrer">등록 원문</a></div>}
        {Boolean(payload) && <details><summary>웹훅 JSON 보기</summary><pre>{JSON.stringify(payload, null, 2)}</pre></details>}
      </section>
    </details>
  </section>;
}
