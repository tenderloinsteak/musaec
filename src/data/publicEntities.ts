import type { Legislator, Snapshot, SwipeAnswer } from "@/types/musaec";
import snapshotFile from "./syncedPublicData.json";
import fallbackMembers from "./fallbackMembers.json";
import { partyLabels } from "./policies";

export const snapshot: Snapshot = { ...snapshotFile, sourceMode: snapshotFile.sourceMode as Snapshot["sourceMode"] };
export const legislators: Legislator[] = snapshot.legislators.length ? snapshot.legislators : fallbackMembers;
export const partyNames = [partyLabels.DPK, partyLabels.PPP, partyLabels.RKP, partyLabels.NRP, partyLabels.PROGRESSIVE_PARTY];
export const assemblySource = "https://open.assembly.go.kr/portal/openapi/main.do";
export const pledgeSource = "https://policy.nec.go.kr/plc/policy/initUPAPolicy.do?menuId=PARTY9";

type Mapping = { cardId: number; yes: Exclude<SwipeAnswer, "SKIP">; detail: string; sourceBillId?: string };
export const voteMappings: Record<string, Mapping> = {
  "2203518": { cardId: 2, yes: "DISAGREE", detail: "이 의안에는 금융투자소득세를 폐지하는 내용이 들어 있습니다." },
  "2203525": { cardId: 15, yes: "AGREE", detail: "이 의안에는 상속·증여세 세율 인하와 상속세 자녀공제 확대가 들어 있습니다." },
  "2215406": { cardId: 4, yes: "AGREE", detail: "노후계획도시 정비 절차를 간소화하는 관련 의안입니다. 공공임대와의 우선순위는 표결하지 않았습니다." },
  "2215443": { cardId: 16, yes: "AGREE", detail: "대형 플랫폼의 불법·허위정보 대응 의무를 두는 관련 의안입니다. 카드의 일부 쟁점과 비교합니다.", sourceBillId: "PRC_A2K5E1J2S1A0M1A0B5S9V3M6P8U5E8" },
};

export function assemblyBillDetail(billId: string) {
  const query = new URLSearchParams({ billId, currMenuNo: "2600044" });
  return `https://likms.assembly.go.kr/bill/bi/billDetailPage.do?${query}`;
}

export type CodedPledge = { party: string; cardId: number; stance: Exclude<SwipeAnswer, "SKIP">; title: string; detail: string; url: string };
const officialDocuments: Record<string, string> = {
  [partyLabels.DPK]: "007_100_20240327_2.pdf",
  [partyLabels.PPP]: "007_200_20240312_2.pdf",
  [partyLabels.RKP]: "007_5077_20240312_2.pdf",
  [partyLabels.NRP]: "007_5070_20240311_1.pdf",
  [partyLabels.PROGRESSIVE_PARTY]: "007_5010_20240311_1.pdf",
};
export function pledgeDocument(party: string) {
  const file = officialDocuments[party];
  if (!file) return pledgeSource;
  const query = new URLSearchParams({ requestedFileName: `${party}_정당정책.pdf`, requestedFullPath: `20240410/PDF/PARTY_PLC_PUB/${file}` });
  return `https://policy.nec.go.kr/plc/common/downloadFile.do?${query}`;
}

function pledge(party: string, cardId: number, stance: CodedPledge["stance"], title: string, detail: string): CodedPledge {
  return { party, cardId, stance, title, detail, url: pledgeDocument(party) };
}
export const officialPledgeVectors = [
  pledge(partyLabels.DPK, 10, "AGREE", "기후위기 대처와 재생에너지 전환", "총선 공약 3번의 재생에너지 확대·전력망 확충 방향을 비교합니다. 전기요금 인상 여부는 별도 쟁점입니다."),
  pledge(partyLabels.DPK, 12, "AGREE", "공공·필수·지역 의료 강화", "총선 공약에 의대 정원 확대와 지역·공공의대 신설을 함께 제시했습니다."),
  pledge(partyLabels.PPP, 4, "AGREE", "청년 모두 행복한 대한민국", "총선 공약 8번에 재개발·재건축 규제 완화가 포함됩니다. 공공임대와의 우선순위는 정하지 않았습니다."),
  pledge(partyLabels.PPP, 12, "AGREE", "지역 의료 인프라 확충", "총선 공약에 의료 취약 지역의 지역의대 신설 추진을 포함했습니다. 전체 의대 정원은 별도 쟁점입니다."),
  pledge(partyLabels.RKP, 5, "AGREE", "돌봄 걱정 없는 전국민 통합돌봄", "총선 공약의 전국민 돌봄·보편적 육아 지원 방향을 비교합니다. 세 부담 규모는 별도 쟁점입니다."),
  pledge(partyLabels.RKP, 10, "AGREE", "햇빛바람 정책 패키지", "총선 공약은 재생에너지 확대 및 탄소세 등을 통한 재원 조달을 제시했습니다. 전기요금 인상 여부는 별도 쟁점입니다."),
  pledge(partyLabels.NRP, 9, "AGREE", "시장경제 기반 강화와 민간 일자리", "총선 공약은 인공지능 일자리 육성과 시장 규제 완화를 제시했습니다. 선허용·후규제 방식은 명시하지 않았습니다."),
  pledge(partyLabels.NRP, 10, "AGREE", "미래 자원 수요에 대비하는 에너지정책", "총선 공약 10번의 재생에너지 확산 방향을 비교합니다. 전기요금 인상 여부는 별도 쟁점입니다."),
  pledge(partyLabels.PROGRESSIVE_PARTY, 3, "AGREE", "모든 주거용 건물 임대료 인상률 상한제", "총선 공약에 모든 임대주택의 계약과 갱신에 임대료 인상률 상한제를 제시했습니다."),
  pledge(partyLabels.PROGRESSIVE_PARTY, 4, "DISAGREE", "공공임대주택 확대", "총선 공약은 공공택지 민간 매각 중단과 장기 공공임대 확대를 제시했습니다."),
  pledge(partyLabels.PROGRESSIVE_PARTY, 7, "AGREE", "임금 삭감 없는 주 4일제", "총선 공약 9번에 법정 근로시간 단축과 주 4일제 도입을 제시했습니다."),
  pledge(partyLabels.PROGRESSIVE_PARTY, 15, "DISAGREE", "상속세 강화", "총선 공약의 상속세 최고구간 세율 인상안을 카드의 세율 인하 방향과 비교합니다."),
];

export function publicStatus() {
  return {
    sourceMode: snapshot.sourceMode,
    syncedAt: snapshot.syncedAt,
    assemblySyncedAt: snapshot.assemblySyncedAt,
    necSyncedAt: snapshot.necSyncedAt,
    assemblyMemberCount: legislators.length,
    assemblyVoteMemberCount: legislators.filter(member => member.recentVotes.length > 0).length,
    necPledgeCount: snapshot.necPledgeCount,
    reviewedPledgeCount: officialPledgeVectors.length,
    samplePledges: snapshot.partyPledges.slice(0, 5).map(({ party, title, election, url }) => ({ party, title, election, url })),
  };
}
