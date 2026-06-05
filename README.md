# 🔍 AI Contract Explainer Agent

<p align="center">
  <strong>The AI that translates legal language into plain everyday English — so you know exactly what you're signing.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.4-blue?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs" alt="Next.js">
  <img src="https://img.shields.io/badge/Python-3.8+-green?logo=python" alt="Python">
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="License MIT">
  <img src="https://img.shields.io/badge/Status-Production%20Ready-brightgreen" alt="Production Ready">
</p>

---

## 📖 What It Does

**ai-contract-explainer-agent** takes any contract — a photo from your phone, a PDF, a scanned document — and produces a complete plain-language analysis in seconds:

- 🔍 **Extracts** every clause from the document (even blurry camera photos)
- 📝 **Translates** legal jargon into everyday English clause by clause
- ⚠️ **Flags** dangerous, unfair, or potentially illegal terms
- 💡 **Suggests** what to negotiate — with specific language you can use
- ✅ **Generates** a "Before You Sign" checklist tailored to your contract type
- 🏛️ **Connects you** to free and low-cost legal help

**It is NOT a lawyer.** It reads the words and tells you what they say. It doesn't tell you what to do.

---

## 🎯 Why This Exists

Every contract signing event has a fundamental asymmetry:

| The Drafting Party | The Signing Party |
|---|---|
| Has a lawyer or a lawyer-drafted template | Reads the document for the first time |
| Understand every clause's implication | Under time pressure to sign |
| Wrote the language to favor themselves | Has limited legal knowledge |

This isn't a failure of intelligence. It's a structural information gap that complex language exploits.

**The AI Contract Explainer Agent dissolves that power imbalance** by making every clause understandable to every person.

---

## 🏗️ Architecture

```
                          ┌──────────────────────┐
                          │   INPUT LAYER          │
                          │  📸 Photo  📄 PDF  ✏️ Text│
                          └──────────┬───────────┘
                                     │
                          ┌──────────▼───────────┐
                          │  DOCUMENT PROCESSOR    │
                          │  Deskew → Denoise      │
                          │  → Vision API OCR      │
                          │  → PDF text extraction │
                          └──────────┬───────────┘
                                     │ Clean text
                          ┌──────────▼───────────┐
                          │  CONTRACT CLASSIFIER   │
                          │  Detect type + parties  │
                          │  + key numbers + dates  │
                          │  Load relevant context  │
                          └──────────┬───────────┘
                                     │
                          ┌──────────▼───────────┐
                          │  CLAUSE EXTRACTOR      │
                          │  Split into logical     │
                          │  numbered clauses       │
                          └──────────┬───────────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                                 │
          ┌─────────▼────────┐            ┌───────────▼──────────┐
          │ PLAIN LANGUAGE    │            │   RISK ANALYZER       │
          │ TRANSLATOR        │            │                        │
          │ • Apply dictionary│            │ • Pattern matching     │
          │ • LLM translation │            │ • Law comparison       │
          │ • "What it means  │            │ • Risk scoring         │
          │   for YOU"        │            │ • Negotiation tips     │
          └─────────┬─────────┘            └───────────┬────────────┘
                    │                                  │
                    └──────────────┬───────────────────┘
                                   │
                        ┌──────────▼───────────┐
                        │  REPORT GENERATOR      │
                        │  Executive Summary     │
                        │  Clause-by-Clause      │
                        │  Risk Highlights       │
                        │  Before-You-Sign List  │
                        │  Legal Help Directory  │
                        └──────────┬───────────┘
                                   │
                        ┌──────────▼───────────┐
                        │  PLAIN-LANGUAGE REPORT │
                        └──────────────────────┘
```

### The Secret Sauce: Context Engineering

The system doesn't use a single prompt — it injects **three layers of context** into every analysis call:

```
Layer 1: Legal-to-Plain Dictionary (20+ term mappings)
         "liquidated damages" → "a fixed amount you agree to pay if you break the contract"

Layer 2: Legal Baselines (per contract type)
         What's normal, what's required by law, what's illegal

Layer 3: Risk Patterns (per contract type)
         Known dangerous clause patterns with explanations
```

