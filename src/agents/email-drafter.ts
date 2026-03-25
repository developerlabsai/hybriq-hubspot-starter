import type { HybrIQSDK } from "@hybriq/sdk";
import { config } from "../config.js";

const SYSTEM_PROMPT = `You are an email drafting AI for a sales team. Write personalized follow-up emails based on deal context.

Guidelines:
- Keep emails concise (under 150 words)
- Open with a specific reference to the last interaction or deal detail
- Include one clear call-to-action
- Match the requested tone (professional, casual, urgent)
- Never use generic filler phrases like "I hope this email finds you well"
- End with a specific next step proposal (meeting, demo, call)

Output format:
*Subject*: [Email subject line]

*Body*:
[Full email body]

*Suggested Send Time*: [Best time to send based on recipient context]`;

interface EmailContext {
  dealContext: string;
  recipientName: string;
  tone: "professional" | "casual" | "urgent";
}

export async function emailDrafter(
  sdk: HybrIQSDK,
  context: EmailContext
): Promise<string> {
  const prompt = `Draft a ${context.tone} follow-up email to ${context.recipientName}.

Deal context:
${context.dealContext}`;

  const result = await sdk.execute({
    model: config.defaultModel,
    messages: [{ role: "user", content: prompt }],
    systemPrompt: SYSTEM_PROMPT,
    maxTokens: config.maxTokens,
    metadata: {
      ...config.metadata,
      agent: "email-drafter",
      recipient: context.recipientName,
    },
  });

  return result.response;
}
