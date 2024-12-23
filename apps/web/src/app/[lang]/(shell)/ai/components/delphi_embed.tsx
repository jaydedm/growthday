'use client';

import { useEffect } from 'react';
import { Box, Button } from '@mui/material';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
import { Trans } from '@lingui/macro';

interface DelphiEmbedProps {
  embed_id: string;
}

export default function DelphiEmbed({ embed_id }: DelphiEmbedProps) {

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY
    ]
  });

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `#delphi-container { height: calc(100dvh - 64px) !important; }`;

    // add the config script
    const configScript = document.createElement('script');
    configScript.innerHTML = `
      window.delphi = {...(window.delphi ?? {}) };
      window.delphi.page = {
        config: "${embed_id}",
        container: {
          width: "100%",
          height: "calc(100dvh - 64px)",
        },
      };
    `;

    // add the bootstrap script
    const bootstrapScript = document.createElement('script');
    bootstrapScript.innerHTML = `
      (function () {
        var r = window;
        var a = document;
        var e = function () {
          if (
            !r.delphi ||
            (typeof r.delphi?.bubble === "undefined" &&
              typeof r.delphi?.page === "undefined")
          ) {
            throw new Error(
              "Invalid or missing delphi object. Must have a 'bubble' or 'page' property."
            );
          }
          if (r.delphi.bubble && !a.getElementById("delphi-bubble-container")) {
            var e = a.createElement("script");
            e.src = "https://embed.delphi.ai/widget.js";
            e.type = "text/javascript";
            e["async"] = true;
            e.defer = true;
            if (r?.delphi?.bubble?.config) {
              e.setAttribute("data-config", r.delphi.bubble.config);
            }
            var i = a.getElementById("delphi-bubble-script");
            if (!i) {
              throw new Error("Script tag with id 'delphi-bubble-script' not found.");
            }
            i.parentNode.insertBefore(e, i);
          }
          if (r.delphi.page) {
            var t = a.createElement("script");
            t.src = "https://embed.delphi.ai/bundle.js";
            t.type = "text/javascript";
            t["async"] = true;
            t.defer = true;
            if (r?.delphi?.page?.config) {
              t.setAttribute("data-config", r.delphi.page.config);
            }
            var i = a.getElementById("delphi-container");
            if (!i) {
              throw new Error("Element with id 'delphi-container' not found.");
            }
            i.parentNode.insertBefore(t, i);
          }
        };
        if (a.readyState === "complete") {
          e();
        } else if (r.attachEvent) {
          r.attachEvent("onload", e);
        } else {
          r.addEventListener("load", e, false);
        }
      })();
    `;

    if (isEntitled) {
      document.head.appendChild(style);
      document.body.appendChild(configScript);
      document.body.appendChild(bootstrapScript);
    }

    return () => {
      if (isEntitled) {
        document.head.removeChild(style);
        document.body.removeChild(configScript);
        document.body.removeChild(bootstrapScript);
      }
    };
  }, [embed_id, isEntitled]);

  return (
    <Box
      height="100vh"
    >
      {isEntitled ? (
        <section id="delphi-container" />
      ) : (
        <Box display="flex" flexDirection="column" height="100%" justifyContent="center" alignItems="center">
          <Button
            onClick={() => showUpsell()}
          >
            <Trans id="common.upgrade-your-plan">
              Upgrade Your Plan
            </Trans>
          </Button>
        </Box>
      )}
    </Box>
  );
}
