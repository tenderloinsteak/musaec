"use client";

import { AudioLines, Layers, Scale, Sparkles } from "lucide-react";
import { useAccessibility } from "./AccessibilityContext";

export type AppTab = "swipe" | "news" | "polls";
export function TopNav({ tab, onTab, onNeutrality, showPolls, sourceLabel }: { tab: AppTab; onTab: (tab: AppTab) => void; onNeutrality: () => void; showPolls: boolean; sourceLabel: string }) {
  const { large, setLarge } = useAccessibility();
  return <>
    <a className="skip-link" href="#main">본문 바로가기</a>
    <div className="masthead"><div className="container"><Scale size={14} aria-hidden="true" />공개 표결·공약을 비교하는 비당파 시민 서비스 <button type="button" className="masthead-status" onClick={onNeutrality}>{sourceLabel}</button></div></div>
    <header className="header">
      <div className="container header-inner">
        <button className="brand" type="button" onClick={() => onTab("swipe")} aria-label="무색 블라인드 스와이프">
          <span className="brand-mark" aria-hidden="true"><i /><i /></span><strong>무색</strong><span>MUSAEC</span>
        </button>
        <nav className="header-nav" aria-label="서비스 메뉴">
          <button className="nav-item" type="button" aria-current={tab === "swipe" ? "page" : undefined} onClick={() => onTab("swipe")}><Layers size={17} /> 블라인드 스와이프</button>
          <button className="nav-item" type="button" aria-current={tab === "news" ? "page" : undefined} onClick={() => onTab("news")}><Sparkles size={17} /> 뉴스 중립 카드</button>
          {showPolls && <button className="nav-item" type="button" aria-current={tab === "polls" ? "page" : undefined} onClick={() => onTab("polls")}><AudioLines size={17} /> 여론조사 · 웹훅</button>}
        </nav>
        <div className="utility">
          <button className="button quiet small" type="button" onClick={onNeutrality}><Scale size={17} /><span>중립 기준</span></button>
          <button className="button utility-scale small" type="button" aria-pressed={large} onClick={() => setLarge(!large)}><b aria-hidden="true">가+</b><span>큰 글씨</span></button>
        </div>
      </div>
    </header>
  </>;
}
