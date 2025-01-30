import { Offering } from '@/entitlements/types';
import { User } from '@/types';
import jsCookie from 'js-cookie';
import urlJoin from 'proper-url-join';
import { OfferingGql } from './api/types';
import { getCallbackRedirectUrl } from '@/utils/redirect';

export function isFreeOffering(offering?: Offering | OfferingGql | null) {
  return Boolean(offering?.overrides?.skipCreditCard);
}

export function isTrialOffering(offering?: Offering | OfferingGql | null) {
  return Boolean(
    offering?.overrides?.trialDuration && offering?.overrides?.trialFrequency
  );
}

export function skipOnboarding() {
  jsCookie.set('skip-onboarding', 'true');
}

export function campaignRedirectUrl(
  user?: User | null,
  offeringRedirectUrl?: string | null | undefined
) {
  const isProfileComplete = user?.['custom:profile_completed'] === 'true';

  const redirectUrl = offeringRedirectUrl
    ? urlJoin(offeringRedirectUrl, {
        query: { join: 'true' }
      })
    : '';

  return redirectUrl || getCallbackRedirectUrl().toString();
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