This means the AI doesn't just "translate" — it **knows** what a fair employment contract looks like, what a predatory lease clause looks like, and can cite the specific regulations that protect you.

### Quality Safety Nets

Before any output reaches the user, the pipeline runs automatic quality checks:

- **Number Validator**: Verifies all dollar amounts, dates, and percentages from the original contract survive the translation unchanged
- **Jargon Detector**: Scans output for banned legal terms and auto-cleans them
- **Photo Quality Check**: Warns users if their contract photo is too blurry, dark, or tilted for accurate OCR

---

## 📂 Project Structure

```
ai-contract-explainer-agent/
│
├── src/
│   ├── agents/                          # Core analysis pipeline
│   │   ├── orchestrator.ts              # Main pipeline coordinator
│   │   ├── document-processor/          # Image → clean text (OCR + Vision)
│   │   ├── contract-classifier/         # Detect contract type + parties + jurisdiction
│   │   ├── clause-extractor/            # Split contract into logical clauses
│   │   ├── plain-language-translator/   # Legal → Plain English (LLM)
│   │   ├── risk-analyzer/               # Flag dangerous/unusual/illegal clauses
│   │   ├── report-generator/            # Assemble final user-facing report
│   │   └── knowledge-updater/           # Legal news crawler + KB updater
│   │
│   ├── context/                         # Context injection artifacts
│   │   ├── legal-plain-dictionary.yaml  # 20+ legal→plain term mappings
│   │   ├── contract-benchmarks/         # "Fair contract" baselines by type
│   │   │   ├── labor-contract-vn.yaml
│   │   │   ├── rental-contract-vn.yaml
│   │   │   ├── loan-contract-vn.yaml
│   │   │   ├── service-contract-vn.yaml
│   │   │   ├── franchise-contract-vn.yaml
│   │   │   ├── insurance-contract-vn.yaml
│   │   │   └── commercial-lease-contract-vn.yaml
│   │   └── risk-patterns/               # Known red-flag clause patterns
│   │       ├── unfair-labor-clauses.yaml
│   │       ├── predatory-rental-clauses.yaml
│   │       ├── loan-trap-clauses.yaml
│   │       ├── franchise-risk-clauses.yaml
│   │       ├── insurance-risk-clauses.yaml
│   │       └── commercial-lease-risk-clauses.yaml
│   │
│   ├── prompts/                         # Core LLM prompt templates
│   │   ├── extraction-prompt.md
│   │   ├── classification-prompt.md
│   │   ├── translation-prompt.md        # THE core prompt: Legal → Plain English
│   │   ├── risk-analysis-prompt.md
│   │   └── report-assembly-prompt.md
│   │
│   ├── tools/                           # Utility modules
│   │   ├── image-preprocessor.py        # Denoise, deskew, enhance photos (Python)
│   │   ├── pdf-extractor.ts             # PDF text extraction
│   │   ├── llm-client.ts                # Anthropic API wrapper
│   │   ├── chroma-client.ts             # Semantic search over KB
│   │   ├── number-validator.ts          # Post-LLM number integrity check
│   │   ├── jargon-detector.ts           # Legal term scanner + auto-clean
│   │   ├── photo-quality-bridge.ts      # TS↔Python quality assessment bridge
│   │   ├── report-exporter.ts           # Markdown + HTML report export
│   │   └── accuracy-dashboard.ts        # Quality metrics tracking
│   │
│   ├── types/
│   │   └── index.ts                     # Shared TypeScript interfaces
│   │
│   ├── lib/
│   │   ├── context-loader.ts            # YAML loader + context builder
│   │   └── legal-help-directory.ts      # Free/low-cost legal help by country
│   │
│   └── pages/                           # Next.js web UI
│       ├── _app.tsx                     # PWA + service worker setup
│       ├── index.tsx                    # Upload page (drag-drop + camera)
│       ├── report.tsx                   # Interactive report display
│       └── api/
│           ├── analyze.ts               # POST: upload → return analysis
│           ├── share.ts                 # POST/GET: share report (24hr expiry)
│           └── qa.ts                    # POST: ask follow-up questions
│
├── public/
│   ├── manifest.json                    # PWA manifest
│   └── sw.js                            # Service worker for offline support
│
├── CLAUDE.md                            # Agent identity + developer guide
├── PROJECT-detail.md                    # Full technical specification (1,000+ lines)
├── SECOND-KNOWLEDGE-BRAIN.md            # Living legal knowledge base
├── PROJECT-DEVELOPMENT-PHASE-TRACKING.md # 100% complete sprint tracker
│
├── package.json
├── tsconfig.json
├── next.config.js
├── requirements.txt                     # Python dependencies
└── .env.example
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.8+ (for image preprocessing — optional but recommended)
- An **Anthropic API key** (for real AI analysis)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/dungnotnull/ai-contract-explainer-agent.git
cd ai-contract-explainer-agent

# 2. Install JavaScript dependencies
npm install

# 3. Install Python dependencies (optional — for image preprocessing)
pip install -r requirements.txt

# 4. Configure your API key
cp .env.example .env
# Edit .env and set: ANTHROPIC_API_KEY=sk-ant-...

# 5. Start the development server
npm run dev
# Open http://localhost:3000
```

