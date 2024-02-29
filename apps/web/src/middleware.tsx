import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import Negotiator from 'negotiator';

const defaultLocale = 'en-US';
const availableLocales = ['en', 'en-US', 'es', 'es-ES'];

function getLocale(request: any) {
  const negotiator = new Negotiator(request);
  const preferredLocale = negotiator.language();
  const availablePreferredLocales = negotiator.languages(availableLocales);
  
  if (preferredLocale === '*') return defaultLocale;
  if (preferredLocale !== '*') {
    if (availablePreferredLocales.includes(preferredLocale!)) return preferredLocale;
    if (availablePreferredLocales.length === 0) return defaultLocale;
    return availablePreferredLocales[0]; 
  }
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathnameHasLocale = availableLocales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
  if (pathnameHasLocale) {
    return;
  } else {
    const locale = getLocale(request);
    request.nextUrl.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }
}

export const config = {
  matcher: [
    '/((?!_next).*)'
  ],
}
