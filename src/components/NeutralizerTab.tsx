"use client";

import { EyeOff, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { answerLabels } from "@/data/policies";
import type { CustomNeutralCard, SwipeAnswer } from "@/types/musaec";
import { useAccessibility } from "./AccessibilityContext";
import { SwipeCard, VoteButtons } from "./BlindSwipeStage";

const suggestions = ["정년 65세 단계 연장", "최저임금 업종별 차등 적용", "AI 기본법 규제 완화"];

export function NeutralizerTab() {
  const { stop } = useAccessibility();
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState<{ id: string; card: CustomNeutralCard } | null>(null);
  const [vote, setVote] = useState<SwipeAnswer>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => () => request.current?.abort(), []);

  async function make(value: string) {
    setTopic(value);
    if (value.trim().length < 3 || value.length > 300) {
      setError("뉴스 제목이나 정책을 3~300자로 입력해 주세요.");
      input.current?.focus();
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setBusy(true);
    stop();
    try {
      const response = await fetch("/api/neutralize", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: value }), signal: controller.signal,
      });
      if (!response.ok) throw new Error("conversion failed");
      const card: CustomNeutralCard = await response.json();
      if (controller.signal.aborted) return;
      setResult({ id: crypto.randomUUID(), card });
      setVote(undefined);
    } catch {
      if (!controller.signal.aborted) setError("카드를 만들 수 없어요. 연결 상태를 확인하고 다시 시도해 주세요.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    void make(topic);
  }
  return <section className="news" aria-labelledby="main-title">
    <div className="intro news-intro"><div className="intro-copy">
      <div className="section-label"><Sparkles size={17} /> 뉴스 중립 카드</div>
      <h1 id="main-title" tabIndex={-1}>뉴스 한 줄을<br />찬반 카드로 바꿔보세요.</h1>
      <p>제목이나 공약에서 한 가지 정책 질문을 뽑아, 기대와 우려를 함께 살펴봐요.</p>
    </div></div>
    <form className="panel news-form" onSubmit={submit} aria-busy={busy}>
      <label htmlFor="topic">뉴스 제목 또는 정책 제안</label>
      <textarea id="topic" ref={input} rows={3} maxLength={300} value={topic} onChange={event => { setTopic(event.target.value); setError(""); }}
        placeholder="예: 법정 정년을 단계적으로 65세까지 늘리는 방안" aria-invalid={Boolean(error)} aria-describedby="news-help news-error" />
      <div id="news-help" className="news-hint"><span>민감한 개인정보는 입력하지 마세요.</span><span>{topic.length} / 300</span></div>
      <div className="chips">{suggestions.map(value => <button type="button" className="chip" key={value} onClick={() => void make(value)} disabled={busy}>{value}</button>)}</div>
      <p id="news-error" className={error ? "form-error" : "sr-only"} role="alert">{error}</p>
      <button type="submit" className="button primary" disabled={busy}><Sparkles size={18} />{busy ? "카드 만드는 중" : "중립 카드 만들기"}</button>
    </form>
    {result && <div className="news-result">
      <p className="section-label" role="status"><EyeOff size={16} />{result.card.mode === "AI" ? "AI가 정리한 질문" : result.card.mode === "LIBRARY" ? "공통 쟁점 사전 카드" : "공통 검토 질문 · 해당 주제의 전용 카드 없음"}</p>
      <SwipeCard key={result.id} id={result.id} card={result.card} onAnswer={setVote} />
      <VoteButtons onAnswer={setVote} selected={vote} />
      <p className="vote-status" role="status">{vote ? `${answerLabels[vote]} 선택을 표시했어요.` : ""}</p>
    </div>}
  </section>;
}
