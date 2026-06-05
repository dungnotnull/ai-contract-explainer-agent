import type {
  ContractReport,
  ContractClassification,
  Clause,
  TranslationResult,
  RiskFlag,
  RiskLevel,
} from "@/types";

const LEGAL_DISCLAIMER =
  `⚖️ IMPORTANT: This is an AI-generated explanation, not legal advice. ` +
  `AI can make mistakes. Before signing any important contract, please consult ` +
  `a qualified attorney. You can find free or low-cost legal help through your ` +
  `local bar association or legal aid organization.`;

const RISK_LABELS: Record<string, string> = {
  LABOR: "EMPLOYMENT CONTRACT",
  RENTAL: "RESIDENTIAL LEASE",
  LOAN: "LOAN AGREEMENT",
  SERVICE: "SERVICE AGREEMENT",
  FRANCHISE: "FRANCHISE AGREEMENT",
  INSURANCE: "INSURANCE POLICY",
  COMMERCIAL_LEASE: "COMMERCIAL LEASE",
  UNKNOWN: "CONTRACT",
};

function formatParties(classification: ContractClassification): string {
  return `${classification.parties.party_a.name} ↔ ${classification.parties.party_b.name}`;
}

function formatKeyNumbers(classification: ContractClassification): string[] {
  if (!classification.key_numbers.length) return ["No specific figures"];
  return classification.key_numbers.map(
    (n) => `${n.label}: ${n.value}${n.unit ? " " + n.unit : ""}`
  );
}

function computeOverallRisk(risks: RiskFlag[]): "HIGH" | "MEDIUM" | "LOW" | "FAIR" {
  const highCount = risks.filter((r) => r.risk_level === "HIGH").length;
  const mediumCount = risks.filter((r) => r.risk_level === "MEDIUM").length;

  if (highCount >= 2) return "HIGH";
  if (highCount === 1 || mediumCount >= 3) return "MEDIUM";
  if (mediumCount >= 1) return "LOW";
  return "FAIR";
}

function generateHeadline(
  classification: ContractClassification,
  overallRisk: string,
  risks: RiskFlag[]
): string {
  const typeLabel = RISK_LABELS[classification.type] || "CONTRACT";
  const highFlags = risks.filter((r) => r.risk_level === "HIGH");

  if (overallRisk === "HIGH") {
    return `⚠️ ${typeLabel} has ${highFlags.length} dangerous clauses — review carefully before signing`;
  }
  if (overallRisk === "MEDIUM") {
    return `${typeLabel} has some items worth noting`;
  }
  if (overallRisk === "LOW") {
    return `${typeLabel} looks fairly standard`;
  }
  return `✅ ${typeLabel} appears fair and beneficial`;
}

function generateChecklist(
  classification: ContractClassification,
  risks: RiskFlag[]
): {
  questions_to_ask: string[];
  items_to_negotiate: string[];
  items_to_verify: string[];
} {
  const questions: string[] = [];
  const negotiate: string[] = [];
  const verify: string[] = [];

  verify.push("Read the entire contract before signing");
  verify.push("Make sure your personal information (name, address, ID) is correct");

  switch (classification.type) {
    case "LABOR":
      verify.push("Confirm the salary matches what was discussed");
      verify.push("Verify probation period and probation pay");
      verify.push("Check termination notice requirements");
      if (risks.some((r) => r.risk_category === "FINANCIAL_PENALTY")) {
        negotiate.push("Ask to remove penalty clauses for early resignation");
        questions.push("Ask: What penalties apply if I leave early?");
      }
      if (risks.some((r) => r.risk_category === "RESTRICTIVE_COVENANT")) {
        questions.push("Ask: Can I work a second job or freelance on the side?");
        questions.push("Ask: After I leave, am I restricted from working in this industry?");
      }
      break;

    case "RENTAL":
      verify.push("Document the condition of the property before moving in — take photos");
      verify.push("Check what utilities are included in the rent");
      questions.push("Ask: What are the criteria for deposit deductions?");
      questions.push("Ask: How much notice do I need to give before moving out?");
      if (risks.some((r) => r.risk_category === "DEPOSIT_RISK")) {
        negotiate.push("Request clear, written criteria for deposit deductions");
        negotiate.push("Request a specific deadline for deposit return (e.g., 15 days after move-out)");
      }
      break;

    case "LOAN":
      verify.push("Calculate the total amount you'll pay (principal + interest + fees)");
      verify.push("Check whether interest is calculated on reducing balance or flat rate");
      questions.push("Ask: What is the total amount I'll pay over the life of this loan?");
      questions.push("Ask: Is there a penalty for paying off the loan early? How much?");
      if (risks.some((r) => r.risk_category === "AUTO_RENEWAL_TRAP")) {
        questions.push("Ask: Does the loan automatically renew? At what rate?");
      }
      break;
  }

  return { questions_to_ask: questions, items_to_negotiate: negotiate, items_to_verify: verify };
}

export function generateReport(
  classification: ContractClassification,
  clauses: Clause[],
  translations: TranslationResult[],
  risks: RiskFlag[]
): ContractReport {
  const overallRisk = computeOverallRisk(risks);
  const headline = generateHeadline(classification, overallRisk, risks);

  const highRisks = risks.filter((r) => r.risk_level === "HIGH");
  const mediumRisks = risks.filter((r) => r.risk_level === "MEDIUM");

  const riskList = [...highRisks, ...mediumRisks].map((r) => ({
    severity: r.risk_level as "HIGH" | "MEDIUM",
    title: r.risk_category,
    description: r.specific_harm,
    clause_reference: `Clause ${r.clause_id}`,
    is_illegal: r.is_potentially_illegal,
    law_reference: r.law_reference,
    negotiation_tip: r.negotiation_tip,
  }));

  const clauseReports = clauses.map((clause) => {
    const translation = translations.find((t) => t.clause_id === clause.id);
    const clauseRisks = risks.filter((r) => r.clause_id === clause.id);
    const maxRisk =
      clauseRisks.length > 0
        ? clauseRisks.sort((a, b) => {
            const order: Record<string, number> = {
              HIGH: 0,
              MEDIUM: 1,
              LOW: 2,
              BENEFICIAL: 3,
            };
            return (order[a.risk_level] || 99) - (order[b.risk_level] || 99);
          })[0]
        : null;

    return {
      id: clause.id,
      original_text: clause.text,
      plain_explanation: translation?.plain_explanation || "[Not yet translated]",
      means_for_you: translation?.means_for_you || "[Not yet analyzed]",
      risk_level: (maxRisk?.risk_level || translation?.risk_level || "LOW") as RiskLevel,
      risk_explanation: maxRisk?.specific_harm,
    };
  });

  const checklist = generateChecklist(classification, risks);

  return {
    summary: {
      contract_type: RISK_LABELS[classification.type] || "CONTRACT",
      parties: formatParties(classification),
      key_numbers: formatKeyNumbers(classification),
      overall_risk: overallRisk,
      headline,
    },
    clauses: clauseReports,
    risks: {
      count_high: highRisks.length,
      count_medium: mediumRisks.length,
      risk_list: riskList,
    },
    checklist,
    disclaimer: LEGAL_DISCLAIMER,
  };
}
