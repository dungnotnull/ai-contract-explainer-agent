import type { ContractClassification, ContractType, Party, KeyNumber } from "@/types";
import { loadPrompt } from "@/lib/context-loader";

const TYPE_KEYWORDS: Record<string, ContractType> = {
  "employment contract": "LABOR",
  "employment agreement": "LABOR",
  "lease agreement": "RENTAL",
  "residential lease": "RENTAL",
  "commercial lease": "COMMERCIAL_LEASE",
  "loan agreement": "LOAN",
  "credit agreement": "LOAN",
  "service agreement": "SERVICE",
  "franchise agreement": "FRANCHISE",
  "franchise disclosure": "FRANCHISE",
  "insurance policy": "INSURANCE",
  "life insurance": "INSURANCE",
  "health insurance": "INSURANCE",
};

function detectTypeViaKeywords(text: string): { type: ContractType; confidence: number } {
  const lowerText = text.toLowerCase();
  for (const [keyword, type] of Object.entries(TYPE_KEYWORDS)) {
    if (lowerText.includes(keyword)) {
      return { type, confidence: 0.85 };
    }
  }
  return { type: "UNKNOWN", confidence: 0.3 };
}

function extractPartiesViaRegex(text: string): { party_a: Party; party_b: Party } {
  const lines = text.split("\n");
  let partyA: Party = { name: "Party A", role: "Party A" };
  let partyB: Party = { name: "Party B", role: "Party B" };

  for (const line of lines) {
    const matchA = line.match(/Party A[:\s]+(?:is\s+)?(.+?)(?:,|$|\(|address)/i);
    const matchB = line.match(/Party B[:\s]+(?:is\s+)?(.+?)(?:,|$|\(|address)/i);

    if (matchA && matchA[1].trim().length > 2) {
      partyA = { name: matchA[1].trim(), role: "Party A" };
    }
    if (matchB && matchB[1].trim().length > 2) {
      partyB = { name: matchB[1].trim(), role: "Party B" };
    }
  }

  return { party_a: partyA, party_b: partyB };
}

function extractKeyNumbersViaRegex(text: string): KeyNumber[] {
  const numbers: KeyNumber[] = [];

  const patterns = [
    { regex: /salary[^:]*?(\d[\d,.]*)\s*(dollars|usd|\$)/i, label: "Salary" },
    { regex: /rent[^:]*?(\d[\d,.]*)\s*(dollars|usd|\$)/i, label: "Rent" },
    { regex: /loan[^:]*?(\d[\d,.]*)\s*(dollars|usd|\$)/i, label: "Loan Amount" },
    { regex: /term[^:]*?(\d{1,2})\s*(months|years)/i, label: "Term" },
    { regex: /interest\s*rate[:\s]+(\d+[.,]?\d*)\s*%/i, label: "Interest Rate" },
  ];

  for (const { regex, label } of patterns) {
    const match = text.match(regex);
    if (match) {
      numbers.push({ label, value: match[1], unit: match[2] || undefined });
    }
  }

  return numbers;
}

function detectKeyDates(text: string): {
  dateSigned?: string;
  effectiveDate?: string;
  expiryDate?: string;
} {
  const result: {
    dateSigned?: string;
    effectiveDate?: string;
    expiryDate?: string;
  } = {};

  const datePattern = /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/g;

  const lines = text.split("\n");
  for (const line of lines) {
    const lineMatch = line.match(datePattern);
    if (lineMatch) {
      const dateStr = lineMatch[0];
      const [d, m, y] = dateStr.split(/[\/\-.]/);
      const iso = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;

      if (/signed|dated/i.test(line)) result.dateSigned = iso;
      else if (/effective/i.test(line)) result.effectiveDate = iso;
      else if (/expir|terminat/i.test(line)) result.expiryDate = iso;
    }
  }

  return result;
}

export async function classifyContract(rawText: string): Promise<ContractClassification> {
  const { type, confidence } = detectTypeViaKeywords(rawText);
  const { party_a, party_b } = extractPartiesViaRegex(rawText);
  const keyNumbers = extractKeyNumbersViaRegex(rawText);
  const dates = detectKeyDates(rawText);
  const lineCount = rawText.split("\n").length;
  const estimatedPages = Math.max(1, Math.ceil(lineCount / 40));

  const classification: ContractClassification = {
    type,
    confidence: Math.round(confidence * 100) / 100,
    parties: { party_a, party_b },
    jurisdiction: "VIETNAM",
    key_numbers: keyNumbers,
    ...dates,
    total_pages: estimatedPages,
    pages_provided: 1,
    is_complete: estimatedPages <= 1,
  };

  try {
    const prompt = loadPrompt("classification-prompt").replace(
      "{contractText}",
      rawText.slice(0, 4000)
    );
    const { llmCall } = await import("@/tools/llm-client");
    const response = await llmCall(prompt, {
      systemPrompt: "You are a contract document classifier. Output only valid JSON.",
      temperature: 0.1,
      maxTokens: 1024,
    });

    const jsonMatch =
      response.match(/```json\s*([\s\S]*?)\s*```/) || response.match(/(\{[\s\S]*\})/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[1]);
      return {
        type: parsed.type || classification.type,
        confidence: parsed.confidence
          ? Math.min(1, Math.max(0, parsed.confidence))
          : classification.confidence,
        parties: {
          party_a: parsed.party_a || classification.parties.party_a,
          party_b: parsed.party_b || classification.parties.party_b,
        },
        jurisdiction: parsed.jurisdiction || classification.jurisdiction,
        key_numbers: parsed.key_numbers || classification.key_numbers,
        date_signed: parsed.date_signed || classification.date_signed,
        effective_date: parsed.effective_date || classification.effective_date,
        expiry_date: parsed.expiry_date || classification.expiry_date,
        total_pages: parsed.total_pages || classification.total_pages,
        pages_provided: classification.pages_provided,
        is_complete: parsed.is_complete ?? classification.is_complete,
      };
    }
  } catch (err) {
    console.warn(
      "LLM classification skipped:",
      err instanceof Error ? err.message : err
    );
  }

  return classification;
}
