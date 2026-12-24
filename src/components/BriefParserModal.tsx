"use client";

import { useState } from "react";
import { parseBriefText, type ParsedBrief } from "@/lib/parser";
import type { ProposalInput } from "@/lib/proposal";

type Props = {
  onClose: () => void;
  onApply: (parsed: Partial<ProposalInput>) => void;
};

const sampleEmail = `Hi Alex,

We're Acme Fitness Co., a fitness and wellness studio looking for a website redesign and lead capture funnel.

Goals:
- Increase trial sign-ups
- Improve mobile user experience
- Clarify our service offerings

We need:
- Discovery workshop
- New homepage and services pages
- Lead capture form integration
- Basic SEO setup
- Analytics setup

Our budget is around $2,500 and we'd like to launch in 4 weeks.

Thanks!`;

export default function BriefParserModal({ onClose, onApply }: Props) {
  const [raw, setRaw] = useState("");
  const [parsed, setParsed] = useState<ParsedBrief | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleExtract() {
    if (!raw.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: raw }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.parsed) {
          setParsed({ ...data.parsed, extractedFields: data.parsed.extractedFields ?? [], notes: data.parsed.notes ?? [] });
          return;
        }
      }
    } catch {
      // fall back to local parser
    } finally {
      setBusy(false);
    }
    setParsed(parseBriefText(raw));
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Paste a client email or notes</h2>
            <p className="text-sm text-slate-500">We’ll pull out the client, goals, deliverables, budget, and timeline automatically.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
        </div>

        <textarea
          value={raw}
          onChange={(e) => { setRaw(e.target.value); setParsed(null); }}
          rows={10}
          placeholder="Paste an email, discovery notes, or a messy brief here…"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
        />

        <div className="flex flex-wrap items-center gap-3 mt-3">
          <button
            onClick={handleExtract}
            disabled={!raw.trim() || busy}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {busy ? "Extracting…" : "Extract brief"}
          </button>
          <button
            onClick={() => { setRaw(sampleEmail); setParsed(null); }}
            className="text-sm text-slate-600 hover:text-slate-900 underline underline-offset-4"
          >
            Try sample email
          </button>
        </div>

        {parsed && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900 mb-2">
              {parsed.extractedFields.length
                ? `Found ${parsed.extractedFields.length} fields: ${parsed.extractedFields.join(", ")}`
                : "No structured fields found"}
            </p>
            {parsed.notes.length > 0 && (
              <ul className="text-xs text-amber-700 space-y-1 mb-3">
                {parsed.notes.map((n, i) => <li key={i}>• {n}</li>)}
              </ul>
            )}
            <div className="grid sm:grid-cols-2 gap-2 text-xs text-slate-700">
              {parsed.clientName && <p><strong className="text-slate-500">Client:</strong> {parsed.clientName}</p>}
              {parsed.projectTitle && <p><strong className="text-slate-500">Project:</strong> {parsed.projectTitle}</p>}
              {parsed.industry && <p><strong className="text-slate-500">Industry:</strong> {parsed.industry}</p>}
              {parsed.timeline && <p><strong className="text-slate-500">Timeline:</strong> {parsed.timeline}</p>}
              {parsed.budget && <p><strong className="text-slate-500">Budget:</strong> {parsed.currency}{parsed.budget}</p>}
              {parsed.goals && <p className="sm:col-span-2"><strong className="text-slate-500">Goals:</strong> {parsed.goals.split("\n").length} lines</p>}
              {parsed.deliverables && <p className="sm:col-span-2"><strong className="text-slate-500">Deliverables:</strong> {parsed.deliverables.split("\n").length} lines</p>}
            </div>
            <button
              onClick={() => {
                const { extractedFields: _f, notes: _n, ...fields } = parsed;
                onApply(fields);
                onClose();
              }}
              disabled={!parsed.extractedFields.length}
              className="mt-4 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Apply to brief
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
