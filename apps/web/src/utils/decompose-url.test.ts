import { decomposeUrl } from './decompose-url';

const mockAppUrl = process.env.NEXT_PUBLIC_APP_URL!;

describe('decomposeUrl', () => {
  describe('Special Protocols', () => {
    test.each([
      ['mailto:test@example.com'],
      ['tel:+1234567890'],
      ['data:text/plain;base64,SGVsbG8='],
      ['ftp://files.example.com'],
      ['file:///path/to/file'],
      ['blob:https://example.com'],
      ['javascript:alert(1)']
    ])('handles %s protocol', (url) => {
      expect(decomposeUrl(url)).toEqual({
        isLocal: false,
        target: '_blank',
        path: url,
        href: url
      });
    });
  });

  describe('Special URL Parts', () => {
    test.each([
      ['#section'],
      ['?query=1'],
      ['#section?query=1'],
      ['?query=1#section']
    ])('handles %s', (url) => {
      expect(decomposeUrl(url)).toEqual({
        isLocal: true,
        target: '_self',
        path: `/${url}`,
        href: `${mockAppUrl}/${url}`
      });
    });
  });

  describe('Local URLs', () => {
    test.each([
      ['/path', '/path'],
      ['/deep/path', '/deep/path'],
      ['/path?query=1', '/path?query=1'],
      ['/path#hash', '/path#hash'],
      ['/path?query=1#hash', '/path?query=1#hash']
    ])('handles %s', (input, path) => {
      expect(decomposeUrl(input)).toEqual({
        isLocal: true,
        target: '_self',
        path,
        href: `${mockAppUrl}${path}`
      });
    });
  });

  describe('External URLs', () => {
    test.each([
      ['https://example.com', '/', 'https://example.com/'],
      ['https://example.com/path', '/path', 'https://example.com/path'],
      ['http://example.com', '/', 'http://example.com/'],
      ['//example.com', '/', 'https://example.com/'],
      ['example.com', '/', 'https://example.com/'],
      ['sub.example.com', '/', 'https://sub.example.com/'],
      ['example.com/path', '/path', 'https://example.com/path'],
      ['www.example.com', '/', 'https://www.example.com/']
    ])('handles %s', (input, expectedPath, expectedHref) => {
      expect(decomposeUrl(input)).toEqual({
        isLocal: false,
        target: '_blank',
        path: expectedPath,
        href: expectedHref
      });
    });
  });

  describe('Relative Paths', () => {
    test.each([
      ['path', '/path'],
      ['deep/path', '/deep/path'],
      ['./path', '/path'],
      ['../path', '/path']
    ])('handles %s', (input, expectedPath) => {
      expect(decomposeUrl(input)).toEqual({
        isLocal: true,
        target: '_self',
        path: expectedPath,
        href: `${mockAppUrl}${expectedPath}`
      });
    });
  });

  describe('Edge Cases', () => {
    test('handles empty input', () => {
      expect(decomposeUrl('')).toEqual({
        isLocal: true,
        target: '_self',
        path: '/',
        href: mockAppUrl + '/'
      });
    });

    test('handles undefined input', () => {
      expect(decomposeUrl()).toEqual({
        isLocal: true,
        target: '_self',
        path: '/',
        href: mockAppUrl + '/'
      });
    });

    test('respects custom target', () => {
      expect(decomposeUrl('/page', '_top')).toEqual({
        isLocal: true,
        target: '_top',
        path: '/page',
        href: `${mockAppUrl}/page`
      });
    });

    test.each([['http://[invalid]'], ['http://?'], ['https://#']])(
      'handles invalid URL %s',
      (input) => {
        expect(decomposeUrl(input)).toEqual({
          isLocal: false,
          target: '_blank',
          path: '',
          href: mockAppUrl
        });
      }
    );
  });
});
