import type { NextApiRequest, NextApiResponse } from "next";

const reportStore = new Map<string, { report: unknown; expiresAt: number }>();

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") return createShare(req, res);
  if (req.method === "GET") return getShare(req, res);
  return res.status(405).json({ error: "Method not allowed" });
}

function createShare(req: NextApiRequest, res: NextApiResponse) {
  const { report } = req.body;
  if (!report) return res.status(400).json({ error: "Missing report data" });

  const now = Date.now();
  for (const [id, entry] of reportStore.entries()) {
    if (entry.expiresAt < now) reportStore.delete(id);
  }

  const id = generateShareId();
  reportStore.set(id, { report, expiresAt: now + 24 * 60 * 60 * 1000 });

  return res.status(200).json({ shareUrl: `/api/share?id=${id}`, expiresIn: "24 hours" });
}

function getShare(req: NextApiRequest, res: NextApiResponse) {
  const id = req.query.id as string;
  if (!id) return res.status(400).json({ error: "Missing share ID" });

  const entry = reportStore.get(id);
  if (!entry || entry.expiresAt < Date.now())
    return res.status(404).json({ error: "Link not found or expired" });

  return res.status(200).json(entry.report);
}

function generateShareId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}
