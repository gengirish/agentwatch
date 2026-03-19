export interface AgentRun {
  id: number;
  agent_name: string;
  workflow: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  latency_ms: number;
  status: "success" | "error" | "timeout";
  error_msg: string | null;
  created_at: string;
}

export interface CostAlert {
  id: number;
  name: string;
  threshold_usd: number;
  workflow: string;
  is_active: boolean;
  created_at: string;
}

export interface TopModel {
  model: string;
  cost: number;
  runs: number;
}

export interface Stats {
  total_cost_usd: number;
  total_runs: number;
  avg_latency_ms: number;
  error_rate_pct: number;
  top_models: TopModel[];
  most_expensive_workflow: string;
}

export interface DailyPoint {
  date: string;
  cost: number;
  runs: number;
}

export type UserRole = "admin" | "member" | "viewer";
export type PlanTier = "hobby" | "pro" | "team";
