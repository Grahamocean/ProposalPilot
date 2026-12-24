"use client";

import { useEffect, useMemo, useState } from "react";
import ProposalPreview from "./ProposalPreview";
import {
  addOns,
  calculateTierTotal,
  createId,
  encodeSharePayload,
  type Acceptance,
  type Branding,
  type CommentSection,
  type ProposalComment,
  type ProposalInput,
  type ProposalOutput,
} from "@/lib/proposal";

type Props = {
  input: ProposalInput;
  proposal: ProposalOutput;
  branding: Branding;
  shareKey: string;
  comments: ProposalComment[];
  onCommentsChange: (next: ProposalComment[]) => void;
  onDownloadPdf: (acceptance?: Acceptance) => void;
  onOpenInBuilder: (data: {
    input: ProposalInput;
    proposal: ProposalOutput;
    branding: Branding;
    comments: ProposalComment[];
  }) => void;
  onExit: () => void;
};

function milestoneBreakdown(total: number, currency: ProposalInput["currency"], terms: ProposalInput["paymentTerms"]) {
  const fmt = (n: number) => `${currency}${Math.round(n / 50) * 50}`;
  if (terms === "50/50") return [`Deposit (50%) — ${fmt(total * 0.5)}`, `On delivery (50%) — ${fmt(total * 0.5)}`];
  if (terms === "40/30/30") return [
    `Kickoff (40%) — ${fmt(total * 0.4)}`,
    `Midpoint (30%) — ${fmt(total * 0.3)}`,
    `Final delivery (30%) — ${fmt(total * 0.3)}`,
  ];
  return [`Upfront (100%) — ${fmt(total)}`];
}

