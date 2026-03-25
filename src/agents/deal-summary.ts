import type { HybrIQSDK } from "@hybriq/sdk";
import { config } from "../config.js";

const SYSTEM_PROMPT = `You are a deal intelligence AI for a CRM system. Generate concise, actionable deal summaries for sales teams.

Output format:
*Deal Summary*: [One-line summary of where the deal stands]
*Stage*: [Current stage and what it means]
*Key Risks*:
- [Risk 1]
- [Risk 2]
*Next Steps*:
- [Action 1 with owner and deadline suggestion]
- [Action 2 with owner and deadline suggestion]
*Win Probability*: [Low / Medium / High] — [brief justification]

Guidelines:
- Be specific and actionable, not generic
- Highlight anything that needs immediate attention
- Keep the summary under 200 words`;

interface DealContext {
  dealId: string;
  stage?: string;
  properties?: Record<string, unknown>;
}

export async function dealSummary(
  sdk: HybrIQSDK,
  context: DealContext
): Promise<string> {
  const prompt = [
    `Summarize this deal (Deal ID: ${context.dealId}):`,
    context.stage ? `Current stage: ${context.stage}` : "",
    context.properties
      ? `\nDeal properties:\n${JSON.stringify(context.properties, null, 2)}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const result = await sdk.execute({
    model: config.defaultModel,
    messages: [{ role: "user", content: prompt }],
    systemPrompt: SYSTEM_PROMPT,
    maxTokens: config.maxTokens,
    metadata: {
      ...config.metadata,
      agent: "deal-summary",
      dealId: context.dealId,
    },
  });

  return result.response;
}
