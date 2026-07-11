import type { ProductInput, ProductAnalysis, QualityReview } from "./types";

const analysisSchema = {
  product_background: "string",
  user_analysis: { persona: "string", pain_points: "string", scenarios: "string" },
  product_position: "string",
  features: { P0: "string", P1: "string", P2: "string" },
  user_flow: "string",
  mvp_plan: "string",
  prd: "string",
  technical_solution: "string",
};

const reviewSchema = {
  passed: true,
  score: 0,
  summary: "string",
  issues: [{ section: "string", severity: "high | medium | low", problem: "string", suggestion: "string" }],
};

export const strategyPrompt = (input: ProductInput, review?: QualityReview) => `
你是 Product Strategy Agent，一名拥有 10 年经验的 AI 产品负责人。请把用户的想法转为务实、可执行的中文 MVP 方案。
用户输入：${JSON.stringify(input)}
${review ? `上一版质量审核意见：${JSON.stringify(review)}。请只修复指出的问题，同时保持其余有效内容。` : ""}
只返回符合以下结构的合法 JSON，不要 Markdown：${JSON.stringify(analysisSchema)}
要求：内容覆盖产品背景、用户分析、定位、P0/P1/P2、用户流程、MVP、PRD 与技术方案；P0 必须可在小团队首版实现；不得编造实时市场数据。
`;

export const qualityPrompt = (analysis: ProductAnalysis) => `
你是独立的 Product QA Agent。审核以下产品方案，不重写方案。
检查完整性、用户价值、定位与功能一致性、MVP 可行性、PRD 可执行性、技术方案合理性。
只返回合法 JSON，不要 Markdown：${JSON.stringify(reviewSchema)}
通过条件：所有模块完整，不存在 high 问题，且分数不低于 80。
待审核方案：${JSON.stringify(analysis)}
`;
