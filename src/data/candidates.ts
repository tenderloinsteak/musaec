import candidateSnapshot from "./necCandidates2024.json";
import areas2024 from "./constituencyAreas2024.json";

export type ElectionCandidate = {
  sdName: string;
  wiwName: string;
  sggName: string;
  giho: string;
  jdName: string;
  name: string;
  job: string;
  career1: string;
  career2: string;
  status: string;
};

export const candidateElection = candidateSnapshot.election;
export const candidateSourceUrl = candidateSnapshot.sourceUrl;
export const candidates: ElectionCandidate[] = candidateSnapshot.candidates;

// 공직선거법 별표 1 (2024-03-08), 제22대 총선 선거구역표.
export const constituencyAreaSourceUrl = "https://www.law.go.kr/LSW/flDownload.do?bylClsCd=110201&flSeq=162424495&gubun=";
export const constituencyAreas: Record<string, Record<string, readonly string[]>> = areas2024;
export const candidateProvinces = Object.keys(constituencyAreas);

export function candidatesForConstituency(constituency: string) {
  if (!constituency) return [];
  const [province, district] = constituency.split(" · ");
  return candidates.filter(candidate => candidate.sdName === province && candidate.sggName === district)
    .sort((a, b) => Number(a.giho) - Number(b.giho));
}
