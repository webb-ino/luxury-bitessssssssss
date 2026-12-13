import {
  parseAllowedOrigins,
  normalizePhoneE164,
  isNonEmptyString,
  isDateTodayOrFuture,
  isTimeSlot,
} from '../functions/src/pricing';

describe('parseAllowedOrigins', () => {
  it('returns empty array when unset (fail closed)', () => {
    expect(parseAllowedOrigins(undefined)).toEqual([]);
    expect(parseAllowedOrigins('')).toEqual([]);
  });

  it('splits on commas and trims', () => {
    expect(parseAllowedOrigins('https://a.com, https://b.com ,')).toEqual([
      'https://a.com',
      'https://b.com',
    ]);
  });
});

describe('normalizePhoneE164', () => {
  it('normalizes 10-digit Indian numbers to +91', () => {
    expect(normalizePhoneE164('9876543210')).toBe('+919876543210');
  });

  it('strips spaces and separators', () => {
    expect(normalizePhoneE164('98765 43210')).toBe('+919876543210');
    expect(normalizePhoneE164('(98765) 43210')).toBe('+919876543210');
  });

  it('accepts 0-prefixed 11-digit numbers', () => {
    expect(normalizePhoneE164('09876543210')).toBe('+919876543210');
  });

  it('accepts 91-prefixed 12-digit numbers', () => {
    expect(normalizePhoneE164('919876543210')).toBe('+919876543210');
  });

  it('accepts explicit +91', () => {
    expect(normalizePhoneE164('+919876543210')).toBe('+919876543210');
  });

  it('accepts other country codes', () => {
    expect(normalizePhoneE164('+441632960961')).toBe('+441632960961');
  });

  it('rejects invalid input', () => {
    expect(normalizePhoneE164('123')).toBeNull();
    expect(normalizePhoneE164('987654321')).toBeNull();
    expect(normalizePhoneE164('not-a-phone')).toBeNull();
    expect(normalizePhoneE164('')).toBeNull();
    expect(normalizePhoneE164(9876543210)).toBeNull();
    expect(normalizePhoneE164(null)).toBeNull();
    expect(normalizePhoneE164(undefined)).toBeNull();
  });
});

describe('isNonEmptyString', () => {
  it('accepts non-empty strings within max length', () => {
    expect(isNonEmptyString('Aarav', 120)).toBe(true);
    expect(isNonEmptyString('  x  ', 10)).toBe(true);
  });

  it('rejects empty, whitespace-only, or oversized', () => {
    expect(isNonEmptyString('', 10)).toBe(false);
    expect(isNonEmptyString('   ', 10)).toBe(false);
    expect(isNonEmptyString('a'.repeat(121), 120)).toBe(false);
    expect(isNonEmptyString(42, 10)).toBe(false);
    expect(isNonEmptyString(null, 10)).toBe(false);
  });
});

describe('isDateTodayOrFuture', () => {
  it('accepts today (IST) and future dates', () => {
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    expect(isDateTodayOrFuture(today)).toBe(true);
    expect(isDateTodayOrFuture('2099-12-31')).toBe(true);
  });

  it('rejects past dates and malformed strings', () => {
    expect(isDateTodayOrFuture('2000-01-01')).toBe(false);
    expect(isDateTodayOrFuture('31-12-2099')).toBe(false);
    expect(isDateTodayOrFuture('2099/12/31')).toBe(false);
    expect(isDateTodayOrFuture(12345)).toBe(false);
  });
});

describe('isTimeSlot', () => {
  const slots = ['08:00–10:00', '10:00–12:00'];
  it('accepts a slot in the valid list', () => {
    expect(isTimeSlot('08:00–10:00', slots)).toBe(true);
  });

  it('rejects unknown or non-string slots', () => {
    expect(isTimeSlot('08:00 - 10:00', slots)).toBe(false);
    expect(isTimeSlot('99:00–99:00', slots)).toBe(false);
    expect(isTimeSlot(8, slots)).toBe(false);
    expect(isTimeSlot(null, slots)).toBe(false);
  });
});