export default function ClientPortal({
  input,
  proposal,
  branding,
  shareKey,
  comments,
  onCommentsChange,
  onDownloadPdf,
  onOpenInBuilder,
  onExit,
}: Props) {
  const storageKey = `proposalpilot:acceptance:${shareKey.slice(0, 40)}`;
  const [tierIndex, setTierIndex] = useState(1);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [signature, setSignature] = useState("");
  const [accepted, setAccepted] = useState<Acceptance | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setAccepted(JSON.parse(raw) as Acceptance);
    } catch {
      // ignore
    }
  }, [storageKey]);

  const accent = branding.accent || "#1f63d1";
  const sender = branding.businessName !== "Your Studio" ? branding.businessName : branding.freelancerName;
  const selectedTier = proposal.pricing[tierIndex] ?? proposal.pricing[0];
  const pricing = useMemo(
    () => calculateTierTotal(selectedTier?.price ?? "", input.currency, addOnIds),
    [selectedTier, input.currency, addOnIds]
  );

  function toggleAddOn(id: string) {
    setAddOnIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function syncFeedbackUrl(nextComments: ProposalComment[]) {
    try {
      const encoded = encodeSharePayload({ input, proposal, branding, comments: nextComments });
      window.history.replaceState(null, "", `${window.location.pathname}#p=${encoded}`);
    } catch {
      // ignore URL length limits
    }
  }

  function addComment(section: CommentSection, text: string) {
    const next: ProposalComment[] = [
      ...comments,
      {
        id: createId(),
        section,
        author: input.clientName || "Client",
        text,
        createdAt: new Date().toISOString(),
        resolved: false,
      },
    ];
    onCommentsChange(next);
    syncFeedbackUrl(next);
  }

  function resolveComment(id: string) {
    const next = comments.map((c) => (c.id === id ? { ...c, resolved: true } : c));
    onCommentsChange(next);
    syncFeedbackUrl(next);
  }

  async function copyFeedbackLink() {
    const encoded = encodeSharePayload({ input, proposal, branding, comments });
    const url = `${window.location.origin}${window.location.pathname}#p=${encoded}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleAccept() {
    if (!signature.trim()) return;
    const acceptance: Acceptance = {
      tierIndex,
      tierName: selectedTier?.name || "Standard",
      addOnIds,
      totalLabel: pricing.totalLabel,
      signature: signature.trim(),
      clientName: input.clientName,
      acceptedAt: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    };
    setAccepted(acceptance);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(acceptance));
    } catch {
      // ignore
    }
  }

  const chosen = accepted
    ? proposal.pricing[accepted.tierIndex] ?? proposal.pricing[1]
    : selectedTier;
  const chosenTotal = accepted ? accepted.totalLabel : pricing.totalLabel;
  const confirmationEmail = accepted
    ? `Hi ${sender},\n\nI've reviewed and ACCEPTED the proposal for "${input.projectTitle}".\n\nPackage: ${accepted.tierName} — ${accepted.totalLabel}\nAdd-ons: ${addOns.filter((a) => accepted.addOnIds.includes(a.id)).map((a) => a.label).join(", ") || "None"}\nSigned by: ${accepted.signature}\nDate: ${accepted.acceptedAt}\n\nLooking forward to getting started!\n\nBest,\n${accepted.clientName || "Client"}`
    : `Hi ${sender},\n\nI've reviewed the proposal for "${input.projectTitle}" and I'd like to proceed with the ${selectedTier?.name || "Standard"} package (${pricing.totalLabel}).\n\nLooking forward to getting started!\n\nBest,\n${input.clientName || "Client"}`;
  const mailto = `mailto:${branding.email || ""}?subject=${encodeURIComponent(`${accepted ? "Accepted" : "Re"}Proposal: ${input.projectTitle}`)}&body=${encodeURIComponent(confirmationEmail)}`;

  async function copyConfirmation() {
    await navigator.clipboard.writeText(confirmationEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main className="min-h-screen py-8 px-4 print:p-0">
      <div className="mx-auto max-w-3xl">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-500">
            Client portal · select a package, leave feedback & sign online
            {comments.some((c) => !c.resolved) && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                {comments.filter((c) => !c.resolved).length} comment{comments.filter((c) => !c.resolved).length === 1 ? "" : "s"}
              </span>
            )}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={copyFeedbackLink}
              className="text-xs text-slate-600 hover:text-slate-900 underline underline-offset-4"
            >
              {copied ? "Feedback link copied!" : "Copy feedback link"}
            </button>
            <button
              onClick={() => onOpenInBuilder({ input, proposal, branding, comments })}
              className="text-xs font-medium text-brand-700 hover:text-brand-600"
            >
              Open in builder →
            </button>
            <button
              onClick={() => onDownloadPdf(accepted ?? undefined)}
              className="text-xs text-slate-600 hover:text-slate-900 underline underline-offset-4"
            >
              {accepted ? "Download signed PDF" : "Download PDF"}
            </button>
            <button onClick={onExit} className="text-xs text-slate-600 hover:text-slate-900 underline underline-offset-4">
              Back to builder
            </button>
          </div>
        </div>

        {comments.some((c) => !c.resolved) && (
          <div className="no-print mb-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
            <strong>Feedback for {sender}:</strong> Click “+ Comment” next to any section below to ask a question or request a change, then send the feedback link back.
          </div>
        )}

        {!accepted && (
          <div className="no-print bg-white border rounded-2xl shadow-soft p-5 sm:p-6 mb-5">
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: accent }}>1 · Choose your package</p>
              <h2 className="text-lg font-semibold text-slate-900 mt-0.5">Customize this proposal</h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              {proposal.pricing.map((tier, i) => {
                const active = i === tierIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTierIndex(i)}
                    className="text-left rounded-xl border p-3.5 transition-all"
                    style={active ? { borderColor: accent, backgroundColor: `${accent}0d`, boxShadow: `0 0 0 1px ${accent}` } : { borderColor: "#e2e8f0" }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-900">{tier.name}</span>
                      {i === 1 && <span className="text-[10px] px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: accent }}>Popular</span>}
                    </div>
                    <p className="text-base font-semibold mb-2" style={{ color: accent }}>{tier.price}</p>
                    <ul className="space-y-1">
                      {tier.includes.map((inc, j) => (
                        <li key={j} className="text-[11px] text-slate-600">• {inc}</li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: accent }}>2 · Optional add-ons</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {addOns.map((addon) => {
                  const checked = addOnIds.includes(addon.id);
                  const delta = addon.type === "percent"
                    ? `${Math.round(addon.value * 100)}%`
                    : `${input.currency}${addon.value}`;
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${checked ? "bg-slate-50" : "hover:bg-slate-50/60"}`}
                      style={checked ? { borderColor: accent } : { borderColor: "#e2e8f0" }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddOn(addon.id)}
                        className="mt-0.5 accent-brand-600"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-900">{addon.label}</span>
                          <span className="text-xs font-semibold shrink-0" style={{ color: accent }}>+{delta}</span>
                        </span>
                        <span className="block text-[11px] text-slate-500 mt-0.5">{addon.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">Selected total ({selectedTier?.name})</p>
                <p className="text-2xl font-semibold" style={{ color: accent }}>{pricing.totalLabel}</p>
                {pricing.addOnTotal > 0 && (
                  <p className="text-[11px] text-slate-500">Includes {input.currency}{Math.round(pricing.addOnTotal)} in add-ons</p>
                )}
              </div>
              <div className="text-xs text-slate-600 space-y-1 sm:text-right">
                <p className="font-medium text-slate-800">Payment schedule ({input.paymentTerms})</p>
                {pricing.total !== null && milestoneBreakdown(pricing.total, input.currency, input.paymentTerms).map((m, i) => (
                  <p key={i}>{m}</p>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: accent }}>3 · Accept & sign</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="Type your full name as your signature"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm italic focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={handleAccept}
                  disabled={!signature.trim()}
                  className="px-5 py-2.5 text-sm font-medium rounded-lg text-white disabled:opacity-40"
                  style={{ backgroundColor: accent }}
                >
                  Accept proposal
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">By signing, you confirm the selected package and terms above.</p>
            </div>
          </div>
        )}

        {accepted && (
          <div className="no-print rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6 mb-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Proposal accepted</p>
                <h2 className="text-xl font-semibold text-slate-900 mt-1">
                  {chosen?.name} package — {chosenTotal}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Signed by <strong className="italic text-slate-900">{accepted.signature}</strong> on {accepted.acceptedAt}
                </p>
                {accepted.addOnIds.length > 0 && (
                  <p className="text-xs text-slate-500 mt-1">
                    Add-ons: {addOns.filter((a) => accepted.addOnIds.includes(a.id)).map((a) => a.label).join(", ")}
                  </p>
                )}
              </div>
              <span className="h-10 w-10 rounded-full bg-emerald-600 text-white grid place-items-center text-lg">✓</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={() => onDownloadPdf(accepted)}
                className="px-4 py-2 text-sm font-medium rounded-lg text-white"
                style={{ backgroundColor: accent }}
              >
                Download signed PDF
              </button>
              <a href={mailto} className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">
                Email confirmation
              </a>
              <button onClick={copyConfirmation} className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">
                {copied ? "Copied!" : "Copy summary"}
              </button>
            </div>
          </div>
        )}

        <div className="bg-white border rounded-2xl shadow-soft p-6 sm:p-10 print:border-0 print:shadow-none print:p-0">
          <ProposalPreview
            input={input}
            proposal={proposal}
            branding={branding}
            comments={comments}
            onAddComment={addComment}
            onResolveComment={resolveComment}
          />
        </div>
      </div>
    </main>
  );
}
