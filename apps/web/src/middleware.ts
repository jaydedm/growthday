import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { matchPath } from '@/utils/match-path';
import { i18nRouter } from 'next-i18n-router';
import { NextResponse } from 'next/server';

const authRoutes = ['/sign-in', '/sign-up', '/forgot-password', '/invite'];
const publicRoutes = [
  '/campaign',
  '/campaign/[slug]',
  '/campaign/[slug]/upsell'
];
const profileCompleteRoute = '/profile/complete';

export default auth(async (request) => {
  const user = request.auth?.user;

  const isPublicPage = publicRoutes.some((route) =>
    matchPath(request.nextUrl.pathname, route)
  );

  if (!isPublicPage) {
    const isAuthPage = authRoutes.some((route) =>
      matchPath(request.nextUrl.pathname, route)
    );
    // If user lands on any app page other than auth or public page, and is
    // not logged in, redirect them to login
    if (!user && !isAuthPage) {
      return NextResponse.redirect(new URL('/sign-in', request.nextUrl));
    }

    const isProfileCompletePage = matchPath(
      request.nextUrl.pathname,
      profileCompleteRoute
    );

    const isProfileComplete = user?.['custom:profile_completed'] === 'true';

    // If user hasn't completed the profile and is logged in,
    // redirect them back to profile complete page
    if (user && !isProfileComplete && !isProfileCompletePage) {
      return NextResponse.redirect(
        new URL(profileCompleteRoute, request.nextUrl)
      );
    }

    // If user has completed the profile and is logged in,
    // or if lands on auth page
    // redirect them back to home page (or redirect url from cookie)
    if (user && ((isProfileComplete && isProfileCompletePage) || isAuthPage)) {
      const redirectUrl = request.cookies.get('redirect-url')?.value;
      const response = NextResponse.redirect(
        new URL(redirectUrl || '/', request.nextUrl)
      );
      if (redirectUrl) {
        response.cookies.delete('redirect-url');
      }
      return response;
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
