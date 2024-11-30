import jsCookie from 'js-cookie';
import * as querystring from 'node:querystring';
import { Offering } from './api/types';

export function isFreeCampaign(offering?: Offering | null) {
  // TODO: Add more conditions to free offerings
  return Boolean(offering?.overrides?.skipCreditCard);
}

export function skipOnboarding() {
  jsCookie.set('skip-onboarding', 'true');
}

export function getMarketingReferralCookie():
  | Record<string, string>
  | undefined {
  const referralUrl = jsCookie.get('__referralurl');
  if (referralUrl) {
    try {
      const url = new URL(referralUrl);
      return Object.fromEntries(url.searchParams);
    } catch {}
  }
}
