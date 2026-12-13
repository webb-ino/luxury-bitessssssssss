"use strict";
// Shared pricing + validation helpers for Cloud Functions.
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAllowedOrigins = parseAllowedOrigins;
exports.normalizePhoneE164 = normalizePhoneE164;
exports.isNonEmptyString = isNonEmptyString;
exports.isDateTodayOrFuture = isDateTodayOrFuture;
exports.isTimeSlot = isTimeSlot;
// Security rule for CORS: fail closed if ALLOWED_ORIGINS is unset.
function parseAllowedOrigins(raw) {
    if (!raw)
        return [];
    return raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
}
// Normalize an Indian phone number to E.164, defaulting country to +91.
// Accepts: +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX (10 digits).
function normalizePhoneE164(raw) {
    if (typeof raw !== 'string')
        return null;
    const digits = raw.replace(/[^\d+]/g, '');
    let e164;
    if (digits.startsWith('+')) {
        e164 = '+' + digits.slice(1).replace(/\D/g, '');
    }
    else if (digits.startsWith('91') && digits.length === 12) {
        e164 = '+' + digits;
    }
    else if (digits.startsWith('0') && digits.length === 11) {
        e164 = '+91' + digits.slice(1);
    }
    else if (digits.length === 10) {
        e164 = '+91' + digits;
    }
    else {
        return null;
    }
    if (!/^\+\d{10,15}$/.test(e164))
        return null;
    return e164;
}
function isNonEmptyString(v, maxLen) {
    return typeof v === 'string' && v.trim().length > 0 && v.length <= maxLen;
}
function isDateTodayOrFuture(dateStr) {
    if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr))
        return false;
    const today = new Date();
    const istToday = today.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    return dateStr >= istToday;
}
function isTimeSlot(slot, validSlots) {
    return typeof slot === 'string' && validSlots.includes(slot);
}
