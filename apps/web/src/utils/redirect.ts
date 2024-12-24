'use client';

import { getExemptedRoutes } from '@/routes';
import { isRouteMatch } from '@/utils/match-path';
import jsCookie from 'js-cookie';

export function getRedirectCookie(pathname: string = '/') {
  const value = jsCookie.get('redirect-url');
  jsCookie.remove('redirect-url');
  return value || pathname;
}

export function setRedirectCookie(href?: string) {
  href = href || window.location.pathname + window.location.search;

  const isExempted = isRouteMatch(href, getExemptedRoutes());
  if (!isExempted) {
    jsCookie.set('redirect-url', href);
  }
}
