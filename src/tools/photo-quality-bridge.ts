/**
 * Photo quality bridge — TypeScript wrapper for Python image preprocessing.
 */

import { spawn } from "child_process";
import * as path from "path";
import * as fs from "fs";

export interface PhotoQualityResult {
  acceptable: boolean;
  issues: string[];
  metrics: {
    sharpness: number;
    brightness: number;
    tilt_degrees: number;
    min_dimension: number;
  };
}

export async function checkPhotoQuality(imageBase64: string): Promise<PhotoQualityResult> {
  try {
    return await checkViaPython(imageBase64);
  } catch {
    return basicQualityCheck(imageBase64);
  }
}

async function checkViaPython(imageBase64: string): Promise<PhotoQualityResult> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.resolve(__dirname, "../tools/image-preprocessor.py");
    if (!fs.existsSync(scriptPath)) {
      reject(new Error("Python preprocessor not found"));
      return;
    }

    const python = process.platform === "win32" ? "python" : "python3";
    const proc = spawn(python, ["-c", `
import sys
sys.path.insert(0, r"${path.dirname(scriptPath)}")
import json
from image_preprocessor import detect_image_quality
import base64

img_bytes = base64.b64decode(sys.stdin.read())
result = detect_image_quality(img_bytes)
print(json.dumps(result, ensure_ascii=False))
`]);

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => { stdout += data.toString(); });
    proc.stderr.on("data", (data) => { stderr += data.toString(); });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || "Python process failed"));
        return;
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch {
        reject(new Error("Failed to parse Python output"));
      }
    });

    proc.stdin.write(imageBase64);
    proc.stdin.end();
  });
}

function basicQualityCheck(imageBase64: string): PhotoQualityResult {
  const estimatedBytes = Math.round((imageBase64.length * 3) / 4);
  const estimatedMB = estimatedBytes / (1024 * 1024);

  const issues: string[] = [];
  if (estimatedMB < 0.05) {
    issues.push("Image resolution may be too low — move closer to the document");
  }
  if (estimatedMB > 15) {
    issues.push("Image is very large — processing may take longer");
  }

  return {
    acceptable: issues.length === 0,
    issues,
    metrics: {
      sharpness: -1,
      brightness: -1,
      tilt_degrees: -1,
      min_dimension: -1,
    },
  };
}

export async function preprocessImage(imageBase64: string): Promise<string> {
  try {
    return await preprocessViaPython(imageBase64);
  } catch {
    return imageBase64;
  }
}

async function preprocessViaPython(imageBase64: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const scriptPath = path.resolve(__dirname, "../tools/image-preprocessor.py");
    if (!fs.existsSync(scriptPath)) {
      reject(new Error("Python preprocessor not found"));
      return;
    }

    const python = process.platform === "win32" ? "python" : "python3";
    const proc = spawn(python, ["-c", `
import sys
sys.path.insert(0, r"${path.dirname(scriptPath)}")
import base64
from image_preprocessor import preprocess_contract_photo

img_bytes = base64.b64decode(sys.stdin.buffer.read())
processed = preprocess_contract_photo(img_bytes)
sys.stdout.buffer.write(base64.b64encode(processed))
`]);

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => { stdout += data.toString(); });
    proc.stderr.on("data", (data) => { stderr += data.toString(); });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || "Python preprocessing failed"));
        return;
      }
      resolve(stdout.trim());
    });

    proc.stdin.write(imageBase64);
    proc.stdin.end();
  });
}
