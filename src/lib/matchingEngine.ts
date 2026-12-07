import { answerLabels, axes, partyLabels, policies, stanceLabels } from "@/data/policies";
import { assemblyBillDetail, legislators, officialPledgeVectors, partyNames, snapshot, voteMappings } from "@/data/publicEntities";
import { polls } from "@/data/polls";
import type { BlindMatchResult, Evidence, OptionalProfile, PeerGroupComparison, SelfStance, SwipeAnswer, UsualPartyInterest } from "@/types/musaec";

export type Answers = Record<number, SwipeAnswer>;
export const minimumVoteComparisons = 4;
const baseline = { PROGRESSIVE: 75, MODERATE: 50, CONSERVATIVE: 25, UNSURE: null };
const means = (nums: number[]) => Math.round(nums.reduce((sum, n) => sum + n, 0) / nums.length);
const flip = (value: "AGREE" | "DISAGREE") => value === "AGREE" ? "DISAGREE" : "AGREE";
const rate = (items: Evidence[]) => means(items.map(item => item.matches ? 100 : 0));
const archetypes = [
  "세 부담을 살피는 유형", "주거 선택을 살피는 유형", "지원 대상을 살피는 유형",
  "일하는 방식을 살피는 유형", "변화 속도를 살피는 유형", "공공 역할을 중시하는 유형",
  "시장 자율을 중시하는 유형", "쟁점마다 다르게 판단하는 유형",
];
const local = (constituency: string, region?: string) => region?.split("·").some(name => constituency.startsWith(name) || (name === "충청" && /^(충남|충북|대전|세종)/.test(constituency))) ?? false;

export function evaluateBlindChoices(profile: OptionalProfile, selfStance: SelfStance, usualParty: UsualPartyInterest, answers: Answers): BlindMatchResult {
  const answeredCards = policies.filter(({ id }) => answers[id] && answers[id] !== "SKIP");
  const scoreOf = (card: typeof policies[number]) => (answers[card.id] === "AGREE") === (card.direction === "PUBLIC") ? 100 : 0;
  const scores = axes.map((_, axis) => {
    const values = answeredCards.filter(card => card.axis === axis).map(scoreOf);
    return values.length ? means(values) : null;
  });
  const available = scores.flatMap(value => value === null ? [] : [value]);
  const center = available.length ? means(available) : null;
  const reference = baseline[selfStance];
  const gap = reference === null || center === null ? null : Math.abs(center - reference);
  const strongestAxis = scores.reduce<number>((best, score, i) =>
    score !== null && (best === -1 || Math.abs(score - 50) > Math.abs(scores[best]! - 50)) ? i : best, -1);
  const archetype = center === null ? "비교할 응답 없음" : center >= 70 ? archetypes[5] :
    center <= 30 ? archetypes[6] :
    strongestAxis >= 0 && scores[strongestAxis] !== 50 ? archetypes[strongestAxis] : archetypes[7];
  const headline = center === null ? "찬성 또는 반대를 고르면 비교할 수 있어요" :
    gap === null ? "이름을 가리고 고른 정책 기준이에요" :
    gap <= 10 ? "평소 생각과 블라인드 선택이 가까워요" :
    "이름을 가리니 평소 생각과 다른 기준이 보였어요";

  const matchedLegislators = legislators.flatMap(legislator => {
    const evidence = legislator.recentVotes.flatMap(vote => {
      const mapping = voteMappings[vote.billNo];
      if (!mapping || (vote.vote !== "찬성" && vote.vote !== "반대")) return [];
      const answer = answers[mapping.cardId];
      if (answer !== "AGREE" && answer !== "DISAGREE") return [];
      const position = vote.vote === "찬성" ? mapping.yes : flip(mapping.yes);
      return [{
        cardId: mapping.cardId, answer, title: vote.billName,
        detail: `${vote.date} 본회의 ${vote.vote}. ${mapping.detail}`,
        url: assemblyBillDetail(mapping.sourceBillId ?? vote.billId), matches: answer === position,
      }];
    });
    return evidence.length ? [{ legislator, percent: rate(evidence), compared: evidence.length, evidence }] : [];
  }).sort((a, b) => {
    const aEligible = a.compared >= minimumVoteComparisons;
    const bEligible = b.compared >= minimumVoteComparisons;
    return Number(bEligible) - Number(aEligible) ||
      (aEligible && bEligible ? b.percent - a.percent : 0) || b.compared - a.compared ||
      Number(local(b.legislator.constituency, profile.region)) - Number(local(a.legislator.constituency, profile.region)) ||
      a.legislator.name.localeCompare(b.legislator.name, "ko");
  }).slice(0, 3);

  const parties = partyNames.map(party => {
    const evidence = officialPledgeVectors.filter(item => item.party === party).flatMap(({ cardId, stance, title, detail, url }) => {
      const answer = answers[cardId];
      return answer === "AGREE" || answer === "DISAGREE" ? [{ cardId, answer, title, detail, url, matches: stance === answer }] : [];
    });
    return { party, percent: evidence.length ? rate(evidence) : null, compared: evidence.length, evidence,
      pledges: snapshot.partyPledges.filter(p => p.party === party).slice(0, 3) };
  }).sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1) || b.compared - a.compared || a.party.localeCompare(b.party, "ko"));
  const usualRate = usualParty === "NONE" || usualParty === "OTHER" ? null :
    parties.find(party => party.party === partyLabels[usualParty])?.percent ?? null;

  const peers: PeerGroupComparison[] = (["ageGroup", "region", "housing"] as const).flatMap(group => {
    const label = profile[group];
    if (!label) return [];
    const items = polls.flatMap(poll => {
      const answer = answers[poll.cardId];
      const pair = poll.pollAgreePct[group]?.[label];
      if (!pair || (answer !== "AGREE" && answer !== "DISAGREE")) return [];
      const [support, oppose] = pair;
      return [{ cardId: poll.cardId, support, oppose, choiceShare: answer === "AGREE" ? support : oppose,
        date: poll.date, source: poll.source, url: poll.url, question: poll.question }];
    }).sort((a, b) => a.choiceShare - b.choiceShare);
    return items.length ? [{ label, similarity: means(items.map(item => item.choiceShare)), items }] : [];
  });
  const tradeCard = answeredCards.find(card => card.axis === strongestAxis) ?? answeredCards[0];
  const tradeOff = tradeCard ? {
    cardId: tradeCard.id, pro: tradeCard.pro, con: tradeCard.con,
  } : null;
  const shareText = [`무색 MUSAEC · ${archetype}`, `블라인드 정책 ${answeredCards.length}장 응답`,
    `평소 성향 ${stanceLabels[selfStance]}${gap === null ? "" : ` · 비교 지표 차이 ${gap}점`}`,
    ...answeredCards.map(card => `${card.category} · ${answerLabels[answers[card.id]]}`)].join("\n");
  return { scores, answered: answeredCards.length, archetype, headline, gap, partyGap: usualRate === null ? null : 100 - usualRate,
    legislators: matchedLegislators, parties, peers, tradeOff, shareText };
}
