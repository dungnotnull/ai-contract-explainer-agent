import { useRouter } from "next/router";
import { useState } from "react";
import Head from "next/head";
import type { ContractReport } from "@/types";
import type { LegalHelpEntry } from "@/lib/legal-help-directory";

export default function Report() {
  const router = useRouter();
  const { data } = router.query;

  const [qaQuestion, setQaQuestion] = useState("");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaAnswer, setQaAnswer] = useState<string | null>(null);
  const [shared, setShared] = useState<string | null>(null);

  if (!data || typeof data !== "string") {
    return (
      <main style={styles.main}>
        <div style={styles.container}>
          <p>No report data found.</p>
          <button style={styles.backButton} onClick={() => router.push("/")}>← Back</button>
        </div>
      </main>
    );
  }

  let report: ContractReport;
  try { report = JSON.parse(data); } catch {
    return (
      <main style={styles.main}>
        <div style={styles.container}>
          <p>Invalid report data.</p>
          <button style={styles.backButton} onClick={() => router.push("/")}>← Back</button>
        </div>
      </main>
    );
  }

  const riskColorMap: Record<string, string> = {
    HIGH: "#dc2626", MEDIUM: "#d97706", LOW: "#eab308", BENEFICIAL: "#22c55e", FAIR: "#22c55e",
  };
  const riskEmojiMap: Record<string, string> = {
    HIGH: "🔴", MEDIUM: "🟠", LOW: "🟡", BENEFICIAL: "🟢",
  };

  const handleShare = async () => {
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report }),
      });
      const json = await res.json();
      setShared(json.shareUrl || "Could not create share link.");
    } catch {
      setShared("Could not create share link. Please try again.");
    }
  };

  const handleQa = async () => {
    if (!qaQuestion.trim()) return;
    setQaLoading(true);
    setQaAnswer(null);
    try {
      const res = await fetch("/api/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clause: "", question: qaQuestion, contractType: report.summary.contract_type }),
      });
      const json = await res.json();
      setQaAnswer(json.answer);
    } catch {
      setQaAnswer("Sorry, could not connect to answer your question.");
    } finally { setQaLoading(false); }
  };

  return (
    <>
      <Head>
        <title>{report.summary.headline}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      </Head>
      <main style={styles.main}>
        <div style={styles.container}>
          {/* Summary */}
          <div style={{ ...styles.card, borderLeft: `4px solid ${riskColorMap[report.summary.overall_risk]}` }}>
            <div style={styles.summaryHeader}>
              <span style={styles.contractType}>{report.summary.contract_type}</span>
              <span style={{ ...styles.riskBadge, backgroundColor: riskColorMap[report.summary.overall_risk] }}>
                {report.summary.overall_risk === "HIGH" ? "🔴 HIGH RISK"
                  : report.summary.overall_risk === "MEDIUM" ? "🟠 NEEDS ATTENTION"
                  : report.summary.overall_risk === "LOW" ? "🟡 STANDARD"
                  : "🟢 FAIR"}
              </span>
            </div>
            <p style={styles.parties}>{report.summary.parties}</p>
            <div style={styles.keyNumbers}>
              {report.summary.key_numbers.map((n, i) => (
                <span key={i} style={styles.keyNumber}>{n}</span>
              ))}
            </div>
            <p style={styles.headline}>{report.summary.headline}</p>
            <div style={styles.actionRow}>
              <button style={styles.actionButton} onClick={handleShare}>📤 Share Report</button>
              {shared && (
                <div style={{ ...styles.shareResult, color: shared.startsWith("/") ? "#22c55e" : "#dc2626" }}>
                  {shared.startsWith("/") ? `Link: ${shared} (expires in 24h)` : shared}
                </div>
              )}
            </div>
          </div>

          {/* Top Risks */}
          {report.risks.risk_list.length > 0 && (
            <div style={styles.card}>
              <h2 style={styles.sectionTitle}>⚠️ What You Need to Know</h2>
              {report.risks.risk_list.map((risk, i) => (
                <div key={i} style={styles.riskItem}>
                  <span style={styles.riskTitle}>{riskEmojiMap[risk.severity]} {risk.clause_reference}: {risk.title}</span>
                  <p style={styles.riskDescription}>{risk.description}</p>
                  {risk.is_illegal && risk.law_reference && <p style={styles.illegalTag}>⚖️ {risk.law_reference}</p>}
                  {risk.negotiation_tip && <p style={styles.negotiationTip}>💡 {risk.negotiation_tip}</p>}
                </div>
              ))}
            </div>
          )}

          {/* Clause-by-Clause */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>📋 Clause by Clause</h2>
            {report.clauses.map((clause) => (
              <details key={clause.id} style={styles.clauseDetail}>
                <summary style={styles.clauseSummary}>
                  <span style={{ color: riskColorMap[clause.risk_level] }}>{riskEmojiMap[clause.risk_level]}</span>
                  <span style={styles.clauseTitle}>{clause.plain_explanation.slice(0, 100)}{clause.plain_explanation.length > 100 ? "..." : ""}</span>
                </summary>
                <div style={styles.clauseContent}>
                  <div style={styles.clauseSection}><strong>📌 What this says:</strong><p>{clause.plain_explanation}</p></div>
                  <div style={styles.clauseSection}><strong>💼 For YOU:</strong><p>{clause.means_for_you}</p></div>
                  {clause.risk_explanation && (
                    <div style={{ ...styles.clauseSection, color: riskColorMap[clause.risk_level] }}>
                      <strong>⚠️ Risk:</strong><p>{clause.risk_explanation}</p>
                    </div>
                  )}
                  <details style={styles.originalText}>
                    <summary style={{ cursor: "pointer", fontSize: "13px", color: "#888" }}>View original text</summary>
                    <pre style={styles.originalPre}>{clause.original_text}</pre>
                  </details>
                </div>
              </details>
            ))}
          </div>

          {/* Q&A */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>❓ Ask a Question</h2>
            <p style={{ fontSize: "14px", color: "#666", marginBottom: "12px" }}>Have a question about a clause?</p>
            <textarea style={styles.qaTextarea} value={qaQuestion} onChange={(e) => setQaQuestion(e.target.value)} placeholder='E.g., "What does this clause mean I have to do?" or "What can I negotiate?"' rows={3} />
            <button style={{ ...styles.qaSubmit, ...(!qaQuestion.trim() || qaLoading ? styles.qaSubmitDisabled : {}) }} onClick={handleQa} disabled={!qaQuestion.trim() || qaLoading}>
              {qaLoading ? "⏳ Answering..." : "💬 Ask"}
            </button>
            {qaAnswer && <div style={styles.qaAnswer}><p style={{ margin: 0, fontSize: "14px", lineHeight: "1.6" }}>{qaAnswer}</p></div>}
          </div>

          {/* Checklist */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>✅ Before You Sign</h2>
            {report.checklist.items_to_verify.length > 0 && (
              <div style={styles.checklistSection}><h3 style={styles.checklistHeader}>Verify:</h3><ul style={styles.checklistUl}>{report.checklist.items_to_verify.map((item, i) => <li key={i} style={styles.checklistLi}>{item}</li>)}</ul></div>
            )}
            {report.checklist.questions_to_ask.length > 0 && (
              <div style={styles.checklistSection}><h3 style={styles.checklistHeader}>Ask:</h3><ul style={styles.checklistUl}>{report.checklist.questions_to_ask.map((item, i) => <li key={i} style={styles.checklistLi}>{item}</li>)}</ul></div>
            )}
            {report.checklist.items_to_negotiate.length > 0 && (
              <div style={styles.checklistSection}><h3 style={styles.checklistHeader}>Negotiate:</h3><ul style={styles.checklistUl}>{report.checklist.items_to_negotiate.map((item, i) => <li key={i} style={styles.checklistLi}>{item}</li>)}</ul></div>
            )}
          </div>

          {/* Legal Help */}
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>🏛️ Free & Low-Cost Legal Help</h2>
            <p style={{ fontSize: "14px", color: "#666", marginBottom: "12px" }}>
              You can find free or low-cost legal help through these organizations.
            </p>
            {[
              ["US", "Legal Services Corporation (LSC)", "https://www.lsc.gov/find-legal-aid"],
              ["US", "American Bar Association — Free Legal Answers", "https://www.americanbar.org/groups/legal_services/flh-home/"],
              ["UK", "Citizens Advice", "0800 144 8848"],
              ["Canada", "Legal Aid Ontario", "https://www.legalaid.on.ca/"],
              ["Australia", "Legal Aid Commissions", "https://www.nationallegalaid.org/"],
              ["EU", "European e-Justice Portal", "https://e-justice.europa.eu/"],
            ].map(([region, name, contact], i) => (
              <div key={i} style={styles.helpCard}>
                <p style={{ fontWeight: "600", fontSize: "15px", margin: "0 0 4px 0" }}>{name}</p>
                <p style={{ fontSize: "13px", color: "#888", margin: 0 }}>{region} — {contact}</p>
              </div>
            ))}
          </div>

          {/* Disclaimer */}
          <div style={styles.disclaimer}><pre style={styles.disclaimerText}>{report.disclaimer}</pre></div>
          <button style={styles.backButton} onClick={() => router.push("/")}>← Analyze Another Contract</button>
        </div>
      </main>
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: { minHeight: "100vh", backgroundColor: "#f5f5f0", display: "flex", justifyContent: "center", padding: "16px" },
  container: { maxWidth: "680px", width: "100%", padding: "16px 8px" },
  card: { backgroundColor: "#fff", borderRadius: "12px", padding: "16px", marginBottom: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" },
  summaryHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" },
  contractType: { fontSize: "20px", fontWeight: "700", color: "#1a1a1a" },
  riskBadge: { color: "#fff", padding: "3px 10px", borderRadius: "6px", fontSize: "13px", fontWeight: "700" },
  parties: { fontSize: "15px", color: "#555", marginBottom: "6px" },
  keyNumbers: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "8px" },
  keyNumber: { backgroundColor: "#f0f0f0", padding: "3px 8px", borderRadius: "6px", fontSize: "12px", color: "#444" },
  headline: { fontSize: "15px", fontWeight: "600", color: "#1a1a1a", lineHeight: "1.5" },
  actionRow: { marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" },
  actionButton: { backgroundColor: "#2563eb", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "8px", fontSize: "14px", fontWeight: "600", cursor: "pointer", alignSelf: "flex-start" },
  shareResult: { fontSize: "13px", padding: "6px 10px", backgroundColor: "#f0fdf4", borderRadius: "6px", border: "1px solid #bbf7d0" },
  sectionTitle: { fontSize: "16px", fontWeight: "700", marginBottom: "12px", color: "#1a1a1a" },
  riskItem: { padding: "10px 0", borderBottom: "1px solid #f0f0f0" },
  riskTitle: { fontSize: "14px", fontWeight: "600", color: "#1a1a1a" },
  riskDescription: { fontSize: "13px", color: "#555", marginTop: "2px", lineHeight: "1.5" },
  illegalTag: { fontSize: "12px", color: "#dc2626", marginTop: "2px", fontWeight: "500" },
  negotiationTip: { fontSize: "12px", color: "#2563eb", marginTop: "2px", fontStyle: "italic" },
  clauseDetail: { borderBottom: "1px solid #f0f0f0", padding: "6px 0" },
  clauseSummary: { cursor: "pointer", display: "flex", alignItems: "flex-start", gap: "6px", fontSize: "14px", fontWeight: "500", color: "#1a1a1a", lineHeight: "1.4" },
  clauseTitle: { flex: 1, fontSize: "14px" },
  clauseContent: { padding: "10px 0 6px 20px", fontSize: "13px", lineHeight: "1.6" },
  clauseSection: { marginBottom: "6px" },
  originalText: { marginTop: "6px" },
  originalPre: { backgroundColor: "#f9f9f9", padding: "10px", borderRadius: "6px", fontSize: "12px", whiteSpace: "pre-wrap", wordBreak: "break-word", color: "#666", marginTop: "2px" },
  qaTextarea: { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "14px", fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" },
  qaSubmit: { marginTop: "8px", padding: "8px 20px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: "600", cursor: "pointer" },
  qaSubmitDisabled: { opacity: 0.5, cursor: "not-allowed" },
  qaAnswer: { marginTop: "12px", padding: "12px", backgroundColor: "#f0f9ff", borderRadius: "8px", border: "1px solid #bae6fd" },
  checklistSection: { marginBottom: "12px" },
  checklistHeader: { fontSize: "14px", fontWeight: "600", marginBottom: "4px" },
  checklistUl: { margin: "4px 0", paddingLeft: "20px" },
  checklistLi: { fontSize: "13px", lineHeight: "1.6", marginBottom: "4px" },
  helpCard: { padding: "10px", marginBottom: "8px", backgroundColor: "#f9fafb", borderRadius: "8px", border: "1px solid #e5e7eb" },
  disclaimer: { backgroundColor: "#fff", border: "2px solid #fbbf24", borderRadius: "12px", padding: "12px 16px", marginBottom: "12px" },
  disclaimerText: { whiteSpace: "pre-wrap", fontSize: "12px", color: "#92400e", lineHeight: "1.6", fontFamily: "inherit", margin: 0 },
  backButton: { display: "block", width: "100%", padding: "10px", backgroundColor: "#fff", border: "1px solid #ddd", borderRadius: "8px", fontSize: "14px", cursor: "pointer", color: "#555", textAlign: "center" },
};
