import * as fs from "fs";
import * as path from "path";
import type { ExtractionResult } from "@/types";
import { checkPhotoQuality, preprocessImage } from "@/tools/photo-quality-bridge";

function isImageFile(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return [".jpg", ".jpeg", ".png", ".webp", ".bmp"].includes(ext);
}

function isPdfFile(filename: string): boolean {
  return path.extname(filename).toLowerCase() === ".pdf";
}

function readImageAsBase64(filePath: string): { data: string; mediaType: string } {
  const ext = path.extname(filePath).toLowerCase();
  const mediaTypeMap: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".bmp": "image/bmp",
  };
  const mediaType = mediaTypeMap[ext] || "image/jpeg";
  const data = fs.readFileSync(filePath);
  return { data: data.toString("base64"), mediaType };
}

export interface DocumentProcessResult {
  pages: ExtractionResult[];
  isPartial: boolean;
  photoQualityIssues: string[];
  totalPagesEstimated: number;
}

export async function processDocument(filePath: string): Promise<DocumentProcessResult> {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  if (isImageFile(filePath)) {
    const result = await processImage(filePath);
    return { ...result, totalPagesEstimated: 1 };
  }

  if (isPdfFile(filePath)) {
    const result = await processPdf(filePath);
    return { ...result, totalPagesEstimated: result.pages.length };
  }

  throw new Error(
    `Unsupported file type: ${path.extname(filePath)}. Supported: .jpg, .jpeg, .png, .pdf`
  );
}

async function processImage(
  filePath: string
): Promise<{ pages: ExtractionResult[]; isPartial: boolean; photoQualityIssues: string[] }> {
  const { data, mediaType } = readImageAsBase64(filePath);
  const photoQualityIssues: string[] = [];

  try {
    const quality = await checkPhotoQuality(data);
    if (quality.metrics.tilt_degrees > 10) {
      photoQualityIssues.push(
        `Image tilted ${Math.round(quality.metrics.tilt_degrees)}° — OCR quality may be reduced`
      );
    }
    if (!quality.acceptable) {
      photoQualityIssues.push(...quality.issues);
    }
  } catch {
    // Quality check is best-effort
  }

  let processedData = data;
  try {
    processedData = await preprocessImage(data);
  } catch {
    // Preprocessing is best-effort
  }

  try {
    const { loadPrompt } = await import("@/lib/context-loader");
    const { visionCall } = await import("@/tools/llm-client");

    const prompt = loadPrompt("extraction-prompt")
      .replace("{pageNumber}", "1")
      .replace("{totalPages}", "1");

    const text = await visionCall(processedData, mediaType, prompt, {
      systemPrompt:
        "You are a precise document text extractor. Extract every word exactly as written.",
    });

    return {
      pages: [{ text, pageNumber: 1, confidence: photoQualityIssues.length > 0 ? 0.85 : 0.95 }],
      isPartial: false,
      photoQualityIssues,
    };
  } catch (err) {
    console.warn("Vision API call failed — returning placeholder text");
    return {
      pages: [
        {
          text: buildMockContractText(path.basename(filePath)),
          pageNumber: 1,
          confidence: 0.0,
        },
      ],
      isPartial: true,
      photoQualityIssues,
    };
  }
}

async function processPdf(
  filePath: string
): Promise<{ pages: ExtractionResult[]; isPartial: boolean; photoQualityIssues: string[] }> {
  const fileBuffer = fs.readFileSync(filePath);

  try {
    const { extractPdfText } = await import("@/tools/pdf-extractor");
    const pages = await extractPdfText(fileBuffer);

    if (pages.length === 0) {
      throw new Error("No text extracted from PDF");
    }

    return { pages, isPartial: false, photoQualityIssues: [] };
  } catch (err) {
    console.warn(`PDF extraction failed: ${err instanceof Error ? err.message : err}`);
    return {
      pages: [
        {
          text: buildMockContractText(path.basename(filePath)),
          pageNumber: 1,
          confidence: 0.0,
        },
      ],
      isPartial: true,
      photoQualityIssues: [],
    };
  }
}

export function combinePageTexts(pages: ExtractionResult[]): string {
  return pages.map((p) => p.text).join("\n\n--- New Page ---\n\n");
}

function buildMockContractText(filename: string): string {
  return [
    "EMPLOYMENT CONTRACT",
    "",
    "Section 1: Party A (ABC Company) and Party B (Employee) enter into this employment agreement.",
    "Section 2: Contract term is 12 months, starting from the date of signing.",
    "Section 3: Base salary is $5,000 per month.",
    "Section 4: Probation period is 60 days at 85% salary.",
    "Section 5: Working hours: 8 hours/day, 40 hours/week.",
    "Section 6: If the employee resigns before the end of the term, a penalty of 2 months' salary applies.",
    "Section 7: Non-compete clause: Employee may not work for competitors for 2 years after leaving.",
    "Section 8: Termination requires 30 days' notice.",
    "",
    `[File: ${filename}]`,
  ].join("\n");
}
