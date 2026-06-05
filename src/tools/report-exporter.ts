/**
 * Report exporter — Markdown and HTML report generation.
 */

import type { ContractReport } from "@/types";

export function toMarkdown(report: ContractReport): string {
  const lines: string[] = [];

  // Header
  lines.push(`# ${report.summary.contract_type}`);
  lines.push("");
  lines.push(`**${report.summary.parties}**`);
  lines.push("");

  // Key numbers
  lines.push("## 📊 Số liệu chính");
  for (const num of report.summary.key_numbers) {
    lines.push(`- ${num}`);
  }
  lines.push("");

  // Overall risk
  const riskLabels: Record<string, string> = {
    HIGH: "🔴 NGUY HIỂM CAO",
    MEDIUM: "🟠 CẦN CHÚ Ý",
    LOW: "🟡 BÌNH THƯỜNG",
    FAIR: "🟢 CÔNG BẰNG",
  };
  lines.push(`## Tổng quan: ${riskLabels[report.summary.overall_risk] || ""}`);
  lines.push("");
  lines.push(report.summary.headline);
  lines.push("");

  // Risks
  if (report.risks.risk_list.length > 0) {
    lines.push("## ⚠️ Điều cần biết ngay");
    lines.push("");
    for (const risk of report.risks.risk_list) {
      const emoji = risk.severity === "HIGH" ? "🔴" : "🟠";
      lines.push(`### ${emoji} ${risk.title}`);
      lines.push(risk.description);
      lines.push("");
      if (risk.is_illegal && risk.law_reference) {
        lines.push(`> ⚖️ **${risk.law_reference}**`);
        lines.push("");
      }
      if (risk.negotiation_tip) {
        lines.push(`> 💡 ${risk.negotiation_tip}`);
        lines.push("");
      }
    }
  }

  // Clause-by-clause
  lines.push("## 📋 Từng điều khoản");
  lines.push("");
  for (const clause of report.clauses) {
    const emojiMap: Record<string, string> = {
      HIGH: "🔴",
      MEDIUM: "🟠",
      LOW: "🟡",
      BENEFICIAL: "🟢",
    };
    const emoji = emojiMap[clause.risk_level] || "⚪";
    lines.push(`### ${emoji} Điều khoản ${clause.id}`);
    lines.push("");
    lines.push("**📌 Điều khoản này nói gì:**");
    lines.push(clause.plain_explanation);
    lines.push("");
    lines.push("**💼 Với BẠN:**");
    lines.push(clause.means_for_you);
    lines.push("");
    if (clause.risk_explanation) {
      lines.push("**⚠️ Rủi ro:**");
      lines.push(clause.risk_explanation);
      lines.push("");
    }
    lines.push("<details>");
    lines.push("<summary>Xem nguyên văn</summary>");
    lines.push("");
    lines.push("```");
    lines.push(clause.original_text);
    lines.push("```");
    lines.push("</details>");
    lines.push("");
  }

  // Checklist
  lines.push("## ✅ Trước khi ký");
  lines.push("");

  if (report.checklist.items_to_verify.length > 0) {
    lines.push("### Kiểm tra lại:");
    for (const item of report.checklist.items_to_verify) {
      lines.push(`- [ ] ${item}`);
    }
    lines.push("");
  }

  if (report.checklist.questions_to_ask.length > 0) {
    lines.push("### Hỏi bên kia:");
    for (const item of report.checklist.questions_to_ask) {
      lines.push(`- ${item}`);
    }
    lines.push("");
  }

  if (report.checklist.items_to_negotiate.length > 0) {
    lines.push("### Yêu cầu sửa:");
    for (const item of report.checklist.items_to_negotiate) {
      lines.push(`- ${item}`);
    }
    lines.push("");
  }

  // Disclaimer
  lines.push("---");
  lines.push("");
  lines.push("## ⚖️ LƯU Ý");
  lines.push(report.disclaimer);

  return lines.join("\n");
}

export function toHtml(report: ContractReport): string {
  const md = toMarkdown(report);
  return basicMarkdownToHtml(md, report);
}

function basicMarkdownToHtml(md: string, report: ContractReport): string {
  let html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${report.summary.contract_type} — Phân tích hợp đồng</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 720px; margin: 0 auto; padding: 20px; line-height: 1.7; color: #1a1a1a; }
    h1 { font-size: 24px; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; }
    h2 { font-size: 18px; margin-top: 28px; }
    h3 { font-size: 15px; margin-top: 20px; }
    details { margin: 12px 0; padding: 8px 12px; background: #f9f9f9; border-radius: 6px; }
    summary { cursor: pointer; font-size: 13px; color: #888; }
    pre { background: #f5f5f5; padding: 12px; border-radius: 6px; font-size: 13px; white-space: pre-wrap; }
    blockquote { border-left: 3px solid #e5e7eb; margin: 12px 0; padding: 4px 16px; color: #666; }
    hr { margin: 32px 0; border: none; border-top: 1px solid #e5e7eb; }
  </style>
</head>
<body>
`;

  // Simple MD→HTML conversion
  html += md
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^- \[ \] (.+)$/gm, '<li><input type="checkbox"> $1</li>')
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/```([\s\S]*?)```/g, "<pre>$1</pre>")
    .replace(/<details>/g, "<details>")
    .replace(/<\/details>/g, "</details>")
    .replace(/<summary>/g, "<summary>")
    .replace(/<\/summary>/g, "</summary>")
    .replace(/---/g, "<hr>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>");

  html += "</body></html>";
  return html;
}
