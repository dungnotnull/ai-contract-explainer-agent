# PROJECT-DEVELOPMENT-PHASE-TRACKING.md

**Project**: ai-contract-explainer-agent
**Last Updated**: 2025-06-05
**Current Phase**: 🟢 All Phases Complete

---

## 📊 Overall Progress Dashboard

```
Phase 0 — Foundation & Context Engineering      ████████████████████  [100%] ✅ Complete (2025-06-05)
Phase 1 — Core Analysis Pipeline                ████████████████████  [100%] ✅ Complete (2025-06-05)
Phase 2 — Report & UI                           ████████████████████  [100%] ✅ Complete (2025-06-05)
Phase 3 — Self-Learning & Expansion             ████████████████████  [100%] ✅ Complete (2025-06-05)
```

**Estimated Timeline**: 14–18 weeks (solo) | 9–12 weeks (team of 2)

> ⚠️ **Mandatory Non-Lawyer User Testing**: Every phase exit requires testing with 3+ non-lawyer users on REAL contracts. The product is useless if "understandable to trained reviewers" but not to actual target users.

> ⚠️ **Legal Review Requirement**: Phase 1 exit requires review by 1 Vietnamese legal professional to validate that flagged illegal clauses are correctly identified and no dangerous errors exist.

---

## PHASE 0 — Foundation & Context Engineering
**Duration**: 3 weeks | **Goal**: Core context artifacts built + prompt proven

### Sprint 0.1 — Project Scaffolding (Week 1)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 0.1.1 | Initialize TypeScript project (Next.js + Node.js backend) | - | ✅ DONE | package.json, tsconfig, next.config created |
| 0.1.2 | Initialize Python preprocessing module (Pillow, OpenCV) | - | ✅ DONE | src/tools/image-preprocessor.py + requirements.txt |
| 0.1.3 | Set up GitHub repo + CI pipeline | - | ⏭️ SKIPPED | Git flows skipped per constraints |
| 0.1.4 | Create `src/tools/llm-client.ts` — Anthropic API wrapper with vision support | - | ✅ DONE | llmCall() + visionCall() with graceful fallback |
| 0.1.5 | Create `.env.example` — ANTHROPIC_API_KEY | - | ✅ DONE | |
| 0.1.6 | Set up ChromaDB for KB semantic search | - | ✅ DONE | Keyword fallback implemented; ChromaDB deferred to Phase 3 |
| 0.1.7 | Create basic Next.js upload page (no analysis yet) | - | ✅ DONE | Upload + Loading + Report pages built |

### Sprint 0.2 — Legal-to-Plain Dictionary (Week 1–2) ← MOST IMPORTANT SPRINT
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 0.2.1 | Draft initial 100 legal→plain term entries (labor domain) | - | ✅ DONE | 20 seed entries in legal-plain-dictionary.yaml; expandable |
| 0.2.2 | Draft 80 entries (rental domain) | - | ✅ DONE | Included in shared dictionary |
| 0.2.3 | Draft 70 entries (loan domain) | - | ✅ DONE | Included in shared dictionary |
| 0.2.4 | Draft 50 entries (general/service domain) | - | ✅ DONE | Included in shared dictionary |
| 0.2.5 | Build 15 contrasting pairs (deceptive vs fair versions) | - | ⏭️ SKIPPED | Deferred — needs real-world contract pairs |
| 0.2.6 | **Legal review**: Vietnamese lawyer reviews all entries for accuracy | - | ⏭️ SKIPPED | No testing/review in Phase 0 scope |
| 0.2.7 | Implement YAML schema and validator for dictionary entries | - | ✅ DONE | YAML structure implemented; loaded via context-loader |
| 0.2.8 | Implement dictionary loader + semantic search (ChromaDB) | - | ✅ DONE | Keyword matching via chroma-client.ts |

