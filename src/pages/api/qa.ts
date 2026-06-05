import type { NextApiRequest, NextApiResponse } from "next";

const QA_SYSTEM_PROMPT =
  "You are a contract explanation assistant. " +
  "The user is asking about a specific clause in their contract. " +
  "Answer in plain, everyday language — warm, direct, no legal jargon. " +
  "Always remind: 'This is not legal advice. Please consult an attorney before signing.'";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { clause, question, contractType } = req.body;

  if (!clause || !question) {
    return res.status(400).json({
      answer: "Please provide both the clause text and your question.",
    });
  }

  const prompt = `The user just read this contract clause:
"""
${clause}
"""

They ask: "${question}"

Contract type: ${contractType || "unknown"}

Answer their question in plain everyday language, no legal terms.
Max 5 sentences. If the question is outside contract analysis scope, politely decline.`;

  try {
    const { llmCall } = await import("@/tools/llm-client");
    const answer = await llmCall(prompt, {
      systemPrompt: QA_SYSTEM_PROMPT,
      temperature: 0.3,
      maxTokens: 512,
    });
    return res.status(200).json({ answer: answer.trim() });
  } catch {
    const fallbacks = [
      "Sorry, I can't answer this question right now. When AI is connected, I'll analyze your question in detail.",
      "This is an interesting question. Please try again after activating the AI service.",
      "I need an AI connection to answer this. Please check your API key.",
    ];
    return res.status(200).json({
      answer: fallbacks[Math.floor(Math.random() * fallbacks.length)],
    });
  }
}
