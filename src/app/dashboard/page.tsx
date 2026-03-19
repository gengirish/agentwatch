"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  DollarSign,
  Activity,
  Clock,
  AlertTriangle,
  Plus,
  RefreshCw,
  Sparkles,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { FeatureGate } from "@/components/feature-gate";
import {
  getRuns,
  getStats,
  getDaily,
  getAlerts,
  createRun,
  createAlert,
  toggleAlert,
  optimizeCosts,
} from "@/lib/api";
import type { AgentRun, CostAlert, Stats, DailyPoint } from "@/lib/types";

const TABS = ["overview", "runs", "workflows", "alerts", "ai"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS: Record<Tab, string> = {
  overview: "Overview",
  runs: "Runs",
  workflows: "Workflows",
  alerts: "Cost Alerts",
  ai: "AI Optimizer",
};

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [runs, setRuns] = useState<AgentRun[]>([]);
  const [daily, setDaily] = useState<DailyPoint[]>([]);
  const [alerts, setAlerts] = useState<CostAlert[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterWorkflow, setFilterWorkflow] = useState("");
  const [filterModel, setFilterModel] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Forms
  const [showRunForm, setShowRunForm] = useState(false);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [runForm, setRunForm] = useState({
    agent_name: "ResearchAgent",
    workflow: "Research Pipeline",
    model: "gemini-2.0-flash",
    input_tokens: 1200,
    output_tokens: 400,
    cost_usd: 0.0048,
    latency_ms: 1800,
    status: "success",
    error_msg: "",
  });
  const [alertForm, setAlertForm] = useState({
    name: "",
    threshold_usd: 5,
    workflow: "PR Review Pipeline",
  });

  // AI optimizer
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string>("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r, d, a] = await Promise.all([
        getStats(),
        getRuns({ workflow: filterWorkflow || undefined, model: filterModel || undefined, status: filterStatus }),
        getDaily(),
        getAlerts(),
      ]);
      setStats(s);
      setRuns(r);
      setDaily(d);
      setAlerts(a);
    } catch {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [filterWorkflow, filterModel, filterStatus]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Derived data for workflows tab
  const workflowMap: Record<string, { runs: number; cost: number; latency: number; errors: number }> = {};
  runs.forEach((r) => {
    if (!workflowMap[r.workflow]) {
      workflowMap[r.workflow] = { runs: 0, cost: 0, latency: 0, errors: 0 };
    }
    workflowMap[r.workflow].runs++;
    workflowMap[r.workflow].cost += r.cost_usd;
    workflowMap[r.workflow].latency += r.latency_ms;
    if (r.status !== "success") workflowMap[r.workflow].errors++;
  });
  const workflows = Object.entries(workflowMap).map(([name, data]) => ({
    name,
    runs: data.runs,
    cost: data.cost,
    avgLatency: data.runs ? Math.round(data.latency / data.runs) : 0,
    errorRate: data.runs ? ((data.errors / data.runs) * 100).toFixed(1) : "0",
  }));

  const uniqueWorkflows = [...new Set(runs.map((r) => r.workflow))];
  const uniqueModels = [...new Set(runs.map((r) => r.model))];

  const handleLogRun = async () => {
    try {
      await createRun({
        ...runForm,
        error_msg: runForm.error_msg || null,
        status: runForm.status as AgentRun["status"],
      });
      toast.success("Run logged successfully!");
      setShowRunForm(false);
      loadData();
    } catch {
      toast.error("Failed to log run");
    }
  };

  const handleCreateAlert = async () => {
    try {
      await createAlert(alertForm);
      toast.success("Alert created!");
      setShowAlertForm(false);
      loadData();
    } catch {
      toast.error("Failed to create alert");
    }
  };

  const handleToggleAlert = async (id: number) => {
    try {
      await toggleAlert(id);
      loadData();
      toast.success("Alert updated");
    } catch {
      toast.error("Failed to update alert");
    }
  };

  const handleOptimize = async () => {
    setAiLoading(true);
    try {
      const result = await optimizeCosts();
      setAiSuggestions(result.suggestions);
      toast.success("AI analysis complete!");
    } catch {
      toast.error("AI analysis failed");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AgentWatch Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Real-time spend & audit for your AI agents
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 text-sm text-slate-600 border border-slate-200 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px",
              tab === t
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {/* ===== OVERVIEW TAB ===== */}
      {tab === "overview" && (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <KpiCard
              title="Total Cost Today"
              value={`$${(stats?.total_cost_usd || 0).toFixed(4)}`}
              icon={DollarSign}
              color="indigo"
              spark={daily.slice(-7).map((d) => d.cost)}
            />
            <KpiCard
              title="Total Runs"
              value={String(stats?.total_runs || 0)}
              icon={Activity}
              color="emerald"
              spark={daily.slice(-7).map((d) => d.runs)}
            />
            <KpiCard
              title="Avg Latency"
              value={`${Math.round(stats?.avg_latency_ms || 0).toLocaleString()}ms`}
              icon={Clock}
              color="amber"
              spark={daily.slice(-7).map((d) => d.cost * 100)}
            />
            <KpiCard
              title="Error Rate"
              value={`${stats?.error_rate_pct?.toFixed(1) || 0}%`}
              icon={AlertTriangle}
              color={
                (stats?.error_rate_pct || 0) > 5
                  ? "red"
                  : (stats?.error_rate_pct || 0) > 2
                  ? "amber"
                  : "emerald"
              }
              spark={daily.slice(-7).map((d) => d.runs * 0.05)}
            />
          </div>

          {/* Daily Cost Chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-6">
              Daily Cost — Last 14 Days
            </h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(v: number) => [`$${v.toFixed(4)}`, "Cost"]}
                  contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
                />
                <Line
                  type="monotone"
                  dataKey="cost"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Most expensive workflow callout */}
          {stats?.most_expensive_workflow && stats.most_expensive_workflow !== "N/A" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-sm text-amber-800">
                <span className="font-semibold">Most expensive workflow:</span>{" "}
                {stats.most_expensive_workflow} — consider reviewing model usage or adding caching.
              </p>
            </div>
          )}

          {/* Top Models */}
          {stats?.top_models && stats.top_models.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                Top Models by Cost
              </h2>
              <div className="space-y-3">
                {stats.top_models.map((m) => (
                  <div key={m.model} className="flex items-center gap-3">
                    <span className="text-sm font-mono text-slate-700 w-40 truncate">
                      {m.model}
                    </span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-indigo-500 h-2 rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            (m.cost / (stats.top_models[0]?.cost || 1)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm text-slate-600 w-20 text-right">
                      ${m.cost.toFixed(4)}
                    </span>
                    <span className="text-xs text-slate-400 w-16 text-right">
                      {m.runs} runs
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== RUNS TAB ===== */}
      {tab === "runs" && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-3">
              <select
                value={filterWorkflow}
                onChange={(e) => setFilterWorkflow(e.target.value)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
              >
                <option value="">All Workflows</option>
                {uniqueWorkflows.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
              <select
                value={filterModel}
                onChange={(e) => setFilterModel(e.target.value)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
              >
                <option value="">All Models</option>
                {uniqueModels.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
              >
                <option value="all">All Status</option>
                <option value="success">Success</option>
                <option value="error">Error</option>
                <option value="timeout">Timeout</option>
              </select>
            </div>
            <button
              onClick={() => setShowRunForm(!showRunForm)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Log Test Run
            </button>
          </div>

          {/* Run form */}
          {showRunForm && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-4">Log Agent Run</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Agent Name", key: "agent_name" },
                  { label: "Workflow", key: "workflow" },
                  { label: "Model", key: "model" },
                  { label: "Input Tokens", key: "input_tokens", type: "number" },
                  { label: "Output Tokens", key: "output_tokens", type: "number" },
                  { label: "Cost USD", key: "cost_usd", type: "number" },
                  { label: "Latency ms", key: "latency_ms", type: "number" },
                ].map(({ label, key, type }) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {label}
                    </label>
                    <input
                      type={type || "text"}
                      value={(runForm as Record<string, unknown>)[key] as string}
                      onChange={(e) =>
                        setRunForm((f) => ({
                          ...f,
                          [key]: type === "number" ? parseFloat(e.target.value) || 0 : e.target.value,
                        }))
                      }
                      className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                  <select
                    value={runForm.status}
                    onChange={(e) => setRunForm((f) => ({ ...f, status: e.target.value }))}
                    className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2"
                  >
                    <option>success</option>
                    <option>error</option>
                    <option>timeout</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleLogRun}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  Log Run
                </button>
                <button
                  onClick={() => setShowRunForm(false)}
                  className="text-slate-600 px-4 py-2 rounded-lg text-sm border border-slate-200 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    {["Agent", "Workflow", "Model", "Tokens", "Cost", "Latency", "Status", "Time"].map(
                      (h) => (
                        <th
                          key={h}
                          className="text-left text-xs font-medium text-slate-500 px-4 py-3 whitespace-nowrap"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {runs.map((run) => (
                    <tr key={run.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                        {run.agent_name}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{run.workflow}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded">
                          {run.model}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {(run.input_tokens + run.output_tokens).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        ${run.cost_usd.toFixed(5)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {run.latency_ms.toLocaleString()}ms
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={run.status} />
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(run.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {runs.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-12">No runs found</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== WORKFLOWS TAB ===== */}
      {tab === "workflows" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {workflows.map((wf) => (
              <div
                key={wf.name}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="font-semibold text-slate-900">{wf.name}</h3>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-xs text-slate-500">Total Runs</p>
                    <p className="text-xl font-bold text-slate-900">{wf.runs}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Total Cost</p>
                    <p className="text-xl font-bold text-indigo-600">${wf.cost.toFixed(4)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Avg Latency</p>
                    <p className="text-lg font-semibold text-amber-600">{wf.avgLatency.toLocaleString()}ms</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Error Rate</p>
                    <p className={cn("text-lg font-semibold", parseFloat(wf.errorRate) > 5 ? "text-red-600" : "text-emerald-600")}>
                      {wf.errorRate}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {workflows.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-6">Workflow Cost Comparison</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={workflows}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v: number) => [`$${v.toFixed(4)}`, "Cost"]} contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }} />
                  <Bar dataKey="cost" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* ===== ALERTS TAB ===== */}
      {tab === "alerts" && (
        <FeatureGate feature="alerts" label="Budget Alerts — Pro Feature">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-slate-900">Cost Alerts</h2>
              <button
                onClick={() => setShowAlertForm(!showAlertForm)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
              >
                <Plus className="w-4 h-4" />
                Add Alert
              </button>
            </div>

            {showAlertForm && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-slate-900 mb-4">New Cost Alert</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Name</label>
                    <input
                      type="text"
                      value={alertForm.name}
                      onChange={(e) => setAlertForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2"
                      placeholder="Daily PR Review Budget"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Threshold USD/day</label>
                    <input
                      type="number"
                      value={alertForm.threshold_usd}
                      onChange={(e) => setAlertForm((f) => ({ ...f, threshold_usd: parseFloat(e.target.value) || 0 }))}
                      className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Workflow</label>
                    <select
                      value={alertForm.workflow}
                      onChange={(e) => setAlertForm((f) => ({ ...f, workflow: e.target.value }))}
                      className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2"
                    >
                      {uniqueWorkflows.map((w) => <option key={w}>{w}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={handleCreateAlert}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"
                  >
                    Create Alert
                  </button>
                  <button
                    onClick={() => setShowAlertForm(false)}
                    className="text-slate-600 px-4 py-2 rounded-lg text-sm border border-slate-200 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    {["Name", "Workflow", "Threshold", "Status", "Actions"].map((h) => (
                      <th key={h} className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {alerts.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{a.name}</td>
                      <td className="px-4 py-3 text-slate-600">{a.workflow}</td>
                      <td className="px-4 py-3 text-slate-600">${a.threshold_usd}/day</td>
                      <td className="px-4 py-3">
                        <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", a.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500")}>
                          {a.is_active ? "Active" : "Paused"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleAlert(a.id)}
                          className="text-xs text-indigo-600 hover:underline font-medium"
                        >
                          {a.is_active ? "Pause" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {alerts.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-12">No alerts configured</p>
              )}
            </div>
          </div>
        </FeatureGate>
      )}

      {/* ===== AI OPTIMIZER TAB ===== */}
      {tab === "ai" && (
        <FeatureGate feature="ai_optimize" label="AI Optimizer — Pro Feature">
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">AI Cost Optimizer</h2>
                  <p className="text-sm text-slate-500">Powered by Gemini 2.0 Flash</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 mb-6">
                Analyze your agent run history and get specific recommendations to reduce costs,
                fix error-prone agents, and switch to cheaper models.
              </p>
              <button
                onClick={handleOptimize}
                disabled={aiLoading}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing agent costs...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze my agent costs
                  </>
                )}
              </button>
            </div>

            {aiSuggestions && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-6">
                <h3 className="font-semibold text-indigo-900 mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Recommendations
                </h3>
                <div className="space-y-3">
                  {aiSuggestions
                    .split("\n\n")
                    .filter(Boolean)
                    .map((para, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-white border border-indigo-100 p-4 text-sm text-slate-700"
                      >
                        {para}
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </FeatureGate>
      )}
    </div>
  );
}

// ---- Sub-components ----

function KpiCard({
  title,
  value,
  icon: Icon,
  color,
  spark,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  color: "indigo" | "emerald" | "amber" | "red";
  spark: number[];
}) {
  const colorMap = {
    indigo: {
      bg: "bg-indigo-50",
      icon: "text-indigo-600",
      line: "#6366f1",
      fill: "#e0e7ff",
    },
    emerald: {
      bg: "bg-emerald-50",
      icon: "text-emerald-600",
      line: "#10b981",
      fill: "#d1fae5",
    },
    amber: {
      bg: "bg-amber-50",
      icon: "text-amber-600",
      line: "#f59e0b",
      fill: "#fef3c7",
    },
    red: {
      bg: "bg-red-50",
      icon: "text-red-600",
      line: "#ef4444",
      fill: "#fee2e2",
    },
  };
  const c = colorMap[color];
  const sparkData = spark.map((v, i) => ({ i, v }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${c.icon}`} />
        </div>
        <div className="w-20 h-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkData}>
              <Area
                type="monotone"
                dataKey="v"
                stroke={c.line}
                fill={c.fill}
                strokeWidth={1.5}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{title}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "text-xs font-medium px-2 py-0.5 rounded-full",
        status === "success"
          ? "bg-emerald-100 text-emerald-700"
          : status === "error"
          ? "bg-red-100 text-red-700"
          : "bg-amber-100 text-amber-700"
      )}
    >
      {status}
    </span>
  );
}