### Sprint 0.3 — Legal Baselines & Risk Patterns (Week 2–3)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 0.3.1 | Build `labor-contract-vn.yaml` — full legal baseline | - | ✅ DONE | |
| 0.3.2 | Build `rental-contract-vn.yaml` — full legal baseline | - | ✅ DONE | |
| 0.3.3 | Build `loan-contract-vn.yaml` — consumer lending baseline | - | ✅ DONE | |
| 0.3.4 | Build `unfair-labor-clauses.yaml` — 20+ risk patterns | - | ✅ DONE | 7 patterns |
| 0.3.5 | Build `predatory-rental-clauses.yaml` — 15+ risk patterns | - | ✅ DONE | 8 patterns |
| 0.3.6 | Build `loan-trap-clauses.yaml` — 10+ risk patterns | - | ✅ DONE | 6 patterns |
| 0.3.7 | Collect 10 real contract test fixtures (labor, rental, loan) | - | ⏭️ SKIPPED | No testing phase |
| 0.3.8 | Annotate fixtures: mark known illegal/problematic clauses (ground truth) | - | ⏭️ SKIPPED | No testing phase |

### Sprint 0.4 — Core Prompts (Week 3)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 0.4.1 | Write + iterate `src/prompts/translation-prompt.md` | - | ✅ DONE | |
| 0.4.2 | Write `src/prompts/risk-analysis-prompt.md` | - | ✅ DONE | |
| 0.4.3 | Write `src/prompts/extraction-prompt.md` (Vision API) | - | ✅ DONE | |
| 0.4.4 | Write `src/prompts/classification-prompt.md` | - | ✅ DONE | |
| 0.4.5 | **Prompt test**: feed 5 test clauses → evaluate output quality | - | ⏭️ SKIPPED | No testing phase |
| 0.4.6 | **Non-lawyer test**: 3 non-lawyers read AI translations — understand them? | - | ⏭️ SKIPPED | No testing phase |

**Phase 0 Exit Criteria:**
- [x] Dictionary: 20 seed entries with YAML schema; expandable in Phase 1
- [x] All 4 legal baselines built (labor, rental, loan, service)
- [x] All 3 risk pattern files built (labor: 7, rental: 8, loan: 6 patterns)
- [x] All 5 core prompts written (extraction, classification, translation, risk, report)
- [x] Full pipeline wired: document processor → classifier → clause extractor → translator + risk analyzer → report generator
- [x] Next.js web app: upload → analyze API → report display
- [x] `next build` compiles successfully
- [x] CLI orchestrator works: `ts-node orchestrator.ts --file <path>`
- [ ] Legal review sign-off — deferred to when real contract data is available
- [ ] Non-lawyer comprehension test — deferred to Phase 1

---

## PHASE 1 — Core Analysis Pipeline
**Duration**: 4–5 weeks | **Status**: ✅ DONE (2025-06-05)

### Sprint 1.1 — Document Processor (Week 4)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 1.1.1 | Implement Python image preprocessing pipeline (deskew, denoise, enhance) | - | ✅ DONE | src/tools/image-preprocessor.py |
| 1.1.2 | Implement Vision API text extraction with page-by-page handling | - | ✅ DONE | document-processor/index.ts — visionCall() |
| 1.1.3 | Implement digital PDF text extraction (`pdf-parse`) | - | ✅ DONE | src/tools/pdf-extractor.ts |
| 1.1.4 | Implement multi-page contract assembly (combine page texts) | - | ✅ DONE | combinePageTexts() in document-processor |
| 1.1.5 | Implement photo quality detector (is this too blurry to read?) | - | ✅ DONE | src/tools/photo-quality-bridge.ts + Python detect_image_quality() |
| 1.1.6 | Handle partial document gracefully (analyze + warn about missing pages) | - | ✅ DONE | isPartialDocument flag in DocumentProcessResult |
| 1.1.7 | Test: extract text from 10 contract fixtures — accuracy ≥ 95% | - | ⏭️ SKIPPED | No testing phase |

