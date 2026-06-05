/**
 * Legal jargon detector — validates that LLM translations don't use
 * banned legal terms from the dictionary.
 */

import type { DictionaryEntry } from "@/types";

export interface JargonReport {
  clean: boolean;
  foundTerms: string[];
  warnings: string[];
}

export function detectLegalJargon(
  translation: string,
  dictionary: DictionaryEntry[]
): JargonReport {
  const foundTerms: string[] = [];
  const warnings: string[] = [];

  const normalizedLower = translation
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  for (const entry of dictionary) {
    const normalizedLegal = entry.legal
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (normalizedLegal.length >= 5 && normalizedLower.includes(normalizedLegal)) {
      foundTerms.push(entry.legal);
      warnings.push(
        `Legal term "${entry.legal}" found in translation. ` +
        `Should be replaced with: "${entry.plain}"`
      );
    }
  }

  return {
    clean: foundTerms.length === 0,
    foundTerms,
    warnings,
  };
}

const JARGON_PATTERNS = [
  { pattern: /pursuant to article/i, tip: "Explain the content instead of citing the article number" },
  { pattern: /in accordance with applicable law/i, tip: "State what the law actually requires" },
  { pattern: /Party (A|B) (has the right|is obligated|must|is responsible)/i, tip: "Use specific names (e.g., employer, landlord) instead of Party A/B" },
  { pattern: /shall not be deemed waived/i, tip: "Say it plainly: rights are preserved" },
  { pattern: /to the fullest extent permitted by law/i, tip: "Adds no value — remove it" },
  { pattern: /pursuant to/i, tip: "Say what follows from it, not 'pursuant to'" },
  { pattern: /appendix attached hereto/i, tip: "Explain what the appendix contains instead of just referencing it" },
];

export function detectJargonPatterns(translation: string): string[] {
  const warnings: string[] = [];
  for (const { pattern, tip } of JARGON_PATTERNS) {
    if (pattern.test(translation)) {
      warnings.push(tip);
    }
  }
  return warnings;
}

export function cleanTranslation(
  translation: string,
  dictionary: DictionaryEntry[]
): string {
  let cleaned = translation;

  for (const entry of dictionary) {
    const regex = new RegExp(entry.legal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    cleaned = cleaned.replace(regex, entry.plain);
  }

  cleaned = cleaned.replace(/Party A/gi, "the drafting party (e.g., employer/landlord)");
  cleaned = cleaned.replace(/Party B/gi, "you");

  return cleaned;
}
