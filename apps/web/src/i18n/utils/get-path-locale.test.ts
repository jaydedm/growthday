import { getPathLocale } from './get-path-locale'; // Adjust the import path as needed

jest.mock('@/i18n/config', () => ({
  i18nConfig: {
    locales: ['en-US', 'fr-FR', 'es-ES'],
  },
}));

describe('getPathLocale', () => {
  it('should identify the locale at the start of the pathname', () => {
    expect(getPathLocale('/en-US/about')).toBe('en-US');
    expect(getPathLocale('/fr-FR/contact')).toBe('fr-FR');
    expect(getPathLocale('/es-ES')).toBe('es-ES');
  });

  it('should return undefined for pathnames without a valid locale', () => {
    expect(getPathLocale('/about')).toBeUndefined();
    expect(getPathLocale('/contact')).toBeUndefined();
    expect(getPathLocale('/jp-JP/about')).toBeUndefined();
  });

  it('should handle trailing slashes correctly', () => {
    expect(getPathLocale('/en-US/')).toBe('en-US');
    expect(getPathLocale('/fr-FR/about/')).toBe('fr-FR');
  });

  it('should return the locale even for root locale paths', () => {
    expect(getPathLocale('/en-US')).toBe('en-US');
    expect(getPathLocale('/fr-FR')).toBe('fr-FR');
  });
});
