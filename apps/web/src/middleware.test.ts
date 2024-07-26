import { NextRequest, NextResponse } from 'next/server';
import middleware from './middleware'; // Adjust this import path
import { i18nRouter } from 'next-i18n-router';
import { i18nConfig } from '@/i18n/config';

// Mock dependencies
jest.mock('next-i18n-router');
jest.mock('next/server');
jest.mock('@/i18n/config');
jest.mock('@/auth', () => ({
  auth: (handler: () => void) => handler
}));

// Define types
// Next Auth request is not exported
type AuthRequest = NextRequest & { auth: { user: object } | null };

describe('Next Middleware', () => {
  let mockRequest: AuthRequest;
  let mockNextResponse: NextResponse;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Setup mocks
    mockNextResponse = {
      headers: new Map()
    } as unknown as NextResponse;
    (NextResponse.redirect as jest.Mock) = jest.fn();
    (i18nRouter as jest.Mock).mockReturnValue(mockNextResponse);

    mockRequest = {
      nextUrl: new URL('http://example.com'),
      auth: null
    } as AuthRequest;
  });

  test('should set x-pathname header', async () => {
    mockRequest.nextUrl.pathname = '/en/test';
    mockNextResponse.headers.set('x-next-i18n-router-locale', 'en');

    await middleware(mockRequest, {});

    expect(mockNextResponse.headers.get('x-pathname')).toBe('/test');
  });

  test('should redirect authenticated user from auth routes', async () => {
    mockRequest.auth = { user: {} };
    mockRequest.nextUrl.pathname = '/sign-in';

    await middleware(mockRequest, {});

    expect(NextResponse.redirect).toHaveBeenCalledWith(expect.any(URL));
    expect((NextResponse.redirect as jest.Mock).mock.calls[0][0].pathname).toBe(
      '/'
    );
  });

  test('should redirect unauthenticated user from protected routes', async () => {
    mockRequest.auth = null;
    mockRequest.nextUrl.pathname = '/settings/profile';

    await middleware(mockRequest, {});

    expect(NextResponse.redirect).toHaveBeenCalledWith(expect.any(URL));
    expect(
      (NextResponse.redirect as jest.Mock).mock.calls.at(-1)?.at(-1).pathname
    ).toBe('/sign-in');
  });

  test('should allow access to public routes', async () => {
    mockRequest.auth = null;
    mockRequest.nextUrl.pathname = '/public';

    const result = await middleware(mockRequest, {});

    expect(result).toBe(mockNextResponse);
  });

  test('should handle locale correctly', async () => {
    // Set up a request with a locale
    mockRequest.nextUrl.pathname = '/fr/some-path';
    mockNextResponse.headers.set('x-next-i18n-router-locale', 'fr');

    await middleware(mockRequest, {});

    // Check if the x-pathname header is set correctly (without locale)
    expect(mockNextResponse.headers.get('x-pathname')).toBe('/some-path');

    // Check if i18nRouter was called with correct arguments
    expect(i18nRouter).toHaveBeenCalledWith(mockRequest, i18nConfig);

    // Test with a non-localized path
    mockRequest.nextUrl.pathname = '/some-path';
    mockNextResponse.headers.delete('x-next-i18n-router-locale');

    await middleware(mockRequest, {});

    // Check if the x-pathname header is set correctly (should be unchanged)
    expect(mockNextResponse.headers.get('x-pathname')).toBe('/some-path');
  });
});