### Running Without an API Key

The entire pipeline **works without an API key**:

- Contract classification uses keyword matching
- Clause extraction uses regex parsing
- Translation returns clear mock placeholders
- Risk analysis uses pattern matching

This means you can **develop, test, and verify the pipeline** without spending API credits. When you add your key, real AI analysis kicks in automatically.

---

## 💻 Usage

### Web App

```
npm run dev
# Open http://localhost:3000
# Drag-and-drop a contract photo or PDF
# Get your plain-language report in seconds
```

### CLI

```bash
# Analyze a contract from the command line
npm run analyze -- --file ./path/to/contract.pdf

# Update the legal knowledge base
npm run update-knowledge -- --domain labor
```

### API

```typescript
import { analyzeContract } from "./src/agents/orchestrator";

const report = await analyzeContract("./my-employment-contract.pdf");

console.log(report.summary.headline);
// "⚠️ EMPLOYMENT CONTRACT has 2 dangerous clauses — review carefully before signing"

console.log(report.risks.risk_list[0]);
// {
//   severity: "HIGH",
//   title: "FINANCIAL_PENALTY",
//   description: "If you resign early, you must pay 2 months' salary as a penalty.",
//   is_illegal: true,
//   law_reference: "May violate state labor codes and public policy",
//   negotiation_tip: "Ask to remove the penalty clause for early resignation."
// }
```

---

## 📊 Supported Contract Types

| Type | Coverage | Baseline | Risk Patterns |
|------|----------|----------|---------------|
| **Employment** | ✅ Full | FLSA, state labor codes, at-will doctrine | 7 patterns |
| **Residential Lease** | ✅ Full | State landlord-tenant laws | 8 patterns |
| **Consumer Loan** | ✅ Full | TILA, state usury laws, CFPB | 6 patterns |
| **Service Agreement** | ✅ Full | Common law + UCC | Baseline only |
| **Franchise Agreement** | ✅ Full | FTC Franchise Rule | 5 patterns |
| **Insurance Policy** | ✅ Full | State insurance codes | 5 patterns |
| **Commercial Lease** | ✅ Full | Commercial landlord-tenant law | 5 patterns |

---

## 🔧 Technology Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Vision / OCR** | Claude Sonnet 4 Vision API | Most accurate document text extraction |
| **Contract Analysis** | Claude Sonnet 4 (Anthropic API) | Strongest legal reasoning capability |
| **PDF Processing** | `pdf-parse` | Reliable digital PDF extraction |
| **Image Preprocessing** | Python + Pillow + OpenCV | Deskew, denoise, enhance phone photos |
| **Context Storage** | YAML files | Human-readable, diff-friendly, easy for lawyers to review |
| **Frontend** | Next.js 14 | Fast, SEO-friendly, built-in API routes |
| **PWA** | Service Worker + Web Manifest | Installable on phones, works offline |
| **Knowledge Crawler** | Python + HTTP (stub) | Legal news + regulatory updates |
| **Quality Validation** | TypeScript validators | Post-LLM number check + jargon scan |

---

## 🧪 Development

```bash
# Install all dependencies
npm install
pip install -r requirements.txt

# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Analyze a contract from CLI
npm run analyze -- --file ./sample.pdf

# Update knowledge base
npm run update-knowledge -- --domain labor
```