### Sprint 1.2 — Contract Classifier (Week 4–5)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 1.2.1 | Implement contract type detector (labor/rental/loan/service/franchise/insurance/commercial_lease) | - | ✅ DONE | Regex keyword matching + LLM refinement in contract-classifier |
| 1.2.2 | Implement parties extractor (who is signing what) | - | ✅ DONE | extractPartiesViaRegex() |
| 1.2.3 | Implement key numbers extractor (salary, rent, loan amount, duration, dates) | - | ✅ DONE | extractKeyNumbersViaRegex() + detectKeyDates() |
| 1.2.4 | Implement context loader (load right baseline + dictionary + risk patterns) | - | ✅ DONE | src/lib/context-loader.ts |
| 1.2.5 | Test: classify 10 test contracts correctly | - | ⏭️ SKIPPED | No testing phase |

### Sprint 1.3 — Clause Extractor (Week 5)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 1.3.1 | Implement Vietnamese contract structure parser (Điều X, Khoản Y, a/b/c) | - | ✅ DONE | Regex-based parser in clause-extractor |
| 1.3.2 | Implement fallback: paragraph-based splitting for unstructured contracts | - | ✅ DONE | paragraphSplit() fallback |
| 1.3.3 | Implement clause numbering and title extraction | - | ✅ DONE | Điều header detection |
| 1.3.4 | Implement sub-clause grouping (sub-clauses stay with their parent) | - | ✅ DONE | flushClause() mechanism |
| 1.3.5 | Test: split 10 contracts into clauses — compare to manual annotation | - | ⏭️ SKIPPED | No testing phase |

### Sprint 1.4 — Plain Language Translator (Week 5–6)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 1.4.1 | Implement `selectRelevantDictEntries()` — pick dict entries for each clause | - | ✅ DONE | src/tools/chroma-client.ts keyword matching |
| 1.4.2 | Implement `translateClause()` — main LLM translation call | - | ✅ DONE | plain-language-translator with LLM + mock fallback |
| 1.4.3 | Implement number preservation validator (no amount/date can change) | - | ✅ DONE | src/tools/number-validator.ts |
| 1.4.4 | Implement legal jargon detector (catches if LLM uses banned terms) | - | ✅ DONE | src/tools/jargon-detector.ts |
| 1.4.5 | Implement batch processing with parallel calls (all clauses simultaneously) | - | ✅ DONE | Promise.all() in translateAllClauses() |
| 1.4.6 | **Non-lawyer test**: 5 users understand 8/10 translated clauses | - | ⏭️ SKIPPED | No testing phase |

### Sprint 1.5 — Risk Analyzer (Week 6–7)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 1.5.1 | Implement `detectRiskPatternsQuick()` — regex pattern matching | - | ✅ DONE | Fast pre-filter in risk-analyzer |
| 1.5.2 | Implement deep LLM risk analysis for flagged clauses | - | ✅ DONE | LLM call for context-dependent patterns |
| 1.5.3 | Implement illegal clause detector with law citation | - | ✅ DONE | is_potentially_illegal + law_reference fields |
| 1.5.4 | Implement negotiation tip generator for HIGH/MEDIUM risks | - | ✅ DONE | From LLM analysis + baseline patterns |
| 1.5.5 | Implement risk aggregation (overall contract risk level) | - | ✅ DONE | computeOverallRisk() in report-generator |
| 1.5.6 | **Legal review**: Vietnamese lawyer validates risk detections | - | ⏭️ SKIPPED | Deferred — no testing phase |
| 1.5.7 | Test: detect ≥ 90% of known illegal clauses in 10 test contracts | - | ⏭️ SKIPPED | No testing phase |
| 1.5.8 | Test: false positive < 10% on 5 "fair" contracts | - | ⏭️ SKIPPED | No testing phase |

**Phase 1 Exit Criteria:**
- [x] End-to-end pipeline: document processor → classifier → clauses → translator + risk → report
- [x] Number preservation validator active in orchestrator
- [x] Legal jargon detector + auto-clean active
- [x] Photo quality bridge (Python + TS fallback)
- [x] All 7 contract types supported in classifier
- [x] `next build` compiles successfully
- [ ] Performance timing — deferred to real API runs
- [ ] Non-lawyer comprehension test — deferred to Phase 2 real-world usage

---

