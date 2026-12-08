export type NewsCategory = "정치" | "경제" | "사회" | "국제" | "기타";

export type NewsArticle = {
  id: string;
  sourceId: string;
  sourceName: string;
  title: string;
  url: string;
  publishedAt: string | null;
  category: NewsCategory;
  preview?: string;
};

export type NewsSourceStatus = {
  id: string;
  name: string;
  feedUrl: string;
  ok: boolean;
  itemCount: number;
  error?: string;
};

export type NewsStory = {
  id: string;
  title: string;
  category: NewsCategory;
  latestAt: string | null;
  sourceCount: number;
  articleCount: number;
  comparisonTerms?: string[];
  articles: NewsArticle[];
};

export type NewsSourcedPoint = {
  text: string;
  sourceName: string;
  sourceUrl: string;
};

export type NewsEditorialBrief = {
  id: string;
  title: string;
  category: NewsCategory;
  policyTopic: string;
  eventDate: string;
  eventLabel: string;
  reviewedAt: string;
  summary: string;
  facts: NewsSourcedPoint[];
  positions: Array<NewsSourcedPoint & { speaker: string }>;
  unknowns: Array<{ text: string; sources?: Array<Pick<NewsSourcedPoint, "sourceName" | "sourceUrl">> }>;
};

export type NewsWatchData = {
  checkedAt: string | null;
  generatedAt: string | null;
  sources: NewsSourceStatus[];
  articles: NewsArticle[];
  stories: NewsStory[];
};
