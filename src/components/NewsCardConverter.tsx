"use client";

import { EyeOff, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { answerLabels } from "@/data/policies";
import type { CustomNeutralCard, SwipeAnswer } from "@/types/musaec";
import { useAccessibility } from "./AccessibilityContext";
import { SwipeCard, VoteButtons } from "./BlindSwipeStage";

const suggestions = ["정년 65세 단계 연장", "최저임금 업종별 차등 적용", "AI 기본법 규제 완화"];

export function NewsCardConverter({ initialTopic }: { initialTopic: string }) {
  const { stop } = useAccessibility();
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [topic, setTopic] = useState(initialTopic);
  const [result, setResult] = useState<{ id: string; card: CustomNeutralCard } | null>(null);
  const [vote, setVote] = useState<SwipeAnswer>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const make = useCallback(async (value: string) => {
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
    setResult(null);
    setVote(undefined);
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
    } catch {
      if (!controller.signal.aborted) setError("카드를 만들 수 없어요. 연결 상태를 확인하고 다시 시도해 주세요.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }, [stop]);

  useEffect(() => {
    const autoSubmit = initialTopic ? window.setTimeout(() => { void make(initialTopic); }, 0) : null;
    return () => {
      if (autoSubmit !== null) window.clearTimeout(autoSubmit);
      request.current?.abort();
    };
  }, [initialTopic, make]);

  function submit(event: FormEvent) {
    event.preventDefault();
    void make(topic);
  }
  return <section aria-labelledby="news-converter-title">
    <div className="news-section-heading"><div>
      <h2 id="news-converter-title">뉴스 한 줄을 블라인드 카드로</h2>
      <p>정당과 인물 이름을 가리고 정책의 기대와 우려를 비교해요.</p>
    </div></div>
    <form className="panel news-form" onSubmit={submit} aria-busy={busy}>
      <label htmlFor="topic">뉴스 제목 또는 공약</label>
      <textarea id="topic" ref={input} rows={3} maxLength={300} value={topic} disabled={busy} onChange={event => { setTopic(event.target.value); setError(""); }}
        placeholder="예: 법정 정년을 단계적으로 65세까지 늘리는 방안" aria-invalid={Boolean(error) && topic.trim().length < 3} aria-describedby="news-help news-error" />
      <div id="news-help" className="news-hint"><span>민감한 개인정보는 입력하지 마세요.</span><span>{topic.length} / 300</span></div>
      <div className="chips">{suggestions.map(value => <button type="button" className="chip" key={value} onClick={() => void make(value)} disabled={busy}>{value}</button>)}</div>
      <p id="news-error" className={error ? "form-error" : "sr-only"} role="alert">{error}</p>
      <button type="submit" className="button primary" disabled={busy}><Sparkles size={18} aria-hidden="true" />{busy ? "카드 만드는 중" : "중립 카드 만들기"}</button>
    </form>
    {result && <div className="news-result">
      <p className="section-label" role="status"><EyeOff size={16} aria-hidden="true" />{result.card.mode === "AI" ? "AI가 정리한 질문" : result.card.mode === "LIBRARY" ? "쟁점 자료집에서 가져온 질문" : "자료집에 일치하는 쟁점이 없어 공통 검토 질문을 보여드려요."}</p>
      <SwipeCard key={result.id} id={result.id} card={result.card} onAnswer={setVote} />
      <VoteButtons onAnswer={setVote} selected={vote} />
      <p className="vote-status" role="status">{vote ? `${answerLabels[vote]} 선택을 표시했어요.` : ""}</p>
    </div>}
  </section>;
}
