'use client';

import { useRouter } from '@/hooks/use-router';
import useStableCallback from '@/hooks/use-stable-callback';
import {
  AUTH_ROUTES,
  EVENTS_ROUTE,
  MEETUPS_ROUTE,
  PROFILE_COMPLETE_ROUTE,
  PUBLIC_ROUTES,
  SIGNED_IN_ROUTES
} from '@/routes';
import { useAuthStore } from '@/stores/auth-store-provider';
import { isRouteMatch, matchPath } from '@/utils/match-path';
import { getRedirectCookie, setRedirectCookie } from '@/utils/redirect';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import urlJoin from 'proper-url-join';
import { useEffect } from 'react';

export function RedirectProvider() {
  const authStore = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useSession();
  const user = authStore.useTracked.user();

  const isLoading = status === 'loading';
  const isAuthenticated = status === 'authenticated';
  const isProfileComplete = user?.['custom:profile_completed'] === 'true';

  const handleRedirect = useStableCallback(async () => {
    // Handle public routes - no redirection needed
    if (isRouteMatch(pathname, PUBLIC_ROUTES)) {
      return;
    }

    // Handle unauthenticated users
    if (!user) {
      // Check for signup page for unauthenticated users
      if (isRouteMatch(pathname, [MEETUPS_ROUTE])) {
        // /meetups/[slug] => /signup/meetups/[slug]
        router.replace(urlJoin('signup', pathname));
        return;
      }

      if (isRouteMatch(pathname, [EVENTS_ROUTE])) {
        // /learn/events/[slug] => /signup/events/[slug]
        router.replace(pathname.replace(/^\/learn/, '/signup'));
        return;
      }

      // Check if the page is an auth page - else redirect to sign-in
      const isAuthRoute = isRouteMatch(pathname, AUTH_ROUTES);
      if (!isAuthRoute) {
        setRedirectCookie();
        router.replace('/sign-in');
      }
      return;
    }

    // Handle authenticated users
    const isAuthRoute = isRouteMatch(pathname, AUTH_ROUTES);
    if (isAuthRoute) {
      setRedirectCookie();
      router.replace('/');
      return;
    }

    const isSignedInRoute = isRouteMatch(pathname, SIGNED_IN_ROUTES);
    if (!isSignedInRoute) {
      const isProfileCompletePage = matchPath(pathname, PROFILE_COMPLETE_ROUTE);

      const shouldRedirectToProfileComplete =
        !isProfileComplete && !isProfileCompletePage;

      const shouldRedirectFromProfileComplete =
        isProfileComplete && isProfileCompletePage;

      if (shouldRedirectToProfileComplete) {
        setRedirectCookie();
        router.replace(PROFILE_COMPLETE_ROUTE);
        return;
      }

      if (shouldRedirectFromProfileComplete) {
        const redirectUrl = getRedirectCookie();
        router.replace(redirectUrl);
        return;
      }
    }
  });

  useEffect(() => {
    if (isLoading) return;

    void handleRedirect();
  }, [
    pathname,
    isProfileComplete,
    isAuthenticated,
    isLoading,
    router,
    handleRedirect
  ]);

  return null;
}
