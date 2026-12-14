Built by Webbino

# Launch Checklist

## Pre-Launch Verification

### Code Quality
- [ ] Run `npm run build` — must pass without errors
- [ ] Run `npx tsc --noEmit` — no type errors
- [ ] Run `npm run lint` — no errors (warnings only OK)

### Firebase Emulator Tests
- [ ] Run `npm run sync-local` to export latest data
- [ ] Run `npx tsx scripts/seed-emulator.ts` to re-seed emulator data
- [ ] Run all Jest tests with `npm run test -- --runInBand`
- [ ] Verify 45+ tests pass

### Admin Panel
- [ ] Admin login works with owner account
- [ ] All 9 admin pages load correctly:
  - [ ] Overview page with live stats and orders
  - [ ] Orders page with filtering and search
  - [ ] Order detail page with status update
  - [ ] Products page with CRUD operations
  - [ ] Revenue page with charts
  - [ ] Customers page with order history
  - [ ] Enquiries page
  - [ ] Settings page
  - [ ] Help page with Webbino contact details
- [ ] WhatsApp buttons work on order detail page
- [ ] Status badges display correctly

### Security
- [ ] Firestore security rules deny by default
- [ ] Orders only via `createOrder` callable
- [ ] Admin claim verified via `checkAdminStatus` callable
- [ ] Honeypot fields present on forms
- [ ] App Check enabled

### Branding
- [ ] All branding reads from `lib/siteConfig.ts`
- [ ] Public footer: cafe details + "Website designed and developed by Webbino"
- [ ] Admin footer: "Dashboard built and maintained by Webbino. Support: webbino0408@gmail.com | +91 9406422417"
- [ ] Webbino credit NOT in WhatsApp messages

### Content
- [ ] Products seeded with categories, prices, stock
- [ ] Orders test data present
- [ ] Customers seeded
- [ ] Enquiries test data present
- [ ] Settings configured (currency, business hours, etc.)

### Deployment
- [ ] GitHub secrets configured (NEXT_PUBLIC_BASE_PATH, NEXT_PUBLIC_BASE_URL, NEXT_PUBLIC_FIREBASE_PROJECT_ID, FIREBASE_TOKEN)
- [ ] .gitignore covers all do-not-commit items
- [ ] .env.example has placeholder names only
- [ ] GitHub Actions workflows CI and deploy tested

## Post-Launch

### Monitoring
- [ ] Check Lighthouse scores (target 90+)
- [ ] Verify GitHub Pages site loads correctly
- [ ] Verify Cloud Functions deployed and functional
- [ ] Monitor Firebase console for errors

### Ongoing
- [ ] Run `npm run sync-local` weekly to backup data
- [ ] Re-seed emulator monthly
- [ ] Update deployment documentation if changes made