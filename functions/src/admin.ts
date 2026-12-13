// Admin-only callable functions.

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getAuth } from 'firebase-admin/auth';

export const checkAdminStatus = onCall<{ uid: string }>(
  { region: 'asia-south1' },
  async (request) => {
    const { uid } = request.data ?? {};
    if (!uid) {
      throw new HttpsError('invalid-argument', 'UID required');
    }
    try {
      const userRecord = await getAuth().getUser(uid);
      const isAdmin = userRecord.customClaims?.admin === true;
      return { isAdmin };
    } catch {
      return { isAdmin: false };
    }
  },
);