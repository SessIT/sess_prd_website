# Website leads → Google Sheet (task T03)

The Contact, Enquiry and Brochure forms email every lead through EmailJS. On
its own that loses the lead whenever EmailJS fails (quota used up, outage,
reCAPTCHA problem). So each form **also** posts the lead to this free
**Google Apps Script web app** (`Code.gs`), which:

- adds a row to the **Leads** tab of a Google Sheet (date, form, page, name, email, phone, company, location, role, industry, products, message, email status, sales status),
- if the EmailJS email failed, emails the lead to `CONFIG.SALES_EMAIL` itself (marked "Email Alert = FAILED" in the Sheet).

The visitor sees "sent" if **either** the email or the Sheet save worked.
The website code is in `src/framework/submitLead.js`.

## One-time setup (about 10 minutes)

Use the **company Google account** (the same one as the Careers script).

1. **Create the Sheet.** Go to sheets.google.com → Blank → name it `SESS Website Leads`.
2. **Open the script editor.** In that Sheet: **Extensions → Apps Script**.
3. **Paste the code.** Delete everything in `Code.gs` there and paste the full contents of this folder's `Code.gs`. Check `SALES_EMAIL` at the top. Click **Save** (💾).
4. **Run setup once.** In the function dropdown pick **`setup`** → **Run** → allow the permissions
   (*Review permissions* → account → *Advanced* → *Go to … (unsafe)* → **Allow**).
   The Sheet now has a **Leads** tab with headers.
5. **Deploy as a web app.** **Deploy → New deployment** → gear icon → **Web app**:
   - Description: `Website leads v1`
   - Execute as: **Me**
   - Who has access: **Anyone**  ← required, or the website can't send to it
   - **Deploy**, then copy the **Web app URL** (ends in `/exec`).
6. **Put the URL in the website.** In `Projects/sample/.env`:
   ```
   VITE_LEADS_SCRIPT_URL=https://script.google.com/macros/s/XXXXXXXX/exec
   ```
   Restart the dev server so Vite picks it up. Rebuild before deploying.
7. **Test it.** Send the Contact form and the Request Quote form once each, then check for two new rows in the Sheet.

Until `VITE_LEADS_SCRIPT_URL` is set, the forms work exactly as before (email only).

## Changing the script later

After editing `Code.gs`: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy** (keeps the same URL).
Keep this repo copy in sync with what is deployed.

## Using the Sheet (sales)

- Newest leads are at the bottom; **Data → Create a filter** to sort by date, form or product.
- **Email Alert = FAILED** means EmailJS did not deliver that lead. The backup email went to `SALES_EMAIL` instead; reply to it from there.
- Update **Sales Status** (New / Contacted / Quoted / Won / Lost) and **Sales Remarks** as you follow up.
- **File → Download → Microsoft Excel** for an Excel copy. Later the rows can be imported into MySQL/CRM.

## Limits

- Backup emails are capped at 20 per hour (`MAX_ALERTS_PER_HOUR`) so a spam burst can't use up the Gmail quota. Rows are always saved.
- This script does not check reCAPTCHA (each token can be used once, and EmailJS uses it). Name plus a valid email or phone is required, and every field has a length limit.
