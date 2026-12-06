# RayneOps AI website (ai.rayneops.dev)

Marketing and enquiry site for RayneOps AI: AI engineering, automation and agentic systems for business operations.
Built on the same stack and design system as the main RayneOps site (`GTM Company/RayneOps-Web`), themed with the RayneOps
brand-asset palette (navy 950, mint 600/500/400, off-white, Geist).

## Pages

`/`, `/solutions`, `/solutions/business-operations-assistant`, `/solutions/hotel-receptionist`,
`/solutions/real-estate-sales-agent`, `/services`, `/how-we-work`, `/about`, `/contact`, `/legal`.
`src/lib/data/routes.ts` is the list read by the sitemap and the E2E suite.

## Content rules

- The three solutions are described as demonstration solutions and delivery foundations, never as live products.
  The status text is `SOLUTION_STATUS` in `src/lib/data/solutions.ts`. Update it only when it becomes true.
- No testimonials, client logos, statistics or guaranteed outcomes (enforced by `content.test.ts` and `e2e/content.spec.ts`).
- The name "Company 2" must not appear anywhere.

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm test             # vitest
npm run build        # set NEXT_PUBLIC_SITE_URL=https://ai.rayneops.dev for production
E2E_SKIP_BUILD=1 NEXT_PUBLIC_SITE_URL=https://ai.rayneops.dev npx playwright test
```

## Deployment (Vercel)

Nothing has been deployed. Set in the Vercel project (see `.env.example`):

- `NEXT_PUBLIC_SITE_URL=https://ai.rayneops.dev`
- `BREVO_API_KEY`, `BREVO_SENDER_EMAIL` (enquiry email; without them the form reports "temporarily unavailable" and shows the direct address)
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RATE_LIMIT_HMAC_SECRET` (required in production; the form fails closed without them)

Attach the domain `ai.rayneops.dev`. Only that host is indexable; previews and other hosts are `noindex`.
Rate-limit keys use the prefix `rayneops:ai:`, so this site can share an Upstash database with the main site without sharing counters.

## Contact details

Email and WhatsApp in `src/lib/config/site.ts` are the same RayneOps details as the main site. Change them there if this
practice should use its own.
