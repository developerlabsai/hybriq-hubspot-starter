import express from "express";
import { hybriq } from "../hybriq.js";
import { leadScorer } from "../agents/lead-scorer.js";
import { dealSummary } from "../agents/deal-summary.js";
import { emailDrafter } from "../agents/email-drafter.js";

export const app = express();
app.use(express.json());

// Health check
app.get("/", (_req, res) => {
  res.json({ status: "ok", app: "hybriq-hubspot-starter" });
});

// Webhook endpoint for HubSpot CRM events
app.post("/webhooks/hubspot", async (req, res) => {
  try {
    const events = Array.isArray(req.body) ? req.body : [req.body];

    for (const event of events) {
      const { subscriptionType, objectId, propertyName, propertyValue } = event;

      switch (subscriptionType) {
        case "deal.propertyChange": {
          if (propertyName === "dealstage") {
            const result = await dealSummary(hybriq, {
              dealId: String(objectId),
              stage: String(propertyValue),
            });
            console.log(`[hybriq] Deal ${objectId} summary:`, result);
          }
          break;
        }

        case "contact.creation": {
          const result = await leadScorer(hybriq, {
            contactId: String(objectId),
          });
          console.log(`[hybriq] Contact ${objectId} scored:`, result);
          break;
        }

        default:
          console.log(`[hubspot] Unhandled event: ${subscriptionType}`);
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("[hybriq] Webhook processing failed:", error);
    res.sendStatus(500);
  }
});

// Manual trigger: Score a lead
app.post("/api/score-lead", async (req, res) => {
  try {
    const { contactId, companyData, engagementData } = req.body;
    const result = await leadScorer(hybriq, {
      contactId,
      companyData,
      engagementData,
    });
    res.json({ score: result });
  } catch (error) {
    console.error("[hybriq] Lead scoring failed:", error);
    res.status(500).json({ error: "Lead scoring failed" });
  }
});

// Manual trigger: Summarize a deal
app.post("/api/deal-summary", async (req, res) => {
  try {
    const { dealId, stage } = req.body;
    const result = await dealSummary(hybriq, { dealId, stage });
    res.json({ summary: result });
  } catch (error) {
    console.error("[hybriq] Deal summary failed:", error);
    res.status(500).json({ error: "Deal summary failed" });
  }
});

// Manual trigger: Draft a follow-up email
app.post("/api/draft-email", async (req, res) => {
  try {
    const { dealContext, recipientName, tone } = req.body;
    const result = await emailDrafter(hybriq, {
      dealContext,
      recipientName,
      tone: tone ?? "professional",
    });
    res.json({ draft: result });
  } catch (error) {
    console.error("[hybriq] Email drafting failed:", error);
    res.status(500).json({ error: "Email drafting failed" });
  }
});
