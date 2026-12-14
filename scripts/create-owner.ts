// create-owner — CLI to create the owner account and set the admin custom claim.
// Works with Firebase Emulator Suite (NEXT_PUBLIC_USE_EMULATORS=true) or production.
// Usage: npm run create-owner

import { initializeApp, applicationDefault, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const rl = readline.createInterface({ input: stdin, output: stdout });

async function main() {
  const useEmulator = process.env.NEXT_PUBLIC_USE_EMULATORS === 'true';

  // Initialize Admin SDK
  if (getApps().length === 0) {
    if (useEmulator) {
      // Emulator: no credentials needed; point the Admin SDK at the emulator.
      process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
      process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
      initializeApp({ projectId: 'demo-luxury-bites' });
    } else {
      // Production: expects GOOGLE_APPLICATION_CREDENTIALS or service account
      initializeApp({ credential: applicationDefault() });
    }
  }

  const auth = getAuth();
  const db = getFirestore();

  console.log('');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║           Luxury Bites — Create Owner Account              ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`Mode: ${useEmulator ? 'Emulator (demo-luxury-bites)' : 'Production'}`);
  console.log('');

  // Get email
  let email = '';
  while (!email) {
    email = (await rl.question('Owner email: ')).trim().toLowerCase();
    if (!email || !email.includes('@')) {
      console.log('Please enter a valid email address.');
      email = '';
    }
  }

  // Get password
  let password = '';
  while (!password || password.length < 6) {
    password = (await rl.question('Password (min 6 chars): ')).trim();
    if (!password || password.length < 6) {
      console.log('Password must be at least 6 characters.');
    }
  }

  // Get display name (optional)
  const displayName = (await rl.question('Display name (optional): ')).trim() || 'Owner';

  console.log('');
  console.log('Creating account...');

  try {
    // Create or get user
    let userRecord;
    try {
      userRecord = await auth.createUser({
        email,
        password,
        displayName,
        emailVerified: true,
      });
      console.log(`✅ User created: ${userRecord.uid}`);
    } catch (err: any) {
      if (err.code === 'auth/email-already-exists') {
        userRecord = await auth.getUserByEmail(email);
        console.log(`ℹ️  User already exists: ${userRecord.uid}`);
        // Update password if needed
        await auth.updateUser(userRecord.uid, { password, emailVerified: true });
        console.log('✅ Password updated and email verified.');
      } else {
        throw err;
      }
    }

    // Set admin custom claim
    await auth.setCustomUserClaims(userRecord.uid, { admin: true });
    console.log('✅ Admin claim set (admin: true).');

    // Create a customer document for consistency (optional, but useful for queries)
    try {
      await db.collection('customers').doc(userRecord.uid).set({
        email,
        displayName,
        phone: null,
        createdAt: new Date(),
        isOwner: true,
      }, { merge: true });
      console.log('✅ Customer document created/updated.');
    } catch (err) {
      console.warn('⚠️  Could not create customer document (non-critical):', err);
    }

    console.log('');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║  SUCCESS — Owner account ready                              ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Email: ${email}`);
    console.log(`UID:   ${userRecord.uid}`);
    console.log('');
    console.log('You can now sign in at /admin/login');
    console.log('');

  } catch (err) {
    console.error('');
    console.error('❌ Error:', err);
    process.exit(1);
  } finally {
    rl.close();
  }
}

main();