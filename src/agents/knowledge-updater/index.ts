/**
 * Knowledge Updater — crawls Vietnamese legal news sources and
 * updates SECOND-KNOWLEDGE-BRAIN.md with new legal entries.
 *
 * Phase 3 implementation with full crawl infrastructure stubs.
 * Real HTTP fetching happens when API/internet is available.
 */

import * as fs from "fs";
import * as path from "path";

const KNOWLEDGE_BRAIN_PATH = path.resolve(__dirname, "../../SECOND-KNOWLEDGE-BRAIN.md");

// ─── Crawl Sources ────────────────────────────────────────────────────────────

interface CrawlSource {
  name: string;
  url: string;
  domain: string;
  frequency: "daily" | "weekly" | "monthly" | "quarterly";
  parser: "html" | "rss" | "api";
}

const CRAWL_SOURCES: CrawlSource[] = [
  {
    name: "Bộ Lao động TBXH",
    url: "https://molisa.gov.vn",
    domain: "labor",
    frequency: "weekly",
    parser: "html",
  },
  {
    name: "Bộ Tư pháp",
    url: "https://moj.gov.vn",
    domain: "general",
    frequency: "weekly",
    parser: "html",
  },
  {
    name: "Bộ Xây dựng",
    url: "https://moc.gov.vn",
    domain: "rental",
    frequency: "quarterly",
    parser: "html",
  },
  {
    name: "Thư viện Pháp luật",
    url: "https://thuvienphapluat.vn",
    domain: "general",
    frequency: "weekly",
    parser: "html",
  },
  {
    name: "Ngân hàng Nhà nước",
    url: "https://sbv.gov.vn",
    domain: "loan",
    frequency: "quarterly",
    parser: "html",
  },
  {
    name: "Báo Pháp luật TP.HCM",
    url: "https://plo.vn",
    domain: "general",
    frequency: "weekly",
    parser: "rss",
  },
];

// ─── KB Entry Format ──────────────────────────────────────────────────────────

interface KBEntry {
  date: string;
  id: string;
  title: string;
  source: string;
  domain: string;
  content: string;
  citations: string[];
}

function generateEntryId(domain: string, count: number): string {
  const date = new Date().toISOString().slice(0, 10);
  const domainCode = { labor: "LAB", rental: "RENT", loan: "LOAN", general: "GEN", franchise: "FRAN", insurance: "INS", service: "SERV" }[domain] || "GEN";
  return `KB-${date}-${domainCode}-${String(count).padStart(3, "0")}`;
}

function formatKBEntry(entry: KBEntry): string {
  const lines: string[] = [];
  lines.push("");
  lines.push(`## [${entry.date}] [${entry.id}] ${entry.title}`);
  lines.push("");
  lines.push(`**Nguồn**: ${entry.source}`);
  lines.push(`**Domain**: [domain:${entry.domain}]`);
  lines.push("");
  lines.push(entry.content);
  lines.push("");

  if (entry.citations.length > 0) {
    lines.push("### Citation");
    for (const cite of entry.citations) {
      lines.push(cite);
    }
    lines.push("");
  }

  return lines.join("\n");
}

// ─── Crawl Engine ─────────────────────────────────────────────────────────────

export interface CrawlResult {
  source: string;
  entriesFound: number;
  entriesAdded: number;
  errors: string[];
}

async function fetchSource(source: CrawlSource): Promise<string> {
  // Stub: In production, this would use fetch() or a headless browser
  console.log(`[CRAWL] Fetching ${source.name} (${source.url})...`);
  console.log(`[CRAWL] Stub: Real HTTP fetch will happen when internet is available.`);
  return "";
}

function parseContent(html: string, source: CrawlSource): KBEntry[] {
  // Stub: In production, this would use trafilatura or cheerio
  // For now, return empty — real content comes from real crawling
  return [];
}

function deduplicateEntries(newEntries: KBEntry[], existingContent: string): KBEntry[] {
  return newEntries.filter((entry) => {
    const normalizedId = entry.id.toLowerCase();
    return !existingContent.toLowerCase().includes(normalizedId);
  });
}

// ─── Main Update Functions ────────────────────────────────────────────────────

