export type TemplateId = "web" | "design" | "marketing" | "automation" | "general";
export type Tone = "Professional" | "Friendly" | "Confident" | "Consultative";
export type Currency = "$" | "£" | "€";
export type PaymentTerms = "50/50" | "40/30/30" | "100% upfront";
export type ProposalStatus = "Draft" | "Sent" | "Accepted" | "Declined";

export type ProposalInput = {
  clientName: string;
  projectTitle: string;
  industry: string;
  goals: string;
  deliverables: string;
  timeline: string;
  budget: string;
  tone: Tone;
  template: TemplateId;
  currency: Currency;
  paymentTerms: PaymentTerms;
};

export type ProposalOutput = {
  overview: string;
  scope: string[];
  timeline: { phase: string; duration: string; details: string }[];
  pricing: { name: string; price: string; includes: string[] }[];
  assumptions: string[];
  nextSteps: string[];
};

export type Branding = {
  freelancerName: string;
  businessName: string;
  email: string;
  initials: string;
  accent: string;
};

export type SavedProposal = {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: ProposalStatus;
  input: ProposalInput;
  proposal: ProposalOutput;
  branding: Branding;
};

export const defaultBranding: Branding = {
  freelancerName: "Your Name",
  businessName: "Your Studio",
  email: "",
  initials: "YP",
  accent: "#1f63d1",
};

export type TemplateConfig = {
  id: TemplateId;
  label: string;
  short: string;
  description: string;
  example: Partial<ProposalInput>;
  defaultScope: string[];
  pricingIncludes: string[][];
  assumptions: string[];
};

