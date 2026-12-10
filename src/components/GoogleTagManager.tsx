import Script from "next/script";
import { resolveGtmId } from "@/lib/tracking";

/**
 * Google Tag Manager script (afterInteractive).
 * Matches creativity-house/frontend/components/future/ThirdPartyScripts.jsx.
 * Disabled when NEXT_PUBLIC_GTM_ID is explicitly set to "".
 */
export function GoogleTagManager({ gtmId = resolveGtmId() }: { gtmId?: string }) {
  if (!gtmId) return null;
  const safeId = JSON.stringify(gtmId);
  return (
    <Script
      id="gtm"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          window.dataLayer = window.dataLayer || [];
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer',${safeId});
        `,
      }}
    />
  );
}

/**
 * GTM <noscript> fallback placed at the start of <body>.
 */
export function GoogleTagManagerNoScript({ gtmId = resolveGtmId() }: { gtmId?: string }) {
  if (!gtmId) return null;
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}
