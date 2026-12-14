Built by Webbino

# Deployment Guide

## Prerequisites

- Node.js 20.x or later
- Firebase CLI with access to the `demo-luxury-bites` project
- GitHub repository with secrets configured

## Frontend Deployment (GitHub Pages)

1. Ensure `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_BASE_URL` are set in GitHub repository secrets
2. Push to the `main` branch to trigger the CI/CD pipeline
3. The frontend workflow will:
   - Run lint and typecheck
   - Build the Next.js static export
   - Deploy to GitHub Pages using `peaceiris/actions-gh-pages@v3`

## Cloud Functions Deployment

1. Ensure `FIREBASE_TOKEN` secret is set in GitHub repository
2. The deploy workflow will build functions and deploy to `asia-south1` region
3. The project ID is read from `NEXT_PUBLIC_FIREBASE_PROJECT_ID` secret (defaults to `demo-luxury-bites`)

## Environment Variables

The following environment variables must be configured in GitHub repository secrets:

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_BASE_PATH` | Base path for GitHub Pages deployment (e.g., `/luxury-bites/`) | Yes, if not root domain |
| `NEXT_PUBLIC_BASE_URL` | Base URL for the deployed site | Yes |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `FIREBASE_TOKEN` | Firebase auth token for CLI actions | Yes |

## Local Development

```bash
# Start dev server
npm run dev

# Run emulators
npm run serve

# Build for export
npm run build

# Typecheck
npx tsc --noEmit

# Lint
npm run lint
```

## Rollback

To rollback the frontend, redeploy a previous commit or use GitHub Pages' built-in rollback feature.
To rollback functions, use the Firebase CLI: `firebase functions:deploy --only <functionName>`