import { NextResponse } from "next/server";
import { generateProposal, type ProposalInput, type ProposalOutput } from "@/lib/proposal";

function sanitizeInput(body: Partial<ProposalInput>): ProposalInput {
  return {
    clientName: body.clientName?.trim() || "",
    projectTitle: body.projectTitle?.trim() || "",
    industry: body.industry?.trim() || "",
    goals: body.goals?.trim() || "",
    deliverables: body.deliverables?.trim() || "",
    timeline: body.timeline?.trim() || "",
    budget: body.budget?.trim() || "",
    tone: body.tone || "Professional",
    template: body.template || "general",
    currency: body.currency || "$",
    paymentTerms: body.paymentTerms || "50/50",
  };
}

function isValidProposal(value: unknown): value is ProposalOutput {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<ProposalOutput>;
  return (
    typeof p.overview === "string" &&
    Array.isArray(p.scope) &&
    p.scope.every((s) => typeof s === "string") &&
    Array.isArray(p.timeline) &&
    p.timeline.every((t) => t && typeof t.phase === "string" && typeof t.duration === "string" && typeof t.details === "string") &&
    Array.isArray(p.pricing) &&
    p.pricing.every((pr) => pr && typeof pr.name === "string" && typeof pr.price === "string" && Array.isArray(pr.includes)) &&
    Array.isArray(p.assumptions) &&
    Array.isArray(p.nextSteps)
  );
}

async function generateWithAI(input: ProposalInput, apiKey: string): Promise<ProposalOutput | null> {
  const fallback = generateProposal(input);
  const prompt = `You are a senior freelance consultant writing a client proposal. Return ONLY valid JSON matching this exact shape:
{
  "overview": string (2-4 sentences, specific to the brief, no generic filler),
  "scope": string[] (5-8 concrete deliverables),
  "timeline": [{ "phase": string, "duration": string, "details": string }] (3-4 phases),
  "pricing": [{ "name": "Starter"|"Standard"|"Premium", "price": string, "includes": string[] }] (3 tiers; keep the exact prices from the reference if provided),
  "assumptions": string[] (3-4 items),
  "nextSteps": string[] (3 items)
}

Brief:
${JSON.stringify(input, null, 2)}

Reference draft (preserve pricing values and phase structure, but improve specificity and client-facing wording):
${JSON.stringify(fallback, null, 2)}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.5,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You write concise, high-value freelance proposals as strict JSON." },
        { role: "user", content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string") return null;
  const parsed = JSON.parse(content);
  return isValidProposal(parsed) ? parsed : null;
}

export async function POST(request: Request) {
  try {
    const raw = (await request.json()) as Partial<ProposalInput> & { input?: Partial<ProposalInput> };
    const input = sanitizeInput(raw.input ?? raw);

    if (!input.clientName || !input.projectTitle || !input.goals) {
      return NextResponse.json(
        { error: "Client name, project title, and goals are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const aiProposal = await generateWithAI(input, apiKey);
        if (aiProposal) {
          return NextResponse.json({ proposal: aiProposal, source: "ai" });
        }
      } catch {
        // Fall back to deterministic generator
      }
    }

    return NextResponse.json({ proposal: generateProposal(input), source: "local" });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
