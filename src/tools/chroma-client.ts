import type { DictionaryEntry } from "@/types";

function keywordMatch(query: string, entries: DictionaryEntry[], topK: number): DictionaryEntry[] {
  const queryLower = query.toLowerCase();
  const scored = entries.map((entry) => {
    let score = 0;
    if (queryLower.includes(entry.legal.toLowerCase())) score += 10;
    if (queryLower.includes(entry.plain.toLowerCase())) score += 5;
    for (const word of entry.legal.split(/\s+/)) {
      if (queryLower.includes(word.toLowerCase())) score += 3;
    }
    return { entry, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.entry);
}

export async function selectRelevantDictEntries(
  queryText: string,
  dictionary: DictionaryEntry[],
  domain?: string,
  topK: number = 15
): Promise<DictionaryEntry[]> {
  let candidates = dictionary;
  if (domain) {
    candidates = dictionary.filter((e) => e.domain.includes(domain));
    if (candidates.length < topK) {
      candidates = dictionary;
    }
  }

  return keywordMatch(queryText, candidates, topK);
}

export async function indexDictionaryEntries(entries: DictionaryEntry[]): Promise<void> {
  console.log(`ChromaDB indexing skipped — ${entries.length} entries available via keyword search.`);
  console.log("ChromaDB integration will be added in Phase 3.");
}
