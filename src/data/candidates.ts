import candidateSnapshot from "./necCandidates2024.json";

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

export const constituencies = [...new Set(candidates.map(candidate =>
  `${candidate.sdName} · ${candidate.sggName}`,
))].sort((a, b) => a.localeCompare(b, "ko"));

export function candidatesForConstituency(constituency: string) {
  if (!constituency) return [];
  const [province, district] = constituency.split(" · ");
  return candidates.filter(candidate => candidate.sdName === province && candidate.sggName === district)
    .sort((a, b) => Number(a.giho) - Number(b.giho));
}
