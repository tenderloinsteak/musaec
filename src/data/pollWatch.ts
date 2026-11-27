import registeredPolls from "./registeredPolls.json";
import highlightTrends from "./pollWatchHighlights.json";

export type PollEntry = {
  id: string; title: string; pollster: string; sponsor: string; registeredAt: string; method: string;
  period: string | null; sample: string | null; margin: string | null; responseRate: string | null; detailUrl: string;
};
export type NationalPartyPoll = {
  id: string; pollster: string; sponsor: string; surveyDate: string | null; surveyDateLabel: string;
  method: string; sampleFrame: string; sampleSize: number | null; contactRate: number | null;
  responseRate: number | null; margin: string; partySupport: Record<string, number>; sourceUrl: string;
};
export type PartyPollSummary = { count: number; startDate: string | null; endDate: string | null };
export type PollTrendSeries = { id: string; title: string; points: { date: string; support: number; url: string }[] };
export const registryUrl = "https://www.nesdc.go.kr/portal/bbs/B0000005/list.do?menuNo=200467";
export const snapshotPolls: PollEntry[] = registeredPolls;
export const trendSeries: PollTrendSeries[] = highlightTrends;
export const webhookSpec = { event: "nesdc.poll.registered", channels: ["discord", "slack", "custom"], intervalMs: 300000 } as const;
export type PollWatch = {
  checkedAt: string; liveConnected: boolean; latestPolls: PollEntry[]; trendSeries: typeof trendSeries;
  partyPolls: NationalPartyPoll[]; partyPollsUpdatedAt: string; partyPollSummary: PartyPollSummary; webhookSpec: typeof webhookSpec;
};
