"use client";

import { useEffect, useMemo, useState } from "react";
import BrandingPanel from "@/components/BrandingPanel";
import BriefParserModal from "@/components/BriefParserModal";
import ClientPortal from "@/components/ClientPortal";
import ProposalLibrary from "@/components/ProposalLibrary";
import ProposalPreview from "@/components/ProposalPreview";
import QualityAudit from "@/components/QualityAudit";
import { auditProposal } from "@/lib/audit";
import {
  createId,
  decodeSharePayload,
  defaultBranding,
  defaultInput,
  encodeSharePayload,
  generateProposal,
  getTemplate,
  proposalToMarkdown,
  templates,
  type Branding,
  type ProposalInput,
  type ProposalOutput,
  type Acceptance,
  type ProposalComment,
  type ProposalStatus,
  type SavedProposal,
  type TemplateId,
} from "@/lib/proposal";
import { downloadProposalPdf } from "@/lib/pdf";
import { loadBranding, loadProposals, saveBranding, saveProposals } from "@/lib/storage";

type Tab = "builder" | "library" | "branding";

function makeSaved(input: ProposalInput, proposal: ProposalOutput, branding: Branding): SavedProposal {
  const now = new Date().toISOString();
  return { id: createId(), createdAt: now, updatedAt: now, status: "Draft", input, proposal, branding };
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("builder");
  const [input, setInput] = useState<ProposalInput>(defaultInput);
  const [proposal, setProposal] = useState<ProposalOutput | null>(null);
  const [branding, setBranding] = useState<Branding>(defaultBranding);
  const [saved, setSaved] = useState<SavedProposal[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareKey, setShareKey] = useState("");
  const [parserOpen, setParserOpen] = useState(false);
  const [feedbackComments, setFeedbackComments] = useState<ProposalComment[]>([]);
  const [sharedView, setSharedView] = useState<{
    input: ProposalInput;
    proposal: ProposalOutput;
    branding: Branding;
    comments: ProposalComment[];
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSaved(loadProposals());
    setBranding(loadBranding());
    const hash = window.location.hash;
    if (hash.startsWith("#p=")) {
      const key = hash.slice(3);
      const decoded = decodeSharePayload(key);
      if (decoded) {
        setSharedView(decoded);
        setShareKey(key);
        setFeedbackComments(decoded.comments);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveProposals(saved);
  }, [saved, hydrated]);

  useEffect(() => {
    if (hydrated) saveBranding(branding);
  }, [branding, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const markdown = useMemo(() => {
    if (!proposal) return "";
    return proposalToMarkdown(input, proposal, branding);
  }, [input, proposal, branding]);

  const audit = useMemo(() => (proposal ? auditProposal(input, proposal) : null), [input, proposal]);

  function update<K extends keyof ProposalInput>(key: K, value: ProposalInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  function applyTemplate(id: TemplateId) {
    const template = getTemplate(id);
    setInput((prev) => ({
      ...prev,
      ...template.example,
      template: id,
    }));
    setShareUrl(null);
  }

  function persistProposal(nextProposal: ProposalOutput) {
    setProposal(nextProposal);
    setShareUrl(null);
    if (currentId) {
      const now = new Date().toISOString();
      setSaved((prev) =>
        prev.map((item) =>
          item.id === currentId ? { ...item, proposal: nextProposal, branding, updatedAt: now } : item
        )
      );
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setShareUrl(null);
    setFeedbackComments([]);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate proposal.");
      const next = data.proposal as ProposalOutput;
      setProposal(next);
      const item = makeSaved(input, next, branding);
      setSaved((prev) => [item, ...prev]);
      setCurrentId(item.id);
      setToast(data.source === "ai" ? "AI-generated proposal ready & saved" : "Proposal generated & saved");
      setTab("builder");
    } catch (err) {
      try {
        if (!input.clientName || !input.projectTitle || !input.goals) throw err;
        const next = generateProposal(input);
        setProposal(next);
        const item = makeSaved(input, next, branding);
        setSaved((prev) => [item, ...prev]);
        setCurrentId(item.id);
        setToast("Proposal generated & saved");
      } catch {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  }

  function saveToLibrary() {
    if (!proposal) return;
    if (currentId) {
      const now = new Date().toISOString();
      setSaved((prev) =>
        prev.map((item) =>
          item.id === currentId ? { ...item, input, proposal, branding, updatedAt: now } : item
        )
      );
    } else {
      const item = makeSaved(input, proposal, branding);
      setSaved((prev) => [item, ...prev]);
      setCurrentId(item.id);
    }
    setToast("Saved to your library");
  }

  function openSaved(item: SavedProposal) {
    setInput(item.input);
    setProposal(item.proposal);
    setBranding(item.branding);
    setCurrentId(item.id);
    setShareUrl(null);
    setFeedbackComments([]);
    setError(null);
    setTab("builder");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function duplicateSaved(item: SavedProposal) {
    const now = new Date().toISOString();
    const copy: SavedProposal = {
      ...item,
      id: createId(),
      createdAt: now,
      updatedAt: now,
      status: "Draft",
      input: { ...item.input, projectTitle: `${item.input.projectTitle} (copy)` },
    };
    setSaved((prev) => [copy, ...prev]);
    setToast("Duplicate created");
  }

  function deleteSaved(id: string) {
    setSaved((prev) => prev.filter((item) => item.id !== id));
    if (currentId === id) setCurrentId(null);
    setToast("Proposal deleted");
  }

  function changeStatus(id: string, status: ProposalStatus) {
    setSaved((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item))
    );
  }

  function createShareLink() {
    if (!proposal) return;
    const encoded = encodeSharePayload({ input, proposal, branding, comments: feedbackComments });
    setShareKey(encoded);
    const url = `${window.location.origin}${window.location.pathname}#p=${encoded}`;
    setShareUrl(url);
    navigator.clipboard?.writeText(url).catch(() => {});
    setToast("Client portal link copied to clipboard");
  }

  function applyParsedBrief(fields: Partial<ProposalInput>) {
    setInput((prev) => ({ ...prev, ...fields }));
    setToast("Brief filled from pasted text");
  }

  function handleAuditFix(field: "goals" | "deliverables" | "timeline" | "budget" | "overview", value: string) {
    if (field === "overview") {
      if (proposal) persistProposal({ ...proposal, overview: value });
      setToast("Overview updated — regenerate for a refreshed draft");
    } else {
      update(field, value);
      setToast("Brief updated — regenerate to apply");
    }
  }

  function exitSharedView() {
    window.history.replaceState(null, "", window.location.pathname);
    setSharedView(null);
  }

  function openFeedbackInBuilder(data: {
    input: ProposalInput;
    proposal: ProposalOutput;
    branding: Branding;
    comments: ProposalComment[];
  }) {
    window.history.replaceState(null, "", window.location.pathname);
    setInput(data.input);
    setProposal(data.proposal);
    setBranding(data.branding);
    setFeedbackComments(data.comments);
    setSharedView(null);
    setShareUrl(null);
    setTab("builder");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setToast(data.comments.length ? `Loaded ${data.comments.length} client comment${data.comments.length === 1 ? "" : "s"}` : "Opened in builder");
  }

  function resolveFeedback(id: string) {
    setFeedbackComments((prev) => prev.map((c) => (c.id === id ? { ...c, resolved: true } : c)));
  }

  function addCommentToDeliverables(text: string) {
    const cleaned = text.replace(/^(?:please\s+)?(?:add|include|can we add|could you add)\s+/i, "").trim();
    update("deliverables", [...input.deliverables.split("\n").filter(Boolean), cleaned].join("\n"));
    setToast("Added to deliverables — regenerate to apply");
  }

  async function handleCopy() {
    if (!markdown) return;
    await navigator.clipboard.writeText(markdown);
    setToast("Markdown copied to clipboard");
  }

  function handleDownload() {
    if (!markdown) return;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = (input.projectTitle || "proposal").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.download = `${safeName}-proposal.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handlePdf() {
    if (!proposal) return;
    setPdfLoading(true);
    try {
      await downloadProposalPdf(input, proposal, branding);
      setToast("Branded PDF downloaded");
    } catch {
      setToast("PDF export failed — opening print dialog instead");
      window.print();
    } finally {
      setPdfLoading(false);
    }
  }

  // Interactive client portal (from a shared link)
  if (sharedView) {
    return (
      <>
        <ClientPortal
          input={sharedView.input}
          proposal={sharedView.proposal}
          branding={sharedView.branding}
          shareKey={shareKey}
          comments={feedbackComments}
          onCommentsChange={setFeedbackComments}
          onDownloadPdf={(acceptance?: Acceptance) =>
            downloadProposalPdf(sharedView.input, sharedView.proposal, sharedView.branding, acceptance)
          }
          onOpenInBuilder={openFeedbackInBuilder}
          onExit={exitSharedView}
        />
        {toast && <Toast message={toast} />}
      </>
    );
  }

  return (
    <main className="min-h-screen">
      <header className="no-print sticky top-0 z-10 border-b border-slate-200/70 bg-[#f7f9fc]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4">
          <a href="#" className="flex items-baseline gap-2 group">
            <span className="text-[1.1rem] font-semibold tracking-tight text-slate-900">ProposalPilot</span>
            <span className="hidden sm:inline text-xs text-slate-400 group-hover:text-slate-500 transition-colors">for freelancers</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it works</a>
            <button onClick={() => setTab("builder")} className={`hover:text-slate-900 transition-colors ${tab === "builder" ? "text-slate-900 font-medium" : ""}`}>Builder</button>
            <button onClick={() => setTab("library")} className={`hover:text-slate-900 transition-colors ${tab === "library" ? "text-slate-900 font-medium" : ""}`}>
              Library {saved.length > 0 && <span className="ml-1 text-[11px] text-slate-400">{saved.length}</span>}
            </button>
            <button onClick={() => setTab("branding")} className={`hover:text-slate-900 transition-colors ${tab === "branding" ? "text-slate-900 font-medium" : ""}`}>Branding</button>
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => applyTemplate("general")}
              className="hidden sm:inline text-sm text-slate-600 hover:text-slate-900 underline decoration-slate-300 hover:decoration-slate-500 underline-offset-4 transition-colors"
            >
              Use example
            </button>
            <a
              href="#builder"
              onClick={() => setTab("builder")}
              className="px-4 py-2 text-sm font-medium rounded-md bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              Create proposal
            </a>
          </div>
        </div>

        <div className="md:hidden border-t border-slate-200/70 px-4 py-2 flex items-center gap-4 text-xs text-slate-600">
          {(["builder", "library", "branding"] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`capitalize ${tab === t ? "text-slate-900 font-semibold" : ""}`}>
              {t} {t === "library" && saved.length > 0 ? `(${saved.length})` : ""}
            </button>
          ))}
        </div>
      </header>

      {tab === "builder" && (
        <section id="how-it-works" className="no-print mx-auto max-w-7xl px-4 pt-10 pb-6">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <p className="inline-flex items-center rounded-full bg-brand-50 text-brand-700 px-3 py-1 text-xs font-medium border border-brand-100 mb-4">
                Built for freelancers & agencies
              </p>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
                Write client proposals in minutes, not hours.
              </h1>
              <p className="text-slate-600 text-lg max-w-xl">
                Start from a niche template, set your pricing, fine-tune every word, and send a branded proposal your client can accept in one click.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-2 rounded-lg bg-white border px-3 py-2"><span className="text-green-600">●</span> Paste an email to start</span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-white border px-3 py-2"><span className="text-green-600">●</span> Live quality score</span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-white border px-3 py-2"><span className="text-green-600">●</span> Client signs online</span>
              </div>
            </div>
            <div className="bg-white/80 border rounded-2xl p-6 shadow-soft">
              <p className="text-sm font-medium text-slate-900 mb-3">How it works</p>
              <ol className="space-y-3 text-sm text-slate-600">
                <li className="flex gap-3"><span className="mt-0.5 h-5 w-5 rounded-full bg-brand-50 text-brand-700 grid place-items-center text-xs font-semibold">1</span><span><strong className="text-slate-800">Paste or pick a template</strong> — drop in a client email and auto-extract the brief, or start from a niche template.</span></li>
                <li className="flex gap-3"><span className="mt-0.5 h-5 w-5 rounded-full bg-brand-50 text-brand-700 grid place-items-center text-xs font-semibold">2</span><span><strong className="text-slate-800">Generate & polish</strong> — edit any line, check the quality score, and download a branded PDF.</span></li>
                <li className="flex gap-3"><span className="mt-0.5 h-5 w-5 rounded-full bg-brand-50 text-brand-700 grid place-items-center text-xs font-semibold">3</span><span><strong className="text-slate-800">Share & close</strong> — the client picks a package, adds extras, and signs online.</span></li>
              </ol>
            </div>
          </div>
        </section>
      )}

      <section id="builder" className="mx-auto max-w-7xl px-4 pb-16">
        {tab === "library" && (
          <div className="no-print pt-8">
            <ProposalLibrary
              items={saved}
              onOpen={openSaved}
              onDuplicate={duplicateSaved}
              onDelete={deleteSaved}
              onStatusChange={changeStatus}
            />
          </div>
        )}

        {tab === "branding" && (
          <div className="no-print pt-8 max-w-3xl">
            <BrandingPanel branding={branding} onChange={setBranding} />
          </div>
        )}

        {tab === "builder" && (
          <div className="grid lg:grid-cols-2 gap-6 items-start pt-2">
            <div className="no-print bg-white border rounded-2xl shadow-soft p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 mb-1">Step 1</p>
                  <h2 className="text-lg font-semibold text-slate-900">Project brief</h2>
                  <p className="text-sm text-slate-500">Pick a template, then add the client details.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setParserOpen(true)}
                    className="text-sm font-medium text-brand-700 hover:text-brand-600"
                  >
                    Paste brief
                  </button>
                  <button
                    onClick={() => { setInput(defaultInput); setProposal(null); setCurrentId(null); setShareUrl(null); setFeedbackComments([]); setError(null); }}
                    className="text-sm text-slate-500 hover:text-slate-700"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="mb-5">
                <span className="text-sm font-medium text-slate-700">Service template</span>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => applyTemplate(t.id)}
                      title={t.description}
                      className={`text-left rounded-lg border px-3 py-2 text-xs transition-colors ${
                        input.template === t.id
                          ? "border-brand-500 bg-brand-50 text-brand-800 font-medium"
                          : "border-slate-200 hover:bg-slate-50 text-slate-600"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 mt-1.5">{getTemplate(input.template).description}</p>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Client name *</span>
                    <input value={input.clientName} onChange={(e) => update("clientName", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" placeholder="Acme Inc." required />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Project title *</span>
                    <input value={input.projectTitle} onChange={(e) => update("projectTitle", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" placeholder="Website redesign" required />
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Industry</span>
                    <input value={input.industry} onChange={(e) => update("industry", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" placeholder="E-commerce, SaaS, etc." />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Tone</span>
                    <select value={input.tone} onChange={(e) => update("tone", e.target.value as ProposalInput["tone"])} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500">
                      <option>Professional</option>
                      <option>Friendly</option>
                      <option>Confident</option>
                      <option>Consultative</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Client goals * <span className="text-slate-400 font-normal">(one per line)</span></span>
                  <textarea value={input.goals} onChange={(e) => update("goals", e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" placeholder="Increase conversions&#10;Improve brand clarity" required />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Deliverables <span className="text-slate-400 font-normal">(one per line)</span></span>
                  <textarea value={input.deliverables} onChange={(e) => update("deliverables", e.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" placeholder="Landing page design&#10;Frontend development&#10;CMS setup" />
                </label>

                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Timeline</span>
                    <input value={input.timeline} onChange={(e) => update("timeline", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" placeholder="e.g. 3-4 weeks" />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Target budget (number)</span>
                    <div className="mt-1 flex">
                      <select value={input.currency} onChange={(e) => update("currency", e.target.value as ProposalInput["currency"])} aria-label="Currency" className="rounded-l-lg border border-r-0 border-slate-300 px-2 py-2 text-sm bg-white focus:outline-none focus:border-brand-500">
                        <option>$</option><option>£</option><option>€</option>
                      </select>
                      <input value={input.budget} onChange={(e) => update("budget", e.target.value)} className="w-full rounded-r-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500" placeholder="e.g. 2500" />
                    </div>
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Payment schedule (Standard package)</span>
                  <select value={input.paymentTerms} onChange={(e) => update("paymentTerms", e.target.value as ProposalInput["paymentTerms"])} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500">
                    <option>50/50</option>
                    <option>40/30/30</option>
                    <option>100% upfront</option>
                  </select>
                </label>

                {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}

                <div className="pt-2">
                  <button type="submit" disabled={loading} className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-60 shadow-soft">
                    {loading ? "Generating proposal..." : proposal ? "Regenerate proposal" : "Generate proposal"}
                  </button>
                  <p className="text-xs text-slate-500 mt-2">Tip: add a numeric budget to generate real tier prices and payment milestones.</p>
                </div>
              </form>
            </div>

            <div className="bg-white border rounded-2xl shadow-soft p-6 min-h-[520px] print:border-0 print:shadow-none print:p-0">
              <div className="no-print flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 mb-1">Step 2</p>
                  <h2 className="text-lg font-semibold text-slate-900">Proposal preview</h2>
                  <p className="text-sm text-slate-500">Click any text to edit. Changes are saved automatically.</p>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button onClick={saveToLibrary} disabled={!proposal} className="px-3 py-2 text-xs rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50">
                    Save to library
                  </button>
                  <button onClick={createShareLink} disabled={!proposal} className="px-3 py-2 text-xs rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50">
                    Share link
                  </button>
                  <button onClick={handleCopy} disabled={!proposal} className="px-3 py-2 text-xs rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50">
                    Copy Markdown
                  </button>
                  <button onClick={handleDownload} disabled={!proposal} className="px-3 py-2 text-xs rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50">
                    Download .md
                  </button>
                  <button onClick={handlePdf} disabled={!proposal || pdfLoading} className="px-3 py-2 text-xs rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50">
                    {pdfLoading ? "Building PDF…" : "Download PDF"}
                  </button>
                </div>
              </div>

              {shareUrl && (
                <div className="no-print mb-4 rounded-lg border border-brand-200 bg-brand-50/60 px-3 py-2 text-xs">
                  <p className="font-medium text-brand-800 mb-1">Interactive client portal link (copied to clipboard)</p>
                  <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} className="w-full bg-white/80 border border-brand-200 rounded px-2 py-1 text-[11px] text-slate-600" />
                </div>
              )}

              {feedbackComments.length > 0 && (
                <div className="no-print mb-4 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <p className="text-sm font-semibold text-amber-900">
                      Client feedback ({feedbackComments.filter((c) => !c.resolved).length} open)
                    </p>
                    <button onClick={() => setFeedbackComments([])} className="text-xs text-amber-800 hover:text-amber-950 underline underline-offset-2">
                      Clear feedback
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {feedbackComments.map((c) => (
                      <li key={c.id} className={`text-xs rounded-lg border px-3 py-2 flex flex-wrap items-start justify-between gap-2 ${c.resolved ? "bg-white/50 border-slate-100 text-slate-400" : "bg-white border-amber-200 text-slate-700"}`}>
                        <div>
                          <p className="font-medium text-slate-800">{sectionTitle(c.section)} <span className="font-normal text-slate-400">· {c.author}</span></p>
                          <p className={`mt-0.5 ${c.resolved ? "line-through" : ""}`}>{c.text}</p>
                        </div>
                        {!c.resolved && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => addCommentToDeliverables(c.text)} className="px-2 py-1 rounded border border-brand-200 text-brand-700 hover:bg-brand-50 font-medium">
                              Add to deliverables
                            </button>
                            <button onClick={() => resolveFeedback(c.id)} className="px-2 py-1 rounded border border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-medium">
                              Resolve
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {audit && <QualityAudit audit={audit} input={input} onFix={handleAuditFix} />}

              {!proposal ? (
                <div className="no-print h-[420px] grid place-items-center text-center border border-dashed rounded-xl bg-slate-50/60 p-8">
                  <div>
                    <div className="mx-auto mb-3 h-12 w-12 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center text-xl">✦</div>
                    <p className="font-medium text-slate-800">Your proposal will appear here</p>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm">Enter a brief on the left and click “Generate proposal” to create a polished draft.</p>
                  </div>
                </div>
              ) : (
                <ProposalPreview
                  input={input}
                  proposal={proposal}
                  branding={branding}
                  editable
                  onChange={persistProposal}
                  comments={feedbackComments}
                  onResolveComment={resolveFeedback}
                />
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="no-print border-t bg-white/60">
        <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-slate-500 flex flex-col sm:flex-row gap-2 justify-between">
          <p className="font-medium text-slate-700">ProposalPilot</p>
          <p>Create clear, client-ready proposals in minutes.</p>
        </div>
      </footer>

      {parserOpen && (
        <BriefParserModal onClose={() => setParserOpen(false)} onApply={applyParsedBrief} />
      )}

      {toast && <Toast message={toast} />}
    </main>
  );
}

function sectionTitle(section: ProposalComment["section"]) {
  const labels: Record<ProposalComment["section"], string> = {
    overview: "Overview",
    scope: "Scope of Work",
    timeline: "Timeline",
    pricing: "Pricing Options",
    assumptions: "Assumptions",
    nextSteps: "Next Steps",
  };
  return labels[section] ?? section;
}

function Toast({ message }: { message: string }) {
  return (
    <div className="no-print fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 text-white text-sm px-4 py-2.5 shadow-lg">
      {message}
    </div>
  );
}
