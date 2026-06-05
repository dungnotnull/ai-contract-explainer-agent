import * as fs from "fs";
import * as path from "path";
import * as yaml from "js-yaml";
import type {
  AnalysisContext,
  ContractType,
  DictionaryEntry,
  LegalBaseline,
  RiskPattern,
  Party,
  KeyNumber,
} from "@/types";

const CONTEXT_DIR = path.resolve(__dirname, "../context");
const BASELINES_DIR = path.join(CONTEXT_DIR, "contract-benchmarks");
const PATTERNS_DIR = path.join(CONTEXT_DIR, "risk-patterns");

export function loadDictionary(): DictionaryEntry[] {
  const dictPath = path.join(CONTEXT_DIR, "legal-plain-dictionary.yaml");
  if (!fs.existsSync(dictPath)) {
    console.warn(`Dictionary not found at ${dictPath}`);
    return [];
  }
  const raw = fs.readFileSync(dictPath, "utf-8");
  const data = yaml.load(raw) as { entries: DictionaryEntry[] };
  return data.entries || [];
}

export function loadBaseline(contractType: ContractType): LegalBaseline | null {
  const baselineMap: Record<string, string> = {
    LABOR: "labor-contract-vn.yaml",
    RENTAL: "rental-contract-vn.yaml",
    LOAN: "loan-contract-vn.yaml",
    SERVICE: "service-contract-vn.yaml",
    FRANCHISE: "franchise-contract-vn.yaml",
    INSURANCE: "insurance-contract-vn.yaml",
    COMMERCIAL_LEASE: "commercial-lease-contract-vn.yaml",
  };

  const filename = baselineMap[contractType];
  if (!filename) return null;

  const filePath = path.join(BASELINES_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`Baseline not found for ${contractType} at ${filePath}`);
    return null;
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  return yaml.load(raw) as LegalBaseline;
}

export function loadRiskPatterns(contractType: ContractType): RiskPattern[] {
  const patternMap: Record<string, string> = {
    LABOR: "unfair-labor-clauses.yaml",
    RENTAL: "predatory-rental-clauses.yaml",
    LOAN: "loan-trap-clauses.yaml",
    FRANCHISE: "franchise-risk-clauses.yaml",
    INSURANCE: "insurance-risk-clauses.yaml",
    COMMERCIAL_LEASE: "commercial-lease-risk-clauses.yaml",
  };

  const filename = patternMap[contractType];
  if (!filename) return [];

  const filePath = path.join(PATTERNS_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`Risk patterns not found at ${filePath}`);
    return [];
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const data = yaml.load(raw) as { patterns: RiskPattern[] };
  return data.patterns || [];
}

export function loadPrompt(promptName: string): string {
  const promptPath = path.resolve(__dirname, "../prompts", `${promptName}.md`);
  if (!fs.existsSync(promptPath)) {
    console.warn(`Prompt not found: ${promptPath}`);
    return "";
  }
  return fs.readFileSync(promptPath, "utf-8");
}

export function buildAnalysisContext(
  contractType: ContractType,
  parties: Party[],
  keyNumbers: KeyNumber[]
): AnalysisContext {
  const dictionary = loadDictionary();
  const baseline = loadBaseline(contractType);
  const riskPatterns = loadRiskPatterns(contractType);

  if (!baseline) {
    console.warn(`No legal baseline available for ${contractType}. Analysis may be incomplete.`);
  }

  return {
    legalPlainDictionary: dictionary,
    legalBaseline: baseline || {
      contract_type: contractType,
      governing_law: "Unknown",
      effective_date: "Unknown",
      minimum_standards: {},
      illegal_clauses: [],
    },
    riskPatterns,
    contractType,
    parties,
    keyNumbers,
  };
}
