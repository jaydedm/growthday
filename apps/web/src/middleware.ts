// eslint-disable-next-line no-restricted-imports
import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { i18nRouter } from 'next-i18n-router';
import { NextRequest, NextResponse } from 'next/server';
import { isRouteMatch, matchPath } from '@/utils/match-path';
import {
  AUTH_ROUTES,
  EVENTS_ROUTE,
  EVENTS_SIGNUP_ROUTE,
  MEETUPS_ROUTE,
  MEETUPS_SIGNUP_ROUTE,
  PROFILE_COMPLETE_ROUTE,
  PUBLIC_ROUTES,
  SIGNED_IN_ROUTES,
  DAILYFIRE_ROUTE,
  DAILYFIRE_SIGNUP_ROUTE
} from '@/routes';
import { User } from '@/types';
import { NextURL } from 'next/dist/server/web/next-url';

function handleI18nResponse(request: NextRequest) {
  const nextResponse = i18nRouter(request, i18nConfig);
  const locale = nextResponse.headers.get('x-next-i18n-router-locale');

  if (locale) {
    const cleanPathname = request.nextUrl.pathname.replace(`/${locale}`, '');
    nextResponse.headers.set('x-pathname', cleanPathname);
  }

  return nextResponse;
}

// Sets callback URL parameter and redirects to given pathname
function redirectWithCallbackUrl(
  request: NextRequest,
  redirectPathname: string
) {
  const redirectUri =
    request.nextUrl.pathname + request.nextUrl.search + request.nextUrl.hash;

  const newUrl = new NextURL(redirectPathname, request.nextUrl.origin);
  newUrl.searchParams.set('callbackUrl', redirectUri);

  return NextResponse.redirect(newUrl);
}

// Redirects to the callback URL parameter
function handleRedirectToCallbackUrl(request: NextRequest) {
  const url = request.nextUrl.clone();
  const callbackUrl = url.searchParams.get('callbackUrl') || '/';

  return NextResponse.redirect(
    new NextURL(callbackUrl, request.nextUrl.origin)
  );
}

function handleUnauthenticatedUser(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check for signup page for unauthenticated users

  if (isRouteMatch(pathname, [MEETUPS_ROUTE])) {
    // /meetups/[slug] => /signup/meetups/[slug]
    const url = new NextURL(request.nextUrl.origin);
    url.pathname = pathname.replace('/meetups/', '/signup/meetups/');
    const referralId = request.nextUrl.searchParams.get('via');
    if (referralId) {
      url.searchParams.set('via', referralId);
    }
    return NextResponse.redirect(url);
  }

  if (isRouteMatch(pathname, [EVENTS_ROUTE])) {
    // /learn/events/[slug] => /signup/events/[slug]
    const url = new NextURL(request.nextUrl.origin);
    url.pathname = pathname.replace('/learn/', '/signup/');
    const referralId = request.nextUrl.searchParams.get('via');
    if (referralId) {
      url.searchParams.set('via', referralId);
    }
    return NextResponse.redirect(url);
  }

  if (isRouteMatch(pathname, [DAILYFIRE_ROUTE])) {
    // /dailyfire => /campaign/daily-fire
    const url = new NextURL(DAILYFIRE_SIGNUP_ROUTE, request.nextUrl.origin);
    const referralId = request.nextUrl.searchParams.get('via');
    if (referralId) {
      url.searchParams.set('via', referralId);
    }
    return NextResponse.redirect(url);
  }

  // Show sign up pages without redirection
  if (isRouteMatch(pathname, [MEETUPS_SIGNUP_ROUTE, EVENTS_SIGNUP_ROUTE])) {
    return handleI18nResponse(request);
  }

  // Check if the page is an auth page - else redirect to sign-in
  if (!isRouteMatch(request.nextUrl.pathname, AUTH_ROUTES)) {
    return redirectWithCallbackUrl(request, '/sign-in');
  }

  return handleI18nResponse(request);
}

function handleAuthenticatedUser(request: NextRequest, user: User) {
  const pathname = request.nextUrl.pathname;

  if (isRouteMatch(request.nextUrl.pathname, AUTH_ROUTES)) {
    const url = request.nextUrl.clone();
    const callbackUrl = url.searchParams.get('callbackUrl') || '/';
    return NextResponse.redirect(
      new NextURL(callbackUrl, request.nextUrl.origin)
    );
  }

  if (isRouteMatch(pathname, [MEETUPS_SIGNUP_ROUTE])) {
    // /meetups/[slug] => /signup/meetups/[slug]
    const url = new NextURL(request.nextUrl.origin);
    url.pathname = pathname.replace('/signup/', '/');
    url.searchParams.set('join', 'true');
    return NextResponse.redirect(url);
  }

  if (isRouteMatch(pathname, [EVENTS_SIGNUP_ROUTE])) {
    // /learn/events/[slug] => /signup/events/[slug]
    const url = new NextURL(request.nextUrl.origin);
    url.pathname = pathname.replace('/signup/', '/learn/');
    url.searchParams.set('join', 'true');
    return NextResponse.redirect(url);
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
      return redirectWithCallbackUrl(request, PROFILE_COMPLETE_ROUTE);
    }

    if (shouldRedirectFromProfileComplete) {
      return handleRedirectToCallbackUrl(request);
    }
  }

  if (isRouteMatch(pathname, [DAILYFIRE_ROUTE])) {
    // /dailyfire => /?autoplay=dailyfire
    const url = new NextURL(request.nextUrl.origin);
    url.searchParams.set('autoplay', 'dailyfire');
    return NextResponse.redirect(url);
  }

  return handleI18nResponse(request);
}

export default auth(async (request) => {
  const user = request.auth?.user;

  if (
    user &&
    isRouteMatch(request.nextUrl.pathname, [DAILYFIRE_SIGNUP_ROUTE])
  ) {
    // /campaign/daily-fire => /?autoplay=dailyfire
    const url = new NextURL(request.nextUrl.origin);
    url.searchParams.set('autoplay', 'dailyfire');
    return NextResponse.redirect(url);
  }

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
    '/((?!api|locales|_next/static|_next/image|assets|logo.svg|.well-known|favicon.ico|sw.js).*)'
  ]
};
