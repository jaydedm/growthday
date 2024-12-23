export const PUBLIC_ROUTES = [
  '/campaign',
  '/campaign/[slug]',
  '/signup/events/[slug]',
  '/signup/meetups/[slug]'
];

export const AUTH_ROUTES = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/invite'
];

export const SIGNED_IN_ROUTES = ['/sign-out', '/campaign/[slug]/upsell'];

export const PROFILE_COMPLETE_ROUTE = '/profile/complete';

export function getExemptedRoutes() {
  return [
    ...PUBLIC_ROUTES,
    ...AUTH_ROUTES,
    ...SIGNED_IN_ROUTES,
    PROFILE_COMPLETE_ROUTE
  ];
}
