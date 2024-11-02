import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { matchPath } from '@/utils/match-path';
import { i18nRouter } from 'next-i18n-router';
import { NextResponse } from 'next/server';

const authRoutes = ['/sign-in', '/sign-up', '/forgot-password'];
const publicRoutes = ['/campaign', '/campaign/[slug]'];

export default auth(async (request) => {
  const isUserLoggedIn = !!request.auth?.user;

  const isPublicPage = publicRoutes.some((route) =>
    matchPath(request.nextUrl.pathname, route)
  );

  if (!isPublicPage) {
    const isAuthPage = authRoutes.some((route) =>
      matchPath(request.nextUrl.pathname, route)
    );

    // If user lands on auth page, and is logged in, redirect them to dashboard
    if (isUserLoggedIn && isAuthPage) {
      return NextResponse.redirect(new URL('/', request.nextUrl));
    }

    // If user lands on any app page other than auth or public page, and is
    // not logged in, redirect them to login
    if (!isUserLoggedIn && !isAuthPage) {
      return NextResponse.redirect(new URL('/sign-in', request.nextUrl));
    }
  }

  const nextResponse = i18nRouter(request, i18nConfig);

  let pathname = request.nextUrl.pathname;
  const locale = nextResponse.headers.get('x-next-i18n-router-locale');
  if (locale) {
    pathname = pathname.replace(`/${locale}`, '');
  }
  nextResponse.headers.set('x-pathname', pathname);

  return nextResponse;
});

export const config = {
  matcher: [
    '/((?!api|locales|_next/static|_next/image|assets|favicon.ico|sw.js).*)'
  ]
};
