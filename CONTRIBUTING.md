# Contributing to Luxury Bakes

## Development Setup

1. Install dependencies: `npm install`
2. Run dev server: `npm run dev`
3. Run emulators: `npm run serve` (in /functions or firebase context)

## Adding New Features

1. Follow the existing architecture patterns
2. All branding must come from `lib/siteConfig.ts` — never hardcode cafe or developer details
3. Firestore rules deny by default; only visible products/categories/public are readable by unauthenticated visitors
4. Orders can only be created via the `createOrder` callable function

## Code Conventions

- Use `@/` import alias (configured in tsconfig.json)
- Forward slashes in all file paths — never backslash-mangled folder names
- Every header/footer link must point to a page that exists
- No raw CSS inside JSX; use Tailwind classes
- Env var names must match EXACTLY between .env.example, code, and functions
- Honor `prefers-reduced-motion` in all animations

## Pull Request Process

1. Create a feature branch from main
2. Implement the feature with tests
3. Run all verification gates:
   - `npm run build` — must pass
   - `npx tsc --noEmit` — no errors
   - `npm run lint` — no errors (only pre-existing warnings OK)
   - `npx jest --runInBand` — all tests pass
4. Submit PR — reviewer will check against CLAUDE.md branding rules

## Branding Rules (never break these)

- ALL branding lives in `lib/siteConfig.ts`
- Never remove the Webbino credit
- Never link to /admin from the public header or footer
- Never include the Webbino credit in customer-facing WhatsApp messages
- Admin footer on every /admin page shows ONLY: "Dashboard built and maintained by Webbino. Support: webbino0408@gmail.com | +91 9406422417"