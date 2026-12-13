# Luxury Bakes

A complete bakery website with public storefront and owner admin dashboard.

## Architecture

- **Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS, static-exported to GitHub Pages
- **Backend**: Firebase (Firestore, Auth, Storage, Cloud Functions 2nd gen)
- **Emulators**: Developed/tested with Firebase Emulator Suite

## Branding

All branding lives in `lib/siteConfig.ts`. 

- **Cafe**: Details stored in `lib/siteConfig.ts`
- **Developer**: Webbino — webbino0408@gmail.com · +91 9406422417 · https://wa.me/919406422417

Public footer shows cafe details + "Website designed and developed by Webbino" link.
Admin footer shows ONLY: "Dashboard built and maintained by Webbino. Support: webbino0408@gmail.com | +91 9406422417".

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Next dev server |
| `npm run build` | Static export to `out/` |
| `npx tsc --noEmit` | Type check |
| `npm run lint` | ESLint |
| `npm run sync-local` | Download reports/backups to `./local-records/YYYY-MM/` |
| `npm run create-owner` | Create owner account with admin claim |
| `npm run serve` | Start emulator suite |

## Do-not-commit

`.env*`, `node_modules`, `.next`, `out`, `local-records/`, `exports/`, `backups/`, service-account JSON

## Milestones

- M0: Structure/tokens/data model ✅
- M1: Scaffold, config, design system, header, footer, siteConfig ✅
- M2: Home, floating rows, shop grid, product page, cart, checkout ✅
- M3: Firebase emulators, Firestore, rules, createOrder, notifications, tests ✅
- M4: Admin window (login, 9 pages, live notifications, WhatsApp buttons) ✅
- M5: Scheduled jobs, reports, backups, sync-local ✅
- M6: Security tests, GitHub Actions, docs, Lighthouse 90+ 🔄

## Design Tokens

- Cream: `#F6EFE3`
- Paper: `#FFFDF7`
- Ink: `#2B211A`
- Saffron: `#C08329`
- Cocoa: `#7A5236`
- Leaf: `#5A6B4F`

**Typeface**: Fraunces (display) + Mukta (body/UI, Devanagari for Hindi)

**Motion**: CSS keyframes for marquee rows, respects `prefers-reduced-motion`