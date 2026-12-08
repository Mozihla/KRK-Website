/**
 * krane: waitlist log
 * Adds every waitlist sign-up from the krane.finance "page not found" screen to the
 * "Krane Waitlist" Google Sheet (in the "Krane Discovery Calls" Drive folder).
 *
 * The website sends sign-ups to the kranekredit API, which saves them first and then
 * forwards each one here. So nothing is lost while this isn't set up yet: once it is,
 * one click in the KRK admin (or asking Claude) copies the earlier ones across.
 *
 * Setup (about 3 minutes):
 * 1. Open "Krane Waitlist". Extensions > Apps Script. Delete what's there, paste this file, Save.
 * 2. Deploy > New deployment > type: Web app. Execute as: Me. Who has access: Anyone. Deploy.
 *    Google asks you to authorise the script the first time. Allow it.
 * 3. Copy the web app URL (ends in /exec) and send it to Claude, or put it in the API's
 *    SITE_LEADS_SHEET_URL setting on Render.
 */

const SHEET_NAME = ""; // "" = the first tab

// Columns A to H. Columns I onwards (Status, Owner, Last contacted, Notes) are yours.
const COLUMNS = [
  ["submittedAt", "Submitted (UTC)"],
  ["email", "Email"],
  ["company", "Company"],
  ["website", "Website"],
  ["comment", "Comment"],
  ["page", "Page they were on"],
  ["kind", "Type"],
  ["id", "Reference"]
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const rec = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!rec.email || !rec.id) return out({ ok: false, error: "missing_fields" });
    const sheet = getSheet();
    // The API may resend a row it isn't sure arrived. Skip references already in the sheet.
    const refs = sheet.getRange(2, 8, Math.max(sheet.getLastRow() - 1, 1), 1).getValues().flat();
    if (refs.indexOf(rec.id) === -1) {
      sheet.appendRow(COLUMNS.map(([k]) => clean(k === "kind" ? (rec.kind === "demo" ? "Demo request" : "Waitlist") : rec[k])).concat(["New"]));
    }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = SHEET_NAME ? (ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME)) : ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(c => c[1]).concat(["Status", "Owner", "Last contacted", "Notes"]));
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight("bold");
  return sheet;
}

// Stops spreadsheet formula injection from form input.
function clean(v) {
  const s = v == null ? "" : String(v).slice(0, 3000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
