import { Offering } from '@/entitlements/types';
import { User } from '@/types';
import { getReferralCookie } from '@/utils/referral';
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
  const redirectUrl = offeringRedirectUrl
    ? urlJoin(offeringRedirectUrl, {
        query: { join: 'true' }
      })
    : '';

  return redirectUrl || getCallbackRedirectUrl().toString();
}

export function getMarketingReferralCookie(): string | null {
  let result: Record<string, string | null | undefined> = {};
  const referralUrl = jsCookie.get('__referralurl');

  if (referralUrl) {
    try {
      const url = new URL(referralUrl);
      result = Object.fromEntries(url.searchParams);
    } catch {}
  }

  result['fbc'] = jsCookie.get('_fbc');
  result['fbp'] = jsCookie.get('_fbp');
  result['fprom_ref_id'] = jsCookie.get('_fprom_ref');
  result['fprom_tid'] = jsCookie.get('_fprom_tid');
  result['fprom_gd_ref_id'] = getReferralCookie();

  return JSON.stringify(result);
}
