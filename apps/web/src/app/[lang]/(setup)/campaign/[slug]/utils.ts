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

  result = {
    fprom_ref_id: 'hariom86',
    fprom_tid: 'hariom86',
    fprom_gd_ref_id: 'hariom86',
    utm_source: 'facebook',
    utm_medium: 'paid',
    utm_campaign: '02_ProductivityMasterclass',
    utm_adgroup: 'PMC_1+_US, UK, CAN, AUS',
    utm_name: 'test ad 60 - Copy 2',
    utm_id: '6663664836817',
    utm_term: '6663664837617',
    utm_content: '6663666127217',
    fbclid:
      'IwZXh0bgNhZW0BMABhZGlkAAAGD9noMNEBHVPK3O2p98MnOuLp-6UQ2kKo7MH0pPl6EiU5I0sLGZ0ba7QDHQurXvMXzQ_aem_ssxoiUrDkDexg4z5nHcl4A',
    fbc: 'fb.1.1738946482032.IwZXh0bgNhZW0CMTAAAR07aNn5gyAjIawmVGHaiVzLSS5GKsF-3uxsyNX1vWTLBnk3z9oPgGhZi-A_aem_eIF4cxhbiyienOM_YrZFyw',
    fbp: 'fb.1.1736517118225.123302414384973415'
  };

  return JSON.stringify(result);
}
