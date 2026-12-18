/* Paste into a bound Google Sheets Apps Script project. Set SPREADSHEET_ID. */
const SPREADSHEET_ID = '17ERYKmhi4_x8fk5Bl0_O_wZJD10dk2n5OjwjfQyKuoE';
function doPost(e) {
  const reply = data => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    if (!e.postData || e.postData.contents.length > 12000) throw new Error('invalid');
    const p = JSON.parse(e.postData.contents);
    const clean = (v, max) => String(v || '').trim().slice(0, max);
    const name = clean(p.name, 120), phone = clean(p.phone, 30).replace(/[\s().-]/g, '').replace(/^\+?84/, '0');
    if (!['trial','consultation'].includes(p.type) || !name || !/^0\d{9}$/.test(phone) || !/^[\w-]{16,80}$/.test(p.requestId || '')) throw new Error('invalid');
    if (p.type === 'trial' && !clean(p.workshop, 200)) throw new Error('invalid');
    lock.waitLock(10000);
    const book = SpreadsheetApp.openById(SPREADSHEET_ID);
    const title = p.type === 'trial' ? 'Đăng ký dùng thử' : 'Yêu cầu tư vấn';
    const sheet = book.getSheetByName(title) || book.insertSheet(title);
    if (!sheet.getLastRow()) {
      sheet.appendRow(['Mã yêu cầu','Thời gian','Họ tên','SĐT / Zalo','Xưởng','Phần mềm / Gói','Kỳ hạn','Nhu cầu / Lịch hẹn','Chính sách','Trạng thái']);
      sheet.setFrozenRows(1);
      sheet.getRange(1,1,1,10).setFontWeight('bold').setBackground('#fff1e5');
    }
    // Idempotent retries when a network response is lost.
    if (sheet.getLastRow()>1 && sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(p.requestId).matchEntireCell(true).findNext()) return reply({ok:true,requestId:p.requestId});
    const literal = v => /^[=+\-@\t\r]/.test(v) ? "'"+v : v;
    const values = [p.requestId,new Date(),literal(name),"'"+phone,literal(clean(p.workshop,200)),literal(clean(p.plan,200)),literal(clean(p.period,50)),literal(clean(p.message,3000)),p.type==='trial'?'3 ngày · 1 máy/SĐT · Hướng dẫn online':'Mua nhiều máy: tặng hướng dẫn tại xưởng','Mới'];
    sheet.appendRow(values);
    SpreadsheetApp.flush();
    return reply({ok:true,requestId:p.requestId});
  } catch (err) {
    return reply({ok:false,message:'Không thể lưu đăng ký. Vui lòng kiểm tra thông tin hoặc thử lại.'});
  } finally { if(lock.hasLock()) lock.releaseLock(); }
}

