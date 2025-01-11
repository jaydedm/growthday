import { formatPhoneNumber } from './formatPhoneNumber'; // adjust the path as needed

describe('formatPhoneNumber', () => {
  it('should Simple US number without country code defaults to +1', () => {
    expect(formatPhoneNumber('1234567890')).toBe('+11234567890');
  });

  it('should Simple US number with explicit US country code', () => {
    expect(formatPhoneNumber('1234567890', '1')).toBe('+11234567890');
  });

  it('should Non-numeric characters in the phone number are cleaned', () => {
    expect(formatPhoneNumber('(123) 456-7890')).toBe('+11234567890');
  });

  it('should Valid two-digit country code (e.g., 44 for UK)', () => {
    expect(formatPhoneNumber('2071234567', '44')).toBe('+442071234567');
  });

  it('should Invalid country code defaults back to +1', () => {
    expect(formatPhoneNumber('2071234567', '999')).toBe('+12071234567');
  });

  it('should Phone number already includes a leading + (treat as full E.164)', () => {
    expect(formatPhoneNumber('+442071234567')).toBe('+442071234567');
  });

  it('should Phone number exceeds 15 digits and should be truncated', () => {
    expect(formatPhoneNumber('12345678901234567890', '1')).toBe(
      '+112345678901234'
    );
  });

  it('should Invalid format after cleaning should return undefined', () => {
    expect(formatPhoneNumber('abcde')).toBeUndefined();
  });

  it('should Empty string should return undefined', () => {
    expect(formatPhoneNumber('')).toBeUndefined();
  });

  it('should Invalid input should return undefined', () => {
    expect(formatPhoneNumber('(1__) ___-____')).toBeUndefined();
  });

  it('should not allow 0 as the only digit', () => {
    expect(formatPhoneNumber('0')).toBeUndefined();
  });

  it('should not allow negative numbers', () => {
    expect(formatPhoneNumber('-2')).toBeUndefined();
  });
});
