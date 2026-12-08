"use client";

import { Activity, Layers, Newspaper, Scale } from "lucide-react";
import { useAccessibility, useLanguage } from "./AccessibilityContext";

export type AppTab = "swipe" | "news" | "polls";
export function TopNav({ tab, onTab, onNeutrality, showPolls, sourceLabel }: { tab: AppTab; onTab: (tab: AppTab) => void; onNeutrality: () => void; showPolls: boolean; sourceLabel: string }) {
  const { large, setLarge } = useAccessibility();
  const { language, setLanguage, isEnglish } = useLanguage();
  return <>
    <a className="skip-link" href="#main">{isEnglish ? "Skip to content" : "본문 바로가기"}</a>
    <div className="masthead"><div className="container"><Scale size={14} aria-hidden="true" />{isEnglish ? "A civic service for exploring policy, news, and polls with sources" : "정책·뉴스·여론을 출처와 함께 보는 시민 서비스"} <button type="button" className="masthead-status" onClick={onNeutrality}>{sourceLabel}</button></div></div>
    <header className="header">
      <div className="container header-inner">
        <button className="brand" type="button" onClick={() => onTab("swipe")} aria-label="무색 정책·뉴스·여론">
          <span className="brand-mark" aria-hidden="true"><i /><i /></span><strong>무색</strong><span>MUSAEC</span>
        </button>
        <nav className="header-nav" aria-label={isEnglish ? "Service menu" : "서비스 메뉴"}>
          <button className="nav-item" type="button" aria-current={tab === "swipe" ? "page" : undefined} onClick={() => onTab("swipe")} aria-label={isEnglish ? "Policy choices" : "정책 스와이프"}><Layers size={17} /> {isEnglish ? "Policy choices" : "정책 스와이프"}</button>
          <button className="nav-item" type="button" aria-current={tab === "news" ? "page" : undefined} onClick={() => onTab("news")} aria-label={isEnglish ? "News" : "중립 뉴스"}><Newspaper size={17} /> {isEnglish ? "News" : "중립 뉴스"}</button>
          {showPolls && <button className="nav-item" type="button" aria-current={tab === "polls" ? "page" : undefined} onClick={() => onTab("polls")} aria-label={isEnglish ? "Polls" : "여론조사"}><Activity size={17} /> {isEnglish ? "Polls" : "여론조사"}</button>}
        </nav>
        <div className="utility">
          <button className="button quiet small" type="button" aria-label={isEnglish ? "Switch language" : "언어 선택"} onClick={() => setLanguage(language === "ko" ? "en" : "ko")}>{language === "ko" ? "EN" : "한국어"}</button>
          <button className="button quiet small" type="button" onClick={onNeutrality}><Scale size={17} /><span>{isEnglish ? "Method" : "중립 기준"}</span></button>
          <button className="button utility-scale small" type="button" aria-pressed={large} onClick={() => setLarge(!large)}><b aria-hidden="true">가+</b><span>{isEnglish ? "Text size" : "큰 글씨"}</span></button>
        </div>
      </div>
    </header>
  </>;
}