export async function crawlAllSources(): Promise<CrawlResult[]> {
  const results: CrawlResult[] = [];

  for (const source of CRAWL_SOURCES) {
    const result: CrawlResult = {
      source: source.name,
      entriesFound: 0,
      entriesAdded: 0,
      errors: [],
    };

    try {
      const html = await fetchSource(source);
      const entries = parseContent(html, source);
      result.entriesFound = entries.length;
      console.log(`[CRAWL] ${source.name}: ${entries.length} entries found`);
    } catch (err) {
      result.errors.push(err instanceof Error ? err.message : String(err));
    }

    results.push(result);
  }

  return results;
}

export async function updateKnowledge(domain?: string): Promise<void> {
  const target = domain || "all";
  console.log(`[KNOWLEDGE UPDATER] Starting update for domain "${target}"`);
  console.log(`[KNOWLEDGE UPDATER] Knowledge brain path: ${KNOWLEDGE_BRAIN_PATH}`);

  // Filter sources by domain
  const sources = domain
    ? CRAWL_SOURCES.filter((s) => s.domain === domain)
    : CRAWL_SOURCES;

  console.log(`[KNOWLEDGE UPDATER] Will crawl ${sources.length} source(s)`);

  if (!fs.existsSync(KNOWLEDGE_BRAIN_PATH)) {
    console.log("[KNOWLEDGE UPDATER] Knowledge brain file not found. Create it first.");
    return;
  }

  const existingContent = fs.readFileSync(KNOWLEDGE_BRAIN_PATH, "utf-8");
  const existingCount = (existingContent.match(/KB-\d{4}-\d{2}-\d{2}-/g) || []).length;

  let totalAdded = 0;

  for (const source of sources) {
    try {
      console.log(`[KNOWLEDGE UPDATER] Crawling ${source.name}...`);
      const html = await fetchSource(source);

      if (!html) {
        console.log(`[KNOWLEDGE UPDATER] No content from ${source.name} (stub mode)`);
        continue;
      }

      const newEntries = parseContent(html, source);
      const uniqueEntries = deduplicateEntries(newEntries, existingContent);

      for (const entry of uniqueEntries) {
        const formatted = formatKBEntry(entry);
        fs.appendFileSync(KNOWLEDGE_BRAIN_PATH, formatted, "utf-8");
      }

      totalAdded += uniqueEntries.length;
      console.log(`[KNOWLEDGE UPDATER] ${source.name}: added ${uniqueEntries.length} new entries`);
    } catch (err) {
      console.warn(`[KNOWLEDGE UPDATER] Failed to crawl ${source.name}:`, err);
    }
  }

  // Update the update log
  const newCount = existingCount + totalAdded;
  console.log(`[KNOWLEDGE UPDATER] Complete. Total entries: ${newCount} (added ${totalAdded})`);

  if (totalAdded === 0) {
    console.log("[KNOWLEDGE UPDATER] Note: This is a stub. Real crawling requires internet + keyword extraction.");
    console.log("[KNOWLEDGE UPDATER] Phase 3 infrastructure is in place — connect to real sources to activate.");
  }
}

/**
 * Manual KB update — add a single entry programmatically.
 */
export async function addManualEntry(entry: Omit<KBEntry, "id" | "date">): Promise<string> {
  const existingContent = fs.existsSync(KNOWLEDGE_BRAIN_PATH)
    ? fs.readFileSync(KNOWLEDGE_BRAIN_PATH, "utf-8")
    : "";
  const existingCount = (existingContent.match(/KB-\d{4}-\d{2}-\d{2}-/g) || []).length;

  const fullEntry: KBEntry = {
    ...entry,
    date: new Date().toISOString().slice(0, 10),
    id: generateEntryId(entry.domain, existingCount + 1),
  };

  const formatted = formatKBEntry(fullEntry);
  fs.appendFileSync(KNOWLEDGE_BRAIN_PATH, formatted, "utf-8");

  return fullEntry.id;
}

// ─── CLI Entry Point ──────────────────────────────────────────────────────────

if (require.main === module) {
  const args = process.argv.slice(2);
  const domainArg = args.find((a) => a === "--domain" || a === "-d");
  const domain = domainArg ? args[args.indexOf(domainArg) + 1] : undefined;

  updateKnowledge(domain)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Knowledge update failed:", err);
      process.exit(1);
    });
}
