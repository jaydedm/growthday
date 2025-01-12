export const PUBLIC_ROUTES = [
  '/campaign',
  '/campaign/[slug]',
  '/signup/events/[slug]',
  '/signup/meetups/[slug]',
  '/signup/referral/[slug]'
];

export const AUTH_ROUTES = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/invite'
];

// Path with dedicated sign up pages
export const MEETUPS_ROUTE = '/meetups/[slug]';
export const EVENTS_ROUTE = '/learn/events/[slug]';
export const UNAUTHENTICATED_SIGNUP_REDIRECT_ROUTES = [
  MEETUPS_ROUTE,
  EVENTS_ROUTE
];
export const REFERRAL_ROUTE = '/referral/[slug]';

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
