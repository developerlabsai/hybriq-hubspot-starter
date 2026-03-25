import type { HybrIQSDK } from "@hybriq/sdk";
import { config } from "../config.js";

const SYSTEM_PROMPT = `You are a lead scoring AI for a CRM system. Analyze contact and company data to produce a lead quality score.

Output format (use this exact structure):
*Score*: [1-100]
*Grade*: [A / B / C / D / F]
*Signals*:
- [positive or negative signal 1]
- [positive or negative signal 2]
- [positive or negative signal 3]
*Recommendation*: [Next best action for the sales team]

Scoring criteria:
- Company size and revenue (larger = higher score)
- Industry fit with typical buyer profile
- Engagement signals (email opens, page visits, form fills)
- Job title seniority (VP+ = higher score)
- Technology stack alignment
- Recent funding or hiring signals`;

interface LeadContext {
  contactId: string;
  companyData?: Record<string, unknown>;
  engagementData?: Record<string, unknown>;
}

export async function leadScorer(
  sdk: HybrIQSDK,
  context: LeadContext
): Promise<string> {
  const prompt = [
    `Score this lead (Contact ID: ${context.contactId}):`,
    context.companyData
      ? `\nCompany data:\n${JSON.stringify(context.companyData, null, 2)}`
      : "",
    context.engagementData
      ? `\nEngagement data:\n${JSON.stringify(context.engagementData, null, 2)}`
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
      agent: "lead-scorer",
      contactId: context.contactId,
    },
  });

  return result.response;
}
