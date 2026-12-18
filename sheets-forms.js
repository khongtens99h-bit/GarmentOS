/* Enabled only after the Google Apps Script /exec URL is configured. */
(() => {
 const endpoint=window.SITE_CONFIG.googleSheetsEndpoint;
 if(!endpoint)return;
 try { const u=new URL(endpoint); if(u.origin!=='https://script.google.com'||!u.pathname.endsWith('/exec'))return; } catch{return;}
 const productNames={combo:'Full Combo',garment:'Garment OS',vectitch:'Vectitch',pixtitch:'Pixtitch'};
 for(const [id,type,statusId,buttonId,noteId] of [
  ['trial-form','trial','trial-status','trial-submit','trial-note'],
  ['contact-form','consultation','form-status','submit-contact','form-note']
 ]) {
  const form=document.getElementById(id),status=document.getElementById(statusId),button=document.getElementById(buttonId);
  if(!form)continue;
  button.textContent=type==='trial'?'Đăng ký dùng thử 3 ngày →':'Gửi yêu cầu tư vấn →';
  document.getElementById(noteId).textContent='Thông tin được lưu để đội ngũ liên hệ tư vấn và hướng dẫn. Vui lòng kiểm tra số điện thoại trước khi gửi.';
  let busy=false,pendingId=null;
  const phone=form.elements[type==='trial'?'trialPhone':'phone'];
  form.addEventListener('input',()=>{phone.setCustomValidity('');pendingId=null;});
  form.addEventListener('change',()=>{pendingId=null;});
  form.addEventListener('submit',async event=>{
   event.preventDefault();event.stopImmediatePropagation();if(busy)return;
   const f=Object.fromEntries(new FormData(form));
   const normalized=String(type==='trial'?f.trialPhone:f.phone).replace(/[\s().-]/g,'').replace(/^\+?84/,'0');
   if(!/^0\d{9}$/.test(normalized)){phone.setCustomValidity('Nhập số điện thoại 10 chữ số hoặc dạng +84.');phone.reportValidity();return;}
   const payload={type,requestId:pendingId||(pendingId=crypto.randomUUID()),name:String(type==='trial'?f.trialName:f.name).trim(),phone:normalized,workshop:f.workshop||'',plan:type==='trial'?productNames[f.product]:form.elements.plan.selectedOptions[0].textContent,period:type==='trial'?'3 ngày':document.querySelector('[data-period].active')?.dataset.period||'lifetime',message:type==='trial'?f.trialMessage:f.message};
   if(!payload.name||(type==='trial'&&!payload.workshop.trim())){status.textContent='Vui lòng điền đầy đủ họ tên và tên xưởng.';return;}
   busy=true;button.disabled=true;status.textContent='Đang gửi đăng ký…';
   try{
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),credentials:'omit',redirect:'follow',signal:AbortSignal.timeout(25000)});
    const result=await response.json();
    if(!response.ok||result.ok!==true||result.requestId!==payload.requestId)throw new Error('not confirmed');
    form.reset();pendingId=null;
    status.textContent=type==='trial'?'Đã nhận đăng ký dùng thử 3 ngày, 1 máy/SĐT. Đội ngũ sẽ liên hệ hướng dẫn online.':'Đã nhận yêu cầu tư vấn. Đội ngũ sẽ liên hệ với bạn.';
   }catch{status.textContent='Chưa xác nhận được đăng ký. Vui lòng thử lại; thông tin của bạn vẫn được giữ trong form.';}
   finally{busy=false;button.disabled=false;}
  },true);
 }
})();
