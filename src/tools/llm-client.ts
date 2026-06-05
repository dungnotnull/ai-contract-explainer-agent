import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY not found in environment variables. " +
        "Copy .env.example to .env and set your key."
      );
    }
    client = new Anthropic({ apiKey });
  }
  return client;
}

export type ClaudeModel = "claude-sonnet-4-20250514";

export const DEFAULT_MODEL: ClaudeModel = "claude-sonnet-4-20250514";

export interface LLMCallOptions {
  model?: ClaudeModel;
  maxTokens?: number;
  temperature?: number;
  systemPrompt: string;
}

export async function llmCall(
  userMessage: string,
  options: LLMCallOptions
): Promise<string> {
  const anthropic = getAnthropicClient();
  const response = await anthropic.messages.create({
    model: options.model || DEFAULT_MODEL,
    max_tokens: options.maxTokens ?? 4096,
    temperature: options.temperature ?? 0.1,
    system: options.systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const block = response.content[0];
  if (block.type !== "text") {
    throw new Error(`Unexpected response type: ${block.type}`);
  }
  return block.text;
}

export interface VisionCallOptions {
  model?: ClaudeModel;
  maxTokens?: number;
  systemPrompt: string;
}

export async function visionCall(
  imageBase64: string,
  mediaType: string,
  textPrompt: string,
  options: VisionCallOptions
): Promise<string> {
  const anthropic = getAnthropicClient();
  const response = await anthropic.messages.create({
    model: options.model || DEFAULT_MODEL,
    max_tokens: options.maxTokens ?? 4096,
    system: options.systemPrompt,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mediaType as "image/jpeg" | "image/png",
              data: imageBase64,
            },
          },
          { type: "text", text: textPrompt },
        ],
      },
    ],
  });

  const block = response.content[0];
  if (block.type !== "text") {
    throw new Error(`Unexpected response type: ${block.type}`);
  }
  return block.text;
}
