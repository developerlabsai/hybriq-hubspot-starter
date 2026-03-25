# HybrIQ HubSpot Starter

AI intelligence for HubSpot CRM powered by [HybrIQ](https://hybriq.dev).

This starter includes 3 pre-built AI agents:
- **Lead Scorer** — Scores contacts by company fit, engagement, and buying signals
- **Deal Summary** — Generates actionable deal intelligence with risks and next steps
- **Email Drafter** — Writes personalized follow-up emails based on deal context

All AI calls route through HybrIQ's execution engine, giving you automatic caching, cost tracking, retry logic, and model switching — without writing any infrastructure code.

## Quick Start (5 minutes)

### Prerequisites

- Node.js 18+ installed
- A [HybrIQ account](https://hybriq.dev) with an API key
- An [Anthropic API key](https://console.anthropic.com) (BYOK)
- A HubSpot account with a Private App access token

### 1. Create a HubSpot Private App

1. Go to **Settings > Integrations > Private Apps** in your HubSpot portal
2. Click **Create a private app**
3. Name it (e.g., "HybrIQ AI Integration")
4. Under **Scopes**, add:
   - `crm.objects.contacts.read`
   - `crm.objects.deals.read`
   - `crm.objects.companies.read`
5. Click **Create app** and copy the **Access Token**

### 2. Clone and configure

```bash
git clone https://github.com/developerlabsai/hybriq-hubspot-starter.git
cd hybriq-hubspot-starter
cp .env.example .env
```

Edit `.env` with your keys:
```env
HYBRIQ_API_KEY=hiq_live_your_key
ANTHROPIC_API_KEY=sk-ant-your_key
HUBSPOT_ACCESS_TOKEN=pat-your-token
HUBSPOT_PORTAL_ID=your-portal-id
```

### 3. Install and run

```bash
npm install
npm run dev
```

### 4. Test it

Score a lead:
```bash
curl -X POST http://localhost:3000/api/score-lead \
  -H "Content-Type: application/json" \
  -d '{"contactId": "123", "companyData": {"name": "Acme Inc", "size": "500", "industry": "SaaS"}}'
```

Summarize a deal:
```bash
curl -X POST http://localhost:3000/api/deal-summary \
  -H "Content-Type: application/json" \
  -d '{"dealId": "456", "stage": "Contract Sent"}'
```

Draft a follow-up email:
```bash
curl -X POST http://localhost:3000/api/draft-email \
  -H "Content-Type: application/json" \
  -d '{"dealContext": "Demo completed last week, prospect asked about pricing", "recipientName": "Sarah Chen", "tone": "professional"}'
```

Check your HybrIQ dashboard — you'll see each execution logged with cost, tokens, and cache status.

## HubSpot Webhook Setup

To receive real-time CRM events:

1. Expose your server with a tunnel (e.g., `npx ngrok http 3000`)
2. In HubSpot, go to **Settings > Integrations > Private Apps > your app > Webhooks**
3. Subscribe to events:
   - `deal.propertyChange` (triggers deal summary on stage changes)
   - `contact.creation` (triggers lead scoring on new contacts)
4. Set the webhook URL to `https://your-tunnel.ngrok.io/webhooks/hubspot`

## Customization

### Change the AI model

Edit `src/config.ts`:
```typescript
export const config = {
  defaultModel: "claude-sonnet-4-5-20250929",  // Change this
  // ...
};
```

### Add a new agent

1. Create a new file in `src/agents/` (copy `lead-scorer.ts` as a template)
2. Define your system prompt and function
3. Register a new endpoint in `src/platform/hubspot-app.ts`

## Deploy

### Railway (one-click)

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/template)

Add your environment variables in Railway's dashboard.

### Docker

```bash
docker build -t hybriq-hubspot .
docker run -p 3000:3000 --env-file .env hybriq-hubspot
```

## What HybrIQ Gives You

- **Caching** — Same lead scored twice? Second time costs $0
- **Cost tracking** — See exactly what each AI call costs in the dashboard
- **Model switching** — Swap Claude for GPT-4 with one config change
- **BYOK** — Use your own API keys, keep 92%+ margins
- **Retry logic** — Automatic retries with exponential backoff on transient failures

## Project Structure

```
src/
├── hybriq.ts          # HybrIQ SDK initialization
├── config.ts          # App configuration (model, tokens, metadata)
├── index.ts           # Entry point
├── platform/
│   └── hubspot-app.ts # Express server with webhook + API endpoints
└── agents/
    ├── lead-scorer.ts    # Lead scoring agent
    ├── deal-summary.ts   # Deal intelligence agent
    └── email-drafter.ts  # Email drafting agent
```

## License

MIT

---

Built with [HybrIQ](https://hybriq.dev) — the AI backend that gets cheaper the more you use it.