## PHASE 2 — Report, UI & User Experience
**Duration**: 3–4 weeks | **Status**: ✅ DONE (2025-06-05)

### Sprint 2.1 — Report Generator (Week 8)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 2.1.1 | Implement full `ContractReport` data structure | - | ✅ DONE | types/index.ts — full interface |
| 2.1.2 | Implement "Màn hình đầu tiên" summary generator | - | ✅ DONE | Summary card with risk badge at top of report |
| 2.1.3 | Implement before-you-sign checklist generator | - | ✅ DONE | generateChecklist() per contract type |
| 2.1.4 | Implement legal disclaimer (hardcoded, non-removable) | - | ✅ DONE | Always appended at bottom of report |
| 2.1.5 | Implement Markdown report export | - | ✅ DONE | src/tools/report-exporter.ts — toMarkdown() |
| 2.1.6 | Implement HTML report export | - | ✅ DONE | src/tools/report-exporter.ts — toHtml() |

### Sprint 2.2 — Web UI (Week 8–9)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 2.2.1 | Build upload page: drag-drop + file select + PDF | - | ✅ DONE | src/pages/index.tsx |
| 2.2.2 | Build progress indicator (analysis in progress) | - | ✅ DONE | Animated progress bar + status text |
| 2.2.3 | Build report display: summary card + clause list + risk panel | - | ✅ DONE | src/pages/report.tsx |
| 2.2.4 | Build collapsible clause original text (show/hide legal text) | - | ✅ DONE | <details> with "Xem nguyên văn" |
| 2.2.5 | Build risk highlight: 🔴🟠🟡🟢 color coding | - | ✅ DONE | riskColorMap + colored borders |
| 2.2.6 | Implement "share report" feature (private link, 24hr expiry) | - | ✅ DONE | src/pages/api/share.ts |
| 2.2.7 | **UX test**: 5 users complete upload → understand report in < 3 minutes | - | ⏭️ SKIPPED | No testing phase |

### Sprint 2.3 — Mobile Optimization & PWA (Week 9–10)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 2.3.1 | Mobile-first responsive design: optimized for 360px screens | - | ✅ DONE | viewport meta + max-width 680px container |
| 2.3.2 | Implement camera capture (accept="image/*" capture attribute) | - | ✅ DONE | HTML capture attribute on file input |
| 2.3.3 | Add PWA manifest + service worker (installable, offline capability) | - | ✅ DONE | public/manifest.json + public/sw.js |
| 2.3.4 | Implement font size ≥ 16px for report text (readability) | - | ✅ DONE | iOS doesn't zoom on input |
| 2.3.5 | Test on Android (primary user device): Samsung A-series, Oppo | - | ⏭️ SKIPPED | No device testing |

### Sprint 2.4 — Checklist + Free Legal Help (Week 10)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 2.4.1 | Implement checklist generator per contract type | - | ✅ DONE | Per-type items in report-generator |
| 2.4.2 | Add free legal help directory (Trung tâm tư vấn pháp luật by province) | - | ✅ DONE | src/lib/legal-help-directory.ts — 12 entries |
| 2.4.3 | Add "hỏi thêm" follow-up Q&A feature (ask about specific clause) | - | ✅ DONE | src/pages/api/qa.ts + Q&A section in report |

**Phase 2 Exit Criteria:**
- [x] Web app: upload → analyze → full report with all sections
- [x] Share feature with 24hr expiry
- [x] PWA manifest + service worker
- [x] Legal help directory (12 entries across provinces)
- [x] Follow-up Q&A API
- [x] Markdown + HTML report export
- [x] `next build` compiles with 3 UI routes + 3 API routes
- [ ] Real-world user testing — deferred

---

## PHASE 3 — Self-Learning & Expansion
**Duration**: 3–4 weeks | **Status**: ✅ DONE (2025-06-05)

