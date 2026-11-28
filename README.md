# Zodiac Punch: prototype site (Phase 1: customer-facing MVP)

An unofficial design prototype for Zodiac Punch LLC, a pre-launch tequila cocktail brand.
All can artwork and colours are **placeholders** until the founder supplies real brand assets.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: leave empty for demo mode
npm run dev                  # http://localhost:3000
```

**Demo mode:** with no Supabase keys, forms validate and show success, and leads are only logged in the terminal.

## Connect Supabase (to save real leads)

1. Create a free Supabase project.
2. SQL Editor → paste and run `supabase/migrations/001_init.sql`.
3. Project Settings → API → copy the URL and **service_role** key into `.env.local`.
4. Restart `npm run dev`. Submissions now go into the `leads` table, and the hero shows a live waitlist count.

## How it works

```
Browser form ─► Server Action (src/app/actions.ts)
                 1. honeypot check (bots)
                 2. rate limit by IP
                 3. Zod validation (src/lib/lead-schema.ts)
                 4. insert into Supabase `leads` (service role, server only)
                 5. POST to n8n webhook → emails / alerts / CRM (Phase 4)
```

| File | What it does |
|---|---|
| `src/app/page.tsx` | Page layout, product facts, award, wholesale section, cached waitlist counter |
| `src/components/Experience.tsx` | Client state: selected sign shared by the hero can, picker and form |
| `src/components/CanScene.tsx` | React Three Fiber scene: procedural can with a canvas-drawn label |
| `src/components/CanFallback.tsx` | SVG can for no-WebGL devices and reduced-motion users |
| `src/components/AgeGate.tsx` | 21+ affirmation, remembered per browser |
| `src/components/LeadForm.tsx` | Waitlist / wholesale / events form using `useActionState` |
| `supabase/migrations/001_init.sql` | Tables, enums, constraints, indexes, RLS, stats view |

## Decisions worth understanding

- **Server Action instead of an API route.** It's less code, the form still works without JavaScript, and secrets stay on the server.
- **Service role on the server, no anon access to `leads`.** Row Level Security is on, and the public key can't read or write leads at all, so a leaked browser key exposes nothing. Admin access goes through `is_staff()` policies (Phase 5 dashboard).
- **Duplicate prevention in the database.** There's a unique index on `(email, category)`. The action catches error `23505` and answers "already on the list".
- **Save first, then n8n.** If the webhook is down, the lead is still stored.
- **3D is loaded lazily** (`next/dynamic`, `ssr: false`) and skipped on devices without WebGL or with reduced motion.
- **Next.js 16 Cache Components.** The counter uses `"use cache"` + `cacheLife("minutes")`, not `export const revalidate`.
- **Fonts are self-hosted** from npm (`@fontsource-variable/*`), so there are no runtime calls to Google.

## Known limits

- The rate limiter is in-memory (per server instance). Use Upstash/Redis or a DB check in production.
- The age gate is an affirmation, not legal age verification.
- The privacy policy and terms links are placeholders. The business must supply real ones.
- The story copy is a placeholder until the founder approves it.

## Next phases

- **Phase 4:** n8n workflow (webhook secret check → confirmation email → founder alert → wholesale tag → error alerts)
- **Phase 5:** `/admin` with Supabase Auth: leads table, filters, status, CSV export, sign-ups by state and sign
- **Later:** real GLB can model from Blender, shareable sign cards, HubSpot sync
