import { addOns, calculatePricing, type Acceptance, type Branding, type ProposalInput, type ProposalOutput } from "./proposal";

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [31, 99, 209];
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

const INK: Rgb = [15, 23, 42];
const SLATE: Rgb = [71, 85, 105];
const MUTED: Rgb = [148, 163, 184];
const BORDER: Rgb = [226, 232, 240];
const BG: Rgb = [248, 250, 252];

const PAGE_W = 210;
const PAGE_H = 297;
const M = 18;
const W = PAGE_W - M * 2;
const FOOTER_Y = 283;
const LINE_H = 5;

function templateLabel(id: ProposalInput["template"]): string {
  const labels: Record<ProposalInput["template"], string> = {
    web: "Web & Product",
    design: "Brand & Design",
    marketing: "Growth & Marketing",
    automation: "AI & Automation",
    general: "Custom Proposal",
  };
  return labels[id] ?? "Custom Proposal";
}

export async function downloadProposalPdf(
  input: ProposalInput,
  proposal: ProposalOutput,
  branding: Branding,
  acceptance?: Acceptance
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const accent = hexToRgb(branding.accent);
  const sender = branding.businessName && branding.businessName !== "Your Studio"
    ? branding.businessName
    : branding.freelancerName;
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  let y = M;

  const setText = (rgb: Rgb, size: number, style: "normal" | "bold" = "normal") => {
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > FOOTER_Y - 6) {
      doc.addPage();
      y = M + 4;
    }
  };

  const writeLines = (lines: string[], size: number, lineHeight = LINE_H, rgb: Rgb = SLATE, style: "normal" | "bold" = "normal") => {
    setText(rgb, size, style);
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, M, y);
      y += lineHeight;
    }
  };

  const sectionHeading = (title: string) => {
    ensureSpace(12);
    y += 2;
    setText(MUTED, 8, "bold");
    doc.text(title.toUpperCase(), M, y);
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.setLineWidth(0.5);
    doc.line(M, y + 1.8, M + 10, y + 1.8);
    y += 7;
  };

  // --- Header ---
  doc.setFillColor(accent[0], accent[1], accent[2]);
  doc.roundedRect(M, y, 12, 12, 2, 2, "F");
  setText([255, 255, 255], 11, "bold");
  doc.text((branding.initials || "YP").slice(0, 3), M + 6, y + 7.6, { align: "center" });

  setText(INK, 11, "bold");
  doc.text(sender, M + 16, y + 5);
  if (branding.freelancerName !== sender) {
    setText(SLATE, 8);
    doc.text(branding.freelancerName, M + 16, y + 9.5);
  }
  if (branding.email) {
    setText(MUTED, 8);
    doc.text(branding.email, M + 16, branding.freelancerName !== sender ? y + 13.5 : y + 9.5);
  }

  setText(accent, 8.5, "bold");
  doc.text("PROPOSAL", M + W, y + 5, { align: "right" });
  setText(MUTED, 8);
  doc.text(today, M + W, y + 10, { align: "right" });

  y += 18;
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.setLineWidth(0.3);
  doc.line(M, y, M + W, y);
  y += 9;

  // --- Title & meta ---
  setText(INK, 19, "bold");
  const titleLines = doc.splitTextToSize(input.projectTitle || "Project Proposal", W) as string[];
  for (const line of titleLines.slice(0, 2)) {
    ensureSpace(8);
    doc.text(line, M, y);
    y += 8;
  }
  setText(SLATE, 9.5);
  doc.text(
    `Prepared for ${input.clientName || "Client"}${input.industry ? `  ·  ${input.industry}` : ""}`,
    M,
    y + 1
  );
  y += 9;

  const badges = [
    input.timeline ? `Timeline: ${input.timeline}` : "",
    input.budget ? `Indicated budget: ${input.currency}${input.budget.replace(/[^0-9.]/g, "") || input.budget}` : "",
    `${templateLabel(input.template)} · ${input.tone}`,
  ].filter(Boolean);
  let bx = M;
  setText(SLATE, 8);
  for (const badge of badges) {
    const bw = doc.getTextWidth(badge) + 6;
    if (bx + bw > M + W) break;
    doc.setFillColor(BG[0], BG[1], BG[2]);
    doc.roundedRect(bx, y - 3.5, bw, 6.5, 1.5, 1.5, "F");
    doc.text(badge, bx + 3, y + 1);
    bx += bw + 2.5;
  }
  y += 9;

  // --- Overview ---
  sectionHeading("Overview");
  const overviewLines = doc.splitTextToSize(proposal.overview, W) as string[];
  writeLines(overviewLines, 9.5, 5.2);
  y += 3;

  // --- Scope of Work ---
  sectionHeading("Scope of Work");
  for (const item of proposal.scope) {
    const lines = doc.splitTextToSize(item, W - 7) as string[];
    ensureSpace(lines.length * LINE_H + 1);
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.circle(M + 1.5, y - 1.2, 0.9, "F");
    setText(SLATE, 9.5);
    for (const line of lines) {
      doc.text(line, M + 7, y);
      y += LINE_H;
    }
    y += 0.6;
  }
  y += 2;

  // --- Timeline ---
  sectionHeading("Timeline");
  for (const t of proposal.timeline) {
    const details = doc.splitTextToSize(t.details, W - 42) as string[];
    const rowH = Math.max(2, details.length) * LINE_H + 2;
    ensureSpace(rowH + 2);
    setText(INK, 9, "bold");
    doc.text(t.phase, M, y);
    setText(MUTED, 8);
    doc.text(t.duration, M, y + 4.5);
    setText(SLATE, 9);
    details.forEach((line, i) => doc.text(line, M + 42, y + i * LINE_H));
    y += rowH;
  }
  y += 2;

  // --- Pricing Options ---
  sectionHeading("Pricing Options");
  const gap = 4;
  const cardW = (W - gap * 2) / 3;
  const cardContents = proposal.pricing.map((p, i) => {
    const inclLines = p.includes.flatMap((inc) => doc.splitTextToSize(`- ${inc}`, cardW - 8) as string[]);
    const height = 20 + inclLines.length * 4.3 + 5;
    return { p, i, inclLines, height };
  });
  const cardH = Math.max(...cardContents.map((c) => c.height));
  ensureSpace(cardH + 6);
  const cardY = y;

  cardContents.forEach(({ p, i, inclLines }, idx) => {
    const x = M + idx * (cardW + gap);
    if (i === 1) {
      doc.setFillColor(
        Math.round(255 - (255 - accent[0]) * 0.07),
        Math.round(255 - (255 - accent[1]) * 0.07),
        Math.round(255 - (255 - accent[2]) * 0.07)
      );
      doc.setDrawColor(accent[0], accent[1], accent[2]);
      doc.roundedRect(x, cardY, cardW, cardH, 2, 2, "FD");
    } else {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
      doc.roundedRect(x, cardY, cardW, cardH, 2, 2, "FD");
    }

    setText(INK, 9, "bold");
    doc.text(p.name, x + 4, cardY + 7);
    setText(accent, 10, "bold");
    doc.text(doc.splitTextToSize(p.price, cardW - 8)[0], x + 4, cardY + 14);

    let ly = cardY + 21;
    setText(SLATE, 8);
    for (const line of inclLines) {
      doc.text(line, x + 4, ly);
      ly += 4.3;
    }
  });
  y = cardY + cardH + 5;

  const { milestones } = calculatePricing(input);
  if (milestones.length > 0) {
    const schedule = `Payment schedule (${input.paymentTerms}):  ${milestones
      .map((m) => `${m.label} — ${m.amount}`)
      .join("    |    ")}`;
    const lines = doc.splitTextToSize(schedule, W - 8) as string[];
    const boxH = lines.length * 4.5 + 5;
    ensureSpace(boxH + 4);
    doc.setFillColor(BG[0], BG[1], BG[2]);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.roundedRect(M, y, W, boxH, 1.5, 1.5, "FD");
    setText(SLATE, 8);
    lines.forEach((line, i) => doc.text(line, M + 4, y + 5 + i * 4.5));
    y += boxH + 5;
  }

  // --- Assumptions ---
  sectionHeading("Assumptions");
  for (const a of proposal.assumptions) {
    const lines = doc.splitTextToSize(a, W - 6) as string[];
    ensureSpace(lines.length * LINE_H + 1);
    setText(SLATE, 9.5);
    doc.text("-", M + 1, y);
    lines.forEach((line, i) => doc.text(line, M + 6, y + i * LINE_H));
    y += lines.length * LINE_H + 0.6;
  }
  y += 2;

  // --- Next Steps ---
  sectionHeading("Next Steps");
  proposal.nextSteps.forEach((step, i) => {
    const lines = doc.splitTextToSize(step, W - 10) as string[];
    ensureSpace(lines.length * LINE_H + 1);
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.circle(M + 2.5, y - 1.2, 2.4, "F");
    setText([255, 255, 255], 7, "bold");
    doc.text(String(i + 1), M + 2.5, y - 0.2, { align: "center" });
    setText(SLATE, 9.5);
    lines.forEach((line, j) => doc.text(line, M + 10, y + j * LINE_H));
    y += lines.length * LINE_H + 1;
  });

  // --- Acceptance block ---
  if (acceptance) {
    ensureSpace(36);
    y += 3;
    doc.setFillColor(
      Math.round(255 - (255 - accent[0]) * 0.06),
      Math.round(255 - (255 - accent[1]) * 0.06),
      Math.round(255 - (255 - accent[2]) * 0.06)
    );
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.roundedRect(M, y, W, 32, 2, 2, "FD");
    setText(accent, 8.5, "bold");
    doc.text("ACCEPTED PROPOSAL", M + 5, y + 6.5);
    setText(INK, 10, "bold");
    doc.text(`${acceptance.tierName} package — ${acceptance.totalLabel}`, M + 5, y + 13);
    const extras = addOns.filter((a) => acceptance.addOnIds.includes(a.id)).map((a) => a.label);
    setText(SLATE, 8);
    doc.text(
      `Selected by ${acceptance.clientName || "Client"} on ${acceptance.acceptedAt}${extras.length ? ` · Add-ons: ${extras.join(", ")}` : ""}`,
      M + 5,
      y + 18.5
    );
    setText(MUTED, 7.5, "bold");
    doc.text("SIGNATURE", M + 5, y + 25);
    setText(INK, 12, "bold");
    doc.text(acceptance.signature, M + 5, y + 30.5);
    y += 36;
  }

  // --- Footers ---
  const total = doc.getNumberOfPages();
  for (let page = 1; page <= total; page++) {
    doc.setPage(page);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.3);
    doc.line(M, FOOTER_Y, M + W, FOOTER_Y);
    setText(MUTED, 7.5);
    doc.text(sender, M, FOOTER_Y + 5);
    doc.text(`Page ${page} of ${total}`, M + W, FOOTER_Y + 5, { align: "right" });
  }

  const safeName = (input.projectTitle || "proposal").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(`${safeName}-proposal.pdf`);
}
