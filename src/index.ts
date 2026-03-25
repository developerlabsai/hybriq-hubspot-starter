import "dotenv/config";
import { app } from "./platform/hubspot-app.js";

const PORT = Number(process.env.PORT) || 3000;

async function main(): Promise<void> {
  // Validate required environment variables
  const required = ["HYBRIQ_API_KEY", "ANTHROPIC_API_KEY", "HUBSPOT_ACCESS_TOKEN"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(", ")}`);
    console.error("Copy .env.example to .env and fill in your API keys.");
    console.error("See README.md for setup instructions.");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`\nHybrIQ HubSpot Integration is running!`);
    console.log(`  Server: http://localhost:${PORT}`);
    console.log(`  Webhook: http://localhost:${PORT}/webhooks/hubspot`);
    console.log(`\nAvailable endpoints:`);
    console.log(`  POST /api/score-lead    — Score a lead by contact ID`);
    console.log(`  POST /api/deal-summary  — Generate a deal summary`);
    console.log(`  POST /api/draft-email   — Draft a follow-up email`);
    console.log(`  POST /webhooks/hubspot  — HubSpot webhook receiver`);
    console.log(`\nPowered by HybrIQ — https://hybriq.dev`);
  });
}

main().catch((error) => {
  console.error("Failed to start:", error);
  process.exit(1);
});
