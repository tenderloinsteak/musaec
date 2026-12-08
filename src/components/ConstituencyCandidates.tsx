import { Users } from "lucide-react";
import { candidateElection, candidateSourceUrl, candidatesForConstituency } from "@/data/candidates";
import type { PartyPledgeMatch } from "@/types/musaec";

export function ConstituencyCandidates({ constituency, parties }: {
  constituency: string | undefined;
  parties: PartyPledgeMatch[];
}) {
  const candidates = candidatesForConstituency(constituency ?? "");

  return <section className="panel result-panel constituency-candidates" aria-labelledby="candidate-heading">
    <div className="result-panel-title"><Users size={21} /><h2 id="candidate-heading">내 지역구 후보와 공약 방향</h2></div>
    <p className="section-description">중앙선관위 제22대 총선 후보 기록을 불러왔어요. 후보 개인의 정책 자료가 아니라 소속 정당 공약과 내 답변을 비교합니다.</p>
    {!constituency ? <p className="empty">처음 단계에서 지역구를 고르면 후보 목록을 볼 수 있어요.</p> : candidates.length === 0 ?
      <p className="empty">선택한 지역구의 {candidateElection.name} 후보 기록을 찾지 못했어요.</p> :
      <ol className="candidate-list">{candidates.map(candidate => {
        const party = parties.find(item => item.party === candidate.jdName);
        const scoreAvailable = party && party.compared > 0;
        return <li key={`${candidateElection.id}-${candidate.sdName}-${candidate.sggName}-${candidate.giho}-${candidate.name}`}>
          <div className="candidate-number">{candidate.giho}</div>
          <div className="candidate-info"><h3>{candidate.name}</h3><p>{candidate.jdName} · {candidate.job || "직업 미기재"}</p>
            {candidate.career1 && <small>{candidate.career1}</small>}</div>
          <div className="candidate-fit"><strong>{scoreAvailable ? `${party.percent}%` : "자료 없음"}</strong>
            <small>{scoreAvailable ? `정당 공약 ${party.compared}건` : "비교 가능한 공약 없음"}</small></div>
        </li>;
      })}</ol>}
    <p className="fine">자료 기준일은 {candidateElection.date}예요. 점수는 소속 정당의 검토된 공약 항목에서 계산하며 후보 개인의 입장이나 현재 출마 여부를 뜻하지 않아요. <a href={candidateSourceUrl} target="_blank" rel="noreferrer">중앙선거관리위원회 원자료 (새 창)</a></p>
    <p className="fine">제22대 총선(2024) 참고 자료 · 보궐/차기 선거 공고 시 갱신</p>
  </section>;
}
