"use client";

import type { Branding } from "@/lib/proposal";

type Props = {
  branding: Branding;
  onChange: (next: Branding) => void;
};

const swatches = ["#1f63d1", "#0f172a", "#0f766e", "#7c3aed", "#c2410c", "#be185d"];

export default function BrandingPanel({ branding, onChange }: Props) {
  function update<K extends keyof Branding>(key: K, value: Branding[K]) {
    onChange({ ...branding, [key]: value });
  }

  return (
    <div className="bg-white border rounded-2xl shadow-soft p-6">
      <h2 className="text-lg font-semibold text-slate-900">Your branding</h2>
      <p className="text-sm text-slate-500 mb-5">
        Shown in the proposal header and on shared client links. Stored only in this browser.
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Your name</span>
          <input
            value={branding.freelancerName}
            onChange={(e) => {
              const name = e.target.value;
              const initials = name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase())
                .join("");
              onChange({ ...branding, freelancerName: name, initials: initials || branding.initials });
            }}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            placeholder="Alex Morgan"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Business / studio name</span>
          <input
            value={branding.businessName}
            onChange={(e) => update("businessName", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            placeholder="Morgan Studio"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Contact email</span>
          <input
            type="email"
            value={branding.email}
            onChange={(e) => update("email", e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            placeholder="alex@example.com"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Logo initials</span>
          <input
            maxLength={3}
            value={branding.initials}
            onChange={(e) => update("initials", e.target.value.toUpperCase())}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            placeholder="AM"
          />
        </label>
      </div>

      <div className="mt-5">
        <span className="text-sm font-medium text-slate-700">Accent color</span>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {swatches.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => update("accent", color)}
              aria-label={`Use accent ${color}`}
              className="h-8 w-8 rounded-full border-2 transition-transform hover:scale-110"
              style={{ backgroundColor: color, borderColor: branding.accent === color ? "#0f172a" : "transparent" }}
            />
          ))}
          <label className="flex items-center gap-2 ml-2 text-xs text-slate-500">
            Custom
            <input
              type="color"
              value={branding.accent}
              onChange={(e) => update("accent", e.target.value)}
              className="h-8 w-8 rounded cursor-pointer border border-slate-200 bg-white p-0.5"
            />
          </label>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-lg grid place-items-center text-sm font-semibold text-white shrink-0"
          style={{ backgroundColor: branding.accent }}
        >
          {branding.initials || "YP"}
        </div>
        <div className="text-sm">
          <p className="font-medium text-slate-900">{branding.businessName || branding.freelancerName}</p>
          <p className="text-xs text-slate-500">{branding.email || "Add an email so clients can reply easily"}</p>
        </div>
      </div>
    </div>
  );
}
