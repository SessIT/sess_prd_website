// GA4 events for form submissions (task T05). gtag() is defined inline in
// index.html, so calls made before gtag.js finishes loading are queued in
// dataLayer and sent once it loads — nothing is lost.
//
// Events (mark the first three as Key Events in GA4 → Admin → Events):
//   generate_lead      Contact / Enquiry / Brochure form sent   { form_name, products }
//   brochure_download  a brochure PDF was downloaded or opened  { brochure, file_name }
//   job_application    Careers form sent (Career.jsx)           { position }
export function trackEvent(name, params = {}) {
  try {
    window.gtag?.('event', name, params);
  } catch {
    // analytics must never break a form
  }
}
