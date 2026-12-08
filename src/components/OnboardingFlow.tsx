"use client";

import { ArrowRight, Check, ClipboardList, EyeOff, Layers, LockKeyhole, ScanLine } from "lucide-react";
import { ages, partyLabels, regions, stanceLabels } from "@/data/policies";
import { ConstituencySelect } from "./ConstituencySelect";
import type { OptionalProfile, SelfStance, UsualPartyInterest } from "@/types/musaec";
import { useLanguage } from "./AccessibilityContext";

const groups = [
  { id: "gender", title: "성별", options: ["여성", "남성", "그 외"] },
  { id: "ageGroup", title: "연령대", options: ages },
  { id: "region", title: "지역", options: regions },
  { id: "housing", title: "주택 보유", options: ["무주택 · 월세", "무주택 · 전세", "1주택", "다주택", "그 외"] },
  { id: "income", title: "월 소득 구간", options: ["200만 원 미만", "200만~399만 원", "400만~599만 원", "600만 원 이상"] },
] as const;

export function OnboardingFlow({ step, profile, setProfile, stance, setStance, party, setParty, next, skip, back }: {
  step: 1 | 2; profile: OptionalProfile; setProfile: (p: OptionalProfile) => void;
  stance: SelfStance; setStance: (s: SelfStance) => void; party: UsualPartyInterest; setParty: (p: UsualPartyInterest) => void;
  next: () => void; skip: () => void; back: () => void;
}) {
  const { isEnglish } = useLanguage();
  const enGroup: Record<string, {title:string; options:string[]}> = {
    gender:{title:"Gender",options:["Woman","Man","Another identity"]}, ageGroup:{title:"Age group",options:["18–29","30s","40s","50s","60s","70+"]},
    region:{title:"Region",options:["Seoul","Incheon · Gyeonggi","Chungcheong","Gwangju · Jeolla","Daegu · Gyeongbuk","Busan · Ulsan · Gyeongnam","Gangwon","Jeju"]},
    housing:{title:"Housing",options:["No home · monthly rent","No home · deposit lease","One home","Multiple homes","Other"]}, income:{title:"Monthly income",options:["Under ₩2m","₩2m–₩3.99m","₩4m–₩5.99m","₩6m or more"]}
  };
  return <>
    <section className="intro" aria-labelledby="main-title">
      <div className="intro-copy">
        <h1 id="main-title" tabIndex={-1}>{isEnglish ? (step === 1 ? <>See the policy.<br/>Find your own view.</> : <>How would you describe<br/>your usual views?</>) : (step === 1 ? <>정책만 보고,<br />내 기준을 찾아보세요.</> : <>평소 내 생각은<br />어느 쪽에 가깝나요?</>)}</h1>
        <p>{isEnglish ? (step === 1 ? "Choose from 10 policy cards with party and candidate names hidden. Compare your choices with public votes and pledges." : "Record your usual views first, then compare them with your blind choices.") : (step === 1 ? "정당과 인물 이름을 가린 정책 카드 10장. 내 선택을 공개 표결과 공약에 대조해 보세요." : "카드를 고르기 전의 생각을 남기면, 블라인드 선택 후 차이를 볼 수 있어요.")}</p>
      </div>
      <div className="intro-art" aria-hidden="true">
        <div className="art-sheet art-sheet-back"><i /><i /><i /></div>
        <div className="art-sheet art-sheet-front"><div className="art-eye"><EyeOff strokeWidth={1.5} /></div><i /><i /></div>
      </div>
    </section>
    <div className="onboard-grid">
      <section className="panel survey-panel" aria-label={step === 1 ? "선택 설문" : "평소 성향"}>
        {step === 1 ? <>
          <div className="panel-heading">
            <div><h2>{isEnglish ? "Optional profile" : "나에 대해 알려주세요"}</h2><p>{isEnglish ? "Answer only what you want to share." : "답하고 싶은 항목만 골라 주세요."}</p></div>
            <span className="privacy-chip"><LockKeyhole size={15} /> {isEnglish ? "Not stored on server" : "서버 미저장"}</span>
          </div>
          <button type="button" className="button quiet mobile-skip" onClick={skip}>{isEnglish ? "Skip profile" : "설문 건너뛰기"}</button>
          <div className="groups">
            {groups.map(group => { const translated = enGroup[group.id]; return <fieldset key={group.id}><legend>{isEnglish ? translated.title : group.title}</legend>
              <div className="chips">{group.options.map((option, i) => <button type="button" className="chip" key={option} aria-pressed={profile[group.id] === option || (isEnglish && profile[group.id] === group.options[i])}
                onClick={() => setProfile({ ...profile, [group.id]: profile[group.id] === option ? undefined : option })}>{option}</button>)}</div>
            </fieldset>;})}
          </div>
          <ConstituencySelect profile={profile} setProfile={setProfile} />
          {isEnglish && <p className="fine">Policy cards are English translations. Constituency names and official source documents remain in Korean.</p>}
          <div className="panel-actions"><button type="button" className="button quiet desktop-skip" onClick={skip}>{isEnglish ? "Skip profile" : "설문 건너뛰기"}</button><button type="button" className="button primary" onClick={next}>{isEnglish ? "Continue" : "다음으로"} <ArrowRight size={18} /></button></div>
        </> : <>
          <div className="panel-heading"><div><h2>{isEnglish ? "Your usual views" : "내가 생각하는 내 성향"}</h2><p>{isEnglish ? "Choose the closest option." : "가장 가까운 항목을 하나 골라 주세요."}</p></div></div>
          <div className="stance-grid" role="group" aria-label="평소 성향">
            {(Object.entries(stanceLabels) as [SelfStance, string][]).map(([value, label]) =>
              <button type="button" key={value} aria-label={isEnglish ? ({PROGRESSIVE:"Progressive",MODERATE:"Center",CONSERVATIVE:"Conservative",UNSURE:"Not sure"}[value]) : label} aria-pressed={stance === value} onClick={() => setStance(value)}><span>{isEnglish ? ({PROGRESSIVE:"Progressive",MODERATE:"Center",CONSERVATIVE:"Conservative",UNSURE:"Not sure"}[value]) : label}</span>{stance === value && <Check size={18} aria-hidden="true" />}</button>)}
          </div>
          <label className="select-label" htmlFor="interest">{isEnglish ? "Party of usual interest" : "평소 관심 정당"} <span>{isEnglish ? "Optional" : "선택"}</span></label>
          <select id="interest" aria-label={isEnglish ? "Party of usual interest" : "평소 관심 정당"} value={party} onChange={event => setParty(event.target.value as UsualPartyInterest)}>
            {Object.entries(partyLabels).map(([value, label]) => <option value={value} key={value}>{isEnglish ? ({NONE:"None · Not sure",DPK:"Democratic Party of Korea",PPP:"People Power Party",RKP:"Rebuilding Korea Party",NRP:"Reform Party",PROGRESSIVE_PARTY:"Progressive Party",OTHER:"Other"}[value] ?? label) : label}</option>)}
          </select>
          {isEnglish && <p className="fine">The original party names and public records are in Korean.</p>}
          <div className="panel-actions"><button type="button" className="button quiet" onClick={back}>{isEnglish ? "Back" : "이전"}</button><button type="button" className="button primary" onClick={next}>{isEnglish ? "Start · 10 cards" : "스와이프 시작 · 10장"} <ArrowRight size={18} /></button></div>
        </>}
      </section>
      <aside className="panel guide">
        <h2>{isEnglish ? "How it works" : "이렇게 진행돼요"}</h2>
        <ul>
          <li><span className="guide-icon"><EyeOff size={20} /></span><div><strong>{isEnglish ? "Names are hidden" : "이름을 가려요"}</strong><p>{isEnglish ? "Read each policy and arguments for and against." : "카드에서는 정책 내용과 찬반 근거를 읽어요."}</p></div></li>
          <li><span className="guide-icon"><Layers size={20} /></span><div><strong>{isEnglish ? "Choose one of three" : "세 가지로 골라요"}</strong><p>{isEnglish ? "Support, oppose, or not sure." : "찬성, 반대, 잘 모름 중 하나를 골라요."}</p></div></li>
          <li><span className="guide-icon"><ScanLine size={20} /></span><div><strong>{isEnglish ? "Review the evidence" : "근거를 확인해요"}</strong><p>{isEnglish ? "Compare your choices with plenary votes and party pledges." : "내 선택을 본회의 표결과 정당 공약에 대조해요."}</p></div></li>
        </ul>
        <div className="guide-note"><ClipboardList size={17} /><span>{isEnglish ? "Your answers stay in this browser session." : "응답은 이 화면에서만 사용해요."}</span></div>
      </aside>
    </div>
  </>;
}
