import { polls } from "./polls";
import registeredPolls from "./registeredPolls.json";

export type PollEntry = {
  id: string; title: string; pollster: string; sponsor: string; registeredAt: string; method: string;
  period: string | null; sample: string | null; margin: string | null; responseRate: string | null; detailUrl: string;
};
export type NationalPartyPoll = {
  id: string; pollster: string; sponsor: string; surveyDate: string | null; surveyDateLabel: string;
  method: string; sampleFrame: string; sampleSize: number | null; contactRate: number | null;
  responseRate: number | null; margin: string; partySupport: Record<string, number>; sourceUrl: string;
};
export const registryUrl = "https://www.nesdc.go.kr/portal/bbs/B0000005/list.do?menuNo=200467";
export const snapshotPolls: PollEntry[] = registeredPolls;
export const trendSeries = [
  { title: "법정 정년 65세 상향", points: [
    { date: "2025.03.18–20", support: 79, url: "https://www.gallup.co.kr/dir/GallupKoreaDaily/GallupKoreaDailyOpinion_616%2820250321%29.pdf" },
    { date: "2025.11.11–13", support: 72, url: polls[2].url },
  ] },
  { title: "의대 입시 정원 확대 긍정 평가", points: [
    { date: "2024.06.11–13", support: 66, url: "https://www.gallup.co.kr/dir/GallupKoreaDaily/GallupKoreaDailyOpinion_586%2820240614%29.pdf" },
    { date: "2024.09.03–05", support: 56, url: polls[1].url },
  ] },
];
export const webhookSpec = { event: "nesdc.poll.registered", channels: ["discord", "slack", "custom"], intervalMs: 300000 } as const;
export type PollWatch = {
  checkedAt: string; liveConnected: boolean; latestPolls: PollEntry[]; trendSeries: typeof trendSeries;
  partyPolls: NationalPartyPoll[]; partyPollsUpdatedAt: string; webhookSpec: typeof webhookSpec;
};
