import jsCookie from 'js-cookie';
import { Offering, OfferingGql } from './api/types';

export function isFreeOffering(offering?: Offering | OfferingGql | null) {
  // TODO: Add more conditions to free offerings
  return Boolean(offering?.overrides?.skipCreditCard);
}

export function skipOnboarding() {
  jsCookie.set('skip-onboarding', 'true');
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
