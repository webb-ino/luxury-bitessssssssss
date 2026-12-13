"use strict";
// Admin-only callable functions.
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkAdminStatus = void 0;
const https_1 = require("firebase-functions/v2/https");
const auth_1 = require("firebase-admin/auth");
exports.checkAdminStatus = (0, https_1.onCall)({ region: 'asia-south1' }, async (request) => {
    const { uid } = request.data ?? {};
    if (!uid) {
        throw new https_1.HttpsError('invalid-argument', 'UID required');
    }
    try {
        const userRecord = await (0, auth_1.getAuth)().getUser(uid);
        const isAdmin = userRecord.customClaims?.admin === true;
        return { isAdmin };
    }
    catch {
        return { isAdmin: false };
    }
});
