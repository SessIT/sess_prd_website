# Careers form → Google Sheet + Drive + HR email

The website has no backend server, so the Careers form (`src/pages/Career.jsx`)
sends applications to a free **Google Apps Script web app** (`Code.gs`). Google
runs the script. Each application:

- goes in as a new row in the **Applications** tab of a Google Sheet (date, position, name, email, phone, qualification, resume link, HR status),
- has its resume saved in the Drive folder **SESS Careers Resumes**,
- is emailed to HR (`CONFIG.HR_EMAIL` in `Code.gs`) with the resume attached. The candidate's email is set as Reply-To.

## One-time setup (about 10 minutes)

Use the **company Google account** (for example admin@sess.co.in), not a personal Gmail, so the data stays with SESS.

1. **Create the Sheet.** Go to sheets.google.com → Blank → name it `SESS Careers Applications`.
2. **Open the script editor.** In that Sheet: **Extensions → Apps Script**.
3. **Paste the code.** Delete everything in `Code.gs` there and paste the full contents of this folder's `Code.gs`. Check `HR_EMAIL` at the top. Click **Save** (💾).
4. **Run setup once.** In the function dropdown at the top pick **`setup`** → **Run**. Google asks for permission:
   *Review permissions* → choose the account → *Advanced* → *Go to … (unsafe)* → **Allow**.
   (The "unsafe" warning appears for every private script; it's your own code.)
   The Sheet now has an **Applications** tab with headers, and Drive has a **SESS Careers Resumes** folder.
5. **Deploy as a web app.** Click **Deploy → New deployment** → gear icon → **Web app**:
   - Description: `Careers form v1`
   - Execute as: **Me**
   - Who has access: **Anyone**  ← required, or the website can't send to it
   - Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
6. **Put the URL in the website.** In `Projects/sample/.env`:
   ```
   VITE_CAREERS_SCRIPT_URL=https://script.google.com/macros/s/XXXXXXXX/exec
   ```
   Restart the dev server (`npm run dev`) so Vite picks up the change. Rebuild (`npm run build`) before deploying.
7. **Test it.** Open `/career`, apply with a small PDF, then check the Sheet row, the Drive file and the HR email.

## Changing the script later

After editing `Code.gs` in the Apps Script editor: **Deploy → Manage deployments → ✏️ (edit) → Version: New version → Deploy**.
That keeps the **same URL**. Clicking *New deployment* again creates a *new* URL, and then `.env` would need updating.

Keep this repo copy of `Code.gs` in sync with what is deployed.

## Turning on reCAPTCHA (task T02)

Once the reCAPTCHA keys exist:
- the website side: set `VITE_RECAPTCHA_SITE_KEY` in `.env` (the form then shows "I'm not a robot");
- the script side: Apps Script → **Project Settings → Script Properties → Add** `RECAPTCHA_SECRET` = the secret key.
  When that property is set, the script rejects submissions without a valid token.

## Using the Sheet (HR)

- Newest applications are at the bottom; use **Data → Create a filter** to sort or filter by date or position.
- Update **HR Status** (New / Shortlisted / Interview / Rejected / Hired) and **HR Remarks** as you go.
- **File → Download → Microsoft Excel** for an Excel copy at any time.

## Limits

- Resume: PDF / DOC / DOCX, max 5 MB (checked in the browser and again in the script).
- Email quota: about 100 alert emails a day on a free Gmail account, 1,500 on Google Workspace. If the quota runs out, the row and the resume are still saved, but the visitor sees an error. Very unlikely for job applications.
- Spam: a hidden honeypot field drops simple bots; reCAPTCHA (above) stops the rest.
