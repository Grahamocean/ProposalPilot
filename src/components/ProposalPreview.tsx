"use client";

import { useState } from "react";
import {
  calculatePricing,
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
  editable?: boolean;
  onChange?: (next: ProposalOutput) => void;
  clientView?: boolean;
  onAccept?: () => void;
  comments?: ProposalComment[];
  onAddComment?: (section: CommentSection, text: string) => void;
  onResolveComment?: (id: string) => void;
};

const fieldClass =
  "w-full rounded-md border border-transparent bg-transparent px-1.5 py-1 -mx-1.5 text-sm text-slate-700 leading-relaxed hover:border-slate-200 focus:border-brand-500 focus:bg-white focus:outline-none resize-y transition-colors";

const inputClass =
  "w-full rounded-md border border-transparent bg-transparent px-1.5 py-0.5 -mx-1.5 text-sm text-slate-700 hover:border-slate-200 focus:border-brand-500 focus:bg-white focus:outline-none transition-colors";

function SectionTitle({ children, hint, action }: { children: React.ReactNode; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{children}</h3>
      {action ?? (hint && <span className="text-[11px] text-slate-400">{hint}</span>)}
    </div>
  );
}

const sectionLabels: Record<CommentSection, string> = {
  overview: "Overview",
  scope: "Scope of Work",
  timeline: "Timeline",
  pricing: "Pricing Options",
  assumptions: "Assumptions",
  nextSteps: "Next Steps",
};

function SmallRemove({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="text-slate-300 hover:text-red-500 text-xs px-1 shrink-0 print:hidden"
    >
      ×
    </button>
  );
}

function AddLine({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 text-xs font-medium text-brand-700 hover:text-brand-600 print:hidden"
    >
      + {label}
    </button>
  );
}

