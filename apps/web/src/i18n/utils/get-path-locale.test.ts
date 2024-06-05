import { getPathLocale } from './get-path-locale'; // Adjust the import path as needed

jest.mock('@/i18n/config', () => ({
  i18nConfig: {
    locales: ['en', 'fr', 'es'],
  },
}));

describe('getPathLocale', () => {
  it('should identify the locale at the start of the pathname', () => {
    expect(getPathLocale('/en/about')).toBe('en');
    expect(getPathLocale('/fr/contact')).toBe('fr');
    expect(getPathLocale('/es')).toBe('es');
  });

  it('should return undefined for pathnames without a valid locale', () => {
    expect(getPathLocale('/about')).toBeUndefined();
    expect(getPathLocale('/contact')).toBeUndefined();
    expect(getPathLocale('/jp/about')).toBeUndefined();
  });

  it('should handle trailing slashes correctly', () => {
    expect(getPathLocale('/en/')).toBe('en');
    expect(getPathLocale('/fr/about/')).toBe('fr');
  });

  it('should return the locale even for root locale paths', () => {
    expect(getPathLocale('/en')).toBe('en');
    expect(getPathLocale('/fr')).toBe('fr');
  });
});
