export type ContractType = 'LABOR' | 'RENTAL' | 'LOAN' | 'SERVICE' | 'FRANCHISE' | 'INSURANCE' | 'COMMERCIAL_LEASE' | 'UNKNOWN';

export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'BENEFICIAL';

export type RiskCategory =
  | 'FINANCIAL_PENALTY'
  | 'TERMINATION_RISK'
  | 'DEPOSIT_RISK'
  | 'RESTRICTIVE_COVENANT'
  | 'AUTO_RENEWAL_TRAP'
  | 'ONE_SIDED_RIGHTS'
  | 'HIDDEN_COSTS'
  | 'VAGUE_OBLIGATIONS'
  | 'DISPUTE_LIMITATION'
  | 'DATA_PRIVACY'
  | 'INTELLECTUAL_PROPERTY'
  | 'ILLEGAL_CLAUSE';

export interface Clause {
  id: number;
  article_number?: string;
  title?: string;
  text: string;
  sub_clauses?: string[];
}

export interface Party {
  name: string;
  role: string;
}

export interface KeyNumber {
  label: string;
  value: string;
  unit?: string;
}

export interface ContractClassification {
  type: ContractType;
  confidence: number;
  parties: { party_a: Party; party_b: Party };
  jurisdiction: 'VIETNAM' | 'FOREIGN' | 'MIXED';
  key_numbers: KeyNumber[];
  date_signed?: string;
  effective_date?: string;
  expiry_date?: string;
  total_pages?: number;
  pages_provided: number;
  is_complete: boolean;
}

export interface ExtractionResult {
  text: string;
  pageNumber: number;
  confidence: number;
}

export interface DictionaryEntry {
  legal: string;
  plain: string;
  domain: string[];
  example_usage?: string;
  warning?: string;
}

export interface LegalBaseline {
  contract_type: string;
  governing_law: string;
  effective_date: string;
  minimum_standards: Record<string, unknown>;
  illegal_clauses: BaselineClause[];
  commonly_unfair_not_illegal?: BaselineClause[];
}

export interface BaselineClause {
  description: string;
  law_article?: string;
  severity: string;
  note?: string;
  unless?: string;
}

export interface RiskPattern {
  id: string;
  trigger_phrase: string;
  default_risk: RiskLevel;
  quick_explanation: string;
  context_dependent: boolean;
}

export interface AnalysisContext {
  legalPlainDictionary: DictionaryEntry[];
  legalBaseline: LegalBaseline;
  riskPatterns: RiskPattern[];
  contractType: ContractType;
  parties: Party[];
  keyNumbers: KeyNumber[];
}

export interface TranslationResult {
  clause_id: number;
  plain_explanation: string;
  means_for_you: string;
  risk_level: RiskLevel;
  risk_detail?: string;
}

export interface RiskFlag {
  clause_id: number;
  risk_level: RiskLevel;
  risk_category: RiskCategory;
  is_potentially_illegal: boolean;
  law_reference?: string;
  specific_harm: string;
  example_scenario?: string;
  negotiation_tip?: string;
  comparison_to_law?: string;
}

export interface ContractReport {
  summary: {
    contract_type: string;
    parties: string;
    key_numbers: string[];
    overall_risk: 'HIGH' | 'MEDIUM' | 'LOW' | 'FAIR';
    headline: string;
  };
  clauses: {
    id: number;
    original_text: string;
    plain_explanation: string;
    means_for_you: string;
    risk_level: RiskLevel;
    risk_explanation?: string;
  }[];
  risks: {
    count_high: number;
    count_medium: number;
    risk_list: {
      severity: 'HIGH' | 'MEDIUM';
      title: string;
      description: string;
      clause_reference: string;
      is_illegal: boolean;
      law_reference?: string;
      negotiation_tip?: string;
    }[];
  };
  checklist: {
    questions_to_ask: string[];
    items_to_negotiate: string[];
    items_to_verify: string[];
  };
  disclaimer: string;
}
