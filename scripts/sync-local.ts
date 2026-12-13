// Sync local records from Firebase Emulator Suite.
// Downloads collections to ./local-records/YYYY-MM/ for a given project.
// Usage: npx tsx scripts/sync-local.ts [projectId]
// If no projectId is given, uses NEXT_PUBLIC_FIREBASE_PROJECT_ID or 'demo-luxury-bites'.

import { execSync } from 'child_process';
import { mkdirSync } from 'fs';
import { join } from 'path';

// Resolve project ID from env or default
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'demo-luxury-bites';

// Format date as YYYY-MM-DD in IST (India Standard Time)
const now = new Date();
const istNow = new Date(
  now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
);
const today = istNow.toISOString().split('T')[0];

const targetDir = join(process.cwd(), 'local-records', today);

// Ensure directory exists
mkdirSync(targetDir, { recursive: true });

console.log(`Syncing data for ${projectId} as of ${today}...`);

try {
  // Create target directory
  mkdirSync(targetDir, { recursive: true });

  // Run firebase emulators:export to download all data
  // This exports from the running emulator suite
  const exportCmd = `npx firebase emulators:export "local-records/${today}" --project ${projectId} --force`;
  execSync(exportCmd, { stdio: 'inherit' });

  console.log(`\nSync complete. Records saved to: local-records/${today}/`);
} catch (err) {
  console.error('Sync failed:', err);
  process.exit(1);
}