export const templates: TemplateConfig[] = [
  {
    id: "web",
    label: "Web & Product",
    short: "Web",
    description: "Websites, web apps, and product builds",
    example: {
      projectTitle: "Website Redesign & Lead Capture Funnel",
      industry: "Fitness / Wellness",
      goals: "Increase trial sign-ups\nImprove mobile user experience\nClarify service offerings",
      deliverables: "Discovery workshop\nNew homepage and services pages\nLead capture form integration\nBasic SEO setup\nAnalytics setup",
      timeline: "4 weeks",
      budget: "2500",
    },
    defaultScope: [
      "Discovery and requirements alignment",
      "Wireframes and responsive UI design",
      "Frontend development and CMS setup",
      "QA, launch support, and handoff documentation",
    ],
    pricingIncludes: [
      ["Core pages and responsive build", "1 revision round", "Email support during project"],
      ["Everything in Starter", "2 revision rounds", "On-page SEO basics", "7 days post-launch support"],
      ["Everything in Standard", "Strategy session", "Conversion optimization", "14 days post-launch support"],
    ],
    assumptions: [
      "Client provides copy, branding assets, and access to hosting/domain.",
      "Content updates beyond the agreed page count are quoted separately.",
    ],
  },
  {
    id: "design",
    label: "Brand & Design",
    short: "Design",
    description: "Identity systems, UI/UX, and design sprints",
    example: {
      projectTitle: "Brand Identity & UI Kit",
      industry: " consumer startup",
      goals: "Stand out in a crowded market\nCreate a consistent visual system\nSpeed up future design work",
      deliverables: "Brand audit\nMoodboard & direction\nLogo and color system\nComponent library\nBrand guidelines PDF",
      timeline: "3 weeks",
      budget: "1800",
    },
    defaultScope: [
      "Discovery and visual direction exploration",
      "Core identity design and refinement",
      "Reusable component/library creation",
      "Final asset export and brand guidelines",
    ],
    pricingIncludes: [
      ["Direction exploration + 1 concept", "1 revision round", "Final source files"],
      ["Everything in Starter", "2 concepts + 2 revision rounds", "Component library", "Brand guidelines"],
      ["Everything in Standard", "Full brand system", "Usage templates", "30 days design support"],
    ],
    assumptions: [
      "Feedback is consolidated from a single decision-maker.",
      "Stock imagery and fonts requiring commercial licenses are billed separately.",
    ],
  },
  {
    id: "marketing",
    label: "Growth & Marketing",
    short: "Growth",
    description: "Funnels, campaigns, content, and CRO",
    example: {
      projectTitle: "Conversion Audit & Campaign Launch",
      industry: "B2B SaaS",
      goals: "Lower cost per lead\nImprove landing page conversion\nBuild a repeatable campaign process",
      deliverables: "Funnel & analytics audit\nLanding page copy rewrite\n2 ad creative sets\n30-day campaign calendar\nWeekly performance report",
      timeline: "1 month",
      budget: "2000",
    },
    defaultScope: [
      "Audit of current funnel, messaging, and analytics",
      "Campaign strategy and channel plan",
      "Creative/copy production and setup",
      "Launch, monitoring, and optimization report",
    ],
    pricingIncludes: [
      ["Audit + actionable roadmap", "1 channel plan", "1 revision round"],
      ["Everything in Starter", "Full campaign setup", "2 revision rounds", "2 optimization sprints"],
      ["Everything in Standard", "Multi-channel execution", "Weekly reporting", "60 days ongoing optimization"],
    ],
    assumptions: [
      "Ad spend and third-party tool subscriptions are paid directly by the client.",
      "Results depend on market conditions and offer quality outside our control.",
    ],
  },
  {
    id: "automation",
    label: "AI & Automation",
    short: "AI",
    description: "Chatbots, workflows, and internal tools",
    example: {
      projectTitle: "AI Lead Qualification & Follow-up Workflow",
      industry: "Professional Services",
      goals: "Respond to leads instantly\nQualify inquiries automatically\nReduce manual admin time",
      deliverables: "Workflow mapping\nAI assistant setup\CRM & email integration\nPrompt & knowledge base\nTeam handover doc",
      timeline: "2 weeks",
      budget: "2200",
    },
    defaultScope: [
      "Process mapping and automation opportunity review",
      "Workflow and AI prompt design",
      "Integration and testing with existing tools",
      "Documentation and team handover",
    ],
    pricingIncludes: [
      ["Single workflow build", "Basic testing", "Handover documentation"],
      ["Everything in Starter", "Up to 3 workflows", "CRM/email integrations", "14 days monitoring"],
      ["Everything in Standard", "Custom internal tool", "Knowledge base setup", "30 days optimization"],
    ],
    assumptions: [
      "Client provides API access and credentials for connected tools.",
      "Third-party API usage fees are billed directly to the client.",
    ],
  },
  {
    id: "general",
    label: "General / Custom",
    short: "Custom",
    description: "Any freelance engagement",
    example: {
      clientName: "Acme Fitness Co.",
      projectTitle: "Website Redesign & Lead Capture Funnel",
      industry: "Fitness / Wellness",
      goals: "Increase trial sign-ups\nImprove mobile user experience\nClarify service offerings",
      deliverables: "Discovery workshop\nNew homepage and services pages\nLead capture form integration\nBasic SEO setup\nAnalytics setup",
      timeline: "4 weeks",
      budget: "2500",
    },
    defaultScope: [
      "Discovery and requirements alignment",
      "Design and implementation of the core solution",
      "Testing, revisions, and handoff",
    ],
    pricingIncludes: [
      ["Core scope delivery", "1 revision round", "Email support during project"],
      ["Everything in Starter", "2 revision rounds", "Priority turnaround", "7 days post-launch support"],
      ["Everything in Standard", "Strategy session", "Additional optimization", "14 days post-launch support"],
    ],
    assumptions: [
      "Client provides timely feedback and required materials.",
      "Scope changes may affect timeline and pricing.",
    ],
  },
];

export const defaultInput: ProposalInput = {
  clientName: "",
  projectTitle: "",
  industry: "",
  goals: "",
  deliverables: "",
  timeline: "",
  budget: "",
  tone: "Professional",
  template: "general",
  currency: "$",
  paymentTerms: "50/50",
};

export function getTemplate(id: TemplateId): TemplateConfig {
  return templates.find((t) => t.id === id) ?? templates[templates.length - 1];
}

