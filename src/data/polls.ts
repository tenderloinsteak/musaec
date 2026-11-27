import { ages, regions } from "./policies";

type Pair = readonly [number, number];
type Groups = { ageGroup: Record<string, Pair>; region: Record<string, Pair>; housing?: Record<string, Pair> };
type Poll = { cardId: number; date: string; source: string; url: string; question: string; pollAgreePct: Groups };
const lookup = (keys: string[], pairs: readonly Pair[]) => Object.fromEntries(pairs.map((pair, i) => [keys[i], pair]));

export const polls: Poll[] = [
  {
    cardId: 2, date: "2024.04.23–25", source: "한국갤럽 제582호",
    url: "https://www.gallup.co.kr/dir/GallupKoreaDaily/GallupKoreaDailyOpinion_582%2820240426%29.pdf",
    question: "당시 시행 예정이던 금융투자소득세의 시행 여부",
    pollAgreePct: {
      ageGroup: lookup(ages, [[38,44],[46,44],[43,48],[49,39],[50,29],[40,21]]),
      region: lookup(regions, [[48,36],[48,37],[40,43],[50,31],[37,41],[40,40]]),
    },
  },
  {
    cardId: 12, date: "2024.09.03–05", source: "한국갤럽 제595호",
    url: "https://www.gallup.co.kr/dir/GallupKoreaDaily/GallupKoreaDailyOpinion_595%2820240906%29.pdf",
    question: "다음 해 의대 입시 정원 확대에 대한 평가",
    pollAgreePct: {
      ageGroup: lookup(ages, [[62,28],[58,33],[47,44],[54,35],[61,31],[57,29]]),
      region: lookup(regions, [[58,35],[56,32],[59,29],[35,56],[62,24],[65,30]]),
    },
  },
  {
    cardId: 13, date: "2025.11.11–13", source: "한국갤럽 제641호",
    url: "https://www.gallup.co.kr/dir/GallupKoreaDaily/GallupKoreaDailyOpinion_641%2820251114%29.pdf",
    question: "법정 정년을 65세로 올리는 방안과 60세 유지 중 선택",
    pollAgreePct: {
      ageGroup: lookup(ages, [[71,21],[77,15],[79,17],[69,26],[71,23],[67,21]]),
      region: lookup(regions, [[73,17],[74,21],[77,21],[69,23],[70,23],[71,20]]),
    },
  },
];
