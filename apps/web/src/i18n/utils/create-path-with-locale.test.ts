import { createPathWithLocale } from './create-path-with-locale';
import { getPathLocale } from './get-path-locale';

jest.mock('./get-path-locale');

describe('createPathWithLocale', () => {
  beforeEach(() => {
    (getPathLocale as jest.Mock).mockImplementation((pathname) =>
      pathname.startsWith('/en/')
        ? 'en'
        : pathname.startsWith('/fr/')
          ? 'fr'
          : undefined
    );
  });

  it('should create path with locale without basePath', () => {
    const result = createPathWithLocale({
      pathname: '/en/about',
      locale: 'fr',
    });

    expect(result).toBe('/fr/about');
  });

  it('should create path with locale and search params', () => {
    const result = createPathWithLocale({
      pathname: '/en/about',
      locale: 'fr',
      search: '?query=123',
    });

    expect(result).toBe('/fr/about?query=123');
  });

  it('should create path with locale and search params without ?', () => {
    const result = createPathWithLocale({
      pathname: '/en/about',
      locale: 'fr',
      search: 'query=123',
    });

    expect(result).toBe('/fr/about?query=123');
  });

  it('should create path with locale, basePath, and search params', () => {
    const result = createPathWithLocale({
      pathname: '/about',
      locale: 'fr',
      basePath: '/base',
      search: '?query=123',
    });

    expect(result).toBe('/base/fr/about?query=123');
  });

  it('should handle pathname without locale prefix', () => {
    const result = createPathWithLocale({
      pathname: '/contact',
      locale: 'fr',
    });

    expect(result).toBe('/fr/contact');
  });

  it('should handle empty search correctly', () => {
    const result = createPathWithLocale({
      pathname: '/about',
      locale: 'fr',
      search: '',
    });

    expect(result).toBe('/fr/about');
  });
});
