export type OptionalProfile = Partial<Record<"gender" | "ageGroup" | "region" | "housing" | "income" | "constituencyProvince" | "constituencyArea" | "constituency", string>>;
export type SelfStance = "PROGRESSIVE" | "MODERATE" | "CONSERVATIVE" | "UNSURE";
export type UsualPartyInterest = "NONE" | "DPK" | "PPP" | "RKP" | "NRP" | "OTHER" | "PROGRESSIVE_PARTY";
export type SwipeAnswer = "AGREE" | "SKIP" | "DISAGREE";
export type Direction = "MARKET" | "PUBLIC";
export type Axis = 0 | 1 | 2 | 3 | 4;
export type CardCopy = { category: string; question: string; description: string; pro: string; con: string; jargonTerms: Record<string, string> };
export type PolicyCard = CardCopy & { id: number; axis: Axis; direction: Direction };
export type CustomNeutralCard = CardCopy & { mode: "AI" | "LIBRARY" | "TEMPLATE" };
export type Vote = { billId: string; billNo: string; billName: string; vote: string; date: string; url: string };
export type Legislator = { name: string; party: string; constituency: string; committee: string; memberCode: string; photoUrl: string | null; recentVotes: Vote[]; agreeRate: number | null };
export type Pledge = { party: string; title: string; content: string; election: string; url: string };
export type Snapshot = {
  syncedAt: string | null; assemblySyncedAt: string | null; necSyncedAt: string | null;
  sourceMode: "LIVE_PUBLIC_API" | "PARTIAL_API" | "VERIFIED_SEED";
  assemblyMemberCount: number; necPledgeCount: number; legislators: Legislator[]; partyPledges: Pledge[];
  sampleContestedBills: { billId: string; billNo: string; billName: string; against: number; date: string; url: string }[];
};
export type Evidence = { cardId: number; answer: Exclude<SwipeAnswer, "SKIP">; title: string; detail: string; url: string; matches: boolean };
export type LegislatorMatch = { legislator: Legislator; percent: number; compared: number; evidence: Evidence[] };
export type PartyPledgeMatch = { party: string; percent: number | null; compared: number; evidence: Evidence[]; pledges: Pledge[] };
export type PeerGroupComparison = { label: string; similarity: number; items: { cardId: number; support: number; oppose: number; choiceShare: number; date: string; source: string; url: string; question: string }[] };
export type BlindMatchResult = {
  scores: (number | null)[]; answered: number; archetype: string; headline: string; gap: number | null; partyGap: number | null;
  legislators: LegislatorMatch[]; parties: PartyPledgeMatch[]; peers: PeerGroupComparison[];
  tradeOff: { cardId: number; pro: string; con: string } | null; shareText: string;
};
