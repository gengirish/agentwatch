"use client";
import { useState, useEffect } from "react";
import type { PlanTier } from "@/lib/types";

const FEATURE_TIERS: Record<string, PlanTier> = {
  cost_tracking: "hobby",
  alerts: "pro",
  ai_optimize: "pro",
  multi_project: "team",
};

const TIER_ORDER: PlanTier[] = ["hobby", "pro", "team"];

export function usePlan() {
  const [plan, setPlan] = useState<PlanTier>("pro");

  useEffect(() => {
    const stored = localStorage.getItem("agentwatch_plan") as PlanTier;
    if (stored) setPlan(stored);
  }, []);

  const hasFeature = (feature: string): boolean => {
    const required = FEATURE_TIERS[feature] || "hobby";
    return TIER_ORDER.indexOf(plan) >= TIER_ORDER.indexOf(required);
  };

  return { plan, setPlan, hasFeature };
}
