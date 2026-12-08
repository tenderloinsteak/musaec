"use client";

import { useEffect, useState } from "react";
import { policies } from "@/data/policies";
import { publicStatus } from "@/data/publicEntities";
import { evaluateBlindChoices, type Answers } from "@/lib/matchingEngine";
import type { OptionalProfile, SelfStance, SwipeAnswer, UsualPartyInterest } from "@/types/musaec";
import { AccessibilityProvider, useAccessibility, useLanguage } from "./AccessibilityContext";
import { BlindSwipeStage } from "./BlindSwipeStage";
import { FullPackageResult } from "./FullPackageResult";
import { NeutralityModal } from "./NeutralityModal";
import { NeutralizerTab } from "./NeutralizerTab";
import { OnboardingFlow } from "./OnboardingFlow";
import { PollWatchTab } from "./PollWatchTab";
import { TopNav, type AppTab } from "./TopNav";

const steps = { ko: ["선택 설문", "평소 성향", "블라인드 선택", "결과표"], en: ["Optional profile", "Usual views", "Blind choices", "Results"] };
const status = publicStatus();

function Journey() {
  const { stop } = useAccessibility();
  const { isEnglish } = useLanguage();
  const [tab, setTab] = useState<AppTab>("swipe");
  const [step, setStep] = useState<1 | 2 | 3 | 4>(3);
  const [profile, setProfile] = useState<OptionalProfile>({});
  const [stance, setStance] = useState<SelfStance>("UNSURE");
  const [party, setParty] = useState<UsualPartyInterest>("NONE");
  const [answers, setAnswers] = useState<Answers>({});
  const [cursor, setCursor] = useState(0);
  const [total, setTotal] = useState(10);
  const [modal, setModal] = useState(false);
  const [focusHeading, setFocusHeading] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [resultLoading, setResultLoading] = useState(false);

  useEffect(() => {
    if (focusHeading) {
      document.getElementById("main-title")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
  }, [focusHeading, step, tab]);

  function navigate(next: 1 | 2 | 3 | 4) {
    stop();
    setFocusHeading(true);
    setStep(next);
  }
  function changeTab(next: AppTab) {
    if (next === tab) return;
    stop();
    setFocusHeading(true);
    setTab(next);
  }
  function choose(answer: SwipeAnswer) {
    if (step !== 3 || cursor >= total) return;
    stop();
    setAnswers(previous => ({ ...previous, [policies[cursor].id]: answer }));
    if (cursor + 1 === total) {
      setResultLoading(true);
      window.setTimeout(() => { navigate(4); setResultLoading(false); }, 700);
    }
    else setCursor(cursor + 1);
  }
  function undo() {
    const previousIndex = step === 4 ? total - 1 : cursor - 1;
    if (previousIndex < 0) return;
    if (step === 3 && total === 16 && cursor === 10) {
      setTotal(10);
      setCursor(9);
      navigate(4);
      return;
    }
    stop();
    setAnswers(previous => {
      const next = { ...previous };
      delete next[policies[previousIndex].id];
      return next;
    });
    setCursor(previousIndex);
    if (step === 4) navigate(3);
  }
  function reset() {
    setProfile({});
    setStance("UNSURE");
    setParty("NONE");
    setAnswers({});
    setCursor(0);
    setTotal(10);
    setStep(3);
  }
  return <div className="app">
    <TopNav tab={tab} onTab={changeTab} onNeutrality={() => setModal(true)} showPolls={true} sourceLabel={isEnglish ? `Public data · ${status.assemblyMemberCount} legislators` : `공개 데이터 · 의원 ${status.assemblyMemberCount}명`} />
    <main id="main" tabIndex={-1} className="container main">
      {tab === "swipe" && step !== 3 && <ol className="steps" aria-label={isEnglish ? "Progress" : "진행 단계"}>{steps[isEnglish ? "en" : "ko"].map((label, index) => <li key={label} aria-current={step === index + 1 ? "step" : undefined} className={step > index + 1 ? "passed" : ""}><span>{index + 1}</span>{label}</li>)}</ol>}
      {tab === "swipe" && step === 3 && cursor === 0 && <details className="optional-profile" onToggle={event => setProfileOpen(event.currentTarget.open)}>
        <summary>{isEnglish ? "Optional comparisons · age, region, usual views and district" : "선택 비교 정보 · 연령·지역·평소 성향·선거구"}<span className="profile-status">{isEnglish ? (profile.constituency || stance !== "UNSURE" || party !== "NONE" ? `Selected · ${profile.constituency ?? "usual views"}` : "Basic mode · no survey") : (profile.constituency || stance !== "UNSURE" || party !== "NONE" ? `선택됨 · ${profile.constituency ?? "평소 성향"}` : "기본 모드 · 설문 없이 진행 중")}</span></summary>
        {profileOpen && <><OnboardingFlow step={1} profile={profile} setProfile={setProfile} stance={stance} setStance={setStance} party={party} setParty={setParty} next={() => navigate(2)} skip={() => {}} back={() => {}} />
        <button className="button small" type="button" onClick={() => navigate(2)}>{isEnglish ? "Set usual views" : "평소 성향 선택"}</button></>}
      </details>}
      {tab === "swipe" && (step === 1 || step === 2) && <OnboardingFlow step={step} profile={profile} setProfile={setProfile} stance={stance} setStance={setStance} party={party} setParty={setParty}
        next={() => navigate(step === 1 ? 2 : 3)} skip={() => { setProfile({}); navigate(2); }} back={() => navigate(1)} />}
      {tab === "swipe" && step === 3 && (resultLoading ? <p role="status" aria-live="polite" className="result-loading">표결·공약 원문 대조 중…</p> : <BlindSwipeStage card={policies[cursor]} index={cursor + 1} total={total} onAnswer={choose} undo={undo} canUndo={cursor > 0} />)}
      {tab === "swipe" && step === 4 && <FullPackageResult result={evaluateBlindChoices(profile, stance, party, answers)} answers={answers} stance={stance} constituency={profile.constituency} total={total}
        onDeep={() => { setTotal(16); setCursor(10); navigate(3); }} onUndo={undo} onReset={reset} />}
      {tab === "news" && <NeutralizerTab />}
      {tab === "polls" && <PollWatchTab />}
    </main>
    <footer className="footer"><div className="container"><div><strong>무색 MUSAEC</strong><span>{isEnglish ? "A civic service for comparing policies with public sources" : "공개 자료로 정책을 비교하는 시민 서비스"}</span></div>
      <div className="footer-links"><span>{isEnglish ? "Privacy" : "개인정보 안내"}</span><span>{isEnglish ? "Optional profile answers are not sent to the server." : "선택 설문 응답은 서버로 전송하거나 저장하지 않습니다."}</span></div>
      <button className="button quiet small" type="button" onClick={() => setModal(true)}>{isEnglish ? "Sources and method" : "출처와 비교 기준"}</button></div></footer>
    <NeutralityModal open={modal} onClose={() => setModal(false)} initialStatus={status} />
  </div>;
}

export default function MusaecApp() {
  return <AccessibilityProvider><Journey /></AccessibilityProvider>;
}
