import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { i18nRouter } from 'next-i18n-router';
import { NextResponse } from 'next/server';

const authRoutes = ['/sign-in', '/sign-up', '/forgot-password'];

const protectedRoutes = ['/settings', '/profile'];

export default auth((request) => {
  const nextResponse = i18nRouter(request, i18nConfig);

  let pathname = request.nextUrl.pathname;
  const locale = nextResponse.headers.get('x-next-i18n-router-locale');
  if (locale) {
    pathname = pathname.replace(`/${locale}`, '');
  }
  nextResponse.headers.set('x-pathname', pathname);

  if (request.auth && authRoutes.includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/', request.nextUrl));
  }

  if (
    !request.auth &&
    protectedRoutes.some((route) => request.nextUrl.pathname.startsWith(route))
  ) {
    return NextResponse.redirect(new URL('/sign-in', request.nextUrl));
  }

  return nextResponse;
});

export const config = {
  matcher: [
    '/((?!api|locales|_next/static|_next/image|assets|favicon.ico|sw.js).*)'
  ]
};
