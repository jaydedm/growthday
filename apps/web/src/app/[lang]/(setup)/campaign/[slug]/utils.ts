import { authStore } from '@/stores/auth-store';
import { getRedirectCookie, setRedirectCookie } from '@/utils/redirect';
import jsCookie from 'js-cookie';
import urlJoin from 'proper-url-join';
import { Offering, OfferingGql } from './api/types';

export function isFreeOffering(offering?: Offering | OfferingGql | null) {
  // TODO: Add more conditions to free offerings
  return Boolean(offering?.overrides?.skipCreditCard);
}

export function skipOnboarding() {
  jsCookie.set('skip-onboarding', 'true');
}

export function campaignRedirectUrl(
  offeringRedirectUrl?: string | null | undefined
) {
  const user = authStore.get.user();
  const isProfileComplete = user?.['custom:profile_completed'] === 'true';

  const redirectUrl = offeringRedirectUrl
    ? urlJoin(offeringRedirectUrl, {
        query: { join: 'true' }
      })
    : '';

  if (!isProfileComplete) {
    if (redirectUrl) {
      setRedirectCookie(redirectUrl);
    }

    return '/profile/complete';
  }

  return redirectUrl || getRedirectCookie();
}

export function getMarketingReferralCookie(): string | null {
  const referralUrl = jsCookie.get('__referralurl');
  if (referralUrl) {
    try {
      const url = new URL(referralUrl);
      return JSON.stringify(Object.fromEntries(url.searchParams));
    } catch {}
  }

  return null;
}
