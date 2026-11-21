/**
 * SESS Careers form receiver — Google Apps Script web app.
 *
 * The website's Careers form (src/pages/Career.jsx) POSTs each application
 * here. This script:
 *   1. saves the resume into a Google Drive folder,
 *   2. adds one row to the "Applications" sheet (newest at the bottom),
 *   3. emails HR with the details and the resume attached.
 *
 * No server needed — Google runs this. Setup steps: see README.md next to
 * this file. Edit only the CONFIG block below.
 */

const CONFIG = {
  HR_EMAIL: 'admin@sess.co.in',            // who gets the "new application" email (comma-separate for several)
  SHEET_NAME: 'Applications',              // tab inside the Google Sheet
  FOLDER_NAME: 'SESS Careers Resumes',     // Drive folder for resume files
  MAX_BYTES: 5 * 1024 * 1024,              // 5 MB — must match the website's limit
  ALLOWED_TYPES: {
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  },
};

const HEADERS = [
  'Received On', 'Position', 'Name', 'Email', 'Phone', 'Qualification',
  'Resume (Drive link)', 'HR Status', 'HR Remarks',
];

/** Website form submission. */
function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: real visitors never see/fill the "website" field; bots do.
    if (data.website) return json_({ ok: true });

    const app = validate_(data);
    verifyRecaptcha_(data.recaptchaToken);

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const blob = Utilities.newBlob(
        Utilities.base64Decode(app.resume.base64),
        app.resume.type,
        fileName_(app)
      );
      const file = getFolder_().createFile(blob);
      const sheet = getSheet_();
      sheet.appendRow([
        new Date(),
        safe_(app.position),
        safe_(app.name),
        safe_(app.email),
        safe_(app.phone),
        safe_(app.qualification),
        file.getUrl(),
        'New',
        '',
      ]);
      sendHrEmail_(app, blob, file.getUrl());
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: err && err.userMessage ? err.userMessage : 'Could not save application' });
  }
}

/** Opening the web-app URL in a browser just confirms it is live. */
function doGet() {
  return json_({ ok: true, service: 'SESS careers form' });
}

/**
 * Run this ONCE from the Apps Script editor (select "setup" → Run).
 * It asks for permissions, creates the sheet headers and the Drive folder.
 */
function setup() {
  getSheet_();
  getFolder_();
  console.log('Setup done. Sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
}

// ── helpers ────────────────────────────────────────────────────────────────

function validate_(d) {
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const app = {
    position: str(d.position, 100) || 'General application',
    name: str(d.name, 100),
    email: str(d.email, 150),
    phone: str(d.phone, 30),
    qualification: str(d.qualification, 150),
    resume: d.resume || {},
  };
  if (!app.name) throw userError_('Name is required');
  if (!/^\S+@\S+\.\S+$/.test(app.email)) throw userError_('A valid email is required');
  if (app.phone.replace(/\D/g, '').length < 10) throw userError_('A valid phone number is required');
  if (!app.qualification) throw userError_('Qualification is required');

  const r = app.resume;
  if (!r.base64 || !r.type) throw userError_('Please attach your resume');
  if (!CONFIG.ALLOWED_TYPES[r.type]) throw userError_('Resume must be a PDF, DOC or DOCX file');
  // base64 is ~4/3 the size of the file
  if (r.base64.length * 0.75 > CONFIG.MAX_BYTES) throw userError_('Resume must be 5 MB or smaller');
  return app;
}

/** Optional: checked only when a RECAPTCHA_SECRET script property is set. */
function verifyRecaptcha_(token) {
  const secret = PropertiesService.getScriptProperties().getProperty('RECAPTCHA_SECRET');
  if (!secret) return;
  if (!token) throw userError_('Please complete the "I\'m not a robot" check');
  const res = UrlFetchApp.fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'post',
    payload: { secret: secret, response: token },
    muteHttpExceptions: true,
  });
  const out = JSON.parse(res.getContentText() || '{}');
  if (!out.success) throw userError_('reCAPTCHA check failed, please try again');
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#2a56a6').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.getRange('A:A').setNumberFormat('dd-mmm-yyyy hh:mm');
    sheet.getRange('E:E').setNumberFormat('@');
  }
  return sheet;
}

function getFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID');
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) { /* deleted — recreate below */ }
  }
  const found = DriveApp.getFoldersByName(CONFIG.FOLDER_NAME);
  const folder = found.hasNext() ? found.next() : DriveApp.createFolder(CONFIG.FOLDER_NAME);
  props.setProperty('FOLDER_ID', folder.getId());
  return folder;
}

function fileName_(app) {
  const ext = CONFIG.ALLOWED_TYPES[app.resume.type];
  const date = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
  const clean = (s) => s.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_').slice(0, 40);
  return date + '_' + clean(app.position) + '_' + clean(app.name) + '.' + ext;
}

function sendHrEmail_(app, blob, url) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = [
    ['Position', app.position], ['Name', app.name], ['Email', app.email],
    ['Phone', app.phone], ['Qualification', app.qualification],
  ].map(([k, v]) => '<tr><td style="padding:4px 12px 4px 0;color:#666">' + k + '</td><td><b>' + esc(v) + '</b></td></tr>').join('');
  MailApp.sendEmail({
    to: CONFIG.HR_EMAIL,
    replyTo: app.email,
    subject: 'New job application: ' + app.position + ' – ' + app.name,
    htmlBody:
      '<p>A new application came in through sess.co.in/career.</p>' +
      '<table>' + rows + '</table>' +
      '<p>Resume is attached and saved in Drive: <a href="' + url + '">open resume</a></p>' +
      '<p style="color:#888;font-size:12px">All applications: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '</p>',
    attachments: [blob],
    name: 'SESS Careers',
  });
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
