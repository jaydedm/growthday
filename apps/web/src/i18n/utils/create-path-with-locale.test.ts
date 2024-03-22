import { createPathWithLocale } from './create-path-with-locale';
import { getPathLocale } from './get-path-locale';

jest.mock('./get-path-locale');

describe('createPathWithLocale', () => {
  beforeEach(() => {
    (getPathLocale as jest.Mock).mockImplementation((pathname) =>
      pathname.startsWith('/en-US/')
        ? 'en-US'
        : pathname.startsWith('/fr-FR/')
          ? 'fr-FR'
          : undefined
    );
  });

  it('should create path with locale without basePath', () => {
    const result = createPathWithLocale({
      pathname: '/en-US/about',
      locale: 'fr-FR',
    });

    expect(result).toBe('/fr-FR/about');
  });

  it('should create path with locale and search params', () => {
    const result = createPathWithLocale({
      pathname: '/en-US/about',
      locale: 'fr-FR',
      search: '?query=123',
    });

    expect(result).toBe('/fr-FR/about?query=123');
  });

  it('should create path with locale and search params without ?', () => {
    const result = createPathWithLocale({
      pathname: '/en-US/about',
      locale: 'fr-FR',
      search: 'query=123',
    });

    expect(result).toBe('/fr-FR/about?query=123');
  });

  it('should create path with locale, basePath, and search params', () => {
    const result = createPathWithLocale({
      pathname: '/about',
      locale: 'fr-FR',
      basePath: '/base',
      search: '?query=123',
    });

    expect(result).toBe('/base/fr-FR/about?query=123');
  });

  it('should handle pathname without locale prefix', () => {
    const result = createPathWithLocale({
      pathname: '/contact',
      locale: 'fr-FR',
    });

    expect(result).toBe('/fr-FR/contact');
  });

  it('should handle empty search correctly', () => {
    const result = createPathWithLocale({
      pathname: '/about',
      locale: 'fr-FR',
      search: '',
    });

    expect(result).toBe('/fr-FR/about');
  });
});