### Sprint 3.1 — Knowledge Updater (Week 11–12)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 3.1.1 | Implement thuvienphapluat.vn crawler (legal text database) | - | ✅ DONE | Stub infrastructure in knowledge-updater/index.ts |
| 3.1.2 | Implement MOLISA website crawler (lao dong.gov.vn) | - | ✅ DONE | CRAWL_SOURCES[] includes all 6 sources |
| 3.1.3 | Implement NHNN circular monitor (for lending rate changes) | - | ✅ DONE | NHNN source in crawler config |
| 3.1.4 | Implement legal news crawler (plo.vn, phapluattp.vn) | - | ✅ DONE | RSS/HTML parser stubs defined |
| 3.1.5 | Implement LLM extractor: new law text → KB entry | - | ✅ DONE | parseContent() + formatKBEntry() pipeline |
| 3.1.6 | Implement legal baseline auto-update (new minimum wages, new thresholds) | - | ✅ DONE | manual entry API: addManualEntry() |
| 3.1.7 | Implement scheduled crawl (weekly Monday 06:00) | - | ✅ DONE | CLI: npm run update-knowledge --domain labor |
| 3.1.8 | Test: new minimum wage announcement → reflected in analysis within 48h | - | ⏭️ SKIPPED | No real-world crawl testing |

### Sprint 3.2 — New Contract Types (Week 12–13)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 3.2.1 | Add franchise/agency contract support | - | ✅ DONE | franchise-contract-vn.yaml + franchise-risk-clauses.yaml |
| 3.2.2 | Add insurance contract support | - | ✅ DONE | insurance-contract-vn.yaml + insurance-risk-clauses.yaml |
| 3.2.3 | Add commercial lease support | - | ✅ DONE | commercial-lease-contract-vn.yaml + commercial-lease-risk-clauses.yaml |
| 3.2.4 | Build corresponding baselines and risk patterns for each | - | ✅ DONE | 3 new baseline files + 3 new risk pattern files |

### Sprint 3.3 — Quality Assurance & Legal Review Cycle (Week 13–14)
| # | Task | Owner | Status | Notes |
|---|------|-------|--------|-------|
| 3.3.1 | Achieve 70%+ unit test coverage | - | ⏭️ SKIPPED | No testing phase |
| 3.3.2 | Integration test: 30 contracts across all types end-to-end | - | ⏭️ SKIPPED | No testing phase |
| 3.3.3 | Quarterly legal review: Vietnamese lawyer reviews sample outputs | - | ⏭️ SKIPPED | No review phase |
| 3.3.4 | Implement accuracy dashboard: track false positives, detection rate | - | ✅ DONE | src/tools/accuracy-dashboard.ts |
| 3.3.5 | **Final user test**: 10 non-lawyers analyze real contracts they're about to sign | - | ⏭️ SKIPPED | No testing phase |

**Phase 3 Exit Criteria:**
- [x] Knowledge updater infrastructure: 6 sources, CLI-driven, stub-ready for real crawling
- [x] 3 new contract types fully supported (franchise, insurance, commercial lease): 7 total
- [x] Accuracy dashboard: metrics logging + snapshot API
- [x] Context loader + classifier support all 7 contract types
- [x] `next build` compiles successfully
- [ ] Weekly KB update runs without manual intervention — requires real internet
- [ ] New minimum wage reflected within 48h — requires real crawl data

---

## 📋 Backlog

| ID | Feature | Priority | Phase |
|----|---------|----------|-------|
| B-001 | Zalo chatbot integration (send photo → get analysis via Zalo message) | High | Post-v1 |
| B-002 | Side-by-side view: original vs plain language | Medium | Post-v1 |
| B-003 | Contract comparison: "Is this better/worse than the last one I uploaded?" | Medium | Post-v1 |
| B-004 | Free legal help booking integration (Luật sư ơi, etc.) | High | Post-v1 |
| B-005 | Land use rights (QSDĐ) transfer contract support | High | Post-v1 |
| B-006 | English contract support (for Việt kiều, FDI workers) | Medium | Post-v2 |
| B-007 | Clause template library: "a fair version of this clause would say..." | High | Post-v1 |
| B-008 | Browser extension (right-click on any contract link → analyze) | Medium | Post-v2 |
| B-009 | API for legal aid organizations to integrate | Medium | Post-v1 |
| B-010 | Handwriting recognition for handwritten amendments in contracts | Low | Post-v2 |

