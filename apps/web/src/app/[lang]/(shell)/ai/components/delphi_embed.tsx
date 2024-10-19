'use client';

import Box from '@mui/material/Box';
import Script from 'next/script';

import { useEffect } from 'react';

interface DelphiEmbedProps {
  embed_id: string;
}

export default function DelphiEmbed({ embed_id }: DelphiEmbedProps) {
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `#delphi-container { height: calc(100dvh - 64px) !important; }`;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <Box>
      <section id="delphi-container" />

      <Script
        id="delphi-page-script"
        dangerouslySetInnerHTML={{
          __html: `
            window.delphi = {...(window.delphi ?? {}) };
            window.delphi.page = {
              config: "748d68ab-2f87-45fe-af40-d1dbeb5bf269",
              container: {
                width: "100%",
                height: "calc(100dvh-64px)",
              },
            };
          `
        }}
      />

      <Script
        id="delphi-page-bootstrap"
        dangerouslySetInnerHTML={{
          __html: `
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
    console.log("setup script exists")
      var t = a.createElement("script");
      t.src = "https://embed.delphi.ai/bundle.js";
      t.type = "text/javascript";
      t["async"] = true;
      t.defer = true;
      if (r?.delphi?.page?.config) {
        t.setAttribute("data-config", r.delphi.page.config);
      }
      var i = a.getElementById("delphi-container");
      console.log(document.getElementById("delphi-container"));
      if (!i) {
        throw new Error("Script tag with id 'delphi-page-script' not found.");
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

`
        }}
      />
    </Box>
  );
}
