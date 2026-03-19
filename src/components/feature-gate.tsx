"use client";
import { usePlan } from "@/hooks/use-plan";
import { Lock } from "lucide-react";

interface FeatureGateProps {
  feature: string;
  children: React.ReactNode;
  label?: string;
}

export function FeatureGate({ feature, children, label }: FeatureGateProps) {
  const { hasFeature, plan } = usePlan();

  if (hasFeature(feature)) return <>{children}</>;

  return (
    <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
      <div className="absolute inset-0 rounded-xl bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
          <Lock className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <p className="font-semibold text-slate-900">
            {label || "Pro Feature"}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Upgrade from <span className="capitalize font-medium">{plan}</span> to unlock
          </p>
        </div>
        <button className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors">
          Upgrade Plan
        </button>
      </div>
      <div className="pointer-events-none opacity-30">{children}</div>
    </div>
  );
}
