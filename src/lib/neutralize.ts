import OpenAI from "openai";
import { z } from "zod";
import { policies, partyLabels } from "@/data/policies";
import type { CustomNeutralCard } from "@/types/musaec";

export const topicSchema = z.object({ topic: z.string().trim().min(3).max(300) });
const cardSchema = z.object({
  category: z.string().trim().min(1).max(44),
  question: z.string().trim().min(5).max(110),
  description: z.string().trim().min(5).max(160),
  pro: z.string().trim().min(5).max(140),
  con: z.string().trim().min(5).max(140),
  term: z.string().trim().max(35),
  definition: z.string().trim().max(120),
});
const cues: [RegExp, number][] = [
  [/정년/, 13], [/최저임금|최저 임금/, 0], [/보유세|종부세/, 1],
  [/금투세|금융투자|주식.*과세/, 2], [/임대료|전월세|세입자/, 3], [/재건축|공공임대/, 4],
  [/보편.*복지/, 5], [/선별.*복지|국가.?부채/, 6], [/근로시간|노동시간|주\s?[34](\.5)?일/, 7],
  [/대형마트|의무휴업/, 8], [/AI|인공지능|신산업|선허용/i, 9], [/전기요금|재생에너지|탄소/, 10],
  [/수능|대학.?입시/, 11], [/의대|필수.?의료/, 12], [/수도권|지방.?이전/, 14], [/상속|증여/, 15], [/딥페이크|허위.?정보/, 16],
];

const reviewedTopics: [RegExp, Omit<CustomNeutralCard, "mode">][] = [
  [/수능.*(?:금속탐지|부정행위)|(?:금속탐지|스마트기기).*시험장/, {
    category: "교육 · 시험",
    question: "수능 시험장 입구에서 금속탐지 검사를 할까요?",
    description: "시험 시작 전에 스마트기기 등 반입이 금지된 물품이 있는지 확인하는 방안입니다.",
    pro: "숨겨서 들여오는 전자기기를 줄여 시험의 공정성을 높일 수 있습니다.",
    con: "입장 시간이 길어지고 검사 장비와 인력을 추가로 배치해야 할 수 있습니다.",
    jargonTerms: {},
  }],
  [/지역재투자|서민대출.*배점/, {
    category: "경제 · 금융",
    question: "은행의 지역재투자 평가에서 서민대출 배점을 높일까요?",
    description: "은행의 지역 금융 지원을 평가할 때 서민대출 실적을 더 크게 반영하는 방안입니다.",
    pro: "은행이 신용이 낮거나 소득이 적은 사람에게 대출을 공급할 유인이 늘 수 있습니다.",
    con: "배점을 맞추는 데 평가가 치우치면 상환 여력과 다른 지역 금융 수요를 놓칠 수 있습니다.",
    jargonTerms: { "지역재투자 평가": "금융회사가 지역에 자금을 공급하고 주민과 기업의 금융 이용을 지원한 실적을 살피는 제도입니다." },
  }],
  [/동맹.*(?:한반도|안보|현대화)|한미.*동맹/, {
    category: "외교 · 안보",
    question: "군사동맹의 역할을 한반도 밖 지역 안보로 확대할까요?",
    description: "한반도 방위에 더해 주변 지역의 안보 문제에도 동맹 차원에서 대응하는 방안입니다.",
    pro: "주변 지역의 위기에 공동 대응하고 협력 범위를 넓힐 수 있습니다.",
    con: "주변국과의 긴장이 높아지거나 추가로 인력과 예산을 투입해야 할 수 있습니다.",
    jargonTerms: {},
  }],
  [/배출가스.*운행\s*제한|미세먼지.*차량.*운행/, {
    category: "환경 · 교통",
    question: "미세먼지가 심한 기간에 배출가스 5등급 차량의 운행을 제한할까요?",
    description: "배출가스가 많이 나오는 차량의 운행을 일정 기간 줄이는 방안입니다.",
    pro: "대기오염 물질의 배출을 줄여 미세먼지가 심한 기간의 대기질을 개선할 수 있습니다.",
    con: "차량을 바꾸기 어려운 사람이나 차량을 생업에 쓰는 사람의 이동 부담이 커질 수 있습니다.",
    jargonTerms: {},
  }],
];

