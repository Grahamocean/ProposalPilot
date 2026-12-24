import type { ProposalInput } from "./proposal";

export type ParsedBrief = Partial<ProposalInput> & {
  extractedFields: string[];
  notes: string[];
};

const timelineRegex = /\b(\d+\s*[-–to]+\s*\d+\s*(?:days?|weeks?|months?)|\d+\s*(?:days?|weeks?|months?)|by\s+(?:the\s+)?(?:end\s+of\s+)?[A-Z][a-z]+(?:\s+\d{1,2})?|in\s+\d+\s*(?:days?|weeks?|months?))\b/i;
const budgetRegex = /(?:[$£€]\s?\d[\d,]*(?:\.\d+)?\s?[kK]?|\b(?:budget|spend|invest(?:ment)?|price|around|up to)\s*(?:of|is|:)?\s*[$£€]?\s*\d[\d,]*(?:\.\d+)?\s?[kK]?)/i;

function cleanLine(line: string): string {
  return line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").replace(/\s+/g, " ").trim();
}

function splitBullets(text: string): string[] {
  return text
    .split(/\n+/)
    .map(cleanLine)
    .filter((l) => l.length > 2);
}

function extractAmount(raw: string): { amount: string; currency: "$" | "£" | "€" } | null {
  const currencyMatch = raw.match(/([$£€])/);
  const currency = (currencyMatch?.[1] as "$" | "£" | "€") || "$";
  const numMatch = raw.match(/(\d[\d,]*(?:\.\d+)?)\s*([kK])?/);
  if (!numMatch) return null;
  let n = Number(numMatch[1].replace(/,/g, ""));
  if (numMatch[2]) n *= 1000;
  if (!Number.isFinite(n) || n <= 0) return null;
  return { amount: String(Math.round(n)), currency };
}

function extractClientName(text: string): string | null {
  const patterns = [
    /(?:hi|hello|dear|hey)\s+([A-Z][A-Za-z0-9&.' -]{1,40}?)(?:,|\n|!)/i,
    /(?:for|at|from)\s+([A-Z][A-Za-z0-9&.' -]{1,35}?)(?:\s+(?:we|they|our|is|needs?|wants?|would|looking)|[,.\n]|$)/,
    /(?:client|company|business)[:\s]+([A-Za-z0-9&.' -]{2,40})/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      const candidate = m[1].trim().replace(/\s+(?:team|inc|llc|co)$/i, "").trim();
      if (candidate && !/^(?:there|guys|team|all|hello|hi)$/i.test(candidate) && candidate.length > 1) {
        return candidate;
      }
    }
  }
  return null;
}

function extractProjectTitle(text: string): string | null {
  const patterns = [
    /(?:project|looking (?:for|to)|need (?:help (?:with|building)|a)|help (?:with|building)|build|create|redesign|develop)\s*:?\s*([A-Za-z0-9&'’/ -]{6,70}?)(?:[.,\n]|\s+(?:for|with|that|to|by|in|as|we|our|budget|timeline)|$)/i,
    /(?:subject|re)\s*:\s*([A-Za-z0-9&'’/ -]{5,70})/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      const candidate = m[1].trim();
      if (candidate.length >= 6) return candidate.replace(/\s+/g, " ");
    }
  }
  return null;
}

function extractIndustry(text: string): string | null {
  const known = [
    "SaaS", "e-commerce", "ecommerce", "fitness", "wellness", "healthcare", "fintech",
    "real estate", "education", "hospitality", "agency", "nonprofit", "manufacturing",
    "professional services", "consulting", "retail", "startup", "logistics", "travel",
  ];
  for (const term of known) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(text)) return term;
  }
  return null;
}

function looksLikeGoal(line: string): boolean {
  return /\b(?:increase|improve|reduce|grow|boost|drive|convert|launch|automate|save|streamline|clarify|stand out|lower|achieve|reach|generate)\b/i.test(line);
}

function looksLikeDeliverable(line: string): boolean {
  return /\b(?:design|develop|build|integrat|setup|set up|wireframe|audit|copy|content|logo|landing page|website|app|dashboard|workflow|chatbot|agent|report|calendar|campaign|seo|analytics|cms|docs?|documentation|training|prototype|ui|ux|api|brand|guidelines|component|funnel|form)\b/i.test(line);
}

export function parseBriefText(raw: string): ParsedBrief {
  const text = raw.trim();
  const lines = splitBullets(text);
  const extractedFields: string[] = [];
  const notes: string[] = [];
  const result: ParsedBrief = { extractedFields, notes };

  const client = extractClientName(text);
  if (client) {
    result.clientName = client;
    extractedFields.push("Client name");
  }

  const title = extractProjectTitle(text);
  if (title) {
    result.projectTitle = title.charAt(0).toUpperCase() + title.slice(1);
    extractedFields.push("Project title");
  }

  const industry = extractIndustry(text);
  if (industry) {
    result.industry = industry;
    extractedFields.push("Industry");
  }

  const timeline = text.match(timelineRegex);
  if (timeline) {
    result.timeline = timeline[1].trim();
    extractedFields.push("Timeline");
  }

  const budget = text.match(budgetRegex);
  if (budget) {
    const parsed = extractAmount(budget[0]);
    if (parsed) {
      result.budget = parsed.amount;
      result.currency = parsed.currency;
      extractedFields.push("Budget");
    }
  }

  const goals: string[] = [];
  const deliverables: string[] = [];
  for (const line of lines) {
    if (line.length < 8) continue;
    if (looksLikeGoal(line) && goals.length < 5) goals.push(line);
    else if (looksLikeDeliverable(line) && deliverables.length < 8) deliverables.push(line);
  }

  if (goals.length) {
    result.goals = goals.join("\n");
    extractedFields.push("Goals");
  }
  if (deliverables.length) {
    result.deliverables = deliverables.join("\n");
    extractedFields.push("Deliverables");
  }

  if (!goals.length && lines.length) {
    result.goals = lines.slice(0, 3).join("\n");
    extractedFields.push("Goals (from notes)");
    notes.push("Goals were inferred from the first lines — review them for accuracy.");
  }

  if (!extractedFields.length) {
    notes.push("Couldn't find structured details. Try including bullets, a budget, or a timeline.");
  }

  return result;
}
