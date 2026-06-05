import type { ExtractionResult } from "@/types";
import type { ContractClassification } from "@/types";

/**
 * PDF text extractor using pdf-parse.
 * Extracts text per-page for digital PDFs.
 */
let pdfParse: typeof import("pdf-parse") | null = null;

async function getPdfParse() {
  if (!pdfParse) {
    pdfParse = (await import("pdf-parse")).default;
  }
  return pdfParse;
}

export async function extractPdfText(
  fileBuffer: Buffer
): Promise<ExtractionResult[]> {
  const parse = await getPdfParse();
  const data = await parse(fileBuffer);

  const pages: ExtractionResult[] = [];

  if (data.text) {
    const pageTexts = data.text.split(/\f/);

    for (let i = 0; i < pageTexts.length; i++) {
      const text = pageTexts[i].trim();
      if (text.length > 0) {
        pages.push({
          text,
          pageNumber: i + 1,
          confidence: 0.98,
        });
      }
    }
  }

  // If no page splits detected, treat as single page
  if (pages.length === 0 && data.text) {
    pages.push({
      text: data.text.trim(),
      pageNumber: 1,
      confidence: 0.98,
    });
  }

  return pages;
}
