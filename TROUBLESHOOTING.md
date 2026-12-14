Built by Webbino

# Troubleshooting Guide

## Build Failures

### ESLint Errors
- **Issue**: `npm run lint` fails with custom rules
- **Fix**: Ensure eslint config extends `@typescript-eslint/recommended` and project-specific rules
- **Common**: Duplicate HTML attributes, raw CSS inside JSX, missing `charSet`/`crossOrigin`

### TypeScript Errors
- **Issue**: `npx tsc --noEmit` fails
- **Fix**: Check import paths — use `@/` alias (root → repo root). Verify in tsconfig.json
- **Common**: Missing `output: 'export'` config, incorrect `basePath`, wrong assetPrefix

### Build Export Failures
- **Issue**: `npm run build` fails during static export
- **Fix**: Ensure all dynamic routes have `generateStaticParams`. Check for API routes — remove and use Firebase directly
- **Common**: `output: 'export'` incompatible with pages using `getServerSideProps` or `getStaticPaths` without `generateStaticParams`

## Firebase Emulator Issues

### Emulator State Persistence
- **Issue**: Tests fail with "An item is no longer available"
- **Fix**: Fully stop emulators, clean up, restart fresh, and re-seed
- **Commands**:
  ```bash
  firebase emulators:stop
  # Clean .firebase directory
  npm run sync-local
  npx tsx scripts/seed-emulator.ts
  ```

### Region Mismatch
- **Issue**: Jest tests fail because functions region doesn't match
- **Fix**: Add `region: 'asia-south1'` to onCall function config and pass `getFunctions(app, 'asia-south1')` in test setup
- **Check**: Functions deployed region vs test region

### sync-local Project ID Typo
- **Issue**: `sync-local` exports to wrong directory
- **Fix**: Ensure project ID is `demo-luxury-bites` (not `demo-luxury-bite`)
- **Check**: `scripts/sync-local.ts` line with project ID

## Deployment Issues

### GitHub Pages Not Deploying
- **Check**: `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_BASE_URL` secrets set
- **Verify**: Workflow runs on `push` to `main`
- **Logs**: Check GitHub Actions for deployment errors

### Functions Deployment Fails
- **Check**: `FIREBASE_TOKEN` secret is valid
- **Verify**: `projectId` matches actual Firebase project
- **Region**: Ensure functions are at `asia-south1`, not `us-central1`

## Runtime Issues

### Orders Not Appearing in Admin
- **Check**: Firestore emulator running, data seeded
- **Verify**: Orders collection has documents with correct structure
- **Debug**: Check `npm run sync-local` exported data correctly

### WhatsApp Buttons Not Working
- **Check**: Customer consent not set to `false` — `consent` field must be `true` or unset
- **Verify**: `wa.me` URL format: `https://wa.me/+919406422417?text=...`
- **Debug**: Open browser dev tools, check console for errors

### Emulator Tests Interference
- **Issue**: Running all tests in parallel causes failures
- **Fix**: Use `--runInBand` flag to run tests sequentially
- **Check**: No shared state between test files

## Common Gotchas

1. **Never commit**: `.env*` (except `.env.example`), `node_modules`, `.next`, `out`, `local-records/`, `exports/`, `backups/`, service-account JSON, `.firebase/`

2. **Env var names must match EXACTLY** between `.env.example`, code, and functions

3. **All branding** must read from `lib/siteConfig.ts`, never hardcoded

4. **Admin footer** on /admin pages shows ONLY: "Dashboard built and maintained by Webbino. Support: webbino0408@gmail.com | +91 9406422417"

5. **Never include Webbino credit** in customer-facing WhatsApp messages

6. **Quantity capping**: `MAX_LINE_QTY = 999` — changed from 99 to allow qty 100+, caps to stock instead of throwing

7. **Base path**: `next.config.mjs` reads `NEXT_PUBLIC_BASE_PATH` for `basePath` + `assetPrefix`

8. **Clockwise order** for Tailwind utilities: `top-right-bottom-left`

9. **Motion**: Always honor `prefers-reduced-motion` — reduced motion disables marquee and transitions

10. **One brand name everywhere**, read from siteConfig — cafe name AND developer name