function splitLines(value: string): string[] {
  return value
    .split(/\n|,|;/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function sentenceCase(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function formatMoney(amount: number, currency: Currency): string {
  const rounded = Math.round(amount / 50) * 50;
  return `${currency}${rounded.toLocaleString("en-US")}`;
}

export function calculatePricing(input: ProposalInput): {
  tiers: { name: string; price: string; includes: string[] }[];
  milestones: { label: string; amount: string }[];
  numericBase: number | null;
} {
  const template = getTemplate(input.template);
  const base = parseAmount(input.budget);

  const tiers = template.pricingIncludes.map((includes, i) => {
    const name = ["Starter", "Standard", "Premium"][i];
    if (base === null) {
      const price = ["Custom quote", "Recommended (custom)", "Full-service (custom)"][i];
      return { name, price, includes };
    }
    const multiplier = [0.85, 1.35, 1.85][i];
    return { name, price: formatMoney(base * multiplier, input.currency), includes };
  });

  let milestones: { label: string; amount: string }[] = [];
  const standard = parseAmount(tiers[1].price);
  if (standard !== null) {
    if (input.paymentTerms === "50/50") {
      milestones = [
        { label: "Deposit (50%)", amount: formatMoney(standard * 0.5, input.currency) },
        { label: "On delivery (50%)", amount: formatMoney(standard * 0.5, input.currency) },
      ];
    } else if (input.paymentTerms === "40/30/30") {
      milestones = [
        { label: "Kickoff (40%)", amount: formatMoney(standard * 0.4, input.currency) },
        { label: "Midpoint (30%)", amount: formatMoney(standard * 0.3, input.currency) },
        { label: "Final delivery (30%)", amount: formatMoney(standard * 0.3, input.currency) },
      ];
    } else {
      milestones = [{ label: "Upfront (100%)", amount: formatMoney(standard, input.currency) }];
    }
  }

  return { tiers, milestones, numericBase: base };
}

const tonePrefix: Record<Tone, string> = {
  Professional: "This proposal outlines a clear, structured approach to deliver measurable results.",
  Friendly: "We’re excited about the opportunity to collaborate and bring this project to life.",
  Confident: "This plan is designed to deliver strong outcomes with speed and precision.",
  Consultative: "This proposal focuses on understanding your needs and delivering a practical, high-impact solution.",
};

export function generateProposal(input: ProposalInput): ProposalOutput {
  const template = getTemplate(input.template);
  const deliverables = splitLines(input.deliverables);
  const goals = splitLines(input.goals);
  const client = input.clientName || "the client";
  const project = input.projectTitle || "the project";
  const industry = input.industry?.trim() || "their industry";

  const overview = `${tonePrefix[input.tone]} For ${client}, we will deliver ${project} with a focus on ${goals[0]?.toLowerCase() || "your core business goals"}. The work is tailored to the ${industry} context and aims to produce clear, usable outcomes that support growth and efficiency.`;

  const scope = (deliverables.length ? deliverables : template.defaultScope).map(sentenceCase);
  const { tiers } = calculatePricing(input);

  const timeline = [
    {
      phase: "Discovery & Planning",
      duration: "Week 1",
      details: "Confirm goals, scope, success metrics, and gather required assets/access.",
    },
    {
      phase: "Design & Build",
      duration: input.timeline || "Weeks 2-3",
      details: "Execute the core deliverables with regular check-ins to ensure alignment.",
    },
    {
      phase: "Review & Launch",
      duration: "Final week",
      details: "QA, revisions, documentation, and final handoff.",
    },
  ];

  const assumptions = [
    ...template.assumptions,
    goals.length > 1
      ? `Success will be measured against goals including: ${goals.slice(0, 3).join(", ")}.`
      : "Success metrics will be confirmed at project kickoff.",
  ];

  const nextSteps = [
    "Review this proposal and confirm the preferred package.",
    "Sign agreement and submit the initial deposit (if applicable).",
    "Schedule a kickoff call to begin discovery.",
  ];

  return { overview, scope, timeline, pricing: tiers, assumptions, nextSteps };
}

export function proposalToMarkdown(
  input: ProposalInput,
  p: ProposalOutput,
  branding: Branding
): string {
  const lines: string[] = [];
  lines.push(`# Proposal: ${input.projectTitle || "Project"}`);
  lines.push("");
  lines.push(`**Prepared for:** ${input.clientName || "Client"}`);
  lines.push(`**Prepared by:** ${branding.businessName !== "Your Studio" ? branding.businessName : branding.freelancerName}`);
  if (branding.email) lines.push(`**Contact:** ${branding.email}`);
  if (input.industry) lines.push(`**Industry:** ${input.industry}`);
  if (input.budget) lines.push(`**Budget (indicated):** ${input.budget}`);
  if (input.timeline) lines.push(`**Desired timeline:** ${input.timeline}`);
  lines.push("");
  lines.push("## Overview");
  lines.push(p.overview);
  lines.push("");
  lines.push("## Scope of Work");
  p.scope.forEach((s) => lines.push(`- ${s}`));
  lines.push("");
  lines.push("## Timeline");
  p.timeline.forEach((t) => lines.push(`- **${t.phase} (${t.duration})**: ${t.details}`));
  lines.push("");
  lines.push("## Pricing Options");
  p.pricing.forEach((pr) => {
    lines.push(`### ${pr.name} — ${pr.price}`);
    pr.includes.forEach((i) => lines.push(`- ${i}`));
    lines.push("");
  });
  lines.push("## Assumptions");
  p.assumptions.forEach((a) => lines.push(`- ${a}`));
  lines.push("");
  lines.push("## Next Steps");
  p.nextSteps.forEach((n, i) => lines.push(`${i + 1}. ${n}`));
  lines.push("");
  return lines.join("\n");
}

export function encodeSharePayload(data: {
  input: ProposalInput;
  proposal: ProposalOutput;
  branding: Branding;
  comments?: ProposalComment[];
}): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSharePayload(encoded: string): {
  input: ProposalInput;
  proposal: ProposalOutput;
  branding: Branding;
  comments: ProposalComment[];
} | null {
  try {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed?.input || !parsed?.proposal) return null;
    return {
      input: parsed.input,
      proposal: parsed.proposal,
      branding: parsed.branding ?? defaultBranding,
      comments: Array.isArray(parsed.comments) ? parsed.comments : [],
    };
  } catch {
    return null;
  }
}

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export type AddOn = {
  id: string;
  label: string;
  description: string;
  type: "percent" | "flat";
  value: number;
};

export const addOns: AddOn[] = [
  { id: "rush", label: "Rush delivery", description: "Priority scheduling & faster turnaround", type: "percent", value: 0.25 },
  { id: "revisions", label: "Extra revision round", description: "+1 round of refinements", type: "flat", value: 150 },
  { id: "training", label: "Team walkthrough", description: "60-min live handover session", type: "flat", value: 200 },
  { id: "support", label: "30-day priority support", description: "Post-launch help & fixes", type: "flat", value: 300 },
];

export type Acceptance = {
  tierIndex: number;
  tierName: string;
  addOnIds: string[];
  totalLabel: string;
  signature: string;
  clientName: string;
  acceptedAt: string;
};

export type CommentSection = "overview" | "scope" | "timeline" | "pricing" | "assumptions" | "nextSteps";

export type ProposalComment = {
  id: string;
  section: CommentSection;
  author: string;
  text: string;
  createdAt: string;
  resolved: boolean;
};

export function calculateTierTotal(
  tierPrice: string,
  currency: Currency,
  selectedAddOnIds: string[]
): { base: number | null; addOnTotal: number; total: number | null; totalLabel: string } {
  const base = parseAmount(tierPrice);
  const addOnTotal = addOns
    .filter((a) => selectedAddOnIds.includes(a.id))
    .reduce((sum, a) => sum + (a.type === "percent" && base !== null ? base * a.value : a.type === "flat" ? a.value : 0), 0);

  if (base === null) return { base: null, addOnTotal, total: null, totalLabel: tierPrice };
  const total = base + addOnTotal;
  return {
    base,
    addOnTotal,
    total,
    totalLabel: formatMoney(total, currency),
  };
}

