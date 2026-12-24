import { NextResponse } from "next/server";
import { parseBriefText } from "@/lib/parser";
import type { ProposalInput } from "@/lib/proposal";

const fields: (keyof ProposalInput)[] = [
  "clientName", "projectTitle", "industry", "goals", "deliverables", "timeline", "budget", "currency",
];

async function parseWithAI(text: string, apiKey: string) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Extract a freelance project brief from the user's text. Return ONLY JSON with optional string keys: clientName, projectTitle, industry, goals (newline separated), deliverables (newline separated), timeline, budget (digits only), currency (one of $, £, €). Omit keys you cannot infer. Do not invent details.",
        },
        { role: "user", content: text.slice(0, 6000) },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string") return null;
  const parsed = JSON.parse(content);
  if (!parsed || typeof parsed !== "object") return null;
  const clean: Partial<ProposalInput> = {};
  for (const key of fields) {
    const value = parsed[key];
    if (typeof value === "string" && value.trim()) {
      clean[key] = value.trim() as never;
    }
  }
  return Object.keys(clean).length ? clean : null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: string };
    const text = body.text?.trim() || "";
    if (text.length < 10) {
      return NextResponse.json({ error: "Paste a longer brief to extract from." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const ai = await parseWithAI(text, apiKey);
        if (ai) {
          return NextResponse.json({
            parsed: {
              ...ai,
              extractedFields: Object.keys(ai).map((k) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())),
              notes: [],
            },
            source: "ai",
          });
        }
      } catch {
        // fall back to local parser
      }
    }

    return NextResponse.json({ parsed: parseBriefText(text), source: "local" });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
