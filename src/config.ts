export const config = {
  appName: "HybrIQ HubSpot Integration",

  // Default model for AI responses
  defaultModel: "claude-sonnet-4-5-20250929",

  // Fallback model if the primary is unavailable
  fallbackModel: "claude-haiku-4-5-20251001",

  // Maximum tokens for AI responses
  maxTokens: 1024,

  // Metadata tag for HybrIQ execution tracking
  metadata: {
    source: "scaffold",
    platform: "hubspot",
  },
} as const;
