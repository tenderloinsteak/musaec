"use client";

import { Activity, Layers, Newspaper, Scale } from "lucide-react";
import { useAccessibility } from "./AccessibilityContext";

export type AppTab = "swipe" | "news" | "polls";
export function TopNav({ tab, onTab, onNeutrality, showPolls, sourceLabel }: { tab: AppTab; onTab: (tab: AppTab) => void; onNeutrality: () => void; showPolls: boolean; sourceLabel: string }) {
  const { large, setLarge } = useAccessibility();
  return <>
    <a className="skip-link" href="#main">본문 바로가기</a>
    <div className="masthead"><div className="container"><Scale size={14} aria-hidden="true" />정책·뉴스·여론을 출처와 함께 보는 시민 서비스 <button type="button" className="masthead-status" onClick={onNeutrality}>{sourceLabel}</button></div></div>
    <header className="header">
      <div className="container header-inner">
        <button className="brand" type="button" onClick={() => onTab("swipe")} aria-label="무색 정책·뉴스·여론">
          <span className="brand-mark" aria-hidden="true"><i /><i /></span><strong>무색</strong><span>MUSAEC</span>
        </button>
        <nav className="header-nav" aria-label="서비스 메뉴">
          <button className="nav-item" type="button" aria-current={tab === "swipe" ? "page" : undefined} onClick={() => onTab("swipe")} aria-label="정책 스와이프"><Layers size={17} /> 정책 스와이프</button>
          <button className="nav-item" type="button" aria-current={tab === "news" ? "page" : undefined} onClick={() => onTab("news")} aria-label="중립 뉴스"><Newspaper size={17} /> 중립 뉴스</button>
          {showPolls && <button className="nav-item" type="button" aria-current={tab === "polls" ? "page" : undefined} onClick={() => onTab("polls")} aria-label="여론조사"><Activity size={17} /> 여론조사</button>}
        </nav>
        <div className="utility">
          <button className="button quiet small" type="button" onClick={onNeutrality}><Scale size={17} /><span>중립 기준</span></button>
          <button className="button utility-scale small" type="button" aria-pressed={large} onClick={() => setLarge(!large)}><b aria-hidden="true">가+</b><span>큰 글씨</span></button>
        </div>
      </div>
    </header>
  </>;
}
