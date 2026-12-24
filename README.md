# ProposalPilot

A polished, portfolio-ready web app that turns a rough client brief into a branded, client-ready proposal in minutes.

Built as a high-value demo project for freelance profiles (e.g., Contra) to showcase product thinking, UI craft, and practical AI/workflow automation skills.

## What it does

- **Paste-a-brief parser:** paste a messy client email or discovery notes and auto-extract client, project, goals, deliverables, budget, timeline, and industry (heuristic offline parser + optional AI via `/api/parse`)
- **Niche templates:** Web & Product, Brand & Design, Growth & Marketing, AI & Automation, or Custom
- **Proposal Quality Score:** live 8-point audit with one-click fixes for missing metrics, vague scope, timeline, and pricing
- **Clean, branded client view:** shared links hide all app navigation and builder controls — clients see only your branded header, the proposal, and client actions
- **Interactive client acceptance:** choose a pricing tier, toggle add-ons (rush delivery, extra revisions, walkthrough, support), see live totals and payment milestones, sign with a typed signature, and download a signed PDF
- **Inline client notes & revision loop:** clients can add section-level notes/questions; they travel back in the URL, appear in your builder, and support one-click “Add to deliverables” and “Resolve”
- **Brief intake:** client, project, industry, goals, deliverables, timeline, tone, target budget, payment terms
- **Smart pricing engine:** generates Starter / Standard / Premium tiers from a numeric budget, currency (`$`, `£`, `€`), and payment milestones (`50/50`, `40/30/30`, `100% upfront`)
- **Fully editable proposal:** click any line in the preview to edit; add or remove deliverables, phases, inclusions, assumptions, and next steps
- **Custom branding:** your name, business/studio, email, initials, and accent color (saved locally)
- **Proposal library:** saved in browser localStorage with search, status tracking (Draft / Sent / Accepted / Declined), reopen, duplicate, and delete
- **Shareable client link:** generates a URL containing the proposal and your branding, with **Accept & reply by email** — no backend required
- **Exports:** one-click **branded PDF download** (generated client-side with your colors/branding, pricing cards, milestones, and page numbers), copy as Markdown, download `.md`, or print
- **Optional real AI:** if `OPENAI_API_KEY` is configured, the API uses OpenAI to refine the proposal wording; otherwise a smart deterministic generator runs locally

## Why this is a strong portfolio project

- **Real business value:** reduces time spent writing proposals and improves clarity for clients
- **End-to-end product thinking:** templates, pricing logic, editing, persistence, branding, sharing, and client acceptance flow
- **Works immediately:** no sign-up, no database, no API key required
- **Easy to demo live:** share links let a potential client or viewer see the finished experience

## Tech stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- jsPDF (client-side branded PDF generation)
- Browser localStorage + URL-encoded share links (carrying proposal state, comments, and acceptance)
- Optional OpenAI API

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 3. Optional: enable AI-generated wording

Create a `.env.local` file in the project root:

```env
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
```

Restart the dev server. Without a key, ProposalPilot automatically uses its local generator.

### 4. Build for production

```bash
npm run build
npm run start
```

## Project structure

```text
src/
  app/
    api/generate/route.ts   # Proposal generation endpoint (optional OpenAI)
    api/parse/route.ts      # Brief extraction endpoint (optional OpenAI)
    globals.css             # Global styles + print rules
    layout.tsx              # App layout, font, metadata
    page.tsx                # Main app (builder, library, branding, shared client portal)
  components/
    BrandingPanel.tsx       # Branding settings
    BriefParserModal.tsx    # Paste-an-email brief extraction UI
    ClientPortal.tsx        # Interactive client selection + signing portal
    ProposalLibrary.tsx     # Saved proposals dashboard
    ProposalPreview.tsx     # Editable / read-only proposal document
    QualityAudit.tsx        # Quality score & one-click fixes
  lib/
    audit.ts                # Proposal quality checks
    parser.ts               # Heuristic brief parser
    proposal.ts             # Types, templates, pricing, add-ons, generator, share links
    pdf.ts                  # Branded PDF document builder (jsPDF)
    storage.ts              # localStorage helpers
```

## Portfolio/demo talking points

When showcasing this on Contra, highlight:
- The problem (proposal writing is slow, repetitive, and inconsistent)
- The solution (template-driven brief-to-proposal workflow with pricing, branding, and sharing)
- The outcome (faster turnaround, clearer scope, more professional client experience)
- Your role (product design, UI/UX, frontend, API, localStorage persistence, share architecture)
