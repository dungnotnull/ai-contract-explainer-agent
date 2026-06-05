/**
 * Number preservation validator — ensures LLM translations don't alter
 * monetary amounts, dates, or percentages from the original clause.
 */

interface NumberFingerprint {
  amounts: string[];
  dates: string[];
  percentages: string[];
  durations: string[];
}

export function buildNumberFingerprint(text: string): NumberFingerprint {
  const amounts: string[] = [];
  const dates: string[] = [];
  const percentages: string[] = [];
  const durations: string[] = [];

  const amountPattern = /(\d[\d,.]*\s*(?:dollars|usd|eur|gbp|\$|€|£))/gi;
  for (const match of text.matchAll(amountPattern)) {
    amounts.push(match[1].toLowerCase());
  }

  const datePattern = /(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{4})/g;
  for (const match of text.matchAll(datePattern)) {
    dates.push(match[1]);
  }

  const pctPattern = /(\d+[.,]?\d*\s*%)/g;
  for (const match of text.matchAll(pctPattern)) {
    percentages.push(match[1].replace(/\s+/g, "").toLowerCase());
  }

  const durationPattern = /(\d+\s*(?:days|months|years|weeks|hours))/gi;
  for (const match of text.matchAll(durationPattern)) {
    durations.push(match[1].toLowerCase());
  }

  return { amounts, dates, percentages, durations };
}

export interface ValidationResult {
  valid: boolean;
  missingNumbers: string[];
  warnings: string[];
}

export function validateNumberPreservation(
  originalText: string,
  translatedText: string
): ValidationResult {
  const original = buildNumberFingerprint(originalText);
  const translated = buildNumberFingerprint(translatedText);
  const missing: string[] = [];
  const warnings: string[] = [];

  for (const key of ["amounts", "dates", "percentages", "durations"] as const) {
    const originalSet = original[key];
    const translatedSet = translated[key];

    for (const num of originalSet) {
      const found = translatedSet.some((t) => {
        const normalized = num.replace(/[\s.]/g, "");
        const tNormalized = t.replace(/[\s.]/g, "");
        return normalized === tNormalized;
      });

      if (!found) {
        const normalizedNum = num.replace(/[\s.]/g, "");
        const normalizedTrans = translatedText.replace(/[\s.]/g, "");
        if (!normalizedTrans.includes(normalizedNum)) {
          missing.push(num);
        }
      }
    }
  }

  if (missing.length > 0) {
    warnings.push(
      `Warning: ${missing.length} numbers from the original clause may be missing from the translation: ${missing.join(", ")}`
    );
  }

  return {
    valid: missing.length === 0,
    missingNumbers: missing,
    warnings,
  };
}
