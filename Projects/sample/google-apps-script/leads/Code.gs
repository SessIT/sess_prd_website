/**
 * SESS website leads receiver — Google Apps Script web app (task T03).
 *
 * The Contact, Enquiry and Brochure forms email each lead through EmailJS
 * AND post it here, so a lead is never lost if the email fails. This script:
 *   1. adds one row to the "Leads" sheet (newest at the bottom),
 *   2. if the website reports that the EmailJS email FAILED, emails the lead
 *      to SALES_EMAIL itself so somebody still sees it.
 *
 * No server needed — Google runs this. Setup steps: see README.md next to
 * this file. Edit only the CONFIG block below.
 */

const CONFIG = {
  SALES_EMAIL: 'admin@sess.co.in',   // gets a lead by email only when the EmailJS email failed (comma-separate for several)
  SHEET_NAME: 'Leads',               // tab inside the Google Sheet
  MAX_ALERTS_PER_HOUR: 20,           // safety cap on fallback emails (spam / quota protection)
};

const SOURCES = ['Contact', 'Enquiry', 'Brochure'];

// [sheet header, payload key, max length]
const COLUMNS = [
  ['Received On', null, 0],
  ['Source', 'source', 20],
  ['Page', 'page', 200],
  ['Name', 'name', 100],
  ['Email', 'email', 150],
  ['Phone', 'phone', 30],
  ['Company', 'company', 150],
  ['Country', 'country', 80],
  ['State', 'state', 80],
  ['City', 'city', 80],
  ['Website', 'website', 200],
  ['Role', 'role', 100],
  ['Industry', 'industry', 100],
  ['Products', 'products', 300],
  ['Interested In', 'interestedIn', 100],
  ['Message', 'message', 3000],
  ['Email Alert', 'emailStatus', 20],
  ['Sales Status', null, 0],
  ['Sales Remarks', null, 0],
];

/** Website form submission. */
function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const lead = validate_(data);

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      getSheet_().appendRow(COLUMNS.map(([header, key]) => {
        if (header === 'Received On') return new Date();
        if (header === 'Sales Status') return 'New';
        return key ? safe_(lead[key]) : '';
      }));
    } finally {
      lock.releaseLock();
    }

    if (lead.emailStatus === 'FAILED') sendFallbackEmail_(lead);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: err && err.userMessage ? err.userMessage : 'Could not save lead' });
  }
}

/** Opening the web-app URL in a browser just confirms it is live. */
function doGet() {
  return json_({ ok: true, service: 'SESS website leads' });
}

/**
 * Run this ONCE from the Apps Script editor (select "setup" → Run).
 * It asks for permissions and creates the sheet headers.
 */
function setup() {
  getSheet_();
  console.log('Setup done. Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

// ── helpers ────────────────────────────────────────────────────────────────

function validate_(d) {
  const lead = {};
  COLUMNS.forEach(([, key, max]) => {
    if (key) lead[key] = String(d[key] == null ? '' : d[key]).trim().slice(0, max);
  });
  if (SOURCES.indexOf(lead.source) === -1) throw userError_('Unknown form');
  if (!lead.name) throw userError_('Name is required');
  if (!/^\S+@\S+\.\S+$/.test(lead.email) && lead.phone.replace(/\D/g, '').length < 10) {
    throw userError_('A valid email or phone number is required');
  }
  lead.emailStatus = lead.emailStatus === 'FAILED' ? 'FAILED' : 'Sent';
  return lead;
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    const headers = COLUMNS.map(([h]) => h);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#2a56a6').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.getRange('A:A').setNumberFormat('dd-mmm-yyyy hh:mm');
    sheet.getRange('F:F').setNumberFormat('@'); // phone as text, keeps the leading +
  }
  return sheet;
}

/** EmailJS failed on the website → send the lead ourselves (rate-limited). */
function sendFallbackEmail_(lead) {
  const cache = CacheService.getScriptCache();
  const sent = Number(cache.get('alerts') || 0);
  if (sent >= CONFIG.MAX_ALERTS_PER_HOUR) return;
  cache.put('alerts', String(sent + 1), 3600);

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = COLUMNS
    .filter(([h, key]) => key && key !== 'emailStatus' && lead[key])
    .map(([h, key]) => '<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">' + h + '</td><td><b>' + esc(lead[key]).replace(/\n/g, '<br>') + '</b></td></tr>')
    .join('');
  try {
    MailApp.sendEmail({
      to: CONFIG.SALES_EMAIL,
      replyTo: /^\S+@\S+\.\S+$/.test(lead.email) ? lead.email : undefined,
      subject: 'New website lead (' + lead.source + '): ' + lead.name,
      htmlBody:
        '<p>A new lead came in through sess.co.in. The normal email (EmailJS) failed, so this backup copy was sent instead.</p>' +
        '<table>' + rows + '</table>' +
        '<p style="color:#888;font-size:12px">All leads: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '</p>',
      name: 'SESS Website',
    });
  } catch (err) {
    console.error('Fallback email failed', err); // the row is already saved
  }
}

/** Stop "=", "+", "-", "@" values being run as formulas in the sheet. */
function safe_(v) {
  const s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function userError_(msg) {
  const e = new Error(msg);
  e.userMessage = msg;
  return e;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
