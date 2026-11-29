# DOBLAR.IO // HARDWARE ARCHIVE & ASSEMBLY MANUAL (v3 — Live Google Sheets Sync)

A multi-page static website for GitHub Pages (`doblar.io/PC/`) with optional real-time two-way sync to your **PC Builds & Hardware Allocation** Google Sheet.

## Security & Privacy Guarantee
- The included `apps-script/Code.gs` script is **container-bound** inside your single spreadsheet (`Extensions -> Apps Script`) and declares `@OnlyCurrentDoc`.
- Google enforces `@OnlyCurrentDoc` at the OAuth permission level: the script **cannot read, list, modify, or access any other file in your Google Drive**.
- Every read (`GET`) and write (`POST`) request requires your secret `API_TOKEN`. Because you paste that token into the site's **Live Google Sheets Sync Settings** box in your browser (stored only in `localStorage`), your secret token is never committed to your public GitHub repository.

## 5-Minute Live Google Sheets Setup
1. Open your Google Sheet: **PC Builds & Hardware Allocation (Mia, Reyna, Basement Server)**.
2. In the top menu, click **Extensions -> Apps Script**.
3. Delete any starter code in `Code.gs` and paste the entire contents of `apps-script/Code.gs`.
4. Replace `CHANGE_ME_TO_A_RANDOM_SECRET_TOKEN` on line 14 with a long random passphrase of your choice, then click **Save** (floppy disk icon).
5. Click **Deploy -> New deployment**:
   - Select type: **Web app**
   - Execute as: **Me (`mario.ulibarri@gmail.com`)**
   - Who has access: **Anyone** *(required so your browser at `doblar.io/PC` can call the endpoint; protected by your `API_TOKEN`)*
6. Click **Deploy**, authorize permissions for that single spreadsheet, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
7. Open `https://doblar.io/PC/`, scroll to **Live Google Sheets Sync Settings**, paste the **Web app URL** and your **Shared Secret Token**, and click **Save & Connect Sheet**.

From that point on, any gear logged via the form on any page immediately appends a row to **Master Parts List** (and the matching rig tab) in Google Drive, and any edits you make directly in Google Sheets automatically appear on the website when you reload or click **Sync Now from Sheet**.