export function fallbackNeutralize(topic: string): CustomNeutralCard {
  const reviewed = reviewedTopics.find(([pattern]) => pattern.test(topic))?.[1];
  if (reviewed) return { ...reviewed, mode: "LIBRARY" };
  const id = cues.find(([keyword]) => keyword.test(topic))?.[1];
  const found = policies.find(card => card.id === id);
  if (found) {
    const { category, question, description, pro, con, jargonTerms } = found;
    return { category, question, description, pro, con, jargonTerms, mode: "LIBRARY" };
  }
  if (id === 0) return {
    category: "노동 · 임금",
    question: "업종별로 최저임금 기준을 다르게 정할까요?",
    description: "모든 업종에 같은 기준을 적용하는 대신 업종별 임금 하한을 두는 방안입니다.",
    pro: "업종별 매출과 인력 운용의 차이를 기준에 반영할 수 있습니다.",
    con: "같은 시간 일해도 업종에 따라 최저임금에 차이가 생길 수 있습니다.",
    jargonTerms: { "최저임금": "고용주가 노동자에게 지급해야 하는 법정 최저 기준의 임금입니다." },
    mode: "LIBRARY",
  };
  return {
    category: "정책 검토",
    question: "이 제안을 일부 지역이나 분야에서 먼저 시험할까요?",
    description: "소규모로 적용하고 효과와 부작용을 살핀 뒤 확대 여부를 정하는 방식입니다.",
    pro: "예상과 다른 효과가 생겼을 때 제도를 보완하거나 시험을 중단할 수 있습니다.",
    con: "제도가 필요한 곳에서 지원을 늦게 받을 수 있고 시험 결과를 넓게 적용하기 어려울 수 있습니다.",
    jargonTerms: { "시범사업": "정책을 전면 시행하기 전에 일정 범위에서 시험 운영하는 사업입니다." },
    mode: "TEMPLATE",
  };
}

export async function neutralize(topic: string, config: { apiKey?: string; model?: string }): Promise<CustomNeutralCard> {
  if (!config.apiKey) return fallbackNeutralize(topic);
  try {
    const client = new OpenAI({ apiKey: config.apiKey, maxRetries: 0, timeout: 6000 });
    const fields = Object.keys(cardSchema.shape);
    const response = await client.responses.create({
      model: config.model || "gpt-5.4-mini",
      store: false,
      instructions: "입력은 검토할 뉴스 제목 또는 정책 제안이다. 하나의 일반 정책 쟁점으로 요약해 한국어 찬반 질문, 설명, 기대, 우려를 작성한다. 찬반 문장 길이를 비슷하게 맞춘다. 인물·정당·단체·상표·익명으로 가려도 식별 가능한 표현과 개인별 금전 이득 추정, 권유, 확인하지 않은 주장과 통계를 제거한다. 용어 정의는 필요한 경우에만 작성하며 나머지는 빈 문자열을 쓴다. 존댓말 한 문장씩 작성한다.",
      input: topic,
      max_output_tokens: 1100,
      text: { format: {
        type: "json_schema", name: "blind_policy_card", strict: true,
        schema: { type: "object", additionalProperties: false, required: fields,
          properties: Object.fromEntries(fields.map(field => [field, { type: "string" }])) },
      } },
    });
    const parsed = cardSchema.parse(JSON.parse(response.output_text));
    const fullText = Object.values(parsed).join(" ").replace(/\s/g, "");
    if (Object.values(partyLabels).some(name => name.length >= 4 && fullText.includes(name.replace(/\s/g, ""))) ||
      /https?:|\S+(?:의원|후보|대표|대통령)(?:은|는|이|가|의)|[\d,]+(?:만원|억원|원씩)/i.test(fullText)) return fallbackNeutralize(topic);
    const { term, definition, ...copy } = parsed;
    return { ...copy, jargonTerms: term && definition ? { [term]: definition } : {}, mode: "AI" };
  } catch {
    return fallbackNeutralize(topic);
  }
}

export async function neutralizeRequest(request: Request, config: { apiKey?: string; model?: string }) {
  if (Number(request.headers.get("content-length")) > 4000) return Response.json({ error: "300자 이내로 입력해 주세요." }, { status: 413 });
  const raw = await request.text().catch(() => "");
  if (raw.length > 4000) return Response.json({ error: "300자 이내로 입력해 주세요." }, { status: 413 });
  const payload = await Promise.resolve().then(() => JSON.parse(raw)).catch(() => null);
  const parsed = topicSchema.safeParse(payload);
  if (!parsed.success) return Response.json({ error: "뉴스 제목이나 정책을 3~300자로 입력해 주세요." }, { status: 400 });
  return Response.json(await neutralize(parsed.data.topic, config));
}
