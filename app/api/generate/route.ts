import { NextResponse } from "next/server";
import { qualityPrompt, strategyPrompt } from "@/lib/prompts";
import type { ProductAnalysis, ProductInput, QualityReview } from "@/lib/types";

const parseJson = <T,>(content: string): T => JSON.parse(content.replace(/^```json\s*|\s*```$/g, "").trim()) as T;

async function askModel(prompt: string) {
  const baseUrl = process.env.AI_BASE_URL;
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL;
  if (!baseUrl || !apiKey || !model) throw new Error("AI service is not configured");
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, temperature: 0.4, messages: [{ role: "user", content: prompt }] }),
  });
  if (!response.ok) throw new Error("AI service request failed");
  const data = await response.json();
  return data.choices?.[0]?.message?.content as string;
}

export async function POST(request: Request) {
  try {
    const input = await request.json() as ProductInput;
    if (!input.idea?.trim()) return NextResponse.json({ error: "请输入你的产品想法。" }, { status: 400 });
    if (input.idea.trim().length < 8) return NextResponse.json({ error: "请补充更具体的产品方向。" }, { status: 400 });
    let analysis = parseJson<ProductAnalysis>(await askModel(strategyPrompt(input)));
    const review = parseJson<QualityReview>(await askModel(qualityPrompt(analysis)));
    if (!review.passed) analysis = parseJson<ProductAnalysis>(await askModel(strategyPrompt(input, review)));
    return NextResponse.json({ analysis, review });
  } catch {
    return NextResponse.json({ error: "AI 服务暂时不可用，请稍后重试。" }, { status: 500 });
  }
}
