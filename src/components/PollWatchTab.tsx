"use client";

import { Activity, ExternalLink, Radio, RefreshCw, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { registryUrl, snapshotPolls, trendSeries, webhookSpec, type NationalPartyPoll, type PartyPollSummary, type PollWatch } from "@/data/pollWatch";

type Channel = (typeof webhookSpec.channels)[number];
type Preview = { label: string; title: string; summary: string; url: string };

function reportDate(value: string | null | undefined) {
  if (!value) return "자료 확인 중";
  const date = new Date(value.length === 10 ? `${value}T12:00:00+09:00` : value);
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" }).format(date);
}

function reportDateTime(value: string | null | undefined) {
  if (!value) return "자료 확인 중";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "자료 확인 중";
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" }).format(date);
}

function Trend({ series, index }: { series: typeof trendSeries[number]; index: number }) {
  const [active, setActive] = useState(series.points.length - 1);
  if (!series.points.length) return <p className="empty">{series.title} 자료가 아직 없어요.</p>;

  const coords = series.points.map((point, i) => [46 + i * (268 / Math.max(1, series.points.length - 1)), 120 - point.support]);
  const color = index === 0 ? "#2f6f5e" : "#8c6239";
  const selected = series.points[active] ?? series.points.at(-1)!;
  return <figure className="trend">
    <figcaption>{series.title}</figcaption>
    <svg viewBox="0 0 356 135" role="img" aria-label={series.points.map(point => `${point.date} ${point.support}%`).join(", ")}>
      {[0, 50, 100].map(grid => <g key={grid}><text x="3" y={124 - grid} fontSize="12">{grid}%</text><line x1="42" x2="320" y1={120 - grid} y2={120 - grid} stroke="currentColor" opacity=".15" /></g>)}
      <polyline fill="none" stroke={color} strokeWidth="3" points={coords.map(point => point.join(",")).join(" ")} />
      {coords.map(([x, y], i) => <g key={series.points[i].date} onPointerEnter={() => setActive(i)} onClick={() => setActive(i)}>
        <circle cx={x} cy={y} r={active === i ? "7" : "5"} fill={color} />
        <circle cx={x} cy={y} r="22" fill="transparent" />
      </g>)}
    </svg>
    <div className="chips" role="group" aria-label={`${series.title} 조사 시점`}>
      {series.points.map((point, i) => <button key={`${point.date}-${i}`} type="button" className="chip" aria-pressed={active === i} onClick={() => setActive(i)}>{point.date}</button>)}
    </div>
    <p role="status">{selected.support}% · <a href={selected.url} target="_blank" rel="noreferrer">한국갤럽 원문</a></p>
  </figure>;
}

function PartySupportTrend({ polls, updatedAt, summary }: { polls: NationalPartyPoll[]; updatedAt: string; summary?: PartyPollSummary }) {
  const [party, setParty] = useState("더불어민주당");
  const partyOptions = [...new Set(polls.flatMap(poll => Object.keys(poll.partySupport)))];
  const points = polls.filter(poll => poll.surveyDate && typeof poll.partySupport[party] === "number").slice(-24);
  const timestamps = points.map(poll => Date.parse(`${poll.surveyDate}T12:00:00Z`));
  const minTime = timestamps[0] ?? 0;
  const maxTime = timestamps.at(-1) ?? 1;
  const coords = points.map((poll, index) => {
    const x = maxTime === minTime ? 46 + index * (268 / Math.max(1, points.length - 1)) :
      46 + ((timestamps[index] - minTime) / (maxTime - minTime)) * 268;
    return [x, 120 - Math.min(100, Math.max(0, poll.partySupport[party]))];
  });
  const latest = points.at(-1);
  const archiveUpdated = reportDateTime(updatedAt);
  return <section className="panel result-panel poll-report-section" id="party-trends" aria-labelledby="party-support-title">
    <div className="result-panel-title"><Activity size={20} /><h2 id="party-support-title">정당 지지도</h2></div>
    <p className="section-description">전국 단위 개별 조사 결과를 날짜순으로 표시해요. 선은 조사기관별 조사값을 연결하며, 여러 기관의 추정 평균을 나타내지 않아요.</p>
    <div className="poll-summary-line">
      {summary ? <>
        <p><strong>{summary.count.toLocaleString("ko-KR")}건</strong> 누적 공개 조사</p>
        <p>{reportDate(summary.startDate)} ~ {reportDate(summary.endDate)}</p>
        <p>자료 수집 {archiveUpdated}</p>
      </> : <p role="status">정당 지지도 자료를 불러오고 있어요.</p>}
    </div>
    <label className="select-label" htmlFor="party-support-select">확인할 정당</label>
    <select id="party-support-select" value={party} onChange={event => setParty(event.target.value)}>
      {partyOptions.map(option => <option value={option} key={option}>{option}</option>)}
    </select>
    {points.length ? <>
      {latest && <div className="poll-latest-reading"><span>최근 개별 조사 결과</span><strong>{latest.partySupport[party]}%</strong><span>{latest.pollster} · {latest.surveyDateLabel} · {latest.method}</span></div>}
      <figure className="party-trend-chart">
        <figcaption>{party} · 최근 조사 {points.length}건 · 단위 %</figcaption>
        <svg viewBox="0 0 356 135" role="img" aria-label={`${party} 최근 개별 조사 결과. 세로축 0에서 100퍼센트. ${points.map(poll => `${poll.surveyDateLabel} ${poll.partySupport[party]}퍼센트`).join(", ")}`}>
          {[0, 50, 100].map(grid => <g key={grid}><text x="3" y={124 - grid} fontSize="12">{grid}%</text><line x1="42" x2="320" y1={120 - grid} y2={120 - grid} stroke="currentColor" opacity=".15" /></g>)}
          <polyline fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".75" points={coords.map(point => point.join(",")).join(" ")} />
          {coords.map(([x, y], index) => <circle key={points[index].id} cx={x} cy={y} r="4" fill="currentColor" />)}
        </svg>
      </figure>
      <div className="table-responsive" role="region" aria-label={`${party} 최근 조사 결과 표`} tabIndex={0}>
        <table className="poll-history">
          <thead><tr><th scope="col">조사일</th><th scope="col">조사기관 · 방식</th><th scope="col" className="text-end">지지율</th><th scope="col">표본</th></tr></thead>
          <tbody>{points.slice(-8).reverse().map(poll => <tr key={poll.id}>
            <td>{poll.surveyDateLabel}</td><td><a href={poll.sourceUrl} target="_blank" rel="noreferrer">{poll.pollster}</a><br /><small>{poll.method}</small></td>
            <td className="text-end">{poll.partySupport[party]}%</td><td>{poll.sampleSize?.toLocaleString("ko-KR") ?? "—"}명</td>
          </tr>)}</tbody>
        </table>
      </div>
    </> : <p className="empty" role="status">{polls.length ? "선택한 정당의 누적 조사 자료가 아직 없어요." : "정당 지지도 자료를 불러오고 있어요."}</p>}
    <p className="fine">중앙선거여론조사심의위원회 주간 원자료를 사용해요. 조사기관과 조사 방법에 따라 결과가 달라질 수 있어요. <a href="https://www.nesdc.go.kr/portal/bbs/B0000025/list.do?menuNo=200500" target="_blank" rel="noreferrer">주간 원자료 보기</a></p>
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
  const checked = data ? new Intl.DateTimeFormat("ko-KR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Seoul" }).format(new Date(data.checkedAt)) : null;
  const archiveSummary = data?.partyPollSummary;
  return <section className="poll-watch" aria-labelledby="main-title">
    <header className="poll-report-hero">
      <div className="section-label"><Activity size={17} /> 여론조사</div>
      <h1 id="main-title" tabIndex={-1}>여론조사 경향</h1>
      <p>조사마다 숫자가 다른데, 무엇을 봐야 할까요? 시점·표본·조사 방식과 원문을 함께 비교하세요.</p>
    </header>

    <section className="poll-scope" aria-label="자료 범위">
      <dl>
        <div><dt>정당 지지도 누적</dt><dd>{archiveSummary ? `${archiveSummary.count.toLocaleString("ko-KR")}건` : "불러오는 중"}</dd></div>
        <div><dt>집계 기간</dt><dd>{archiveSummary ? `${reportDate(archiveSummary.startDate)} ~ ${reportDate(archiveSummary.endDate)}` : "자료 확인 중"}</dd></div>
        <div><dt>정당 지지율 자료 수집</dt><dd>{data ? reportDateTime(data.partyPollsUpdatedAt) : "자료 확인 중"}</dd></div>
      </dl>
      <p>정당 지지율은 페이지 요청 시 공식 누적 원자료를 확인하고, 확인한 파일은 서버에서 6시간 동안 재사용해요. 저장용 백업은 매일 오전 10시 17분(한국 시간)에 수집해요. 최근 등록 조사는 이 화면이 열려 있는 동안 5분마다 확인해요.</p>
    </section>

    <nav className="poll-toc" aria-label="여론조사 항목">
      <a href="#party-trends">정당 지지도</a>
      <a href="#issue-trends">정책 이슈</a>
      <a href="#recent-polls">최근 등록 조사</a>
      <a href="#poll-method">조사 방법</a>
    </nav>

    <PartySupportTrend polls={data?.partyPolls ?? []} updatedAt={data?.partyPollsUpdatedAt ?? ""} summary={data?.partyPollSummary} />

    <section className="panel result-panel poll-report-section" id="issue-trends" aria-labelledby="issue-trends-title">
      <div className="result-panel-title"><Activity size={20} /><h2 id="issue-trends-title">정책 이슈의 응답 추이</h2></div>
      <p className="section-description">같은 주제를 반복 조사한 공개 결과를 모았어요. 각 점은 개별 조사이며, 조사 시점 사이의 간격은 날짜에 비례해요.</p>
      {(data?.trendSeries ?? trendSeries).map((series, index) => <Trend key={series.title} series={series} index={index} />)}
    </section>

    <section className="panel result-panel poll-report-section" id="recent-polls" aria-labelledby="recent-polls-title">
      <div className="poll-panel-head"><div className="result-panel-title"><Radio size={20} /><h2 id="recent-polls-title">최근 등록 조사</h2></div>
        <button type="button" className="button small" disabled={busy} onClick={() => void update(true)}><RefreshCw size={17} /> 지금 확인</button></div>
      <p className="section-description" role="status">{busy ? "중앙여심위 등록현황 확인 중" : status || `${data?.liveConnected ? "중앙여심위 목록 연결" : "공식 등록 내역 스냅샷"}${checked ? ` · 마지막 확인 ${checked}` : ""}`}</p>
      <div className="chips" role="group" aria-label="조사방식 필터">
        {([["all", "전체"], ["면접", "전화면접"], ["ARS", "ARS"]] as const).map(([value, label]) => <button key={value} type="button" className="chip" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
      </div>
      {entries.length ? <ul className="poll-list">{entries.map(poll => <li key={poll.id}>
        <div><span>{poll.method || "조사방식 미확인"}</span><small>등록 {poll.registeredAt}</small></div><h3>{poll.title}</h3>
        <dl><div><dt>조사기관</dt><dd>{poll.pollster}</dd></div><div><dt>의뢰기관</dt><dd>{poll.sponsor}</dd></div>
          <div><dt>조사기간</dt><dd>{poll.period ?? "원문 확인"}</dd></div><div><dt>표본 규모</dt><dd>{poll.sample ? `${Number(poll.sample.replace(/,/g, "")).toLocaleString("ko-KR")}명` : "원문 확인"}</dd></div>
          <div><dt>표본오차</dt><dd>{poll.margin ?? "원문 확인"}</dd></div><div><dt>응답률</dt><dd>{poll.responseRate ?? "원문 확인"}</dd></div></dl>
        <a className="source" href={poll.detailUrl} target="_blank" rel="noreferrer">등록 원문 <ExternalLink size={14} /></a>
      </li>)}</ul> : <p className="empty">이 조사방식에 해당하는 항목이 없어요.</p>}
      <a className="source" href={registryUrl} target="_blank" rel="noreferrer">중앙여심위 등록현황 전체 보기</a>
    </section>

    <section className="panel result-panel poll-report-section poll-method" id="poll-method" aria-labelledby="poll-method-title">
      <div className="result-panel-title"><Activity size={20} /><h2 id="poll-method-title">조사 방법과 자료 갱신</h2></div>
      <p>정당 지지도는 중앙여심위가 주간 공개하는 전국 단위 조사 원자료를 사용해요. 조사기관과 조사 방식에 따라 결과가 달라질 수 있어요. 서로 다른 조사 결과를 평균으로 합치지 않고 조사별 수치와 원문을 함께 보여줘요.</p>
      <p>최근 등록 조사는 중앙여심위 목록에서 가져와요. 이 화면을 열어 두면 5분마다 새로 확인해요. 정당 지지율은 공개된 중앙여심위 누적 원자료를 서버가 페이지 요청 때 확인하고, 여섯 시간 동안 재사용해요. 같은 원자료의 저장용 백업은 GitHub Actions가 매일 오전 10시 17분(한국 시간)에 수집해요.</p>
      <a className="source" href="https://www.nesdc.go.kr/portal/bbs/B0000025/list.do?menuNo=200500" target="_blank" rel="noreferrer">중앙여심위 주간 원자료 <ExternalLink size={14} /></a>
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
