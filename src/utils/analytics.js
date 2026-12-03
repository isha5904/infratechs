// Consent-Aware Google Analytics 4 & Outbound Referral Tracker
// Configure real IDs via environment variables (VITE_GA_MEASUREMENT_ID / VITE_GTM_ID).
// Zero telemetry scripts load unless both a valid ID and user analytics consent exist.

let gaInitialized = false;
let gtmInitialized = false;

export function getAnalyticsConfig() {
  return {
    gaMeasurementId: (import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-NJPXD0JFQL').trim(),
    gtmId: (import.meta.env.VITE_GTM_ID || '').trim()
  };
}

export function initAnalyticsIfConsented(analyticsAllowed) {
  if (typeof window === 'undefined' || !analyticsAllowed) return;
  const { gaMeasurementId, gtmId } = getAnalyticsConfig();

  if (gaMeasurementId && !gaInitialized) {
    gaInitialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaMeasurementId, {
      send_page_view: false,
      anonymize_ip: true
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
    document.head.appendChild(script);
  }

  if (gtmId && !gtmInitialized) {
    gtmInitialized = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
  }
}

export function trackPageView(pathname, title, analyticsAllowed) {
  if (typeof window === 'undefined' || !analyticsAllowed) return;
  const { gaMeasurementId } = getAnalyticsConfig();
  if (!gaMeasurementId || typeof window.gtag !== 'function') return;

  window.gtag('event', 'page_view', {
    page_title: title || document.title,
    page_location: window.location.href,
    page_path: pathname
  });
}

export function trackOutboundClick({ url, linkText, isSponsored, analyticsAllowed }) {
  if (typeof window === 'undefined' || !analyticsAllowed) return;
  const { gaMeasurementId } = getAnalyticsConfig();
  if (!gaMeasurementId || typeof window.gtag !== 'function') return;

  window.gtag('event', isSponsored ? 'affiliate_outbound_click' : 'outbound_click', {
    link_url: url,
    link_text: (linkText || '').slice(0, 100),
    outbound: true
  });
}
