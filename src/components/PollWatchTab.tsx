"use client";

import { Activity, ExternalLink, Radio, RefreshCw, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { registryUrl, snapshotPolls, trendSeries, webhookSpec, type PollWatch } from "@/data/pollWatch";

type Channel = (typeof webhookSpec.channels)[number];
type Preview = { label: string; title: string; summary: string; url: string };

function Trend({ series, index }: { series: typeof trendSeries[number]; index: number }) {
  const [active, setActive] = useState(series.points.length - 1);
  const coords = series.points.map((point, i) => [46 + i * (268 / Math.max(1, series.points.length - 1)), 120 - point.support]);
  const color = index === 0 ? "#2f6f5e" : "#8c6239";
  return <figure className="trend">
    <figcaption>{series.title}</figcaption>
    <svg viewBox="0 0 356 135" role="img" aria-label={series.points.map(point => `${point.date} ${point.support}%`).join(", ")}>
      {[0, 50, 100].map(grid => <g key={grid}><text x="3" y={124 - grid} fontSize="12">{grid}%</text><line x1="42" x2="320" y1={120 - grid} y2={120 - grid} stroke="#d1d5db" /></g>)}
      <polyline fill="none" stroke={color} strokeWidth="3" points={coords.map(point => point.join(",")).join(" ")} />
      {coords.map(([x, y], i) => <g key={series.points[i].date} onPointerEnter={() => setActive(i)} onClick={() => setActive(i)}>
        <circle cx={x} cy={y} r={active === i ? "7" : "5"} fill={color} />
        <circle cx={x} cy={y} r="22" fill="transparent" />
      </g>)}
    </svg>
    <div className="chips">{series.points.map((point, i) => <button key={point.date} type="button" className="chip" aria-pressed={active === i} onClick={() => setActive(i)}>{point.date}</button>)}</div>
    <p role="status">{series.points[active].support}% · <a href={series.points[active].url} target="_blank" rel="noreferrer">한국갤럽 교차표</a></p>
  </figure>;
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
      const response = await fetch(`/api/poll-watch${refresh ? "?refresh=1" : ""}`, { signal: request.signal });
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
  return <section className="poll-watch" aria-labelledby="main-title">
    <div className="intro news-intro"><div className="intro-copy">
      <div className="section-label"><Activity size={17} /> 여론조사 · 웹훅</div>
      <h1 id="main-title" tabIndex={-1}>여론조사 등록현황</h1>
      <p>중앙여심위에 등록된 조사의 방법과 원문을 확인하세요.</p>
    </div></div>
    <div className="poll-grid">
      <section className="panel result-panel poll-feed">
        <div className="poll-panel-head"><div className="result-panel-title"><Radio size={20} /><h2>최근 등록 조사</h2></div>
          <button type="button" className="button small" disabled={busy} onClick={() => void update(true)}><RefreshCw size={17} /> 지금 확인</button></div>
        <p className="section-description" role="status">{busy ? "중앙여심위 등록현황 확인 중" : status || `${data?.liveConnected ? "중앙여심위 목록 연결" : "공식 등록 내역 스냅샷"}${checked ? ` · ${checked}` : ""}`}</p>
        <div className="chips" role="group" aria-label="조사방식 필터">
          {([["all","전체"],["면접","전화면접"],["ARS","ARS"]]).map(([value,label]) => <button key={value} type="button" className="chip" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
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
      <div className="result-column">
        <section className="panel result-panel"><div className="result-panel-title"><Activity size={20} /><h2>정책 이슈 응답 추이</h2></div>
          <p className="section-description">같은 주제를 반복 조사한 공개 원문을 비교했어요. 시점 사이 간격은 그래프에 비례하지 않아요.</p>
          {(data?.trendSeries ?? trendSeries).map((series,i) => <Trend key={series.title} series={series} index={i} />)}
        </section>
        <section className="panel result-panel webhook"><div className="result-panel-title"><Send size={20} /><h2>웹훅 테스트</h2></div>
          <p className="section-description">이 탭은 5분마다 등록현황을 확인해요. 아래 버튼으로 최신 조사 한 건을 미리 보거나 발송할 수 있어요.</p>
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
      </div>
    </div>
  </section>;
}