### Project Structure Convention

- All source code in `src/`
- Agents are independent modules with clear input/output interfaces
- Context artifacts are YAML — no database required for development
- Prompts are `.md` files loaded at runtime — no recompilation needed to refine them
- Python modules called via child_process with graceful fallback to pure TypeScript

### Mock-Safe Design

Every module degrades gracefully without an API key:

| Module | Without API Key | With API Key |
|--------|----------------|--------------|
| Classifier | Keyword matching | Keyword + LLM refinement |
| Translator | Clear mock placeholder | Full plain-English translation |
| Risk Analyzer | Pattern matching only | Pattern matching + LLM deep analysis |
| OCR | Placeholder text for images | Full Vision API extraction |
| Q&A | Friendly fallback message | Real-time clause Q&A |

---

## 📈 Accuracy & Quality

The system employs three post-processing validators that run on every output:

1. **Number Fingerprint Validator**: Extracts all monetary amounts, dates, percentages, and durations from the original clause and verifies they appear in the translation. If a number goes missing, a warning is logged.
2. **Legal Jargon Detector**: Scans output against the dictionary of banned legal terms. If any appear, the translation is automatically cleaned before reaching the user.
3. **Photo Quality Assessment**: Checks sharpness, brightness, tilt angle, and resolution before OCR. Warns users if their photo is too poor for reliable extraction.

Metrics from every analysis are logged to `src/context/metrics.json` for continuous quality tracking.

---

## 🌍 Legal Help Directory

The app includes an embedded directory of free and low-cost legal aid organizations:

| Region | Organization |
|--------|-------------|
| 🇺🇸 US | Legal Services Corporation (LSC) |
| 🇺🇸 US | ABA Free Legal Answers |
| 🇬🇧 UK | Citizens Advice |
| 🇬🇧 UK | Law Centres Network |
| 🇨🇦 Canada | Provincial Legal Aid |
| 🇦🇺 Australia | State Legal Aid Commissions |
| 🇪🇺 EU | European e-Justice Portal |

---

## ⚖️ Disclaimer

**This AI is not a lawyer. It does not provide legal advice.**

Every report includes a prominent, non-removable disclaimer:

> ⚖️ IMPORTANT: This is an AI-generated explanation, not legal advice. AI can make mistakes. Before signing any important contract, please consult a qualified attorney.

The agent uses hedged language for legal claims — "this MAY be unenforceable" not "this IS illegal" — because legal interpretation requires a human lawyer.

---

## 🗺️ Roadmap

- [x] Phase 0: Foundation — project scaffolding, dictionary, baselines, prompts
- [x] Phase 1: Core Pipeline — document processing, classification, clause extraction, translation, risk analysis
- [x] Phase 2: UI & UX — web app, PWA, share, Q&A, legal help directory
- [x] Phase 3: Expansion — 7 contract types, knowledge updater, accuracy dashboard
- [ ] Post-v1: Zalo/WhatsApp chatbot integration
- [ ] Post-v1: Contract comparison ("Is this better than the last one?")
- [ ] Post-v1: Browser extension (right-click any contract link → analyze)
- [ ] Post-v1: API for legal aid organizations

---

## 🤝 Contributing

Contributions welcome! Areas where help is especially valuable:

- **Legal domain expertise**: Review and expand the legal baselines and risk patterns for your jurisdiction
- **New contract types**: Add baselines and patterns for additional contract types
- **Language support**: Port the prompts and dictionary to other languages
- **UI/UX**: Improve the web interface for accessibility and mobile use
- **Knowledge crawler**: Implement real legal news crawling (the infrastructure stubs are ready)

### Adding a New Contract Type

1. Create a baseline file in `src/context/contract-benchmarks/`
2. Create a risk patterns file in `src/context/risk-patterns/`
3. Add keyword mappings in `src/agents/contract-classifier/index.ts`
4. Add the type to `src/types/index.ts` and all type maps

That's it — the full pipeline wire-up is automatic.

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

<p align="center">
  <strong>Don't sign what you can't understand.</strong><br>
  Let AI read the fine print so you don't have to.
</p>
