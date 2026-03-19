import type { AgentRun, CostAlert, Stats, DailyPoint } from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://intelliforge-agentwatch-api.fly.dev";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `API error ${res.status}`);
  }
  return res.json();
}

// Runs
export const getRuns = (params?: {
  workflow?: string;
  model?: string;
  status?: string;
}) => {
  const q = new URLSearchParams();
  if (params?.workflow) q.set("workflow", params.workflow);
  if (params?.model) q.set("model", params.model);
  if (params?.status && params.status !== "all") q.set("status", params.status);
  const qs = q.toString();
  return apiFetch<AgentRun[]>(`/api/runs${qs ? `?${qs}` : ""}`);
};

export const createRun = (data: Omit<AgentRun, "id" | "created_at">) =>
  apiFetch<AgentRun>("/api/runs", { method: "POST", body: JSON.stringify(data) });

export const getStats = () => apiFetch<Stats>("/api/runs/stats");

export const getDaily = () => apiFetch<DailyPoint[]>("/api/runs/daily");

// Alerts
export const getAlerts = () => apiFetch<CostAlert[]>("/api/alerts");

export const createAlert = (data: {
  name: string;
  threshold_usd: number;
  workflow: string;
}) =>
  apiFetch<CostAlert>("/api/alerts", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const toggleAlert = (id: number) =>
  apiFetch<CostAlert>(`/api/alerts/${id}/toggle`, { method: "PATCH" });

// AI
export const optimizeCosts = (data?: {
  workflow?: string;
  agent_name?: string;
}) =>
  apiFetch<{ suggestions: string; source: string }>("/api/ai/optimize", {
    method: "POST",
    body: JSON.stringify(data || {}),
  });
