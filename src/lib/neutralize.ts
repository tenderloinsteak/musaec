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

export function fallbackNeutralize(topic: string): CustomNeutralCard {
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
