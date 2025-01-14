'use client';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
import { AnalyticsProps } from '@/types';
import { getReferralCookie } from '@/utils/referral';

const FIRSTPROMOTER_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_FIRSTPROMOTER_PUBLIC_KEY;

const FIRSTPROMOTER_PUBLIC_DOMAIN =
  process.env.NEXT_PUBLIC_FIRSTPROMOTER_PUBLIC_DOMAIN;

const isFirstpromoterEnabled = Boolean(
  FIRSTPROMOTER_PUBLIC_KEY && FIRSTPROMOTER_PUBLIC_DOMAIN
);

type FirstPromoterData = {
  cid: string;
  domain: string;
  ref_id: string | null;
  referrer: string | null;
  signed_up: string | null;
  subscribed: string | null;
  tid: string;
  url: string;
  url_ref_id: string | null;
};

type FirstPromoterSignupParam = {
  email: string;
  uid?: string;
};

declare global {
  interface Window {
    $FPROM: {
      init: (key: string, domain: string) => void;
      data: FirstPromoterData;
      trackSignup: (
        param: FirstPromoterSignupParam,
        callback?: () => void
      ) => void;
    };
  }
}

export function trackSignup(
  email: string,
  {
    analyticsElementId,
    analyticsParentId,
    analyticsContext
  }: AnalyticsProps & {
    analyticsElementId: string;
  }
) {
  setTimeout(async () => {
    try {
      // Backup signup with FP with our lambda
      let ref_id = getReferralCookie();
      let via_val = null;

      if (!ref_id) {
        // Try to get the refId from the referrer
        if (document.referrer) {
          try {
            const referrerUrl = new URL(document.referrer);
            via_val = referrerUrl.searchParams.get('via');
            if (via_val) {
              ref_id = via_val;
            }
          } catch (error) {
            console.error('Failed to parse referrer:', error);
          }
        }
      }

      if (ref_id) {
        try {
          await fetch(`https://lnwtlnlauc.execute-api.us-east-1.amazonaws.com/dev/track/signup?email=${encodeURI(email)}&ref_id=${encodeURI(ref_id)}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            mode: 'no-cors'
          });
        } catch (error) {
          console.error('Failed to report referral via lambda due to ', error);
        }
      }
      
      if (typeof window !== 'undefined' && window.$FPROM?.trackSignup) {
        analytics.track('FirstPromoter Signup', {
          parent_id: analyticsParentId,
          element_id: analyticsElementId,
          context: {
            ...analyticsContext,
            email,
            ref_id: window.$FPROM.data.ref_id,
            url_ref_id: window.$FPROM.data.url_ref_id,
            gd_ref_id: ref_id,
            via_val,
            tid: window.$FPROM.data.tid,
            fprom_data: window.$FPROM.data
          }
        });
        window.$FPROM.trackSignup({ email });
      }
    } catch (e: any) {}
  });
}

export const FirstPromoterScript = `
    var script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = 'https://cdn.firstpromoter.com/fprom.js';
    script.onload = script.onreadystatechange = function() {
        var readyState = this.readyState;
        if (${isFirstpromoterEnabled} && (!readyState || readyState === "complete" || readyState === "loaded")) {
            try {
                $FPROM.init("${FIRSTPROMOTER_PUBLIC_KEY}", "${FIRSTPROMOTER_PUBLIC_DOMAIN}");
            } catch (e) {
                console.error('Error initializing FirstPromoter', e);
            }
        }
    };
    var firstScript = document.getElementsByTagName("script")[0];
    firstScript.parentNode.insertBefore(script, firstScript);
`;
