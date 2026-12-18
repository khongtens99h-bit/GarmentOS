/* Paste into a bound Google Sheets Apps Script project. Set SPREADSHEET_ID. */
const SPREADSHEET_ID = '17ERYKmhi4_x8fk5Bl0_O_wZJD10dk2n5OjwjfQyKuoE';
// Run once to create the register, then again after adding rows in B:G.
function prepareLicenses() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = book.getSheetByName('Bản quyền') || book.insertSheet('Bản quyền');
    if (!sheet.getLastRow()) {
      sheet.appendRow(['Mã tra cứu','Mã bản quyền công khai','Đơn vị','Sản phẩm','Số thiết bị','Ngày hết hạn hoặc Trọn đời','Trạng thái']);
      sheet.setFrozenRows(1);
      sheet.getRange('A1:G1').setFontWeight('bold').setBackground('#fff1e5');
      sheet.getRange('A:B').setNumberFormat('@');
      sheet.getRange('F2:F').setNumberFormat('dd/MM/yyyy');
      sheet.getRange('G2:G').setDataValidation(SpreadsheetApp.newDataValidation()
        .requireValueInList(['Còn hiệu lực','Tạm khóa','Thu hồi','Hết hạn']).setAllowInvalid(false).build());
      sheet.setColumnWidths(1,7,190);
      sheet.setColumnWidth(1,340);
    }
    if (sheet.getRange('A1').getValue() !== 'Mã tra cứu') throw Error('Kiểm tra tiêu đề tab Bản quyền');
    sheet.getDataRange().getValues().forEach((row,i)=>{
      if(i && !row[0] && row.slice(1,7).every(Boolean)){
        sheet.getRange(i+1,1).setValue('GOS-'+Utilities.getUuid().replace(/-/g,'').toUpperCase());
      }
    });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
}

function lookupLicense_(code) {
  if(typeof code !== 'string' || !/^GOS-[A-F0-9]{32}$/.test(code)) return {ok:false};
  const book = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = book.getSheetByName('Bản quyền');
  if(!sheet || sheet.getRange('A1').getValue() !== 'Mã tra cứu') return {ok:false};
  const hits = sheet.getRange('A2:A').createTextFinder(code).matchEntireCell(true).findAll();
  if(!hits.length) return {ok:true,found:false};
  if(hits.length !== 1) return {ok:false};
  const [key,id,owner,products,devices,end,state] = sheet.getRange(hits[0].getRow(),1,1,7).getValues()[0];
  if(key !== code || !id || !owner || !products || !Number.isInteger(devices) || devices<1 ||
     !['Còn hiệu lực','Tạm khóa','Thu hồi','Hết hạn'].includes(state)) return {ok:false};
  let status=state, expiry='Trọn đời';
  if(end !== expiry){
    if(!(end instanceof Date)) return {ok:false};
    const format=(date,pattern)=>Utilities.formatDate(date,book.getSpreadsheetTimeZone(),pattern);
    expiry=format(end,'dd/MM/yyyy');
    if(state==='Còn hiệu lực' && format(end,'yyyyMMdd') < format(new Date(),'yyyyMMdd')) status='Hết hạn';
  }
  return {ok:true,found:true,id,owner,products,devices,expiry,status};
}

function doPost(e) {
  const reply = data => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    if (!e.postData || e.postData.contents.length > 12000) throw new Error('invalid');
    const p = JSON.parse(e.postData.contents);
    if (p.type === 'verify') return reply(lookupLicense_(p.code));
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
    // Sending failure does not undo a saved registration.
    const row = sheet.getLastRow();
    try {
      sheet.getRange(1,11).setValue('Thông báo email');
      sendRegistrationEmail_(sheet, row, title, values);
      sheet.getRange(row,11).setValue('Đã gửi');
    } catch (mailError) {
      sheet.getRange(row,11).setValue('Chưa gửi — kiểm tra cấu hình, quyền hoặc hạn mức email');
      console.error('Email notification failed for request ' + p.requestId);
    }
    return reply({ok:true,requestId:p.requestId});
  } catch (err) {
    return reply({ok:false,message:'Không thể lưu đăng ký. Vui lòng kiểm tra thông tin hoặc thử lại.'});
  } finally { if(lock.hasLock()) lock.releaseLock(); }
}


// Set NOTIFICATION_EMAIL in Project Settings > Script properties.
// Recipient is server-side only and is never taken from the submitted form.
function sendRegistrationEmail_(sheet, row, title, values) {
  const recipient = PropertiesService.getScriptProperties().getProperty('NOTIFICATION_EMAIL');
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) throw new Error('Missing recipient');
  if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Mail quota exceeded');
  const labels = ['Mã yêu cầu','Thời gian','Họ tên','SĐT / Zalo','Xưởng','Phần mềm / Gói','Kỳ hạn','Nhu cầu / Lịch hẹn','Chính sách'];
  const body = labels.map((label,i) => label + ': ' + (i===1 ? Utilities.formatDate(values[i], 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm') : String(values[i] || '').replace(/^'/,''))).join('\n');
  const link = 'https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '/edit#gid=' + sheet.getSheetId() + '&range=A' + row + ':K' + row;
  MailApp.sendEmail({to:recipient,subject:'[Garment OS] ' + title + ' mới',body:body + '\n\nMở đăng ký trong Sheet: ' + link,name:'Garment OS · Đăng ký khách hàng'});
}
// Run once from the editor to grant the sending permission without sending mail.
function authorizeEmailNotifications() {
  PropertiesService.getScriptProperties().setProperty('NOTIFICATION_EMAIL', 'Garmentos.jast@gmail.com');
  console.log('Số email còn lại hôm nay: ' + MailApp.getRemainingDailyQuota());
}
