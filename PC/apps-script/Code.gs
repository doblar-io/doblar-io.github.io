/**
 * DOBLAR.IO // HARDWARE ARCHIVE — BOUND GOOGLE APPS SCRIPT BRIDGE
 *
 * SECURITY & SCOPE:
 * - Because this script is container-bound to ONE spreadsheet (Extensions -> Apps Script),
 *   using @OnlyCurrentDoc restricts authorization strictly to THIS single spreadsheet.
 * - It CANNOT read, list, modify, or access any other files in your Google Drive.
 * - Requires a shared secret token (API_TOKEN) before accepting any read/write requests.
 *
 * @OnlyCurrentDoc
 */

// 1. CHANGE THIS TO A LONG RANDOM SECRET STRING (e.g., "doblar-hw-98f7a6c5e4b3")
//    and paste the exact same token into the website's "Sheet Sync Settings" panel.
const API_TOKEN = "CHANGE_ME_TO_A_RANDOM_SECRET_TOKEN";

const MASTER_TAB_NAME = "Master Parts List";
const HEADER_ROW_INDEX = 8; // Row 8 has: System | Category | Component / Item | Specification & Notes | Qty | Status | Acquisition / Source | Condition | Out-of-Pocket Cost

const SYSTEM_TAB_MAP = {
  "Mia's PC (Gaming)": "Mia's PC (Gaming)",
  "Reyna's PC (HeavyM)": "Reyna's PC (HeavyM)",
  "Basement Server": "Basement Server",
  "My PC (HeavyM)": "My PC (HeavyM)"
};

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAuthorized(token) {
  return API_TOKEN && API_TOKEN !== "CHANGE_ME_TO_A_RANDOM_SECRET_TOKEN" && token === API_TOKEN;
}

/**
 * GET /exec?token=YOUR_TOKEN
 * Reads all hardware rows from 'Master Parts List' (starting at Row 9) and returns JSON.
 */
function doGet(e) {
  const token = (e && e.parameter && e.parameter.token) ? String(e.parameter.token) : "";
  if (!isAuthorized(token)) {
    return jsonResponse({ ok: false, error: "Unauthorized: invalid or missing API token." });
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(MASTER_TAB_NAME);
    if (!sheet) {
      return jsonResponse({ ok: false, error: "Tab not found: " + MASTER_TAB_NAME });
    }

    const lastRow = sheet.getLastRow();
    if (lastRow <= HEADER_ROW_INDEX) {
      return jsonResponse({ ok: true, items: [] });
    }

    const values = sheet.getRange(HEADER_ROW_INDEX + 1, 1, lastRow - HEADER_ROW_INDEX, 9).getValues();
    const items = [];

    for (let i = 0; i < values.length; i++) {
      const r = values[i];
      const sys = String(r[0] || "").trim();
      const cat = String(r[1] || "").trim();
      const comp = String(r[2] || "").trim();
      // Stop when reaching bottom summary rows
      if (!sys || !cat || !comp || sys === "System" || sys.indexOf("Total") === 0) {
        continue;
      }
      items.push({
        id: "sheet-row-" + (HEADER_ROW_INDEX + 1 + i),
        system: sys,
        category: cat,
        component: comp,
        specs: String(r[3] || "").trim(),
        qty: Number(r[4]) || 1,
        status: String(r[5] || "Ready").trim(),
        source: String(r[6] || "Amazon").trim(),
        condition: String(r[7] || "New").trim(),
        cost: Number(r[8]) || 0
      });
    }

    return jsonResponse({ ok: true, items: items });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

/**
 * POST /exec
 * Body (text/plain JSON): { token, action: "append", item: { system, category, component, specs, qty, status, source, condition, cost } }
 * Inserts the new part into 'Master Parts List' (right before the summary footer) AND appends to the matching rig tab if present.
 */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : "{}");
    if (!isAuthorized(body.token)) {
      return jsonResponse({ ok: false, error: "Unauthorized: invalid or missing API token." });
    }

    if (body.action !== "append" || !body.item || !body.item.component) {
      return jsonResponse({ ok: false, error: "Invalid payload." });
    }

    const item = body.item;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const masterSheet = ss.getSheetByName(MASTER_TAB_NAME);
    if (!masterSheet) {
      return jsonResponse({ ok: false, error: "Tab not found: " + MASTER_TAB_NAME });
    }

    // Find insertion row right before the bottom summary block ("System | Status / Readiness | Total Spend")
    const lastRow = masterSheet.getLastRow();
    const colA = masterSheet.getRange(HEADER_ROW_INDEX + 1, 1, Math.max(1, lastRow - HEADER_ROW_INDEX), 1).getValues();
    let insertAtRow = lastRow + 1;
    for (let i = 0; i < colA.length; i++) {
      const val = String(colA[i][0] || "").trim();
      if (val === "System" || val.indexOf("Total") === 0 || val === "") {
        insertAtRow = HEADER_ROW_INDEX + 1 + i;
        break;
      }
    }

    masterSheet.insertRowBefore(insertAtRow);
    const masterRowValues = [[
      String(item.system || ""),
      String(item.category || ""),
      String(item.component || ""),
      String(item.specs || ""),
      Number(item.qty) || 1,
      String(item.status || "Ready"),
      String(item.source || "Amazon"),
      String(item.condition || "New"),
      Number(item.cost) || 0
    ]];
    masterSheet.getRange(insertAtRow, 1, 1, 9).setValues(masterRowValues);

    // Also append to the dedicated machine tab if one exists for this rig
    const targetTabName = SYSTEM_TAB_MAP[item.system];
    if (targetTabName) {
      const rigSheet = ss.getSheetByName(targetTabName);
      if (rigSheet) {
        const rLast = rigSheet.getLastRow();
        const rColA = rigSheet.getRange(1, 1, rLast, 1).getValues();
        let rigInsertRow = rLast + 1;
        for (let j = 0; j < rColA.length; j++) {
          const v = String(rColA[j][0] || "").trim();
          if (v === "SYSTEM ROLE") {
            rigInsertRow = j + 1;
            break;
          }
        }
        rigSheet.insertRowBefore(rigInsertRow);
        rigSheet.getRange(rigInsertRow, 1, 1, 9).setValues([[
          String(item.category || ""),
          String(item.component || ""),
          String(item.specs || ""),
          String(item.specs || ""),
          Number(item.qty) || 1,
          String(item.status || "Ready"),
          String(item.source || "Amazon"),
          String(item.condition || "New"),
          Number(item.cost) || 0
        ]]);
      }
    }

    return jsonResponse({ ok: true, insertedRow: insertAtRow });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
