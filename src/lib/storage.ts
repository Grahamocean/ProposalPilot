import { defaultBranding, type Branding, type SavedProposal } from "./proposal";

const PROPOSALS_KEY = "proposalpilot:proposals:v1";
const BRANDING_KEY = "proposalpilot:branding:v1";

export function loadProposals(): SavedProposal[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PROPOSALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedProposal[]) : [];
  } catch {
    return [];
  }
}

export function saveProposals(items: SavedProposal[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROPOSALS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota/private browsing errors
  }
}

export function loadBranding(): Branding {
  if (typeof window === "undefined") return defaultBranding;
  try {
    const raw = window.localStorage.getItem(BRANDING_KEY);
    if (!raw) return defaultBranding;
    return { ...defaultBranding, ...(JSON.parse(raw) as Partial<Branding>) };
  } catch {
    return defaultBranding;
  }
}

export function saveBranding(branding: Branding): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BRANDING_KEY, JSON.stringify(branding));
  } catch {
    // Ignore storage errors
  }
}
