import { dir } from './dir';

describe('dir', () => {
  it('should return "rtl" for RTL languages', () => {
    // Testing a few RTL languages
    expect(dir('ar')).toBe('rtl'); // Arabic
    expect(dir('he')).toBe('rtl'); // Hebrew
    expect(dir('ur')).toBe('rtl'); // Urdu
    expect(dir('fa')).toBe('rtl'); // Persian
    expect(dir('ar-EG')).toBe('rtl'); // Arabic, Egypt variant
  });

  it('should return "ltr" for LTR languages and unrecognized codes', () => {
    // Testing a few LTR languages
    expect(dir('en')).toBe('ltr'); // English
    expect(dir('es')).toBe('ltr'); // Spanish
    expect(dir('zh')).toBe('ltr'); // Chinese
    // Testing an unrecognized language code
    expect(dir('xyz')).toBe('ltr'); // Not a real language code
  });

  it('should return "ltr" when no language code is provided', () => {
    expect(dir()).toBe('ltr');
    expect(dir('')).toBe('ltr');
  });

  it('should handle language codes with multiple subtags', () => {
    // Arabic in Latin script (hypothetical example)
    expect(dir('ar-Latn')).toBe('rtl');
    // Spanish as spoken in Mexico
    expect(dir('es-MX')).toBe('ltr');
  });
});
