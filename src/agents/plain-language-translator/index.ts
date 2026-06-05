import type { AnalysisContext, Clause, TranslationResult } from "@/types";
import { loadPrompt } from "@/lib/context-loader";

function formatDictionaryContext(context: AnalysisContext): string {
  return context.legalPlainDictionary
    .slice(0, 20)
    .map((e) => `• "${e.legal}" → say "${e.plain}"`)
    .join("\n");
}

function formatBaselineContext(context: AnalysisContext): string {
  if (!context.legalBaseline.illegal_clauses.length) return "No specific benchmarks available.";

  const parts: string[] = [];
  parts.push(`Governing law: ${context.legalBaseline.governing_law}`);

  for (const clause of context.legalBaseline.illegal_clauses) {
    parts.push(`- ${clause.description} (${clause.law_article || "no specific statute"})`);
  }

  if (context.legalBaseline.commonly_unfair_not_illegal) {
    for (const clause of context.legalBaseline.commonly_unfair_not_illegal) {
      parts.push(`- [Unfair but legal] ${clause.description}`);
    }
  }

  return parts.join("\n");
}

function formatKeyNumbers(context: AnalysisContext): string {
  if (!context.keyNumbers.length) return "No key numbers extracted.";
  return context.keyNumbers
    .map((n) => `• ${n.label}: ${n.value}${n.unit ? " " + n.unit : ""}`)
    .join("\n");
}

export async function translateClause(
  clause: Clause,
  context: AnalysisContext
): Promise<TranslationResult> {
  const dictContext = formatDictionaryContext(context);
  const baselineContext = formatBaselineContext(context);
  const keyNumbers = formatKeyNumbers(context);

  const promptTemplate = loadPrompt("translation-prompt");
  const prompt = promptTemplate
    .replace("{dictionaryContext}", dictContext)
    .replace("{baselineContext}", baselineContext)
    .replace("{keyNumbers}", keyNumbers)
    .replace("{clauseText}", clause.text);

  try {
    const { llmCall } = await import("@/tools/llm-client");
    const response = await llmCall(prompt, {
      systemPrompt:
        "You are a trusted friend helping someone understand a legal contract in plain everyday language. You are NOT a lawyer — you explain what the words say, not what to do about it.",
      temperature: 0.1,
      maxTokens: 512,
    });

    return parseTranslationResponse(response, clause.id);
  } catch (err) {
    console.warn(
      `LLM translation skipped for clause ${clause.id}:`,
      err instanceof Error ? err.message : err
    );
    return mockTranslation(clause);
  }
}

function parseTranslationResponse(response: string, clauseId: number): TranslationResult {
  const plainMatch = response.match(
    /📌\s*What this clause says[:\s]*\n([\s\S]*?)(?=💼|🎯|$)/
  );
  const meansMatch = response.match(
    /💼\s*What this means for YOU[:\s]*\n([\s\S]*?)(?=🎯|$)/
  );
  const riskMatch = response.match(/🎯\s*Risk level[:\s]*\n?([^\n]+)/);
  const detailMatch = response.match(/Specifically[:\s]*\n?([^\n]+)/);

  const riskMap: Record<string, "HIGH" | "MEDIUM" | "LOW" | "BENEFICIAL"> = {
    "🔴": "HIGH",
    "🟠": "MEDIUM",
    "🟡": "LOW",
    "🟢": "BENEFICIAL",
    "high risk": "HIGH",
    "needs attention": "MEDIUM",
    normal: "LOW",
    "beneficial for you": "BENEFICIAL",
  };

  let riskLevel: TranslationResult["risk_level"] = "LOW";
  if (riskMatch) {
    const raw = riskMatch[1].toLowerCase().trim();
    for (const [key, value] of Object.entries(riskMap)) {
      if (raw.includes(key)) {
        riskLevel = value;
        break;
      }
    }
    if (raw.includes("high")) riskLevel = "HIGH";
    if (raw.includes("medium") || raw.includes("attention")) riskLevel = "MEDIUM";
  }

  return {
    clause_id: clauseId,
    plain_explanation: (plainMatch?.[1] || "[MOCK TRANSLATION]").trim(),
    means_for_you: (meansMatch?.[1] || "[MOCK TRANSLATION]").trim(),
    risk_level: riskLevel,
    risk_detail: detailMatch?.[1]?.trim(),
  };
}

function mockTranslation(clause: Clause): TranslationResult {
  return {
    clause_id: clause.id,
    plain_explanation: `[MOCK TRANSLATION] ${clause.text.slice(0, 100)}...`,
    means_for_you: "[MOCK TRANSLATION] You should read this clause carefully.",
    risk_level: "LOW",
    risk_detail: "Full analysis requires AI — this is a placeholder.",
  };
}

export async function translateAllClauses(
  clauses: Clause[],
  context: AnalysisContext
): Promise<TranslationResult[]> {
  return Promise.all(clauses.map((clause) => translateClause(clause, context)));
}
