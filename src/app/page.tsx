import Link from "next/link";
import { Activity, Eye, AlertTriangle, Clock, TrendingDown, BarChart2, Shield, Zap, Bell, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900">AgentWatch</span>
            <span className="ml-2 text-xs font-medium bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
              MVP #19
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Start free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full mb-8">
          <Sparkles className="w-4 h-4" />
          BuildwithAiGiri — MVP #19
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 mb-6 leading-tight">
          See Every Token.
          <br />
          <span className="text-indigo-600">Cut Agent Costs by 60%.</span>
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10">
          Real-time spend tracking, error monitoring, and AI-powered optimization
          for your multi-agent LLM pipelines. Know exactly where your money goes.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/login"
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors text-lg"
          >
            Start tracking free
          </Link>
          <Link
            href="/dashboard"
            className="border border-slate-300 text-slate-700 px-8 py-3 rounded-xl font-semibold hover:bg-slate-50 transition-colors text-lg"
          >
            View demo
          </Link>
        </div>

        {/* Stats bar */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[
            { value: "$0.85", label: "Avg wasted per agent run", color: "text-red-600" },
            { value: "23%", label: "Avg error rate in agent pipelines", color: "text-amber-600" },
            { value: "18s", label: "Avg latency undetected", color: "text-orange-600" },
            { value: "$500+", label: "Enterprise tools cost per month", color: "text-purple-600" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-center">
              <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Problem */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">
            The Hidden Cost of Multi-Agent Systems
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Eye,
                title: "Invisible Spend",
                desc: "Token costs accumulate silently across dozens of agent calls. By the time you notice, thousands of dollars are gone.",
                color: "bg-red-100 text-red-600",
              },
              {
                icon: AlertTriangle,
                title: "Silent Failures",
                desc: "Agents retry on errors, multiplying token waste. A 20% error rate doubles your effective cost.",
                color: "bg-amber-100 text-amber-600",
              },
              {
                icon: TrendingDown,
                title: "No Optimization Path",
                desc: "Without visibility, you can't know which agents to optimize, which models to downgrade, or where to add caching.",
                color: "bg-purple-100 text-purple-600",
              },
            ].map((card) => (
              <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center mb-4`}>
                  <card.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{card.title}</h3>
                <p className="text-slate-600 text-sm">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
            Everything you need to control agent costs
          </h2>
          <p className="text-slate-600 text-center mb-12 max-w-xl mx-auto">
            Built for teams shipping AI products. No more flying blind.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: BarChart2,
                title: "Real-time Cost Tracking",
                desc: "Every agent run logged with token counts, USD cost, and latency. Dashboard updates in real time.",
              },
              {
                icon: GitBranchIcon,
                title: "Multi-agent Workflow View",
                desc: "Group runs by pipeline (PR Review, Research, Code Gen) and see end-to-end costs.",
              },
              {
                icon: Cpu,
                title: "Model Cost Comparisons",
                desc: "Compare GPT-4o vs Gemini Flash vs Claude Haiku. See exactly which model drives spend.",
              },
              {
                icon: AlertTriangle,
                title: "Error Pattern Detection",
                desc: "Spot agents with high error rates before they drain your budget with retries.",
              },
              {
                icon: Bell,
                title: "Budget Alerts",
                desc: "Set daily spend thresholds per workflow. Get notified before you blow the budget.",
              },
              {
                icon: Sparkles,
                title: "AI Optimization Suggestions",
                desc: "Gemini analyzes your run history and suggests model swaps, batching, and caching strategies.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-slate-600 text-center mb-12">Start free. Scale as you grow.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                name: "Hobby",
                price: "$0",
                period: "forever",
                features: ["100 runs/day", "7-day history", "Basic cost tracking", "1 project"],
                cta: "Start free",
                highlight: false,
              },
              {
                name: "Pro",
                price: "$49",
                period: "per month",
                features: ["Unlimited runs", "90-day history", "Budget alerts", "AI optimization", "5 projects"],
                cta: "Start with Pro",
                highlight: true,
              },
              {
                name: "Team",
                price: "$149",
                period: "per month",
                features: ["Everything in Pro", "Multi-project", "Team members", "SSO", "Priority support"],
                cta: "Contact sales",
                highlight: false,
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-xl border p-6 ${
                  tier.highlight
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-lg"
                    : "border-slate-200 bg-white"
                }`}
              >
                <h3 className={`font-semibold text-lg ${tier.highlight ? "text-white" : "text-slate-900"}`}>
                  {tier.name}
                </h3>
                <div className="mt-4 mb-6">
                  <span className={`text-4xl font-bold ${tier.highlight ? "text-white" : "text-slate-900"}`}>
                    {tier.price}
                  </span>
                  <span className={`text-sm ml-1 ${tier.highlight ? "text-indigo-200" : "text-slate-500"}`}>
                    /{tier.period}
                  </span>
                </div>
                <ul className="space-y-2 mb-6">
                  {tier.features.map((f) => (
                    <li key={f} className={`text-sm flex items-center gap-2 ${tier.highlight ? "text-indigo-100" : "text-slate-600"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${tier.highlight ? "bg-indigo-200" : "bg-indigo-600"}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={`block text-center py-2.5 rounded-lg font-medium text-sm transition-colors ${
                    tier.highlight
                      ? "bg-white text-indigo-600 hover:bg-indigo-50"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Ready to see every token?
          </h2>
          <p className="text-slate-600 mb-8">
            Join teams already cutting agent costs with AgentWatch. Free forever for small projects.
          </p>
          <Link
            href="/login"
            className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors text-lg"
          >
            Start tracking free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-slate-700">AgentWatch</span>
          </div>
          <p className="text-sm text-slate-500">
            Built by{" "}
            <a href="https://github.com/gengirish" className="text-indigo-600 hover:underline">
              BuildwithAiGiri
            </a>{" "}
            — MVP #19
          </p>
        </div>
      </footer>
    </div>
  );
}

// Inline icon components to avoid extra import
function GitBranchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <line x1="6" y1="3" x2="6" y2="15" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </svg>
  );
}

function Cpu({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
      <rect x="9" y="9" width="6" height="6" />
      <line x1="9" y1="1" x2="9" y2="4" />
      <line x1="15" y1="1" x2="15" y2="4" />
      <line x1="9" y1="20" x2="9" y2="23" />
      <line x1="15" y1="20" x2="15" y2="23" />
      <line x1="20" y1="9" x2="23" y2="9" />
      <line x1="20" y1="14" x2="23" y2="14" />
      <line x1="1" y1="9" x2="4" y2="9" />
      <line x1="1" y1="14" x2="4" y2="14" />
    </svg>
  );
}
