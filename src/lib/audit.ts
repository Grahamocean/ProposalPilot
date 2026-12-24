import { parseAmount, type ProposalInput, type ProposalOutput } from "./proposal";

export type AuditCheck = {
  id: string;
  label: string;
  status: "pass" | "warn";
  detail: string;
  fix?: {
    label: string;
    field: "goals" | "deliverables" | "timeline" | "budget" | "overview";
    value: string;
  };
};

export type AuditResult = {
  score: number;
  passed: number;
  total: number;
  checks: AuditCheck[];
};

export function auditProposal(input: ProposalInput, proposal: ProposalOutput): AuditResult {
  const goals = input.goals.split(/\n|,|;/).map((s) => s.trim()).filter(Boolean);
  const measurable = /\b\d+%|\$\d|\b\d+\s*(?:x|users|leads|sign-?ups|hours|days|weeks|months)\b/i;
  const checks: AuditCheck[] = [];

  checks.push({
    id: "client",
    label: "Personalized to client",
    status: input.clientName.trim() ? "pass" : "warn",
    detail: input.clientName.trim() ? `Addressed to ${input.clientName.trim()}` : "Add a client name",
  });

  checks.push({
    id: "goals",
    label: "Specific client goals",
    status: goals.length >= 2 ? "pass" : "warn",
    detail: goals.length >= 2 ? `${goals.length} goals captured` : "Add at least 2 concrete goals",
    fix: goals.length < 2 ? {
      label: "Add outcome prompts",
      field: "goals",
      value: [...goals, "Increase qualified inquiries", "Improve conversion rate"].join("\n"),
    } : undefined,
  });

  checks.push({
    id: "measurable",
    label: "Measurable success criteria",
    status: measurable.test(proposal.overview + " " + input.goals) ? "pass" : "warn",
    detail: measurable.test(proposal.overview + " " + input.goals)
      ? "Includes concrete targets"
      : "No numbers or metrics mentioned — clients value measurable outcomes",
    fix: !measurable.test(proposal.overview + " " + input.goals) ? {
      label: "Add metric suggestion",
      field: "overview",
      value: `${proposal.overview} We will agree on measurable success criteria at kickoff (for example, a 25% improvement in the primary conversion metric).`,
    } : undefined,
  });

  checks.push({
    id: "scope",
    label: "Clear scope of work",
    status: proposal.scope.length >= 4 ? "pass" : "warn",
    detail: `${proposal.scope.length} deliverables listed`,
    fix: proposal.scope.length < 4 ? {
      label: "Add standard deliverables",
      field: "deliverables",
      value: [...input.deliverables.split("\n").filter(Boolean), "Kickoff & discovery session", "Final QA and handoff documentation"].join("\n"),
    } : undefined,
  });

  checks.push({
    id: "timeline",
    label: "Defined timeline",
    status: Boolean(input.timeline.trim()) ? "pass" : "warn",
    detail: input.timeline.trim() ? `Target: ${input.timeline.trim()}` : "No timeline provided",
    fix: !input.timeline.trim() ? { label: "Set 4 weeks", field: "timeline", value: "4 weeks" } : undefined,
  });

  checks.push({
    id: "pricing",
    label: "Transparent pricing",
    status: parseAmount(input.budget) !== null || proposal.pricing.some((p) => /[$£€]/.test(p.price)) ? "pass" : "warn",
    detail: parseAmount(input.budget) !== null ? "Numeric budget → tiered pricing" : "Custom quotes only — add a number for instant tiers",
    fix: parseAmount(input.budget) === null ? { label: "Use $2,500 benchmark", field: "budget", value: "2500" } : undefined,
  });

  checks.push({
    id: "assumptions",
    label: "Assumptions & boundaries",
    status: proposal.assumptions.length >= 2 ? "pass" : "warn",
    detail: `${proposal.assumptions.length} assumptions documented`,
  });

  checks.push({
    id: "nextSteps",
    label: "Clear call to action",
    status: proposal.nextSteps.length >= 3 ? "pass" : "warn",
    detail: `${proposal.nextSteps.length} next steps`,
  });

  const passed = checks.filter((c) => c.status === "pass").length;
  return {
    score: Math.round((passed / checks.length) * 100),
    passed,
    total: checks.length,
    checks,
  };
}
