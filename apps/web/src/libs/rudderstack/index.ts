'use client';

import { useAnalyticsPageView } from '@/hooks/use-analytics-page-view';
import type { RudderAnalytics } from '@rudderstack/analytics-js';
import { useEffect } from 'react';

declare global {
  let analytics: RudderAnalytics;
  interface Window {
    analytics: RudderAnalytics;
  }
}

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const RUDDERSTACK_WRITE_KEY =
  process.env.NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY ||
  '2dsVLY77bnONMPzoU36kfS0rtxM';

const RUDDERSTACK_DATA_PLANE_URL =
  process.env.NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL ||
  'https://growthdayypnkm.dataplane.rudderstack.com';

export async function initializeRudderStack() {
  if (
    typeof window !== 'undefined' &&
    RUDDERSTACK_WRITE_KEY &&
    RUDDERSTACK_DATA_PLANE_URL
  ) {
    const { RudderAnalytics } = await import('@rudderstack/analytics-js');
    const analyticsInstance = new RudderAnalytics();
    analyticsInstance.load(RUDDERSTACK_WRITE_KEY, RUDDERSTACK_DATA_PLANE_URL, {
      storage: {
        migrate: true,
        encryption: {
          version: 'v3'
        }
      }
    });
    analytics = window.analytics = analyticsInstance;
    analyticsInstance.ready(() => {
      console.log('rudderstack analytics initialized');
      window.analytics.page();
    });
  }
}

export function InitializeRudderstack() {
  useAnalyticsPageView();

  useEffect(() => {
    void initializeRudderStack();
  }, []);

  // Render nothing - this component is only included so that the init code
  // above will run client-side
  return null;
}

export const RudderStackScript = `
  (function() {
    "use strict";
    window.RudderSnippetVersion = "3.0.14";
    var identifier = "analytics";
    if (!window[identifier]) {
      window[identifier] = [];
    }
    var rudderanalytics = window[identifier];
    if (Array.isArray(rudderanalytics)) {
      if (rudderanalytics.snippetExecuted === true && window.console && console.error) {
        console.error("RudderStack JavaScript SDK snippet included more than once.");
      } else {
        rudderanalytics.snippetExecuted = true;
        window.rudderAnalyticsBuildType = "legacy";
        var sdkBaseUrl = "https://cdn.rudderlabs.com/v3";
        var sdkName = "rsa.min.js";
        var scriptLoadingMode = "async";
        var methods = [ "setDefaultInstanceKey", "load", "ready", "page", "track", "identify", "alias", "group", "reset", "setAnonymousId", "startSession", "endSession", "consent" ];
        for (var i = 0; i < methods.length; i++) {
          var method = methods[i];
          rudderanalytics[method] = function(methodName) {
            return function() {
              if (Array.isArray(window[identifier])) {
                rudderanalytics.push([ methodName ].concat(Array.prototype.slice.call(arguments)));
              } else {
                var _methodName;
                (_methodName = window[identifier][methodName]) === null || _methodName === void 0 || _methodName.apply(window[identifier], arguments);
              }
            };
          }(method);
        }
        try {
          new Function('return import("")');
          window.rudderAnalyticsBuildType = "modern";
        } catch (e) {}
        var head = document.head || document.getElementsByTagName("head")[0];
        var body = document.body || document.getElementsByTagName("body")[0];
        window.rudderAnalyticsAddScript = function(url, extraAttributeKey, extraAttributeVal) {
          var scriptTag = document.createElement("script");
          scriptTag.src = url;
          scriptTag.setAttribute("data-loader", "RS_JS_SDK");
          if (extraAttributeKey && extraAttributeVal) {
            scriptTag.setAttribute(extraAttributeKey, extraAttributeVal);
          }
          if (scriptLoadingMode === "async") {
            scriptTag.async = true;
          } else if (scriptLoadingMode === "defer") {
            scriptTag.defer = true;
          }
          if (head) {
            head.insertBefore(scriptTag, head.firstChild);
          } else {
            body.insertBefore(scriptTag, body.firstChild);
          }
        };
        window.rudderAnalyticsMount = function() {
          if (typeof globalThis === "undefined") {
            Object.defineProperty(Object.prototype, "__globalThis_magic__", {
              get: function get() {
                return this;
              },
              configurable: true
            });
            __globalThis_magic__.globalThis = __globalThis_magic__;
            delete Object.prototype.__globalThis_magic__;
          }
          window.rudderAnalyticsAddScript("".concat(sdkBaseUrl, "/").concat(window.rudderAnalyticsBuildType, "/").concat(sdkName), "data-rsa-write-key", "2QAjYUzBDVDE4cknvC4khGY4bqG");
        };
        if (typeof Promise === "undefined" || typeof globalThis === "undefined") {
          window.rudderAnalyticsAddScript("https://polyfill-fastly.io/v3/polyfill.min.js?version=3.111.0&features=Symbol%2CPromise&callback=rudderAnalyticsMount");
        } else {
          window.rudderAnalyticsMount();
        }
      }
    }
  })();
`;
