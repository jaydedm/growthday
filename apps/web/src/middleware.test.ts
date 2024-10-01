import { NextRequest, NextResponse } from 'next/server';
import middleware from './middleware';
import { i18nRouter } from 'next-i18n-router';
import { i18nConfig } from '@/i18n/config';

// Mock dependencies
jest.mock('next-i18n-router');
jest.mock('next/server');
jest.mock('@/i18n/config');
jest.mock('@/auth', () => ({
  auth: (handler: () => void) => handler
}));

type AuthRequest = NextRequest & { auth: { user: object } | null };

describe('Next Middleware', () => {
  let mockRequest: AuthRequest;
  let mockNextResponse: NextResponse;

  beforeEach(() => {
    jest.clearAllMocks();

    mockNextResponse = {
      headers: new Map()
    } as unknown as NextResponse;
    (NextResponse.redirect as jest.Mock) = jest
      .fn()
      .mockReturnValue(new NextResponse());
    (i18nRouter as jest.Mock).mockReturnValue(mockNextResponse);

    mockRequest = {
      nextUrl: new URL('http://example.com'),
      auth: null
    } as AuthRequest;
  });

  test('should redirect unauthenticated user from protected routes', async () => {
    mockRequest.auth = null;
    mockRequest.nextUrl.pathname = '/settings';
    await middleware(mockRequest, {});

    expect(NextResponse.redirect).toHaveBeenCalledWith(expect.any(URL));
    expect((NextResponse.redirect as jest.Mock).mock.calls[0][0].pathname).toBe(
      '/sign-in'
    );
  });

  test('should allow authenticated user to access protected routes', async () => {
    mockRequest.nextUrl.pathname = '/settings';
    mockRequest.auth = { user: {} };
    const result = await middleware(mockRequest, {});

    expect(result).toBe(mockNextResponse);
    expect(NextResponse.redirect).not.toHaveBeenCalled();
  });

  test('should redirect authenticated user from auth routes', async () => {
    mockRequest.nextUrl.pathname = '/sign-in';
    mockRequest.auth = { user: {} };

    await middleware(mockRequest, {});

    expect(NextResponse.redirect).toHaveBeenCalledWith(expect.any(URL));
    expect((NextResponse.redirect as jest.Mock).mock.calls[0][0].pathname).toBe(
      '/'
    );
  });

  test('should allow unauthenticated user to access auth routes', async () => {
    mockRequest.nextUrl.pathname = '/sign-in';

    const result = await middleware(mockRequest, {});

    expect(result).toBe(mockNextResponse);
    expect(NextResponse.redirect).not.toHaveBeenCalled();
  });

  test('should set x-pathname header correctly', async () => {
    mockRequest.nextUrl.pathname = '/en/test';
    mockNextResponse.headers.set('x-next-i18n-router-locale', 'en');

    await middleware(mockRequest, {});

    expect(mockNextResponse.headers.get('x-pathname')).toBe('/test');
  });

  test('should handle locale correctly', async () => {
    mockRequest.nextUrl.pathname = '/fr/some-path';
    mockNextResponse.headers.set('x-next-i18n-router-locale', 'fr');

    await middleware(mockRequest, {});

    expect(mockNextResponse.headers.get('x-pathname')).toBe('/some-path');
    expect(i18nRouter).toHaveBeenCalledWith(mockRequest, i18nConfig);
  });

  test('should allow access to public routes', async () => {
    mockRequest.nextUrl.pathname = '/public';

    const result = await middleware(mockRequest, {});

    expect(result).toBe(mockNextResponse);
    expect(NextResponse.redirect).not.toHaveBeenCalled();
  });
});
