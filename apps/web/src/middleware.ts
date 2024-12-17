import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { User } from '@/types';
import { isRouteMatch, matchPath } from '@/utils/match-path';
import { i18nRouter } from 'next-i18n-router';
import { NextRequest, NextResponse } from 'next/server';
import {
  AUTH_ROUTES,
  PROFILE_COMPLETE_ROUTE,
  PUBLIC_ROUTES,
  SIGNED_IN_ROUTES,
  getExemptedRoutes
} from './routes';

function redirectWithCookie(request: NextRequest, redirectUrl: string) {
  const response = NextResponse.redirect(new URL(redirectUrl, request.nextUrl));
  const pathname = request.nextUrl.pathname;
  const isExempted = isRouteMatch(pathname, getExemptedRoutes());
  if (!isExempted) {
    response.cookies.set('redirect-url', pathname);
  }
  return response;
}

function handleI18nResponse(request: NextRequest) {
  const nextResponse = i18nRouter(request, i18nConfig);
  const locale = nextResponse.headers.get('x-next-i18n-router-locale');

  if (locale) {
    const cleanPathname = request.nextUrl.pathname.replace(`/${locale}`, '');
    nextResponse.headers.set('x-pathname', cleanPathname);
  }

  return nextResponse;
}

function handleUnauthenticatedUser(request: NextRequest) {
  const isAuthRoute = isRouteMatch(request.nextUrl.pathname, AUTH_ROUTES);

  if (!isAuthRoute) {
    return redirectWithCookie(request, '/sign-in');
  }

  return handleI18nResponse(request);
}

function handleProfileCompleteRedirect(request: NextRequest) {
  const redirectUrl = request.cookies.get('redirect-url')?.value || '/';
  const response = NextResponse.redirect(new URL(redirectUrl, request.nextUrl));
  response.cookies.delete('redirect-url');
  return response;
}

function handleAuthenticatedUser(request: NextRequest, user: User) {
  const isAuthRoute = isRouteMatch(request.nextUrl.pathname, AUTH_ROUTES);

  if (isAuthRoute) {
    return redirectWithCookie(request, '/');
  }

  const isSignedInRoute = isRouteMatch(
    request.nextUrl.pathname,
    SIGNED_IN_ROUTES
  );

  if (!isSignedInRoute) {
    const isProfileComplete = user['custom:profile_completed'] === 'true';
    const isProfileCompletePage = matchPath(
      request.nextUrl.pathname,
      PROFILE_COMPLETE_ROUTE
    );

    const shouldRedirectToProfileComplete =
      !isProfileComplete && !isProfileCompletePage;

    const shouldRedirectFromProfileComplete =
      isProfileComplete && isProfileCompletePage;

    if (shouldRedirectToProfileComplete) {
      return redirectWithCookie(request, PROFILE_COMPLETE_ROUTE);
    }

    if (shouldRedirectFromProfileComplete) {
      return handleProfileCompleteRedirect(request);
    }
  }

  return handleI18nResponse(request);
}

export default auth(async (request) => {
  const user = request.auth?.user;

  if (isRouteMatch(request.nextUrl.pathname, PUBLIC_ROUTES)) {
    return handleI18nResponse(request);
  }

  if (!user) {
    return handleUnauthenticatedUser(request);
  }

  return handleAuthenticatedUser(request, user);
});

export const config = {
  matcher: [
    '/((?!api|locales|_next/static|_next/image|assets|favicon.ico|sw.js).*)'
  ]
};
