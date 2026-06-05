import type { Clause } from "@/types";

export function extractClauses(rawText: string): Clause[] {
  const clauses: Clause[] = [];
  const lines = rawText.split("\n");

  let currentArticleNumber: string | undefined;
  let currentTitle: string | undefined;
  let currentText: string[] = [];

  function flushClause(): void {
    if (currentText.length > 0) {
      const text = currentText.join("\n").trim();
      const isStandaloneTitle =
        text.split("\n").length === 1 &&
        !/^(Section|Clause|Article)\s+\d+/i.test(text) &&
        !/^(CHAPTER|PART)\s+[IVX\d]+/i.test(text);
      if (text.length > 5 && !isStandaloneTitle) {
        clauses.push({
          id: clauses.length + 1,
          article_number: currentArticleNumber,
          title: currentTitle,
          text,
        });
      }
    }
    currentText = [];
    currentTitle = undefined;
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      if (currentText.length > 0) currentText.push("");
      continue;
    }

    const sectionMatch = trimmed.match(/^(Section|Article|Clause)\s+(\d+)[.:\s]+(.+)/i);
    if (sectionMatch) {
      flushClause();
      currentArticleNumber = sectionMatch[2];
      currentTitle = sectionMatch[3].trim();
      currentText = [trimmed];
      continue;
    }

    const chapterMatch = trimmed.match(
      /^(CHAPTER|PART|SCHEDULE)\s+([IVX\d]+)[.:\s]+(.+)/i
    );
    if (chapterMatch) {
      flushClause();
      currentArticleNumber = undefined;
      currentTitle = `${chapterMatch[1]} ${chapterMatch[2]}: ${chapterMatch[3].trim()}`;
      continue;
    }

    currentText.push(line);
  }

  flushClause();

  if (clauses.length === 0) {
    return paragraphSplit(rawText);
  }

  return clauses;
}

function paragraphSplit(rawText: string): Clause[] {
  const paragraphs = rawText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 10);

  return paragraphs.map((text, i) => ({
    id: i + 1,
    text,
  }));
}
