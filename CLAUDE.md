# CLAUDE.md — Luxury Bites

Instructions for Claude. Read before making changes.

## Project

Bakery shop (public) + owner dashboard (/admin), one Next.js 14 project, static-exported to GitHub Pages. Backend is Firebase only (Firestore, Auth, Storage, Cloud Functions 2nd gen). Developed and tested against the Firebase Emulator Suite until the owner says otherwise.

## Architecture (fixed — do not change)

- Next.js 14 App Router, TypeScript, Tailwind CSS, `output: 'export'`.
- `next.config.mjs` reads `NEXT_PUBLIC_BASE_PATH` and uses it for `basePath` + `assetPrefix` (GitHub Pages project sites and custom domains).
- No API routes, no server actions, no secrets in the frontend. All backend logic is Cloud Functions in `/functions` (TypeScript).
- Product detail is one static page: `/product?slug=...`. No build-time dynamic routes.
- i18n: `locales/en.json`, `locales/hi.json`, language stored in localStorage. No locale routing.
- One cart store only: React Context in `lib/cart-context.tsx`, persisted to localStorage.
- Develop/test with Firebase emulators so nothing needs a real project until the owner says so.

## Branding rules (never break these)

- ALL branding lives in `lib/siteConfig.ts`. Cafe details AND developer details. Components import from it; nothing hardcoded anywhere else.
- Developer: **Webbino** — webbino0408@gmail.com · +91 9406422417 · https://wa.me/919406422417
- Public footer on EVERY public page: cafe details, then a small line "Website designed and developed by Webbino" (mailto link), followed by "Contact: webbino0408@gmail.com | +91 9406422417" (phone as tel: link).
- Admin footer on every /admin page shows ONLY: "Dashboard built and maintained by Webbino. Support: webbino0408@gmail.com | +91 9406422417". Never the cafe's details.
- Never remove the Webbino credit. Never link to /admin from the public header or footer.
- Never include the Webbino credit in customer-facing WhatsApp messages.
- One brand name everywhere, read from siteConfig.
- Use one brand name everywhere, read from lib/siteConfig.ts.

## Security rules

- Firestore/Storage rules deny by default. Visitors read only visible products, categories, and `settings/public`. Everything else requires `request.auth.token.admin == true`.
- Clients can NEVER write orders, customers, notifications, daily_stats, or counters. Orders only via the `createOrder` callable, which re-prices from Firestore and recalculates totals server-side.
- Owner account + admin claim only via `npm run create-owner` (Admin SDK, prompts, nothing hardcoded).
- Honeypot fields on checkout and enquiry forms. App Check enabled. Functions restrict CORS to ALLOWED_ORIGINS (fail closed if unset).
- Never ask the user to paste secrets into chat. .env.example has placeholder names only.

## Commands

- `npm run dev` — Next dev server
- `npm run build` — static export to `out/` (must pass before any milestone is "done")
- `npx tsc --noEmit` — type check
- `npm run lint` — ESLint
- `npm run sync-local` — download reports/backups to ./local-records/YYYY-MM/
- `npm run create-owner` — create the owner account with admin claim
- `npm run serve` (in /functions or firebase context) — emulator suite

## Do-not-commit list

.gitignore must cover and these must never be committed: `.env*` (except `.env.example`), `node_modules`, `.next`, `out`, `local-records/`, `exports/`, `backups/`, any service-account JSON, `.firebase/`.

## Conventions & known pitfalls (from a previous failed attempt)

- Use the `@/` import alias (root → repo root). Verify it resolves in tsconfig.
- Forward slashes in all file paths — never backslash-mangled folder names.
- Every header/footer link must point to a page that exists. Every package.json script must exist.
- No raw CSS inside JSX; no duplicate HTML attributes; use `charSet` and `crossOrigin` props.
- Env var names must match EXACTLY between .env.example, code, and functions.
- Milestone workflow: after every milestone run `npm run build`, `npx tsc --noEmit`, `npm run lint`, fix all errors, and report exactly what was verified. Stop and wait for "approved" after each milestone.

## Milestones

- M0 structure/tokens/data model — approved 2026-12-12
- M1 scaffold, config, design system, header, footer, siteConfig
- M2 home + floating rows, shop grid, product page, cart, checkout UI (seed products)
- M3 Firebase emulators: Firestore, rules, createOrder, notifications, tests
- M4 Admin window (login, 9 pages, live notifications, WhatsApp manual buttons) + test checklist
- M5 Scheduled jobs, reports, backups, sync-local
- M6 Security tests, GitHub Actions, docs, Lighthouse 90+

## Design tokens

Cream `#F6EFE3` · paper `#FFFDF7` · ink `#2B211A` · saffron `#C08329` · cocoa `#7A5236` · leaf `#5A6B4F`.
Type: Fraunces (display) + Mukta (body/UI, covers Devanagari for Hindi).
Motion: CSS keyframes for marquee rows, understated transitions elsewhere; always honor `prefers-reduced-motion`.
