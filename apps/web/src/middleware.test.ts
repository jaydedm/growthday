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

type AuthRequest = NextRequest & { auth: { user: Record<string, any> } | null };

describe('Next Middleware', () => {
  let mockRequest: AuthRequest;
  let mockNextResponse: NextResponse;

  beforeEach(() => {
    jest.clearAllMocks();

    mockNextResponse = {
      headers: new Map(),
      cookies: new Map()
    } as unknown as NextResponse;

    (NextResponse.redirect as jest.Mock) = jest.fn().mockReturnValue({
      cookies: new Map(),
      headers: new Map()
    });

    (i18nRouter as jest.Mock).mockReturnValue(mockNextResponse);

    mockRequest = {
      cookies: new Map(),
      nextUrl: new URL('http://example.com'),
      auth: { user: { 'custom:profile_completed': 'true' } }
    } as unknown as AuthRequest;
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

  test('should allow access to public routes without redirection', async () => {
    mockRequest.nextUrl.pathname = '/campaign';

    const result = await middleware(mockRequest, {});

    expect(result).toBe(mockNextResponse);
    expect(NextResponse.redirect).not.toHaveBeenCalled();
  });
});
