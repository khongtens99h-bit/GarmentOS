/* Zalo handoff: prepare locally; visitor pastes and sends in Zalo. */
(() => {
 const form=document.querySelector('#trial-form'),phone=form.elements.trialPhone;
 const status=document.querySelector('#trial-status'),save=document.querySelector('#trial-save'),submit=document.querySelector('#trial-submit');
 let downloadUrl=null;
 const products={combo:'Garment OS — Full Combo',garment:'Bộ công cụ GOS',vectitch:'Vectitch',pixtitch:'Pixtitch'};
 function zaloUrl(){try{const url=new URL(window.SITE_CONFIG.contacts.zalo);return url.protocol==='https:'&&['zalo.me','www.zalo.me'].includes(url.hostname)?url.href:null;}catch{return null;}}
 const handoff=document.createElement('div');handoff.className='trial-zalo-handoff';handoff.hidden=true;
 handoff.innerHTML='<label for="trial-zalo-message">Nội dung gửi qua Zalo<textarea id="trial-zalo-message" rows="10" readonly></textarea></label><div class="trial-zalo-actions"><button type="button" id="trial-copy" class="button secondary">1. Sao chép nội dung</button><a id="trial-zalo-open" class="button" target="_blank" rel="noopener noreferrer">2. Mở Zalo ↗</a></div><p class="form-note">Dán nội dung vào cuộc trò chuyện rồi bấm Gửi trên Zalo để hoàn tất đăng ký.</p>';
 status.before(handoff);
 const message=handoff.querySelector('textarea'),copy=handoff.querySelector('button'),open=handoff.querySelector('a');
 submit.textContent='Đăng ký qua Zalo ↗';
 document.querySelector('#trial-note').textContent='Tạo nội dung đăng ký, sao chép rồi gửi qua Zalo để được liên hệ hướng dẫn online. Thông tin chưa được gửi cho đến khi bạn bấm Gửi trong Zalo.';
 copy.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(message.value);status.textContent='Đã sao chép. Mở Zalo, dán nội dung và bấm Gửi để hoàn tất.';}
  catch{message.focus();message.select();status.textContent='Hãy sao chép nội dung đã chọn, sau đó mở Zalo để dán và gửi.';}
 });
 open.addEventListener('click',()=>{status.textContent='Hãy dán nội dung và bấm Gửi trong Zalo. Website không xác nhận được tin nhắn đã gửi.';});
 document.querySelectorAll('[data-trial]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelector('#trial-product').value=products[button.dataset.trial]?button.dataset.trial:'combo';resetDraft();
  document.querySelector('#trial').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  form.elements.trialName.focus({preventScroll:true});
 }));
 function resetDraft(){if(downloadUrl){URL.revokeObjectURL(downloadUrl);downloadUrl=null;}save.hidden=true;save.removeAttribute('href');handoff.hidden=true;message.value='';status.textContent='';}
 form.addEventListener('input',()=>{phone.setCustomValidity('');resetDraft();});
 form.addEventListener('change',resetDraft);
 form.addEventListener('submit',event=>{
  event.preventDefault();resetDraft();
  const raw=phone.value.trim();let normalized=raw.replace(/[\s().-]/g,'');
  if(normalized.startsWith('+84'))normalized='0'+normalized.slice(3);
  else if(normalized.startsWith('84'))normalized='0'+normalized.slice(2);
  if(!/^0\d{9}$/.test(normalized)){phone.setCustomValidity('Nhập số điện thoại Việt Nam gồm 10 chữ số hoặc dạng +84.');phone.reportValidity();return;}
  if(!form.elements.trialName.value.trim()||!form.elements.workshop.value.trim()){status.textContent='Vui lòng nhập họ tên và tên xưởng.';return;}
  const text=`ĐĂNG KÝ DÙNG THỬ 3 NGÀY — 1 MÁY/SĐT\nHọ tên: ${form.elements.trialName.value.trim()}\nSĐT/Zalo: ${normalized}\nXưởng: ${form.elements.workshop.value.trim()}\nPhần mềm: ${products[form.elements.product.value]}\nHướng dẫn: Online\nNhu cầu / Lịch mong muốn: ${form.elements.trialMessage.value.trim()||'Chưa ghi'}\n\nNhờ anh/chị liên hệ hỗ trợ cài đặt và hướng dẫn online.\nDùng thử miễn phí 3 ngày, 1 máy/SĐT. Có thể chọn mua hoặc dừng, không tự động thu phí.\nMua gói nhiều máy được tặng hướng dẫn trực tiếp tại xưởng.`;
  message.value=text;handoff.hidden=false;
  const url=zaloUrl();open.hidden=!url;if(url)open.href=url;else open.removeAttribute('href');
  downloadUrl=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));save.href=downloadUrl;save.hidden=false;
  status.textContent=url?'Nội dung đã sẵn sàng. Sao chép rồi mở Zalo để gửi đăng ký.':'Nội dung đã sẵn sàng, nhưng kênh Zalo nhận đăng ký chưa được cập nhật. Bạn có thể sao chép hoặc tải bản đăng ký; chưa có thông tin nào được gửi.';
 });
})();
