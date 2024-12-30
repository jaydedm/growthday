'use client';

import { useRouter } from '@/hooks/use-router';
import useStableCallback from '@/hooks/use-stable-callback';
import {
  AUTH_ROUTES,
  PROFILE_COMPLETE_ROUTE,
  PUBLIC_ROUTES,
  SIGNED_IN_ROUTES
} from '@/routes';
import { useAuthStore } from '@/stores/auth-store-provider';
import { isRouteMatch, matchPath } from '@/utils/match-path';
import { getRedirectCookie, setRedirectCookie } from '@/utils/redirect';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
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
