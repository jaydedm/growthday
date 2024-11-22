'use client';

import { useEffect } from 'react';

interface DelphiEmbedProps {
  embed_id: string;
}

export default function DelphiEmbed({ embed_id }: DelphiEmbedProps) {

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `#delphi-container { height: calc(100dvh - 64px) !important; }`;
    document.head.appendChild(style);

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
    document.body.appendChild(configScript);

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
    document.body.appendChild(bootstrapScript);
    
    return () => {
      document.head.removeChild(style);
      document.body.removeChild(configScript);
      document.body.removeChild(bootstrapScript);
    };
  }, [embed_id]);

  return <section id="delphi-container" />;
}
