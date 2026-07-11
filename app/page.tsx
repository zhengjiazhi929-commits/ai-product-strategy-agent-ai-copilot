"use client";

import { FormEvent, useState } from "react";
import type { ProductAnalysis, ProductInput, QualityReview } from "@/lib/types";

const emptyInput: ProductInput = { idea: "", targetUser: "", industry: "", requirements: "" };

const sections = (analysis: ProductAnalysis) => [
  ["产品背景", analysis.product_background],
  ["用户分析", `用户画像：${analysis.user_analysis.persona}\n\n用户痛点：${analysis.user_analysis.pain_points}\n\n使用场景：${analysis.user_analysis.scenarios}`],
  ["产品定位", analysis.product_position],
  ["功能设计", `P0（核心）：${analysis.features.P0}\n\nP1（增强）：${analysis.features.P1}\n\nP2（未来）：${analysis.features.P2}`],
  ["用户流程", analysis.user_flow],
  ["MVP 规划", analysis.mvp_plan],
  ["PRD 初稿", analysis.prd],
  ["技术方案", analysis.technical_solution],
];

export default function Home() {
  const [input, setInput] = useState<ProductInput>(emptyInput);
  const [analysis, setAnalysis] = useState<ProductAnalysis>();
  const [review, setReview] = useState<QualityReview>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key: keyof ProductInput, value: string) => setInput((current) => ({ ...current, [key]: value }));
  const loadExample = () => setInput({ idea: "做一个面向大学生的 AI 学习助手", targetUser: "大学生", industry: "教育", requirements: "偏 C 端产品，首版控制在四周可完成范围内" });

  async function generate(event: FormEvent) {
    event.preventDefault();
    setError(""); setAnalysis(undefined); setReview(undefined); setLoading(true);
    try {
      const response = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAnalysis(data.analysis); setReview(data.review);
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请稍后重试。");
    } finally { setLoading(false); }
  }

  return <main className="mx-auto min-h-screen max-w-6xl px-5 py-12 sm:px-8">
    <header className="mb-10 max-w-3xl">
      <p className="mb-3 text-sm font-semibold tracking-[0.18em] text-indigo-600">PRODUCT STRATEGY WORKFLOW</p>
      <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">AI Product Strategy Agent</h1>
      <p className="mt-4 text-lg leading-8 text-slate-600">让 AI 帮助你把产品想法转化为可执行的 0-1 方案，并由独立质检 Agent 审核关键风险。</p>
    </header>

    <form onSubmit={generate} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-4"><h2 className="text-xl font-bold">描述你的产品想法</h2><button type="button" onClick={loadExample} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">填入示例</button></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2 text-sm font-medium">产品想法 *<textarea required value={input.idea} onChange={(e) => update("idea", e.target.value)} placeholder="例如：做一个帮助年轻人规划周末旅行的 AI 助手" className="mt-2 min-h-28 w-full rounded-xl border border-slate-300 p-3 text-base outline-none focus:border-indigo-500" /></label>
        <label className="text-sm font-medium">目标用户<input value={input.targetUser} onChange={(e) => update("targetUser", e.target.value)} placeholder="例如：年轻旅行用户" className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-base outline-none focus:border-indigo-500" /></label>
        <label className="text-sm font-medium">行业方向<input value={input.industry} onChange={(e) => update("industry", e.target.value)} placeholder="例如：旅游" className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-base outline-none focus:border-indigo-500" /></label>
        <label className="sm:col-span-2 text-sm font-medium">额外要求<input value={input.requirements} onChange={(e) => update("requirements", e.target.value)} placeholder="例如：偏 C 端产品；首版 4 周内可交付" className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-base outline-none focus:border-indigo-500" /></label>
      </div>
      {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <button disabled={loading} className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400">{loading ? "Agent 正在生成与质检…" : "生成产品方案"}</button>
    </form>

    {analysis && <section className="mt-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">产品方案</h2>{review && <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">QA 评分：{review.score}/100</span>}</div>
      {review && <p className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm leading-6 text-indigo-950"><strong>质检 Agent：</strong>{review.summary}</p>}
      <div className="grid gap-5 md:grid-cols-2">{sections(analysis).map(([title, content]) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-lg font-bold text-slate-900">{title}</h3><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{content}</p></article>)}</div>
    </section>}
  </main>;
}
