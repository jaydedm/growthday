'use client';

import jsCookie from 'js-cookie';

const REFERRAL_COOKIE_NAME = 'refId';

export function getReferralCookie() {
  return jsCookie.get(REFERRAL_COOKIE_NAME);
}

export function setReferralCookie(refId: string) {
  jsCookie.set(REFERRAL_COOKIE_NAME, refId, 
    {
      secure: true, 
      sameSite: 'None', 
      expires: 60 * 60 * 24 * 30 // 30 days
    }
  );
}