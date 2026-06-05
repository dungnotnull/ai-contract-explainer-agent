/**
 * Main orchestrator — the central pipeline that ties all agents together.
 *
 * Usage: ts-node -r tsconfig-paths/register src/agents/orchestrator.ts --file <path-to-contract>
 */

import type { ContractReport } from "@/types";
import { buildAnalysisContext } from "@/lib/context-loader";
import { processDocument, combinePageTexts } from "@/agents/document-processor";
import { classifyContract } from "@/agents/contract-classifier";
import { extractClauses } from "@/agents/clause-extractor";
import { translateAllClauses } from "@/agents/plain-language-translator";
import { analyzeAllRisks } from "@/agents/risk-analyzer";
import { generateReport } from "@/agents/report-generator";
import { validateNumberPreservation } from "@/tools/number-validator";
import { detectLegalJargon, detectJargonPatterns, cleanTranslation } from "@/tools/jargon-detector";

export async function analyzeContract(
  filePath: string
): Promise<ContractReport & { quality: QualityReport }> {
  console.log(`[ORCHESTRATOR] Starting analysis: ${filePath}`);

  // Step 1: Extract text from document
  console.log("[1/6] Extracting text from document...");
  const docResult = await processDocument(filePath);
  const combinedText = combinePageTexts(docResult.pages);
  console.log(
    `       Extracted ${docResult.pages.length} page(s), ${combinedText.length} characters`
  );

  if (docResult.photoQualityIssues.length > 0) {
    console.log(`       ⚠️ Quality issues: ${docResult.photoQualityIssues.length}`);
  }

  // Step 2: Classify contract
  console.log("[2/6] Classifying contract...");
  const classification = await classifyContract(combinedText);
  console.log(
    `       Type: ${classification.type} (confidence: ${classification.confidence})`
  );
  console.log(
    `       Parties: ${classification.parties.party_a.name} ↔ ${classification.parties.party_b.name}`
  );

  // Step 3: Load analysis context
  console.log("[3/6] Loading analysis context...");
  const context = buildAnalysisContext(
    classification.type,
    [classification.parties.party_a, classification.parties.party_b],
    classification.key_numbers
  );
  console.log(`       Dictionary: ${context.legalPlainDictionary.length} entries`);
  console.log(`       Risk patterns: ${context.riskPatterns.length} patterns`);

  // Step 4: Extract clauses
  console.log("[4/6] Extracting clauses...");
  const clauses = extractClauses(combinedText);
  console.log(`       Found ${clauses.length} clauses`);

  // Step 5: Parallel analysis
  console.log("[5/6] Analyzing clauses...");
  const [translations, risks] = await Promise.all([
    translateAllClauses(clauses, context),
    analyzeAllRisks(clauses, context),
  ]);

  const qualityReport = runQualityChecks(clauses, translations, context);

  console.log(`       Translated ${translations.length} clauses`);
  const highRisks = risks.filter((r) => r.risk_level === "HIGH").length;
  const mediumRisks = risks.filter((r) => r.risk_level === "MEDIUM").length;
  console.log(`       Risk flags: ${highRisks} HIGH, ${mediumRisks} MEDIUM`);

  // Step 6: Generate report
  console.log("[6/6] Generating report...");
  const report = generateReport(classification, clauses, translations, risks);
  console.log(`       Overall risk: ${report.summary.overall_risk}`);

  console.log("[ORCHESTRATOR] Analysis complete.");

  // Log accuracy metrics
  try {
    const { logAnalysis } = await import("@/tools/accuracy-dashboard");
    logAnalysis({
      contractType: classification.type,
      clausesAnalyzed: clauses.length,
      risksDetected: {
        high: risks.filter((r) => r.risk_level === "HIGH").length,
        medium: risks.filter((r) => r.risk_level === "MEDIUM").length,
        low: risks.filter(
          (r) => r.risk_level === "LOW" || r.risk_level === "BENEFICIAL"
        ).length,
      },
      illegalFlags: risks.filter((r) => r.is_potentially_illegal).length,
      lawReferencesCited: risks.filter((r) => r.law_reference).length,
    });
  } catch {
    // Metrics logging is non-critical
  }

  return { ...report, quality: qualityReport };
}

interface QualityReport {
  numberValidation: {
    clausesChecked: number;
    clausesWithMissingNumbers: number;
    details: string[];
  };
  jargonCheck: {
    clausesChecked: number;
    clausesWithJargon: number;
    details: string[];
  };
  photoIssues: string[];
  isPartialDocument: boolean;
}

function runQualityChecks(
  clauses: { id: number; text: string }[],
  translations: { clause_id: number; plain_explanation: string }[],
  context: import("@/types").AnalysisContext
): QualityReport {
  const numberDetails: string[] = [];
  const jargonDetails: string[] = [];
  let clausesWithMissingNumbers = 0;
  let clausesWithJargon = 0;

  for (const translation of translations) {
    const original = clauses.find((c) => c.id === translation.clause_id);

    if (original && !translation.plain_explanation.startsWith("[MOCK")) {
      const numResult = validateNumberPreservation(
        original.text,
        translation.plain_explanation
      );
      if (!numResult.valid) {
        clausesWithMissingNumbers++;
        numberDetails.push(
          `Clause ${translation.clause_id}: ${numResult.warnings.join("; ")}`
        );
      }
    }

    if (!translation.plain_explanation.startsWith("[MOCK")) {
      const jargonReport = detectLegalJargon(
        translation.plain_explanation,
        context.legalPlainDictionary
      );
      const patternWarnings = detectJargonPatterns(translation.plain_explanation);

      if (!jargonReport.clean || patternWarnings.length > 0) {
        clausesWithJargon++;
        jargonDetails.push(
          `Clause ${translation.clause_id}: ${[...jargonReport.warnings, ...patternWarnings].join("; ")}`
        );

        const cleaned = cleanTranslation(
          translation.plain_explanation,
          context.legalPlainDictionary
        );
        translation.plain_explanation = cleaned;
      }
    }
  }

  return {
    numberValidation: {
      clausesChecked: translations.length,
      clausesWithMissingNumbers,
      details: numberDetails,
    },
    jargonCheck: {
      clausesChecked: translations.length,
      clausesWithJargon,
      details: jargonDetails,
    },
    photoIssues: [],
    isPartialDocument: false,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const fileArgIdx = args.findIndex((a) => a === "--file" || a === "-f");

  if (fileArgIdx === -1 || !args[fileArgIdx + 1]) {
    console.log("Usage: ts-node orchestrator.ts --file <path-to-contract>");
    console.log("Example: ts-node orchestrator.ts --file ./sample-contract.pdf");
    process.exit(1);
  }

  const filePath = args[fileArgIdx + 1];

  analyzeContract(filePath)
    .then((result) => {
      const { quality, ...report } = result;
      console.log("\n" + "=".repeat(60));
      console.log("CONTRACT ANALYSIS REPORT");
      console.log("=".repeat(60));
      console.log(JSON.stringify(report, null, 2));
      console.log("\nQUALITY REPORT");
      console.log(JSON.stringify(quality, null, 2));
    })
    .catch((err) => {
      console.error("Analysis failed:", err instanceof Error ? err.message : err);
      process.exit(1);
    });
}
