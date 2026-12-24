/**
 * GearShop Maroc — 24/7 Automatic Diphoson Stock Sync (Google Apps Script)
 * Runs in Google's cloud every 30 minutes (even when your PC is OFF!).
 *
 * SETUP (2 minutes, one-time):
 * 1. Go to https://script.google.com -> New project -> Paste this entire file.
 * 2. In the left sidebar -> Services (+) -> Add "Drive API" (v3).
 * 3. Set SYNC_SECRET below to the exact same value as DIPHOSON_SYNC_SECRET in Vercel Env Vars.
 * 4. Click "Triggers" (clock icon) -> Add Trigger:
 *    Function: syncDiphosonEmails | Event source: Time-driven | Every 30 minutes.
 */

const WEBHOOK_URL = 'https://www.gearshop.ma/api/sync-diphoson-stock';
const SYNC_SECRET = 'REPLACE_WITH_YOUR_DIPHOSON_SYNC_SECRET';
const PROCESSED_LABEL = 'Diphoson-Synced';

function syncDiphosonEmails() {
  const label = getOrCreateLabel_(PROCESSED_LABEL);
  const query = '(from:diphoson OR subject:DIPHOSON) has:attachment -label:' + PROCESSED_LABEL;
  const threads = GmailApp.search(query, 0, 5);

  if (!threads.length) return;

  for (const thread of threads) {
    const messages = thread.getMessages();
    const latest = messages[messages.length - 1];
    const attachments = latest.getAttachments();

    // Find any Excel attachment containing "PHOTO" (works regardless of date or filename!)
    const photoExcel = attachments.find((a) => {
      const n = a.getName().toUpperCase();
      return n.indexOf('PHOTO') !== -1 && (n.endsWith('.XLSX') || n.endsWith('.XLS'));
    });

    if (!photoExcel) {
      thread.addLabel(label);
      continue;
    }

    const items = parseExcelAttachment_(photoExcel);
    if (!items.length) continue;

    const resp = UrlFetchApp.fetch(WEBHOOK_URL, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-sync-secret': SYNC_SECRET },
      payload: JSON.stringify({ items: items }),
      muteHttpExceptions: true,
    });

    const code = resp.getResponseCode();
    const body = resp.getContentText();
    Logger.log('Diphoson sync HTTP ' + code + ': ' + body);

    if (code === 200) {
      thread.addLabel(label);
      const data = JSON.parse(body);
      if (data.changedCount > 0) {
        const myEmail = Session.getActiveUser().getEmail();
        GmailApp.sendEmail(
          myEmail,
          'GearShop Auto-Sync Diphoson: ' + data.changedCount + ' produits mis à jour',
          'Fichier traité : ' + photoExcel.getName() + '\n' +
          'Produits reconnus : ' + data.matchedProducts + ' / ' + data.totalReceived + '\n\n' +
          'Passés en "Sur Commande" (Stock = 0) :\n- ' + (data.wentToSurCommande.join('\n- ') || 'Aucun') + '\n\n' +
          'De retour "En Stock" :\n- ' + (data.backInStock.join('\n- ') || 'Aucun')
        );
      }
    }
  }
}

function parseExcelAttachment_(attachment) {
  // Convert .xlsx/.xls temporarily to Google Sheet using Drive API v3
  const blob = attachment.copyBlob();
  const tempFile = Drive.Files.create(
    { name: 'TMP_DIPHOSON_' + Date.now(), mimeType: MimeType.GOOGLE_SHEETS },
    blob
  );
  try {
    const ss = SpreadsheetApp.openById(tempFile.id);
    const sheet = ss.getSheets()[0];
    const rows = sheet.getDataRange().getValues();

    // Dynamically detect header row (finds "CODE" and "Stock")
    let headerIdx = -1;
    let colCode = 0, colName = 1, colBrand = 2, colStock = 4;
    for (let r = 0; r < Math.min(12, rows.length); r++) {
      const upper = rows[r].map((c) => String(c || '').trim().toUpperCase());
      if (upper.indexOf('CODE') !== -1 && upper.indexOf('STOCK') !== -1) {
        headerIdx = r;
        colCode = upper.indexOf('CODE');
        colName = upper.indexOf('DESIGNATION') !== -1 ? upper.indexOf('DESIGNATION') : 1;
        colBrand = upper.indexOf('MARQUE') !== -1 ? upper.indexOf('MARQUE') : 2;
        colStock = upper.indexOf('STOCK');
        break;
      }
    }
    if (headerIdx === -1) return [];

    const items = [];
    for (let r = headerIdx + 1; r < rows.length; r++) {
      const name = String(rows[r][colName] || '').trim();
      if (!name) continue;
      const code = String(rows[r][colCode] || '').trim();
      const brand = String(rows[r][colBrand] || '').trim();
      const stock = Number(String(rows[r][colStock] || '0').replace(/[^0-9.-]/g, '')) || 0;
      items.push({ code, name, brand, stock });
    }
    return items;
  } finally {
    Drive.Files.remove(tempFile.id);
  }
}

function getOrCreateLabel_(name) {
  return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name);
}
