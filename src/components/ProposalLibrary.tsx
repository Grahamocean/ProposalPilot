"use client";

import { useMemo, useState } from "react";
import type { ProposalStatus, SavedProposal } from "@/lib/proposal";

type Props = {
  items: SavedProposal[];
  onOpen: (item: SavedProposal) => void;
  onDuplicate: (item: SavedProposal) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: ProposalStatus) => void;
};

const statuses: ProposalStatus[] = ["Draft", "Sent", "Accepted", "Declined"];

const statusStyles: Record<ProposalStatus, string> = {
  Draft: "bg-slate-100 text-slate-600",
  Sent: "bg-amber-100 text-amber-800",
  Accepted: "bg-emerald-100 text-emerald-800",
  Declined: "bg-rose-100 text-rose-800",
};

export default function ProposalLibrary({
  items,
  onOpen,
  onDuplicate,
  onDelete,
  onStatusChange,
}: Props) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | "All">("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => statusFilter === "All" || item.status === statusFilter)
      .filter((item) =>
        !q ||
        item.input.clientName.toLowerCase().includes(q) ||
        item.input.projectTitle.toLowerCase().includes(q) ||
        item.input.industry.toLowerCase().includes(q)
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [items, query, statusFilter]);

  return (
    <div className="bg-white border rounded-2xl shadow-soft p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Proposal library</h2>
          <p className="text-sm text-slate-500">Saved locally in this browser — reopen, track status, or duplicate.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search client or project…"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm w-52 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ProposalStatus | "All")}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          >
            <option>All</option>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-14 text-center">
          <p className="font-medium text-slate-800">{items.length === 0 ? "No saved proposals yet" : "No matching proposals"}</p>
          <p className="text-sm text-slate-500 mt-1">
            {items.length === 0 ? "Generate a proposal and click “Save to library” to keep it here." : "Try a different search or status filter."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {filtered.map((item) => (
            <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-slate-900 truncate">{item.input.projectTitle}</p>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${statusStyles[item.status]}`}>
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 truncate">
                  {item.input.clientName}
                  {item.input.industry ? ` · ${item.input.industry}` : ""}
                  {" · "}
                  {new Date(item.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={item.status}
                  onChange={(e) => onStatusChange(item.id, e.target.value as ProposalStatus)}
                  aria-label="Proposal status"
                  className="text-xs rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-600 focus:outline-none focus:border-brand-500"
                >
                  {statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button onClick={() => onOpen(item)} className="text-xs font-medium rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50">
                  Open
                </button>
                <button onClick={() => onDuplicate(item)} className="text-xs font-medium rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50">
                  Duplicate
                </button>
                <button onClick={() => onDelete(item.id)} className="text-xs font-medium rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-400 hover:text-red-600 hover:border-red-200">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
