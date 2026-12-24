"use client";

import { useState } from "react";
import type { AuditResult } from "@/lib/audit";
import type { ProposalInput } from "@/lib/proposal";

type Props = {
  audit: AuditResult;
  onFix: (field: "goals" | "deliverables" | "timeline" | "budget" | "overview", value: string) => void;
  input: ProposalInput;
};

export default function QualityAudit({ audit, onFix, input }: Props) {
  const [open, setOpen] = useState(false);
  const color = audit.score >= 85 ? "#059669" : audit.score >= 60 ? "#d97706" : "#dc2626";

  return (
    <div className="no-print mb-4 rounded-xl border border-slate-200 bg-slate-50/70">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left"
      >
        <div className="flex items-center gap-3">
          <span
            className="h-8 w-8 rounded-full grid place-items-center text-xs font-bold text-white shrink-0"
            style={{ backgroundColor: color }}
          >
            {audit.score}
          </span>
          <div>
            <p className="text-sm font-medium text-slate-900">
              Proposal quality: {audit.score >= 85 ? "Strong" : audit.score >= 60 ? "Good, can sharpen" : "Needs detail"}
            </p>
            <p className="text-xs text-slate-500">{audit.passed} of {audit.total} checks passed</p>
          </div>
        </div>
        <span className="text-xs text-slate-500 font-medium">{open ? "Hide checks" : "Review checks"}</span>
      </button>

      {open && (
        <div className="border-t border-slate-200 px-4 py-3 space-y-2">
          {audit.checks.map((check) => (
            <div key={check.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-start gap-2 min-w-0">
                <span className={check.status === "pass" ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
                  {check.status === "pass" ? "✓" : "!"}
                </span>
                <div>
                  <p className="font-medium text-slate-800">{check.label}</p>
                  <p className="text-slate-500">{check.detail}</p>
                </div>
              </div>
              {check.fix && (
                <button
                  type="button"
                  onClick={() => onFix(check.fix!.field, check.fix!.value)}
                  className="px-2.5 py-1 rounded-md border border-brand-200 bg-white text-brand-700 font-medium hover:bg-brand-50 shrink-0"
                >
                  {check.fix.label}
                </button>
              )}
            </div>
          ))}
          {input.clientName && audit.score < 100 && (
            <p className="pt-2 text-[11px] text-slate-400">
              Fixes apply to the brief or proposal text — regenerate afterward for a fully updated draft.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
