"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Vercel Web Analytics and Speed Insights: cookie-free, no personal data. Invitation tokens grant
 * access to a private neighborhood, so they are removed from /join/<token> URLs before anything is sent.
 */
export function redactUrl(url: string): string {
  return url.replace(/\/join\/[^/?#]+/, "/join/[token]");
}

export function SiteAnalytics() {
  return (
    <>
      <Analytics beforeSend={(e: BeforeSendEvent) => ({ ...e, url: redactUrl(e.url) })} />
      <SpeedInsights beforeSend={(d) => ({ ...d, url: redactUrl(d.url) })} />
    </>
  );
}
