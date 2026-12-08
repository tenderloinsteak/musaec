"use client";

import { ArrowRight, ChevronDown, Clipboard, Compass, ListChecks, RotateCcw, Scale, Users } from "lucide-react";
import { useState } from "react";
import { answerLabels, axes, policies, stanceLabels } from "@/data/policies";
import { pledgeDocument } from "@/data/publicEntities";
import { minimumVoteComparisons, type Answers } from "@/lib/matchingEngine";
import type { BlindMatchResult, Evidence, Legislator, SelfStance } from "@/types/musaec";
import { ConstituencyCandidates } from "./ConstituencyCandidates";
import { SpeakButton } from "./AccessibilityContext";

function Avatar({ member }: { member: Legislator }) {
  const [failed, setFailed] = useState(false);
  if (!member.photoUrl || failed) return <span className="avatar avatar-fallback" aria-hidden="true">{member.name.slice(0, 1)}</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="avatar" width={52} height={60} src={member.photoUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}

function EvidenceList({ items }: { items: Evidence[] }) {
  return <ul className="evidence">{items.map(item => <li key={`${item.cardId}-${item.title}`}>
    <span className={`evidence-kind ${item.matches ? "same" : ""}`}>{item.matches ? "일치" : "차이"}</span>
    <div><strong>{policies[item.cardId - 1].question}</strong><p>내 선택 {answerLabels[item.answer]} · {item.detail}</p>
    <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} 원문 (새 창)`}>{item.title} 원문 (새 창)</a>
    </div>
  </li>)}</ul>;
}

export function FullPackageResult({ result, answers, stance, constituency, onDeep, onReset, onUndo, total }: {
  result: BlindMatchResult; answers: Answers; stance: SelfStance; constituency?: string; onDeep: () => void; onReset: () => void; onUndo: () => void; total: number;
}) {
  const [notice, setNotice] = useState("");
  const values = result.scores.filter((score): score is number => score !== null);
  const center = values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
  const canRankVotes = result.legislators.some(item => item.compared >= minimumVoteComparisons);
  async function copy() {
    try {
      await navigator.clipboard.writeText(result.shareText);
      setNotice("결과를 복사했어요.");
    } catch {
      setNotice("자동으로 복사할 수 없어요. 아래 결과를 선택해 복사해 주세요.");
    }
  }
  return <section className="result" aria-labelledby="main-title">
    <div className="result-hero">
      <div className="result-intro"><div>
        <div className="result-basis"><strong>22대 국회(2024~) 기준</strong></div>
        <div className="section-label"><ListChecks size={16} /> {total}장 중 {result.answered}장 찬반 응답</div>
        <h1 id="main-title" tabIndex={-1}>{result.headline}</h1>
        <p>{result.archetype}</p>
      </div><div className="result-tools">
        <SpeakButton id="result" label="결과 듣기" text={`${result.headline} ${result.archetype}. ${result.gap === null ? "" : `비교 지표 차이는 ${result.gap}점입니다.`} ${result.tradeOff?.pro ?? ""} ${result.tradeOff?.con ?? ""}`} />
        <button type="button" className="button small" onClick={copy}><Clipboard size={17} /> 결과 복사</button>
      </div></div>
      <div className="reveal-metrics">
        <div><span>평소 생각한 나</span><strong>{stanceLabels[stance]}</strong></div>
        <div><span>블라인드 선택 지표</span><strong>{center === null ? "—" : <>{center}<small>/100</small></>}</strong></div>
        <div><span>두 지표 차이</span><strong>{result.gap === null ? "—" : <>{result.gap}<small>점</small></>}</strong></div>
      </div>
      <details className="method"><summary>비교 지표 계산 방법 <ChevronDown size={16} /></summary>
        <p>평소 성향은 진보 쪽 75점, 중도 50점, 보수 쪽 25점으로 놓고 응답한 정책 축의 평균과 대조합니다. 블라인드 지표는 이 카드에서 고른 방향을 나타내는 참고값입니다.</p>
        {result.partyGap !== null && <p>평소 관심 정당과의 공약 방향 차이는 비교한 항목에서 {result.partyGap}%입니다.</p>}
      </details>
      <div className="result-cta">
        {total === 10 && <button type="button" className="button primary" onClick={onDeep}>심화 6장 더 고르기 <ArrowRight size={18} /></button>}
        <button type="button" className="button quiet" onClick={onUndo}>마지막 선택 수정</button>
      </div>
      <div role="status" className={notice ? "copy-notice" : "sr-only"}>{notice}</div>
      {notice.startsWith("자동") && <textarea aria-label="공유용 결과" readOnly value={result.shareText} />}
    </div>
    <ConstituencyCandidates constituency={constituency} parties={result.parties} />
    <div className="result-grid">
      <div className="result-column">
        <section className="panel result-panel"><div className="result-panel-title"><Users size={21} /><h2>{canRankVotes ? "표결이 비슷한 의원" : "의원 본회의 표결 근거"}</h2></div>
          <p className="section-description">카드와 비교할 수 있는 본회의 표결을 보여줘요. {minimumVoteComparisons}건 이상 비교할 수 있을 때 일치율을 표시해요.</p>
          {result.legislators.length ? <ol className="member-list">{result.legislators.map(({ legislator, percent, evidence, compared }) =>
            <li key={legislator.memberCode}><details>
              <summary><Avatar member={legislator} /><div className="member-name"><h3>{legislator.name}</h3><p>{legislator.party} · {legislator.constituency}</p></div>
                <div className="member-score">{compared >= minimumVoteComparisons ? <strong>{percent}%</strong> : <><small>비교 근거 부족</small><small>비교할 공식 표결·공약 기록이 아직 적어 일치율을 계산하지 않았습니다</small></>}<small>{compared}건 비교</small></div><ChevronDown size={17} /></summary>
              <EvidenceList items={evidence} />
            </details></li>)}</ol> : <p className="empty">비교할 수 있는 표결에 찬성 또는 반대로 답한 항목이 없어요.</p>}
          <p className="fine">기권·불참은 제외합니다. 한 의안에 여러 내용이 포함될 수 있어요.</p>
        </section>
        <section className="panel result-panel"><div className="result-panel-title"><Scale size={21} /><h2>공식 공약 일치도</h2></div>
          <p className="section-description">중앙선관위 제22대 총선 공약집에서 카드와 관련된 정책 방향을 비교했어요.</p>
          <div className="pledge-list">{result.parties.map(party =>
            <details key={party.party}><summary><strong>{party.party}</strong><span className="tabular">{party.percent === null ? "비교 자료 없음" : `${party.percent}% · ${party.compared}건`}</span><ChevronDown size={16} /></summary>
              {party.percent !== null && <meter min={0} max={100} value={party.percent} aria-label={`${party.party} 공약 일치율`} />}
              {party.evidence.length > 0 && <EvidenceList items={party.evidence} />}
              {party.pledges.length > 0 && <ul className="synced-pledges">{party.pledges.map(pledge => <li key={`${pledge.election}-${pledge.title}`}><a href={pledge.url} target="_blank" rel="noopener noreferrer" aria-label={`${pledge.title} (새 창)`}>{pledge.title} (새 창)</a> <small>{pledge.election}</small></li>)}</ul>}
              <a className="source" href={pledgeDocument(party.party)} target="_blank" rel="noopener noreferrer">공약집 원문 (새 창)</a>
            </details>)}</div>
          <p className="fine">공개 표결과 공약을 바탕으로 비교합니다. 특정 정당이나 인물에 대한 지지를 권하지 않습니다.</p>
        </section>
      </div>
      <div className="result-column">
        <section className="panel result-panel"><div className="result-panel-title"><Compass size={21} /><h2>내 정책 나침반</h2></div>
          <p className="section-description">각 축에서 오른쪽 방향과 일치한 응답 비율이에요. 50은 축의 가운데이며, 응답한 카드 수도 함께 표시해요.</p>
          <div className="axes">{axes.map(([name, left, right], index) => {
            const value = result.scores[index];
            const answeredOnAxis = policies.filter(card => card.axis === index && (answers[card.id] === "AGREE" || answers[card.id] === "DISAGREE")).length;
            return <div className="axis" key={name}><div><strong>{name}</strong><span>{value === null ? "응답 없음" : `${value} / 100 · ${answeredOnAxis}장`}</span></div>
              <div className="axis-scale" aria-hidden="true"><span>0</span><span>50</span><span>100</span></div>
              <div className="axis-bar" aria-hidden="true">{value !== null && <i style={{ insetInlineStart: `${value}%` }} />}</div>
              <div><small>{left}</small><small>{right}</small></div></div>;
          })}</div>
        </section>
        <section className="panel result-panel"><div className="result-panel-title"><Users size={21} /><h2>내 집단의 여론 경향</h2></div>
          <p className="section-description">각 막대는 찬성·반대 응답 비율이에요. 내 선택과 같은 쪽은 진한 색으로 표시해요.</p>
          {result.peers.length ? result.peers.map(peer => <div className="peer" key={peer.label}>
            <div className="peer-title"><strong>{peer.label}</strong><span>{peer.similarity}% <small>· {peer.items.length}건 평균</small></span></div>
            <ul>{peer.items.slice(0, 2).map(item => <li key={item.cardId}><strong>{item.question}</strong>
              <p>찬성 {item.support}% · 반대 {item.oppose}% · 내 답과 같음 {item.choiceShare}%</p>
              <div className="peer-chart" aria-hidden="true">
                <div className="peer-bar-row"><span>찬성</span><div className="peer-bar-track"><i className={answers[item.cardId] === "AGREE" ? "selected" : ""} style={{ width: `${Math.min(100, Math.max(0, item.support))}%` }} /></div><strong>{item.support}%</strong></div>
                <div className="peer-bar-row"><span>반대</span><div className="peer-bar-track"><i className={answers[item.cardId] === "DISAGREE" ? "selected" : ""} style={{ width: `${Math.min(100, Math.max(0, item.oppose))}%` }} /></div><strong>{item.oppose}%</strong></div>
                <div className="peer-bar-scale"><span>0%</span><span>100%</span></div>
              </div>
              <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.source} ${item.date} (새 창)`}>{item.source} · {item.date} (새 창)</a>
            </li>)}</ul>
          </div>) : <p className="empty">응답한 카드와 대조할 연령·지역 공개 교차표가 없어요.</p>}
          <p className="fine">조사 시점과 질문 문구가 카드와 다를 수 있어요. 원문에서 조사 방법과 교차표를 확인할 수 있습니다.</p>
        </section>
        <section className="panel result-panel"><div className="result-panel-title"><Scale size={21} /><h2>내 선택과 함께 살필 점</h2></div>
          {result.tradeOff ? <div className="trade">
            <p>{policies[result.tradeOff.cardId - 1].question} · 내 선택 {answerLabels[answers[result.tradeOff.cardId]]}</p>
            <p><strong>찬성 시 기대</strong> {result.tradeOff.pro}</p>
            <p><strong>반대 측 우려</strong> {result.tradeOff.con}</p>
          </div> : <p className="empty">찬반을 고른 카드에서 기대와 우려를 보여드려요.</p>}
        </section>
      </div>
    </div>
    <details className="panel answer-record"><summary>내가 고른 카드 전체 기록 <ChevronDown size={18} /></summary>
      <ol>{policies.filter(card => Object.hasOwn(answers, card.id)).map(card => <li key={card.id}><span>{card.question}</span><strong>{answerLabels[answers[card.id]]}</strong></li>)}</ol>
    </details>
    <button type="button" className="button quiet" onClick={onReset}><RotateCcw size={17} /> 처음부터 다시</button>
  </section>;
}
