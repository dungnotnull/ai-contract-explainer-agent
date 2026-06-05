import type { NextApiRequest, NextApiResponse } from "next";
import { IncomingForm } from "formidable";
import * as fs from "fs";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { files } = await parseForm(req);
    const file = files.file?.[0];

    if (!file) {
      return res.status(400).json({ error: "No file found" });
    }

    const { analyzeContract } = await import("../../agents/orchestrator");
    const report = await analyzeContract(file.filepath);

    try {
      fs.unlinkSync(file.filepath);
    } catch {
      // Ignore cleanup errors
    }

    return res.status(200).json(report);
  } catch (err) {
    console.error("Analysis error:", err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Unknown error during analysis",
    });
  }
}

function parseForm(
  req: NextApiRequest
): Promise<{ fields: Record<string, string[]>; files: Record<string, any[]> }> {
  return new Promise((resolve, reject) => {
    const form = new IncomingForm({
      maxFileSize: 20 * 1024 * 1024,
      keepExtensions: true,
    });

    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else
        resolve({
          fields: fields as Record<string, string[]>,
          files: files as Record<string, any[]>,
        });
    });
  });
}