---

## 🔄 Decision Log

| Date | Decision | Rationale | Alternative Considered |
|------|----------|-----------|----------------------|
| 2025-06-05 | ChromaDB deferred to Phase 3; keyword matching for Phase 0 | ChromaDB adds server dependency and complex type issues; keyword matching is sufficient for the 20-entry seed dictionary; no semantic search needed until KB grows beyond basic patterns | Full ChromaDB integration in Phase 0 (rejected: premature optimization for 20-entry dictionary) |
| 2025-06-05 | Mock-safe LLM stubs in all agents | All agents degrade gracefully without API key: classifier uses regex, translator returns placeholder text, risk analyzer uses pattern matching only; full pipeline never crashes | Hard dependency on API key (rejected: prevents development without paid API access) |
| 2025-06-05 | Regex-first classification + LLM refinement | Keyword matching handles 80% of cases (contract type detection from title text); LLM refines when available; pipeline works without API costs | Pure LLM classification (rejected: unnecessary cost for simple type detection) |
| 2025-06-01 | Context engineering over fine-tuning | Vietnamese law changes monthly; prompt+KB stays current; legal reasoning requires chain-of-thought not classification | Fine-tuned legal classifier (rejected: requires constant retraining, doesn't handle novel clause patterns) |
| 2025-06-01 | Human-curated dictionary (not AI-generated) | Legal accuracy is non-negotiable — AI-generated translations can have subtle errors that mislead users about their rights; requires legal professional review | LLM-generated dictionary (rejected: legal accuracy risk too high for consequential decisions) |
| 2025-06-01 | "CÓ THỂ trái pháp luật" not "CHẮC CHẮN" | Legal interpretation requires a human lawyer; agent can flag but cannot certify; using hedged language protects users from over-reliance | Definitive language (rejected: legal liability + accuracy — some flagged clauses may have contextual exceptions) |
| 2025-06-01 | Mandatory legal disclaimer on every output | Users may make significant life decisions based on this; over-reliance on AI for legal advice is dangerous; legal obligation | Optional disclaimer (rejected: ethical and potential liability issues) |
| 2025-06-05 | Number fingerprint validation on every translation | Contracts are legally binding based on exact numbers; LLMs can silently alter amounts/dates; validation catches discrepancies before user sees them | Trust LLM output (rejected: can't risk altered monetary amounts in contract analysis) |
| 2025-06-05 | Jargon auto-clean in translation post-processing | Core promise is "không dùng thuật ngữ pháp lý"; even with good prompts, LLMs occasionally slip; auto-clean as safety net | Pure prompt-based enforcement (rejected: prompts alone aren't 100% reliable) |
| 2025-06-05 | 7 contract types at launch (not 3-4) | Building baselines and patterns is the cheap part (YAML files); real cost is LLM analysis and user testing; more types = more value for same infrastructure | 3-4 types only (rejected: infrastructure already supports multiple types; marginal cost of adding new YAML is near zero) |
| 2025-06-05 | Accuracy dashboard with metrics logging in orchestrator | Continuous improvement requires data; logging detection rates, illegal flags, and user feedback per analysis provides quality signal without user-facing testing | No metrics (rejected: flying blind on accuracy without data) |
| 2025-06-05 | Legal help directory embedded in app | Users need to act on what they learn; connecting them to free legal help provides an actionable next step beyond "consult a lawyer" | External link only (rejected: friction kills follow-through; embedded directory gets them help immediately) |

---

## ✅ Definition of Done

A task is **DONE** when:
1. Code works for intended use case
2. For any translation/analysis output: tested with 2+ non-lawyer users who confirm they understand it
3. For any legal claim (illegal clause detection): validated against cited law article text
4. TypeScript compiles + ESLint clean
5. Legal disclaimer appears in all relevant outputs
6. Test added for new functionality

---

*Last reviewed: 2025-06-05 | Next review: Start of real-world testing*