export default function ProposalPreview({
  input,
  proposal,
  branding,
  editable = false,
  onChange,
  clientView = false,
  onAccept,
  comments = [],
  onAddComment,
  onResolveComment,
}: Props) {
  const { milestones } = calculatePricing(input);
  const accent = branding.accent || "#1f63d1";
  const sender = branding.businessName && branding.businessName !== "Your Studio" ? branding.businessName : branding.freelancerName;
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const [activeCommentSection, setActiveCommentSection] = useState<CommentSection | null>(null);
  const [commentDraft, setCommentDraft] = useState("");

  function update(patch: Partial<ProposalOutput>) {
    onChange?.({ ...proposal, ...patch });
  }

  function commentControl(section: CommentSection) {
    if (!onAddComment) return null;
    const count = comments.filter((c) => c.section === section && !c.resolved).length;
    return (
      <button
        type="button"
        onClick={() => {
          setActiveCommentSection(activeCommentSection === section ? null : section);
          setCommentDraft("");
        }}
        className="no-print text-[11px] font-medium text-slate-500 hover:text-brand-700 transition-colors"
      >
        {count > 0 ? `💬 ${count}` : clientView ? "+ Add a note" : "+ Comment"}
      </button>
    );
  }

  function renderComments(section: CommentSection) {
    const items = comments.filter((c) => c.section === section);
    const openComposer = activeCommentSection === section && onAddComment;
    if (!items.length && !openComposer) return null;
    return (
      <div className="no-print mt-3 space-y-2">
        {items.map((c) => (
          <div
            key={c.id}
            className={`rounded-lg border px-3 py-2 text-xs flex items-start justify-between gap-3 ${
              c.resolved ? "border-slate-100 bg-slate-50/70 text-slate-400" : "border-amber-200 bg-amber-50/70 text-slate-700"
            }`}
          >
            <div>
              <p className="font-medium text-slate-800">
                {clientView ? "Your note" : c.author || "Client"} <span className="font-normal text-slate-400">· {sectionLabels[c.section]} · {new Date(c.createdAt).toLocaleDateString()}</span>
              </p>
              <p className={`mt-0.5 ${c.resolved ? "line-through" : ""}`}>{c.text}</p>
            </div>
            {!clientView && onResolveComment && !c.resolved && (
              <button
                onClick={() => onResolveComment(c.id)}
                className="shrink-0 text-[11px] font-medium text-emerald-700 hover:text-emerald-800"
              >
                Resolve
              </button>
            )}
            {!clientView && c.resolved && <span className="shrink-0 text-[11px] text-emerald-600">✓ Resolved</span>}
          </div>
        ))}
        {openComposer && (
          <div className="rounded-lg border border-brand-200 bg-brand-50/40 p-2.5">
            <textarea
              rows={2}
              autoFocus
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              placeholder={`Ask a question or request a change on ${sectionLabels[section].toLowerCase()}…`}
              className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-500"
            />
            <div className="flex items-center justify-end gap-2 mt-2">
              <button onClick={() => setActiveCommentSection(null)} className="text-xs text-slate-500 hover:text-slate-700">Cancel</button>
              <button
                disabled={!commentDraft.trim()}
                onClick={() => {
                  onAddComment?.(section, commentDraft.trim());
                  setCommentDraft("");
                  setActiveCommentSection(null);
                }}
                className="px-3 py-1 text-xs font-medium rounded-md text-white disabled:opacity-40"
                style={{ backgroundColor: accent }}
              >
                {clientView ? "Save note" : "Post comment"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  function updateListItem(key: "scope" | "assumptions" | "nextSteps", index: number, value: string) {
    const next = [...proposal[key]];
    next[index] = value;
    update({ [key]: next });
  }

  function removeListItem(key: "scope" | "assumptions" | "nextSteps", index: number) {
    update({ [key]: proposal[key].filter((_, i) => i !== index) });
  }

  function addListItem(key: "scope" | "assumptions" | "nextSteps", value = "") {
    update({ [key]: [...proposal[key], value] });
  }

  return (
    <article className="bg-white text-slate-900" style={{ ["--accent" as string]: accent }}>
      <div className="border-b pb-5 mb-5" style={{ borderColor: `${accent}22` }}>
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-lg grid place-items-center text-sm font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              {branding.initials || "YP"}
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm leading-tight">{sender}</p>
              {branding.freelancerName !== sender && (
                <p className="text-xs text-slate-500">{branding.freelancerName}</p>
              )}
              {branding.email && <p className="text-xs text-slate-500">{branding.email}</p>}
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p className="font-medium uppercase tracking-wider" style={{ color: accent }}>Proposal</p>
            <p className="mt-0.5">{today}</p>
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 mb-2">
          {input.projectTitle || "Project Proposal"}
        </h1>
        <p className="text-sm text-slate-600 mb-3">
          Prepared for <span className="font-medium text-slate-800">{input.clientName || "Client"}</span>
          {input.industry ? ` · ${input.industry}` : ""}
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          {input.timeline && <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600">Timeline: {input.timeline}</span>}
          {input.budget && <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600">Indicated budget: {input.currency}{input.budget.replace(/[^0-9.]/g, "") || input.budget}</span>}
          <span className="px-2.5 py-1 rounded font-medium" style={{ backgroundColor: `${accent}12`, color: accent }}>
            {getTemplateLabel(input.template)} · {input.tone}
          </span>
        </div>
      </div>

      <section className="mb-6">
        <SectionTitle action={commentControl("overview")}>Overview</SectionTitle>
        {editable ? (
          <textarea
            rows={4}
            value={proposal.overview}
            onChange={(e) => update({ overview: e.target.value })}
            className={fieldClass}
          />
        ) : (
          <p className="text-sm text-slate-700 leading-relaxed">{proposal.overview}</p>
        )}
        {renderComments("overview")}
      </section>

      <section className="mb-6">
        <SectionTitle action={commentControl("scope") ?? (editable ? <span className="text-[11px] text-slate-400">click any line to edit</span> : undefined)}>Scope of Work</SectionTitle>
        <ul className="space-y-1.5">
          {proposal.scope.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
              {editable ? (
                <>
                  <input value={item} onChange={(e) => updateListItem("scope", i, e.target.value)} className={inputClass} />
                  <SmallRemove label="Remove scope item" onClick={() => removeListItem("scope", i)} />
                </>
              ) : (
                <span className="text-sm text-slate-700">{item}</span>
              )}
            </li>
          ))}
        </ul>
        {editable && <AddLine label="Add deliverable" onClick={() => addListItem("scope")} />}
        {renderComments("scope")}
      </section>

      <section className="mb-6">
        <SectionTitle action={commentControl("timeline")}>Timeline</SectionTitle>
        <div className="space-y-2.5">
          {proposal.timeline.map((t, i) => (
            <div key={i} className="flex flex-col sm:flex-row sm:gap-4 gap-1 text-sm">
              <div className="sm:w-32 shrink-0">
                {editable ? (
                  <>
                    <input
                      value={t.phase}
                      onChange={(e) => {
                        const next = [...proposal.timeline];
                        next[i] = { ...t, phase: e.target.value };
                        update({ timeline: next });
                      }}
                      className={`${inputClass} font-medium`}
                    />
                    <input
                      value={t.duration}
                      onChange={(e) => {
                        const next = [...proposal.timeline];
                        next[i] = { ...t, duration: e.target.value };
                        update({ timeline: next });
                      }}
                      className={`${inputClass} text-xs text-slate-500`}
                    />
                  </>
                ) : (
                  <>
                    <p className="font-medium text-slate-800">{t.phase}</p>
                    <p className="text-xs text-slate-500">{t.duration}</p>
                  </>
                )}
              </div>
              <div className="flex-1 flex items-start gap-1">
                {editable ? (
                  <input
                    value={t.details}
                    onChange={(e) => {
                      const next = [...proposal.timeline];
                      next[i] = { ...t, details: e.target.value };
                      update({ timeline: next });
                    }}
                    className={inputClass}
                  />
                ) : (
                  <p className="text-slate-700">{t.details}</p>
                )}
                {editable && <SmallRemove label="Remove phase" onClick={() => update({ timeline: proposal.timeline.filter((_, j) => j !== i) })} />}
              </div>
            </div>
          ))}
        </div>
        {editable && (
          <AddLine
            label="Add phase"
            onClick={() => update({ timeline: [...proposal.timeline, { phase: "New phase", duration: "Week", details: "Describe the work in this phase." }] })}
          />
        )}
        {renderComments("timeline")}
      </section>

      <section className="mb-6">
        <SectionTitle action={commentControl("pricing")}>Pricing Options</SectionTitle>
        <div className="grid sm:grid-cols-3 gap-3">
          {proposal.pricing.map((p, i) => (
            <div
              key={i}
              className="rounded-xl border p-3.5"
              style={i === 1 ? { borderColor: accent, backgroundColor: `${accent}08` } : { borderColor: "#e2e8f0" }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                {editable ? (
                  <input
                    value={p.name}
                    onChange={(e) => {
                      const next = [...proposal.pricing];
                      next[i] = { ...p, name: e.target.value };
                      update({ pricing: next });
                    }}
                    className={`${inputClass} font-semibold`}
                  />
                ) : (
                  <p className="font-semibold text-slate-900 text-sm">{p.name}</p>
                )}
                {i === 1 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-medium text-white shrink-0" style={{ backgroundColor: accent }}>
                    Popular
                  </span>
                )}
              </div>
              {editable ? (
                <input
                  value={p.price}
                  onChange={(e) => {
                    const next = [...proposal.pricing];
                    next[i] = { ...p, price: e.target.value };
                    update({ pricing: next });
                  }}
                  className={`${inputClass} font-semibold mb-2`}
                  style={{ color: accent }}
                />
              ) : (
                <p className="text-base font-semibold mb-2" style={{ color: accent }}>{p.price}</p>
              )}
              <ul className="space-y-1">
                {p.includes.map((inc, j) => (
                  <li key={j} className="text-xs text-slate-600 flex items-start gap-1.5">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-slate-300 shrink-0" />
                    {editable ? (
                      <input
                        value={inc}
                        onChange={(e) => {
                          const next = [...proposal.pricing];
                          const includes = [...p.includes];
                          includes[j] = e.target.value;
                          next[i] = { ...p, includes };
                          update({ pricing: next });
                        }}
                        className={`${inputClass} text-xs`}
                      />
                    ) : (
                      <span>{inc}</span>
                    )}
                  </li>
                ))}
              </ul>
              {editable && (
                <AddLine
                  label="Add item"
                  onClick={() => {
                    const next = [...proposal.pricing];
                    next[i] = { ...p, includes: [...p.includes, "New inclusion"] };
                    update({ pricing: next });
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {milestones.length > 0 && (
          <div className="mt-3 rounded-lg bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600 flex flex-wrap gap-x-5 gap-y-1">
            <span className="font-medium text-slate-800">Payment schedule ({input.paymentTerms}):</span>
            {milestones.map((m, i) => (
              <span key={i}>{m.label} — <strong className="text-slate-800">{m.amount}</strong></span>
            ))}
          </div>
        )}
        {renderComments("pricing")}
      </section>

      <section className="mb-6">
        <SectionTitle action={commentControl("assumptions")}>Assumptions</SectionTitle>
        <ul className="space-y-1.5">
          {proposal.assumptions.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-slate-400 text-xs mt-0.5">•</span>
              {editable ? (
                <>
                  <input value={item} onChange={(e) => updateListItem("assumptions", i, e.target.value)} className={inputClass} />
                  <SmallRemove label="Remove assumption" onClick={() => removeListItem("assumptions", i)} />
                </>
              ) : (
                <span className="text-sm text-slate-700">{item}</span>
              )}
            </li>
          ))}
        </ul>
        {editable && <AddLine label="Add assumption" onClick={() => addListItem("assumptions")} />}
        {renderComments("assumptions")}
      </section>

      <section>
        <SectionTitle action={commentControl("nextSteps")}>Next Steps</SectionTitle>
        <ol className="space-y-1.5">
          {proposal.nextSteps.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                className="mt-0.5 h-5 w-5 rounded-full text-[10px] font-semibold grid place-items-center text-white shrink-0"
                style={{ backgroundColor: accent }}
              >
                {i + 1}
              </span>
              {editable ? (
                <>
                  <input value={item} onChange={(e) => updateListItem("nextSteps", i, e.target.value)} className={inputClass} />
                  <SmallRemove label="Remove step" onClick={() => removeListItem("nextSteps", i)} />
                </>
              ) : (
                <span className="text-sm text-slate-700">{item}</span>
              )}
            </li>
          ))}
        </ol>
        {editable && <AddLine label="Add step" onClick={() => addListItem("nextSteps")} />}
        {renderComments("nextSteps")}
      </section>

      {clientView && onAccept && (
        <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">Happy with this proposal? Let’s get started.</p>
          <button
            onClick={onAccept}
            className="px-4 py-2 text-sm font-medium rounded-md text-white"
            style={{ backgroundColor: accent }}
          >
            Accept & reply by email
          </button>
        </div>
      )}
    </article>
  );
}

function getTemplateLabel(id: ProposalInput["template"]) {
  const labels: Record<ProposalInput["template"], string> = {
    web: "Web & Product",
    design: "Brand & Design",
    marketing: "Growth & Marketing",
    automation: "AI & Automation",
    general: "Custom Proposal",
  };
  return labels[id] ?? "Custom Proposal";
}
