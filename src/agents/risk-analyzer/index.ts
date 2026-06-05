import type { AnalysisContext, Clause, RiskFlag, RiskLevel, RiskCategory } from "@/types";

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function detectRiskPatternsQuick(
  clauseText: string,
  context: AnalysisContext
): {
  patternId: string;
  defaultRisk: RiskLevel;
  quickExplanation: string;
  contextDependent: boolean;
}[] {
  const normalizedClause = normalizeText(clauseText);
  const results: {
    patternId: string;
    defaultRisk: RiskLevel;
    quickExplanation: string;
    contextDependent: boolean;
  }[] = [];

  for (const pattern of context.riskPatterns) {
    const normalizedPattern = normalizeText(pattern.trigger_phrase);
    if (normalizedClause.includes(normalizedPattern)) {
      results.push({
        patternId: pattern.id,
        defaultRisk: pattern.default_risk,
        quickExplanation: pattern.quick_explanation,
        contextDependent: pattern.context_dependent,
      });
    }
  }

  return results;
}

function inferCategoryFromPattern(patternId: string): RiskCategory {
  if (patternId.includes("fine") || patternId.includes("penalty")) return "FINANCIAL_PENALTY";
  if (patternId.includes("termination") || patternId.includes("eviction") || patternId.includes("quit")) return "TERMINATION_RISK";
  if (patternId.includes("deposit")) return "DEPOSIT_RISK";
  if (patternId.includes("non_compete") || patternId.includes("restrict")) return "RESTRICTIVE_COVENANT";
  if (patternId.includes("renewal")) return "AUTO_RENEWAL_TRAP";
  if (patternId.includes("asymmetric") || patternId.includes("unilateral") || patternId.includes("one_sided")) return "ONE_SIDED_RIGHTS";
  if (patternId.includes("fee") || patternId.includes("insurance") || patternId.includes("cost")) return "HIDDEN_COSTS";
  if (patternId.includes("vague")) return "VAGUE_OBLIGATIONS";
  if (patternId.includes("interest") || patternId.includes("rate")) return "FINANCIAL_PENALTY";
  if (patternId.includes("illegal")) return "ILLEGAL_CLAUSE";
  return "VAGUE_OBLIGATIONS";
}

export async function analyzeRisks(
  clause: Clause,
  context: AnalysisContext
): Promise<RiskFlag[]> {
  const quickHits = detectRiskPatternsQuick(clause.text, context);

  const contextDependentHits = quickHits.filter((h) => h.contextDependent);
  const simpleHits = quickHits.filter((h) => !h.contextDependent);

  const flags: RiskFlag[] = [
    ...simpleHits.map((h) => ({
      clause_id: clause.id,
      risk_level: h.defaultRisk,
      risk_category: inferCategoryFromPattern(h.patternId),
      is_potentially_illegal: h.quickExplanation.toLowerCase().includes("illegal"),
      specific_harm: h.quickExplanation,
    })),
  ];

  if (contextDependentHits.length > 0) {
    try {
      const { loadPrompt } = await import("@/lib/context-loader");
      const { llmCall } = await import("@/tools/llm-client");

      const promptTemplate = loadPrompt("risk-analysis-prompt");
      const prompt = promptTemplate
        .replace("{baselineContext}", JSON.stringify(context.legalBaseline.illegal_clauses))
        .replace("{riskPatterns}", contextDependentHits.map((h) => h.quickExplanation).join("\n"))
        .replace("{clauseText}", clause.text)
        .replace("{contractType}", context.contractType);

      const response = await llmCall(prompt, {
        systemPrompt:
          "You are reviewing contract clauses for legal risks. Output only valid JSON.",
        temperature: 0.1,
        maxTokens: 512,
      });

      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const riskMap: Record<string, RiskLevel> = {
          HIGH: "HIGH",
          MEDIUM: "MEDIUM",
          LOW: "LOW",
          BENEFICIAL: "BENEFICIAL",
        };
        flags.push({
          clause_id: clause.id,
          risk_level: riskMap[parsed.risk_level] || "MEDIUM",
          risk_category: "ILLEGAL_CLAUSE",
          is_potentially_illegal: parsed.is_potentially_illegal || false,
          law_reference: parsed.law_violated || undefined,
          specific_harm: parsed.specific_risk || contextDependentHits[0].quickExplanation,
          negotiation_tip: parsed.negotiation_tip,
        });
      }
    } catch (err) {
      console.warn(
        `Deep risk analysis skipped for clause ${clause.id}:`,
        err instanceof Error ? err.message : err
      );

      for (const h of contextDependentHits) {
        flags.push({
          clause_id: clause.id,
          risk_level: h.defaultRisk,
          risk_category: inferCategoryFromPattern(h.patternId),
          is_potentially_illegal: h.quickExplanation.toLowerCase().includes("illegal"),
          specific_harm: h.quickExplanation,
        });
      }
    }
  }

  return flags;
}

export async function analyzeAllRisks(
  clauses: Clause[],
  context: AnalysisContext
): Promise<RiskFlag[]> {
  const allFlags = await Promise.all(clauses.map((clause) => analyzeRisks(clause, context)));
  return allFlags.flat();
}
