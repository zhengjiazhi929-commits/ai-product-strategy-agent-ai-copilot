export type ProductInput = {
  idea: string;
  targetUser?: string;
  industry?: string;
  requirements?: string;
};

export type ProductAnalysis = {
  product_background: string;
  user_analysis: { persona: string; pain_points: string; scenarios: string };
  product_position: string;
  features: { P0: string; P1: string; P2: string };
  user_flow: string;
  mvp_plan: string;
  prd: string;
  technical_solution: string;
};

export type QualityReview = {
  passed: boolean;
  score: number;
  summary: string;
  issues: { section: string; severity: "high" | "medium" | "low"; problem: string; suggestion: string }[];
};
