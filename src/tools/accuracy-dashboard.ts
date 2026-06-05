/**
 * Accuracy Dashboard — tracks analysis quality metrics over time.
 * Phase 3 tool for monitoring detection rates, false positives, and user feedback.
 *
 * In production, this would connect to a database. For Phase 3, it stores
 * metrics in a JSON file and provides an API for visualization.
 */

import * as fs from "fs";
import * as path from "path";

const METRICS_PATH = path.resolve(__dirname, "../context/metrics.json");

export interface AnalysisMetrics {
  timestamp: string;
  contractType: string;
  clausesAnalyzed: number;
  risksDetected: {
    high: number;
    medium: number;
    low: number;
  };
  illegalFlags: number;
  lawReferencesCited: number;
  userRating?: number; // 1-5, from user feedback
}

export interface AccuracySnapshot {
  totalAnalyses: number;
  totalClauses: number;
  detectionRate: number; // percentage of clauses flagged
  illegalDetectionRate: number; // illegal clauses / total flagged
  averageUserRating: number;
  contractTypeDistribution: Record<string, number>;
  trend: "improving" | "stable" | "declining";
}

export function logAnalysis(metrics: Omit<AnalysisMetrics, "timestamp">): void {
  const entry: AnalysisMetrics = {
    ...metrics,
    timestamp: new Date().toISOString(),
  };

  let history: AnalysisMetrics[] = [];
  if (fs.existsSync(METRICS_PATH)) {
    try {
      history = JSON.parse(fs.readFileSync(METRICS_PATH, "utf-8"));
    } catch {
      history = [];
    }
  }

  history.push(entry);

  // Keep last 1000 entries
  if (history.length > 1000) {
    history = history.slice(-1000);
  }

  fs.writeFileSync(METRICS_PATH, JSON.stringify(history, null, 2), "utf-8");
}

export function getSnapshot(): AccuracySnapshot {
  let history: AnalysisMetrics[] = [];
  if (fs.existsSync(METRICS_PATH)) {
    try {
      history = JSON.parse(fs.readFileSync(METRICS_PATH, "utf-8"));
    } catch {
      history = [];
    }
  }

  if (history.length === 0) {
    return {
      totalAnalyses: 0,
      totalClauses: 0,
      detectionRate: 0,
      illegalDetectionRate: 0,
      averageUserRating: 0,
      contractTypeDistribution: {},
      trend: "stable",
    };
  }

  const totalAnalyses = history.length;
  const totalClauses = history.reduce((sum, m) => sum + m.clausesAnalyzed, 0);
  const totalFlagged = history.reduce(
    (sum, m) => sum + m.risksDetected.high + m.risksDetected.medium,
    0
  );
  const totalIllegal = history.reduce((sum, m) => sum + m.illegalFlags, 0);
  const ratedAnalyses = history.filter((m) => m.userRating !== undefined);
  const avgRating =
    ratedAnalyses.length > 0
      ? ratedAnalyses.reduce((sum, m) => sum + (m.userRating || 0), 0) / ratedAnalyses.length
      : 0;

  // Contract type distribution
  const distribution: Record<string, number> = {};
  for (const m of history) {
    distribution[m.contractType] = (distribution[m.contractType] || 0) + 1;
  }

  // Trend: compare last 20% vs previous 20%
  const recentSlice = Math.max(1, Math.floor(totalAnalyses * 0.2));
  const recent = history.slice(-recentSlice);
  const previous = history.slice(-recentSlice * 2, -recentSlice);

  const recentDetection =
    recent.reduce((sum, m) => sum + m.risksDetected.high + m.risksDetected.medium, 0) /
    Math.max(1, recent.reduce((sum, m) => sum + m.clausesAnalyzed, 0));

  let trend: AccuracySnapshot["trend"] = "stable";
  if (previous.length > 0) {
    const previousDetection =
      previous.reduce((sum, m) => sum + m.risksDetected.high + m.risksDetected.medium, 0) /
      Math.max(1, previous.reduce((sum, m) => sum + m.clausesAnalyzed, 0));
    const change = recentDetection - previousDetection;
    if (change > 0.05) trend = "improving";
    else if (change < -0.05) trend = "declining";
  }

  return {
    totalAnalyses,
    totalClauses,
    detectionRate: totalClauses > 0 ? totalFlagged / totalClauses : 0,
    illegalDetectionRate: totalFlagged > 0 ? totalIllegal / totalFlagged : 0,
    averageUserRating: avgRating,
    contractTypeDistribution: distribution,
    trend,
  };
}

export function logUserFeedback(
  clauseId: number,
  rating: number,
  feedback?: string
): void {
  const snapshot = getSnapshot();
  console.log(
    `[METRICS] User feedback: clause ${clauseId}, rating ${rating}/5` +
    (feedback ? `, feedback: "${feedback}"` : "")
  );
  console.log(
    `[METRICS] Snapshot: ${snapshot.totalAnalyses} analyses, ` +
    `${snapshot.detectionRate.toFixed(1)}% detection rate`
  );
}
