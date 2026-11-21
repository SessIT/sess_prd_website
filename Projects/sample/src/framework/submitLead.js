// Sends a website lead two ways so it is never lost (task T03):
//   1. the EmailJS email (as before),
//   2. a row in the "SESS Website Leads" Google Sheet via an Apps Script web
//      app (google-apps-script/leads/). If the email failed, that script also
//      emails the lead to sales itself.
// The submission counts as sent when EITHER of the two worked.
//
// With VITE_LEADS_SCRIPT_URL unset, this behaves exactly like the old
// email-only code: an EmailJS failure is a failure.

import { trackEvent } from './analytics';

const LEADS_URL = import.meta.env.VITE_LEADS_SCRIPT_URL;

/** POST the lead to the Apps Script. Resolves true when the row was saved. */
async function postLead(lead, { keepalive = false } = {}) {
  if (!LEADS_URL) return false;
  try {
    // text/plain body = a "simple" request, so the browser doesn't send a
    // CORS preflight (Apps Script can't answer one).
    const res = await fetch(LEADS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(lead),
      keepalive,
    });
    const out = await res.json().catch(() => ({}));
    if (!out.ok) console.error('Lead not saved:', out.error || `HTTP ${res.status}`);
    return Boolean(out.ok);
  } catch (err) {
    console.error('Lead not saved:', err);
    return false;
  }
}

/**
 * @param {'Contact'|'Enquiry'|'Brochure'} source  which form
 * @param {() => Promise<unknown>} sendEmail         the existing emailjs.send call
 * @param {object} lead  plain fields: name, email, phone, company, country, state,
 *   city, website, role, industry, products, interestedIn, message (unused ones may be omitted)
 * Throws only when the lead reached neither the email nor the Sheet.
 */
export async function submitLead(source, sendEmail, lead) {
  let emailOk = false;
  try {
    await sendEmail();
    emailOk = true;
  } catch (err) {
    console.error('EmailJS failed:', err);
  }

  const row = { ...lead, source, page: window.location.pathname, emailStatus: emailOk ? 'Sent' : 'FAILED' };
  const tracked = () => trackEvent('generate_lead', {
    form_name: source.toLowerCase(),
    products: lead.products || undefined,
  });

  if (emailOk) {
    // Email already delivered: save the row in the background so the visitor
    // isn't kept waiting; keepalive lets it finish even if they leave the page.
    postLead(row, { keepalive: true });
    tracked();
    return;
  }
  if (!(await postLead(row))) throw new Error('Lead could not be sent by email or saved');
  tracked();
}
