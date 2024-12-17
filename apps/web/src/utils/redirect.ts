'use client';

import { getExemptedRoutes } from '@/routes';
import { isRouteMatch } from '@/utils/match-path';
import jsCookie from 'js-cookie';

export function getRedirectUrl(pathname: string = '/') {
  const value = jsCookie.get('redirect-url');
  jsCookie.remove('redirect-url');
  return value || pathname;
}

export function setRedirectUrl(pathname: string = window.location.pathname) {
  const isExempted = isRouteMatch(pathname, getExemptedRoutes());
  if (!isExempted) {
    jsCookie.set('redirect-url', pathname);
  }
}
