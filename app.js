'use strict';
const CONFIG = window.SITE_CONFIG;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function validURL(value) { if (!value) return null; try { const url = new URL(value, location.href); return ['http:', 'https:', 'file:'].includes(url.protocol) ? url.href : null; } catch { return null; } }
let period = 'lifetime';
const names = {garment:'Garment OS',vectitch:'Vectitch',pixtitch:'Pixtitch'};
let jerseySequence = 0;
function jersey(number,name,index,color){const uid = ++jerseySequence;return `<div class="jersey"><svg viewBox="0 0 160 220" role="img" aria-label="Áo thể thao ${escapeHTML(name)} số ${number}"><defs><clipPath id="shirt-${uid}"><path d="M43 25L62 14Q80 26 98 14L117 25L153 59L129 84L118 73L123 201Q80 211 37 201L42 73L31 84L7 59Z"/></clipPath><pattern id="stripe-${uid}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="22" height="22" fill="#202731"/><rect width="9" height="22" fill="${color}"/><path d="M13 0V22" stroke="#ffffff25"/></pattern></defs><path d="M43 25L62 14Q80 26 98 14L117 25L153 59L129 84L118 73L123 201Q80 211 37 201L42 73L31 84L7 59Z" fill="#181e27" stroke="#606875" stroke-width="1"/><g clip-path="url(#shirt-${uid})"><path d="M-20 120L180 55V235H-20Z" fill="url(#stripe-${uid})"/><path d="M-10 151L170 91" stroke="#f0f0e6" stroke-width="3"/><path d="M62 14Q80 43 98 14" fill="none" stroke="${color}" stroke-width="6"/><path d="M9 59L31 81M129 81L151 59" stroke="${color}" stroke-width="6"/></g><text x="80" y="64" fill="#f0f0e8" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="700" letter-spacing="1">${name}</text><text x="80" y="116" fill="#f4f4eb" stroke="#151b25" stroke-width="1" text-anchor="middle" font-family="Arial,sans-serif" font-size="50" font-weight="900">${number}</text><text x="80" y="185" fill="#f0f0e8" text-anchor="middle" font-family="Arial,sans-serif" font-size="5" letter-spacing="2">GARMENT ATHLETICS</text></svg><small>${['SIZE S','SIZE M','SIZE L'][index]} / ${name}</small></div>`;}
function renderShowcase(key){
 window.toolDemo.stopInline();
 const screenshot=validURL(CONFIG.screenshots[key]);
 if(screenshot) $('#product-preview').innerHTML=`<img class="actual-screenshot" src="${escapeHTML(screenshot)}" alt="Giao diện ${names[key]}" width="1600" height="900">`;
 else window.renderLauncher(key);
 $('#showcase-caption').textContent=key==='garment'?'Tải, quản lý và mở tool từ Garment OS. Xem demo trước khi bắt đầu.':`Khám phá ${names[key]} trong kho phần mềm chuyên dụng.`;
 $('.showcase-footer>.mono').innerHTML=`0${Object.keys(names).indexOf(key)+1} / 03 <span class="muted">— LAUNCHER PREVIEW</span>`;
 $$('[data-showcase]').forEach(b=>{const active=b.dataset.showcase===key;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;if(active)$('#product-preview').setAttribute('aria-labelledby',b.id);});
}
const features=[
 {title:'Một bộ rập chuẩn.<br>Mọi size đồng bộ.',description:'Nhảy mảnh phụ theo mảnh chính, tự chèn ký hiệu size và độ co rút. Tách thư mục file nhảy size và file xuất in để cả team dễ bàn giao.',tools:['Size Master','Pattern Grading','Pattern Picker','Garment Sew Pro','AutoMark Pro'],label:'PATTERN GRADING / SIZE S → 2XL',status:'05 SIZE · ĐỒNG BỘ MẢNH CHÍNH & PHỤ'},
 {title:'Xếp gọn từng mảnh.<br>Tiết kiệm từng mét vải.',description:'Auto Nesting Ultra tối ưu diện tích sơ đồ in vải. Decal Nesting xoay đa hướng, tạo đường cắt bế viền và cho xem trước trước khi xuất.',tools:['Auto Nesting Ultra','Decal Nesting'],label:'NESTING / FABRIC & DECAL',status:'XOAY ĐA HƯỚNG · XEM TRƯỚC TRỰC QUAN'},
 {title:'Cả đội bóng.<br>Chỉ một lần thiết lập.',description:'Thay tên, số áo và logo hàng loạt cho hàng trăm bộ. Kết nối các bước thành một dây chuyền 1-click với GOS Flow (Auto Pipeline, Beta).',tools:['AutoKit Pro','Smart Fill Ultra','Smart Digit Replacer','GOS Flow (Auto Pipeline) · Beta'],label:'BATCH PRODUCTION / TEAM KIT',status:'TÊN · SỐ ÁO · LOGO → ĐỒNG BỘ'},
 {title:'Chuẩn màu xưởng.<br>Bắt lỗi trước khi in.',description:'Chỉnh màu ảnh và chuyển sắc theo bảng CMYK xưởng. Đồng bộ mã màu in, phát hiện thiếu họa tiết, ảnh chưa embed và sai kích thước trước khi xuất.',tools:['CMYK Image Matcher','Logo Spec Note','Pre-Print QC'],label:'PRE-PRINT / COLOR & QUALITY',status:'CMYK ↔ MÃ MÀU IN · KIỂM TRA QC'}
];
function featureArt(i){if(i===0)return `<svg viewBox="0 0 460 240" aria-label="Các đường nhảy size lồng nhau">${[0,1,2,3,4].map(n=>`<path d="M${80+n*12} ${50+n*7}L${150+n*4} ${20+n*9}Q230 ${90+n*5} ${310-n*4} ${20+n*9}L${380-n*12} ${50+n*7}L${355-n*10} ${105+n*2}L${325-n*8} ${90+n*4}L${337-n*10} ${220-n*12}H${123+n*10}L${135+n*8} ${90+n*4}L${105+n*10} ${105+n*2}Z" fill="none" stroke="${['#f97316','#d69a47','#9c9d65','#6e9b87','#5c8ba7'][n]}" stroke-width="1.3"/>`).join('')}</svg>`;if(i===1)return `<svg viewBox="0 0 460 240" aria-label="Minh họa xếp rập tự động"><rect x="28" y="15" width="404" height="210" fill="#f9731608" stroke="#626775" stroke-dasharray="4 5"/>${Array.from({length:12},(_,n)=>`<path transform="translate(${38+n%6*65} ${28+Math.floor(n/6)*98})" d="M0 15L18 0Q28 12 38 0L56 15L48 35L40 29L43 85H13L16 29L8 35Z" fill="#f9731610" stroke="#f97316"/>`).join('')}</svg>`;if(i===2)return `<div class="jerseys" style="width:85%;height:240px">${jersey('07','MINH ANH',0,'#f97316')}${jersey('10','HOÀNG NAM',1,'#f97316')}${jersey('23','ĐỨC HUY',2,'#f97316')}</div>`;return `<div style="width:75%"><div class="cmyk"><span>C <b>75.25</b></span><span>M <b>12.50</b></span><span>Y <b>48.00</b></span><span>K <b>02.00</b></span></div><div class="mock-row">✓ Kiểm tra kích thước <b>Đúng rập</b></div><div class="mock-row">✓ Kiểm tra họa tiết <b>Đầy đủ</b></div><div class="mock-row">× Ảnh chưa embed <b class="orange-text">Cần xử lý</b></div></div>`;}
function renderFeature(i){const f=features[i];$('#feature-panel').innerHTML=`<div class="feature-copy fade-in"><h3>${f.title}</h3><p>${f.description}</p><div class="tool-tags">${f.tools.map(t=>`<span>${t}</span>`).join('')}</div></div><div class="pattern-art"><span class="mono art-badge">${f.label} / MINH HỌA</span>${featureArt(i)}<span class="mono art-stats">${f.status}</span></div>`;$$('[data-feature]').forEach(b=>{const active=Number(b.dataset.feature)===i;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;if(active)$('#feature-panel').setAttribute('aria-labelledby',b.id);});}
function wireTabs(selector,handler,key){const tabs=$$(selector);tabs.forEach((b,index)=>{b.addEventListener('click',()=>handler(b.dataset[key]));b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(index+1)%tabs.length;if(e.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();tabs[next].focus();tabs[next].click();}});});}
wireTabs('[data-showcase]',renderShowcase,'showcase');wireTabs('[data-feature]',v=>renderFeature(Number(v)),'feature');renderShowcase('garment');renderFeature(0);
const plans=[{id:'designer',label:'CHO NGƯỜI LÀM THIẾT KẾ',name:'Cá nhân / Designer',description:'Bộ đôi sáng tạo cho công việc mỗi ngày.',features:['Vectitch + Pixtitch','Có thể chọn mua từng phần mềm','Thiết kế vector & xử lý ảnh Native','Quản lý màu CMYK / ICC'],button:'Chọn gói Designer'}, {id:'studio',label:'MỘT COMBO. TRỌN QUY TRÌNH.',name:'Xưởng Chuyên Nghiệp',description:'Từ thiết kế đến bình file xuất in hàng loạt.',features:['Full Combo: Vectitch và Pixtitch trong Garment OS','Toàn bộ công cụ tự động hóa','Cập nhật phần mềm tự động','Hỗ trợ kỹ thuật 1-1'],button:'Tư vấn Full Combo'}];
function renderPaybackEstimator(){
 const host=$('#pricing-cards');
 if(!host)return;
 let panel=$('#payback-calculator');
 if(!panel){
  host.insertAdjacentHTML('afterend',`<section class='payback-calc' id='payback-calculator' aria-labelledby='payback-title'><div class='payback-intro'><span class='eyebrow'>GIẢM TĂNG CA · TÍNH THEO CHI PHÍ XƯỞNG</span><h3 id='payback-title'>Bớt tăng ca. Bao lâu thì hoàn vốn?</h3><p>Quy đổi giờ tăng ca tránh được thành chi phí tham khảo. Tính theo Full Combo trọn đời, 7.900.000 ₫ / máy.</p></div><div class='payback-controls'><label>Giờ tăng ca tránh được mỗi tháng, mỗi máy<input id='payback-hours' type='number' min='0' max='500' step='1' value='20'><small>Nhập số giờ làm thêm xưởng dự kiến giảm được</small></label><label>Lương tham chiếu mỗi tháng<input id='payback-salary' type='number' min='0' max='1000000000' step='500000' value='10000000'><small>10 triệu/tháng · 8 giờ/ngày · 6 ngày/tuần</small><small>≈ 208 giờ/tháng · <b class='payback-base-rate'>48.077 ₫/giờ thường</b> × 1,5 = <b class='payback-rate'>72.115 ₫/giờ tăng ca</b></small></label></div><div class='payback-result'><span class='payback-kicker'>HOÀN VỐN BẰNG GIỜ TĂNG CA TRÁNH ĐƯỢC</span><strong class='payback-months'>~ 5,5 tháng</strong><div class='payback-stats'><span>Thời gian tăng ca giảm / tháng <b class='payback-hours-month'>20 giờ</b></span><span>Tiền tăng ca tránh được / tháng <b class='payback-month-value'>1.442.308 ₫</b></span><span>Tiền tiết kiệm ước tính / năm <b class='payback-year-value'>17.307.692 ₫</b></span></div></div><div class='payback-capacity'><b>GIỜ LÀM ĐƯỢC THÊM, ĐƠN HÀNG CÓ THỂ NHẬN THÊM</b><span>Giảm thời gian thao tác để kịp đơn gấp, xử lý thêm đơn trong giờ làm và bớt phụ thuộc vào tăng ca.</span></div><p class='payback-disclaimer'>Quy đổi lương theo lịch 8 giờ/ngày, 6 ngày/tuần (xấp xỉ 208 giờ/tháng, trung bình 52 tuần/năm), nhân hệ số tăng ca 1,5 theo cách tính tham khảo. Giá trị trên là chi phí tăng ca ước tính tránh được, không phải cam kết tiền mặt; kết quả thực tế tùy quy trình và số giờ xưởng tiết kiệm được.</p></section>`);
   panel=$('#payback-calculator');
   if(host.parentElement)host.parentElement.insertBefore(panel,host);
  panel.querySelector('.payback-intro .eyebrow').textContent='KỊCH BẢN DỄ HÌNH DUNG · GIẢM 1 GIỜ TĂNG CA / NGÀY';
  panel.querySelector('#payback-title').textContent='Bớt 1 tiếng tăng ca mỗi ngày. Bao lâu thì hoàn vốn?';
  panel.querySelector('.payback-intro p').textContent='Ước tính theo một giờ tăng ca được cắt mỗi ngày làm việc. Giờ lấy lại có thể chuyển sang xử lý đơn gấp hoặc đơn mới trong ca 8 tiếng.';
  panel.querySelector('.payback-controls label').childNodes[0].textContent='Giờ thao tác tiết kiệm mỗi ngày';
  panel.querySelector('#payback-hours').value='1';
  panel.querySelector('.payback-controls label small').classList.add('payback-assumption');
  panel.querySelector('.payback-controls').insertAdjacentHTML('beforeend',`<label>Thời gian xử lý trước đây / đơn (phút)<input id='payback-order-minutes' type='number' min='1' max='480' step='5' value='120'><small>Mô phỏng công đoạn này nhanh hơn 50% trong ca 8 tiếng</small></label><label>Doanh thu trung bình / đơn<input id='payback-order-revenue' type='number' min='0' max='100000000000' step='100000' value='2000000'><small>Ví dụ tham khảo, chỉnh theo giá trị đơn của xưởng</small></label>`);
  panel.querySelector('.payback-controls').insertAdjacentHTML('beforeend',`<label>Tỷ lệ lấp đầy năng lực mới (%)<input id='payback-utilization' type='number' min='0' max='100' step='5' value='25'><small>Ví dụ chỉ nhận được 25% số đơn có thể làm thêm</small></label><label>Lãi góp sau chi phí mỗi đơn (%)<input id='payback-margin' type='number' min='0' max='100' step='5' value='20'><small>Phần còn lại sau vật liệu và chi phí trực tiếp</small></label>`);
  panel.querySelector('#payback-hours').closest('label').remove();
  panel.querySelector('#payback-salary').closest('label').remove();
  panel.querySelector('.payback-capacity').insertAdjacentHTML('beforeend',`<div class='payback-orders'><span>GIÁ TRỊ ĐƠN CÓ THỂ XỬ LÝ THÊM / CA 8 TIẾNG</span><strong class='payback-order-count'>~ 8.000.000 ₫</strong><small class='payback-order-basis'>~ 4 đơn tương đương × 2.000.000 ₫ / đơn · chưa trừ chi phí</small></div>`);
  panel.querySelector('.payback-capacity').insertAdjacentHTML('beforeend',`<div class='payback-benefits'><div class='payback-benefit'><i>01</i><strong class='payback-urgent-hours'>120 → 60 phút</strong><b>Xử lý kịp đơn gấp</b><span>Ví dụ mỗi đơn giảm 50% thời gian xử lý.</span></div><div class='payback-benefit'><i>02</i><strong class='payback-extra-orders'>+ 4 đơn / ca</strong><b>Nhận thêm việc trong 8 tiếng</b><span>Năng lực đơn tương đương tăng trong cùng một ca.</span></div><div class='payback-benefit'><i>03</i><strong class='payback-overtime-hours'>4 → 8 đơn</strong><b>Tăng giá trị mỗi ca làm</b><span>Cùng 8 tiếng, xử lý được nhiều đơn tương đương hơn.</span></div></div>`);
   panel.querySelector('.payback-orders>span').classList.add('payback-revenue-label');
  panel.querySelector('.payback-orders>strong').classList.add('payback-extra-revenue');
  const controls=panel.querySelector('.payback-controls');
  controls.classList.add('payback-input-layer');
  controls.insertAdjacentHTML('afterbegin',`<div class='payback-layer-title'><span>01</span><div><b>Thông số mô phỏng</b><small>Chỉnh theo nhịp làm việc của xưởng</small></div></div>`);
  panel.querySelector('.payback-kicker').textContent='HOÀN VỐN FULL COMBO TRỌN ĐỜI · THEO LÃI GÓP ĐƠN LÀM THÊM';
  panel.querySelector('.payback-capacity').insertAdjacentHTML('afterbegin',`<span class='payback-step'>CÙNG 8 TIẾNG LÀM VIỆC · THÊM NĂNG LỰC XỬ LÝ ĐƠN</span>`);
  panel.querySelector('.payback-capacity > b').remove();
  panel.querySelector('.payback-capacity > span:not(.payback-step)').remove();
  panel.querySelector('.payback-intro p').remove();
  panel.querySelector('.payback-stats span:last-child').remove();
  panel.querySelector('.payback-stats span:first-child').firstChild.textContent='Đơn nhận thêm ước tính / tháng ';
  panel.querySelector('.payback-stats span:nth-child(2)').firstChild.textContent='Lãi góp ước tính / tháng ';
  panel.querySelector('.payback-disclaimer').textContent='Mô phỏng theo ca 8 tiếng, 6 ngày/tuần (26 ca/tháng). Số đơn tăng thêm là năng lực lý thuyết ở công đoạn được rút ngắn 50%; hoàn vốn chỉ tính trên phần đơn thực sự nhận được và lãi góp sau chi phí trực tiếp. Kết quả không phải cam kết doanh thu hay lợi nhuận.';
  panel.querySelector('.payback-result').before(panel.querySelector('.payback-capacity'));
  panel.querySelectorAll('input').forEach(input=>input.addEventListener('input',renderPaybackEstimator));
 }
 const orderMinutes=Math.max(1,Number($('#payback-order-minutes').value)||120);
 const revenuePerOrder=Math.max(0,Number($('#payback-order-revenue').value)||0);
 const utilization=Math.min(100,Math.max(0,Number($('#payback-utilization').value)||0))/100;
 const margin=Math.min(100,Math.max(0,Number($('#payback-margin').value)||0))/100;
 const previousOrdersPerShift=480/orderMinutes;
 const optimizedOrdersPerShift=480/(orderMinutes*0.5);
 const extraOrdersPerDay=optimizedOrdersPerShift-previousOrdersPerShift;
 const extraRevenuePerShift=extraOrdersPerDay*revenuePerOrder;
 const licensePrice=CONFIG.prices.lifetime.studio;
 const additionalOrdersMonth=extraOrdersPerDay*26*utilization;
 const monthlyValue=additionalOrdersMonth*revenuePerOrder*margin;
 const fmt=value=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:0}).format(value);
 const paybackText=amount=>{if(monthlyValue<=0)return 'Chưa đủ dữ liệu';const months=amount/monthlyValue;return months<1?`~ ${Math.ceil(months*26)} ngày làm việc`:`~ ${months.toLocaleString('vi-VN',{maximumFractionDigits:1})} tháng`;};
 panel.querySelector('.payback-intro .eyebrow').textContent=`MÔ PHỎNG NĂNG SUẤT TRONG CA 8 TIẾNG`;
 panel.querySelector('#payback-title').textContent=`Cùng 8 tiếng, làm thêm được bao nhiêu việc?`;
 panel.querySelector('.payback-revenue-label').textContent='GIÁ TRỊ ĐƠN CÓ THỂ XỬ LÝ THÊM / CA 8 TIẾNG';
 window.countResult(panel.querySelector('.payback-extra-revenue'),revenuePerOrder>0?`~ ${fmt(extraRevenuePerShift)} ₫`:'Nhập giá trị đơn để tính');
 panel.querySelector('.payback-order-basis').textContent=`~ ${new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(extraOrdersPerDay)} đơn tương đương × ${fmt(revenuePerOrder)} ₫ / đơn · chưa trừ chi phí`;
 window.countResult(panel.querySelector('.payback-urgent-hours'),`${fmt(orderMinutes)} → ${fmt(orderMinutes*0.5)} phút`);
 window.countResult(panel.querySelector('.payback-extra-orders'),`+ ${new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(extraOrdersPerDay)} đơn / ca`);
 window.countResult(panel.querySelector('.payback-overtime-hours'),`${fmt(previousOrdersPerShift)} → ${fmt(optimizedOrdersPerShift)} đơn`);
 window.countResult(panel.querySelector('.payback-months'),paybackText(licensePrice));
 window.countResult(panel.querySelector('.payback-hours-month'),`~ ${new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1}).format(additionalOrdersMonth)} đơn`);
 window.countResult(panel.querySelector('.payback-month-value'),`${fmt(monthlyValue)} ₫`);
 $('#pricing-cards')?.querySelectorAll('[data-payback-period]').forEach(output=>{
  const term=output.dataset.paybackPeriod;
  const amount=CONFIG.prices[term].studio;
  const label=term==='monthly'?'THU HỒI PHÍ THÁNG ĐẦU · THEO LÃI GÓP':term==='yearly'?'HOÀN VỐN GÓI NĂM · THEO LÃI GÓP':'HOÀN VỐN TRỌN ĐỜI · THEO LÃI GÓP';
  output.previousElementSibling.textContent=label;
  output.textContent=paybackText(amount);
 });
}
queueMicrotask(renderPaybackEstimator);
function renderPriceOptions(){
 const fmt=value=>new Intl.NumberFormat('vi-VN').format(value);
 const options=[
  {id:'monthly',name:'Theo tháng',kicker:'LINH HOẠT',label:'Kỳ hạn tháng'},
  {id:'yearly',name:'Theo năm',kicker:'CÂN BẰNG CHI PHÍ',label:'Kỳ hạn năm'},
  {id:'lifetime',name:'Trọn đời',kicker:'ĐẦU TƯ DÀI HẠN',label:'Thanh toán một lần · dùng trọn đời'}
 ];
 const grid=$('#pricing-cards');
 if(!grid)return;
 $('.billing')?.remove();
 $('#plan-select option[value="designer"]')?.remove();
 grid.innerHTML=options.map(option=>{
  const price=CONFIG.prices[option.id].studio;
  const listPrice=CONFIG.listPrices[option.id].studio;
  const discount=Math.round((listPrice-price)/listPrice*100);
  const lifetime=option.id==='lifetime';
  const features=['Vectitch và Pixtitch trong Garment OS','Toàn bộ công cụ trong gói','Cấp bản quyền theo từng máy'];
  if(lifetime)features.push('Cập nhật phần mềm tự động','Hỗ trợ kỹ thuật 1-1');
  return `<article class='price-card ${lifetime?'recommended lifetime-highlight':''}'>${lifetime?`<span class='recommend-label'>★ GIÁ TỐT NHẤT CHO XƯỞNG</span>`:''}<span class='mini-label'>GARMENT OS FULL COMBO · ${option.kicker}</span><h3>${option.name}</h3><p>${lifetime?'Một lần đầu tư cho quy trình thiết kế và xuất in trọn bộ.':option.id==='yearly'?'Đủ bộ công cụ cho xưởng, thanh toán theo năm.':'Bắt đầu với đầy đủ công cụ, trả phí theo tháng.'}</p><div class='price-original'><s>${fmt(listPrice)} ₫</s><span>GIẢM ${discount}%</span></div><div class='price'>${fmt(price)} ₫</div><span class='price-period'>${option.id==='lifetime'?'mỗi máy · thanh toán một lần':`mỗi máy / ${option.id==='yearly'?'năm':'tháng'}`}</span><div class='price-payback'><span>HOÀN VỐN BẰNG GIỜ TĂNG CA TRÁNH ĐƯỢC</span><strong data-payback-period='${option.id}'>Đang tính…</strong></div><ul>${features.map(item=>`<li>${item}</li>`).join('')}</ul>${lifetime?`<div class='bulk-bonus'><span>QUÀ TẶNG KHI MUA NHIỀU MÁY</span><ul><li>Hướng dẫn trực tiếp tại xưởng</li><li>Tùy chỉnh bảng màu riêng của xưởng</li><li>Thiết lập bộ rập & quy trình riêng</li></ul></div>`:''}<button class='button ${lifetime?'':'secondary'}' data-price-choice='${option.id}'>${lifetime?'Chọn trọn đời':`Chọn gói ${option.id==='yearly'?'năm':'tháng'}`} <span>↗</span></button></article>`;
 }).join('');
 $$('.price-note')[0].textContent='Hoàn vốn ước tính từ đơn nhận thêm trong ca 8 tiếng × tỷ lệ lấp đầy × lãi góp sau chi phí trực tiếp. Chỉnh giả định theo thực tế xưởng để xem từng gói.';
 const timeMetric=$('.metrics>div:nth-child(2)');
 if(timeMetric){const value=timeMetric.querySelector('strong');const label=timeMetric.querySelector('p');if(value)value.textContent='50';if(label)label.textContent='Có thể tiết kiệm đến 50% thời gian thao tác*';}
 $$('[data-price-choice]').forEach(button=>button.addEventListener('click',()=>{
  period=button.dataset.priceChoice;
  $('#plan-select').value='studio';
  const message=$('textarea[name=message]');
  if(!message.value.trim())message.value=`Tôi quan tâm Full Combo kỳ hạn ${button.dataset.priceChoice==='monthly'?'theo tháng':button.dataset.priceChoice==='yearly'?'theo năm':'trọn đời'}. Vui lòng tư vấn số máy và quy trình áp dụng.`;
  $('#contact').scrollIntoView({behavior:'smooth'});
  $('#plan-select').focus({preventScroll:true});
 }));
 renderPaybackEstimator();
}
queueMicrotask(renderPriceOptions);
function renderPrices(){
 const fmt=value=>new Intl.NumberFormat('vi-VN').format(value);
 const terms={monthly:'tháng',yearly:'năm',lifetime:'trọn đời'};
 $('#pricing-cards').innerHTML=plans.map(p=>{
  const value=CONFIG.prices[period][p.id];
  const listValue=CONFIG.listPrices?.[period]?.[p.id];
  const hasPrice=typeof value==='number'&&Number.isFinite(value)&&value>=0;
  const hasList=hasPrice&&typeof listValue==='number'&&listValue>value;
  const discount=hasList?Math.round((listValue-value)/listValue*100):0;
  const isLifetimeFull=p.id==='studio'&&period==='lifetime';
  const isYearlyFull=p.id==='studio'&&period==='yearly';
  const isLifetimeDesigner=p.id==='designer'&&period==='lifetime';
  const twoYearTotal=CONFIG.prices.yearly.studio*2;
  const twoYearSaving=twoYearTotal-CONFIG.prices.lifetime.studio;
  return `<article class="price-card ${p.id==='studio'?'recommended':''} ${isLifetimeFull?'lifetime-highlight':''}">
   ${p.id==='studio'?`<span class="recommend-label">${isLifetimeFull?'★ GIÁ TỐT NHẤT CHO XƯỞNG':'↗ KHUYÊN DÙNG CHO XƯỞNG'}</span>`:''}
   <span class="mini-label">${p.label}</span><h3>${p.name}</h3><p>${p.description}</p>
   ${hasList?`<div class="price-original"><s>${fmt(listValue)} ₫</s><span>GIẢM ${discount}%</span></div>`:''}
   <div class="price">${hasPrice?fmt(value)+' ₫':'Nhận báo giá'}</div>
   <span class="price-period">${hasPrice?(isLifetimeFull?'Thanh toán một lần · dùng trọn đời':'Kỳ hạn: '):'Báo giá theo kỳ hạn: '}${hasPrice&&isLifetimeFull?'':terms[period]}</span>
   ${isLifetimeFull?`<div class="price-comparison"><b>TIẾT KIỆM SO VỚI GIA HẠN NĂM</b><span>2 năm × ${fmt(CONFIG.prices.yearly.studio)} ₫ = ${fmt(twoYearTotal)} ₫</span><strong>Tiết kiệm ${fmt(twoYearSaving)} ₫ / máy</strong></div>`:''}
   ${isLifetimeDesigner?'<div class="lifetime-value">Chỉ Vectitch + Pixtitch <span>Không bao gồm bộ công cụ tự động hóa GOS</span></div>':''}
   ${isYearlyFull?`<div class="lifetime-value">Thanh toán theo năm <span>Tiết kiệm ${fmt(CONFIG.prices.monthly.studio*12-CONFIG.prices.yearly.studio)} ₫ so với trả từng tháng đủ 12 tháng</span></div>`:''}
   <ul>${p.features.map(f=>`<li>${f}</li>`).join('')}${isLifetimeFull?'<li>Cấp bản quyền cho từng máy</li>':''}</ul>
   ${isLifetimeFull?'<div class="bulk-bonus"><span>QUÀ TẶNG KHI MUA NHIỀU MÁY</span><ul><li>Hướng dẫn trực tiếp tại xưởng</li><li>Tùy chỉnh bảng màu riêng của xưởng</li><li>Thiết lập bộ rập & quy trình riêng</li></ul></div>':''}
   <button class="button ${p.id==='studio'?'':'secondary'}" data-plan="${p.id}">${isLifetimeFull?'Chọn Full Combo trọn đời':p.button} <span>↗</span></button>
  </article>`;
 }).join('');
 $$('[data-plan]').forEach(b=>b.addEventListener('click',()=>{$('#plan-select').value=b.dataset.plan;$('#contact').scrollIntoView({behavior:'smooth'});$('#plan-select').focus({preventScroll:true});}));
 $('.price-note').textContent=period==='lifetime'?`Giá gốc đề xuất Full Combo ${fmt(CONFIG.listPrices.lifetime.studio)} ₫; ưu đãi trọn đời ${fmt(CONFIG.prices.lifetime.studio)} ₫/máy. Mua nhiều máy được tặng hướng dẫn, tùy chỉnh bảng màu, bộ rập và quy trình.`:period==='yearly'?`Full Combo ${fmt(CONFIG.prices.yearly.studio)} ₫/năm. Gói năm giảm ${Math.round((CONFIG.listPrices.yearly.studio-CONFIG.prices.yearly.studio)/CONFIG.listPrices.yearly.studio*100)}% so với mức giá gốc đề xuất.`:`Full Combo ${fmt(CONFIG.prices.monthly.studio)} ₫/tháng. Dùng 12 tháng tiết kiệm ${fmt(CONFIG.prices.monthly.studio*12-CONFIG.prices.yearly.studio)} ₫ khi chọn gói năm.`;
}
$$('[data-period]').forEach(b=>b.addEventListener('click',()=>{period=b.dataset.period;$$('[data-period]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b);});renderPrices();}));renderPrices();
$('#menu').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',open);$('#menu').setAttribute('aria-label',open?'Đóng menu':'Mở menu');});$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');$('#menu').setAttribute('aria-label','Mở menu');}));
function notice(title,body){$('#notice-title').textContent=title;$('#notice-body').textContent=body;$('#notice-dialog').showModal();}
$$('[data-download]').forEach(b=>b.addEventListener('click',()=>{const preferred=b.dataset.download;$('#download-list').innerHTML=Object.keys(names).sort((a,c)=>a===preferred?-1:c===preferred?1:0).map(key=>{const url=validURL(CONFIG.downloads[key]);return `<div class="download-item"><span class="product-icon ${key==='garment'?'orange':key==='vectitch'?'teal':'blue'}">${names[key][0]}</span><div>${names[key]}<small>Windows / Native${key==='garment'?' · v8.8':''}</small></div>${url?`<a href="${escapeHTML(url)}" target="_blank" rel="noopener">Tải bộ cài ↓</a>`:'<span class="muted">Chưa có bộ cài</span>'}</div>`;}).join('');const notes=validURL(CONFIG.releaseNotes);if(notes)$('#download-list').insertAdjacentHTML('beforeend',`<p><a class="text-link orange-text" target="_blank" rel="noopener" href="${escapeHTML(notes)}">Xem ghi chú phát hành ↗</a></p>`);$('#download-dialog').showModal();}));
$$('dialog .close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
$('#notice-contact').addEventListener('click',()=>{$('#notice-dialog').close();$('#contact').scrollIntoView({behavior:'smooth'});$('input[name=name]').focus({preventScroll:true});});
$$('[data-channel]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.channel;const raw=CONFIG.contacts[key];if(key==='hotline'&&raw&&/^\+?[0-9 ()-]{8,20}$/.test(raw)){location.href='tel:'+raw.replace(/[ ()-]/g,'');return;}const url=key!=='hotline'&&validURL(raw);if(url){window.open(url,'_blank','noopener,noreferrer');return;}notice('Kênh liên hệ đang cập nhật.','Chưa có '+(key==='hotline'?'số hotline':key==='zalo'?'đường dẫn Zalo':'đường dẫn Messenger')+' chính thức. Bạn có thể tạo bản yêu cầu tư vấn bên dưới để lưu lại nhu cầu.');}));
$$('[data-resource]').forEach(b=>b.addEventListener('click',()=>{const url=validURL(CONFIG[b.dataset.resource]);if(url)window.open(url,'_blank','noopener,noreferrer');else notice('Tài liệu đang được cập nhật.','Hướng dẫn sử dụng chính thức sẽ được bổ sung cùng bản phát hành phần mềm.');}));
if(CONFIG.leadEndpoint){$('#submit-contact').innerHTML='Gửi yêu cầu tư vấn <span>↗</span>';$('#form-note').textContent='Thông tin được gửi đến đội tư vấn để hỗ trợ nhu cầu của bạn. Không nhập mật khẩu hoặc dữ liệu đơn hàng nhạy cảm.';}

// Vectitch feature detail panels: clickable workflow previews for the four new capabilities.
const vectitchDetails=[
 {id:'group',index:'01 / OBJECT PICKER',title:'Chọn đúng group. Đọc đúng thông số.',key:'SHIFT + G',copy:'Khoanh sáng group ngay trên vùng vẽ, lăn chuột đi qua các tầng lồng nhau. Hover Spec HUD đặt sát con trỏ để soi kích thước, khoảng cách mép rập và mã màu xưởng mà không cần rã nhóm hay vào Isolation.',tags:['W × H','MÉP RẬP','MÃ MÀU'],ui:`<div class="vt-stage"><div class="vt-artboard"><span class="vt-layer-chip">GROUP 03 / 08</span><div class="vt-pattern"><span>LOGO</span></div><div class="vt-hud"><b>GROUP / ÁO THÂN</b><span>W 28.40 × H 34.20 cm</span><span>Mép rập 2.50 cm</span><span><i></i> Navy · VT-014</span></div></div><div class="vt-stage-foot"><span>GROUP LỒNG NHAU</span><span>LĂN CHUỘT · CHỌN TẦNG</span></div></div>`},
 {id:'color',index:'02 / COLOR SYSTEM',title:'Một bảng màu. Đồng bộ mọi điểm chạm.',key:'CMYK ↔ MÃ XƯỞNG',copy:'Tìm theo tên màu không dấu, mã xưởng hoặc chỉ số CMYK. Thêm và xóa mã ngay tại bảng màu; quy đổi đồng bộ giữa Color, Color Picker, Recolor, Viền Nhanh, HUD và Garment OS.',tags:['TÌM KHÔNG DẤU','CMYK / ICC','ĐỒNG BỘ 2 CHIỀU'],ui:`<div class="vt-color-panel"><div class="vt-panel-head"><span>BẢNG MÀU XƯỞNG</span><button aria-label="Thêm mã màu">+</button></div><div class="vt-search">⌕ &nbsp;navy 014</div><div class="vt-swatch-row"><i style="--swatch:#163a63"></i><span><b>Navy đội tuyển</b><small>VT-014 · C 92.00 M 70.00 Y 28.00 K 16.00</small></span><em>✓ ĐÃ ĐỒNG BỘ</em></div><div class="vt-swatches"><i style="--swatch:#163a63"></i><i style="--swatch:#e85a32"></i><i style="--swatch:#f2bd36"></i><i style="--swatch:#f1eee5"></i><button>+ Mã màu</button></div><div class="vt-panel-foot">COLOR · PICKER · RECOLOR · VIỀN NHANH · HUD</div></div>`},
 {id:'path',index:'03 / TYPE & APPEARANCE',title:'Uốn chữ và lên viền trong vài chạm.',key:'LIVE TEXT',copy:'Chỉnh độ cong, đường kính, độ cắt ngay khi xem trước; một chạm trả chữ về thẳng. Xếp nhiều lớp Appearance, bo góc, đảo lớp và áp mã CMYK mà vẫn giữ chữ sống để thay tên/số cả đội.',tags:['ĐỘ CONG %','ĐƯỜNG KÍNH cm','ĐỘ CẮT cm'],ui:`<div class="vt-path-panel"><div class="vt-path-canvas"><span class="vt-path-label">PATH TEXT / LIVE PREVIEW</span><svg viewBox="0 0 440 128" role="img" aria-label="Chữ thể thao uốn cong với nhiều lớp viền"><defs><path id="vt-curve" d="M46 103 Q220 -8 394 103"/></defs><text font-size="30" font-weight="900" letter-spacing="3" fill="#f1f5f9" stroke="#0b1118" stroke-width="13" paint-order="stroke"><textPath href="#vt-curve" startOffset="50%" text-anchor="middle">HAI PHONG FC</textPath></text><text font-size="30" font-weight="900" letter-spacing="3" fill="none" stroke="#10b981" stroke-width="2" paint-order="stroke"><textPath href="#vt-curve" startOffset="50%" text-anchor="middle">HAI PHONG FC</textPath></text></svg><div class="vt-path-sliders"><span>ĐỘ CONG <b>42%</b><i><b style="width:42%"></b></i></span><span>ĐƯỜNG KÍNH <b>18.0 cm</b><i><b style="width:68%"></b></i></span><span>ĐỘ CẮT <b>1.2 cm</b><i><b style="width:30%"></b></i></span></div></div><div class="vt-appearance"><span>APPEARANCE / 03 LỚP</span><b>01&nbsp; Viền ngoài · 0.25 cm</b><b>02&nbsp; Viền trong · 0.12 cm</b><b>03&nbsp; Mặt chữ · CMYK</b></div></div>`},
 {id:'svgfont',index:'04 / SVG FONT LAB',title:'Đổi màu font SVG. Giữ chữ còn sống.',key:'VECTOR + BITMAP + GPU',copy:'Tách các lớp màu vector và bitmap trong font SVG. Đổi nhiều màu, gradient tuyến tính hoặc tỏa tròn theo toàn dòng hay từng chữ; thêm Appearance và tiếp tục sửa tên/số mà không Create Outlines.',tags:['GRADIENT','LIVE TEXT','CMYK READY'],ui:`<div class="vt-font-panel"><div class="vt-font-toolbar"><span>SVG FONT / COLOR PICKER</span><span class="vt-live-pill">● LIVE TEXT</span></div><div class="vt-font-canvas"><div class="vt-font-word">CHAMP<span>IONS</span></div><small>VECTOR + BITMAP LAYERS&nbsp; / &nbsp;GPU ZOOM 400%</small></div><div class="vt-font-controls"><div class="vt-gradient-row"><b>Gradient / Tuyến tính</b><i></i><span>Toàn dòng</span></div><div class="vt-color-chips"><span><i style="--swatch:#10b981"></i>Lớp vector 01</span><span><i style="--swatch:#f97316"></i>Lớp bitmap 02</span><button>+ Thêm viền</button></div></div></div>`},
 {id:'maskcut',index:'05 / CLIPPING MASK',title:'Cắt họa tiết gọn theo vùng mask.',key:'CẮT THEO MASK',copy:'Cắt phần họa tiết vượt ra ngoài Clipping Mask theo đúng biên vùng hiển thị. Gọn đối tượng thừa trước khi bình file, kiểm rập và xuất in; không phải mở mask rồi xóa từng mảng thủ công.',tags:['CẮT ĐÚNG BIÊN','GỌN FILE IN','GIỮ VÙNG HIỂN THỊ'],ui:`<div class="vt-mask-demo"><div class="vt-mask-preview"><span>TRƯỚC / HỌA TIẾT TRÀN MASK</span><div class="vt-mask-pattern before"></div></div><div class="vt-mask-arrow">→</div><div class="vt-mask-preview"><span>SAU / CẮT THEO BIÊN MASK</span><div class="vt-mask-pattern after"></div></div><small>MINH HỌA THAO TÁC · CLIPPING MASK</small></div>`}
];
if(!document.querySelector('.vectitch-details')){
 const host=document.querySelector('#vectitch');
 if(host){const section=document.createElement('section');section.className='container section vectitch-details';section.innerHTML=`<div class="section-heading"><div><span class="eyebrow">VECTITCH / CÔNG CỤ CHO FILE IN</span><h2>Thiết kế nhanh hơn trên file nhiều lớp.</h2></div><p>Năm luồng thao tác cho xưởng in: chọn group, tra mã màu, uốn chữ, chỉnh font SVG và cắt họa tiết theo Clipping Mask.</p></div><div class="vt-feature-grid">${vectitchDetails.map((f,i)=>`<article class="vt-feature-card ${i===0?'vt-feature-lead':''}" style="--vt-accent:${['#10b981','#38bdf8','#f97316','#a78bfa','#34d399'][i]}"><div class="vt-feature-top"><span>${f.index}</span><kbd>${f.key}</kbd></div><h3>${f.title}</h3><p>${f.copy}</p><div class="vt-feature-ui">${f.ui}</div><div class="vt-feature-tags">${f.tags.map(tag=>`<span>${tag}</span>`).join('')}</div></article>`).join('')}</div><div class="vt-flow-note"><span>VECTITCH → GARMENT OS</span><b>Tính năng Vectitch nối tiếp sang bước bình file và xuất in.</b><a href="#pricing">Xem Full Combo ↗</a></div>`;host.insertAdjacentElement('afterend',section);}
}
$('#contact-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;const payload={...Object.fromEntries(new FormData(form)),period};if(!payload.name.trim()){form.elements.name.setCustomValidity('Vui lòng nhập họ tên.');form.elements.name.reportValidity();return;}const button=$('#submit-contact');button.disabled=true;try{if(CONFIG.leadEndpoint){const endpoint=validURL(CONFIG.leadEndpoint);if(!endpoint)throw new Error('invalid endpoint');const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error('request failed');$('#form-status').textContent='Đã gửi yêu cầu tư vấn. Đội hỗ trợ sẽ liên hệ theo thông tin bạn cung cấp.';form.reset();}else{const content=`YÊU CẦU TƯ VẤN GARMENT OS\nHọ tên: ${payload.name.trim()}\nĐiện thoại: ${payload.phone}\nGói: ${plans.find(p=>p.id===payload.plan).name}\nKỳ hạn: ${{monthly:'Theo tháng',yearly:'Theo năm',lifetime:'Trọn đời'}[period]}\nNhu cầu: ${payload.message}\n\nBản yêu cầu được tạo trên thiết bị. Chưa gửi tới đội tư vấn.`;const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='yeu-cau-tu-van-garment-os.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);$('#form-status').textContent='Đã tạo bản yêu cầu .txt để tải về. Chưa gửi đến đội tư vấn vì website chưa cấu hình kênh tiếp nhận.';}}catch{$('#form-status').textContent='Chưa gửi được yêu cầu. Thông tin vẫn còn trong form; vui lòng thử lại hoặc dùng kênh liên hệ chính thức.';}finally{button.disabled=false;}});
$('input[name=name]').addEventListener('input',e=>e.target.setCustomValidity(''));
$('#year').textContent=new Date().getFullYear();


// Interactive tool directory inspired by the desktop launcher. No app code is executed.
const toolGroups=[['all','Tất cả công cụ'],['pattern','Nhảy size & Rập'],['nesting','Xếp sơ đồ & Decal'],['batch','Tên số & Dây chuyền'],['color','Màu in & Kiểm lỗi'],['export','Đo kiểm & Xuất file']];
let toolGroup='all';
const normalizeSearch=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase();
function toolDetail(tool){$('#tool-detail').innerHTML=`<div><span class="eyebrow">CÔNG CỤ ĐƯỢC CHỌN ${tool.beta?' / BETA':''}</span><h3>${escapeHTML(tool.name)}</h3>${tool.alias?`<span class="mono muted">Module: ${escapeHTML(tool.alias)}</span>`:''}<p>${escapeHTML(tool.detail)}</p><span class="tool-platform">${escapeHTML(tool.target||'Trong bộ công cụ Garment OS')}</span></div><a class="button secondary" href="#contact">Tư vấn công cụ này ↗</a>`;$('#tool-detail a').addEventListener('click',()=>{$('#plan-select').value='studio';const input=$('textarea[name=message]');if(!input.value.trim())input.value=`Tôi quan tâm công cụ ${tool.name}. Vui lòng tư vấn cách áp dụng cho xưởng.`;});}
function renderTools(){const query=normalizeSearch($('#tool-search').value.trim());const tools=window.TOOL_CATALOG.filter(t=>(toolGroup==='all'||t.group===toolGroup)&&normalizeSearch([t.name,t.alias||'',t.desc].join(' ')).includes(query));$('#tool-count').textContent=`${tools.length} công cụ`;$('#tool-grid').innerHTML=tools.length?tools.map(t=>`<button class="directory-tool" data-tool-name="${escapeHTML(t.name)}" aria-pressed="false"><span class="tool-symbol">${{pattern:'⤢',nesting:'▧',batch:'⇄',color:'◉',export:'↗'}[t.group]}</span><span><b>${escapeHTML(t.name)} ${t.beta?'<small class="beta-badge">BETA</small>':''}</b><span>${escapeHTML(t.desc)}</span></span><span class="tool-arrow">↗</span></button>`).join(''):'<p class="empty-tools">Không tìm thấy công cụ phù hợp. Thử “size”, “CMYK” hoặc chọn nhóm khác.</p>';$$('[data-tool-name]').forEach(b=>b.addEventListener('click',()=>{$$('[data-tool-name]').forEach(x=>x.setAttribute('aria-pressed',x===b));toolDetail(window.TOOL_CATALOG.find(t=>t.name===b.dataset.toolName));}));if(tools.length){$('[data-tool-name]').setAttribute('aria-pressed','true');toolDetail(tools[0]);$('#tool-detail').hidden=false;}else $('#tool-detail').hidden=true;}
$('#tool-filters').innerHTML=toolGroups.map(([key,name])=>`<button data-tool-group="${key}" aria-pressed="${key==='all'}">${name}<span>${key==='all'?window.TOOL_CATALOG.length:window.TOOL_CATALOG.filter(t=>t.group===key).length}</span></button>`).join('');
$$('[data-tool-group]').forEach(b=>b.addEventListener('click',()=>{toolGroup=b.dataset.toolGroup;$$('[data-tool-group]').forEach(x=>x.setAttribute('aria-pressed',x===b));renderTools();}));$('#tool-search').addEventListener('input',renderTools);renderTools();
function setTheme(light){document.documentElement.classList.toggle('light-theme',light);$('#theme-toggle').setAttribute('aria-pressed',light);$('#theme-toggle').setAttribute('aria-label',light?'Chuyển sang giao diện tối':'Chuyển sang giao diện sáng');document.querySelector('meta[name=theme-color]').content=light?'#f1f3f6':'#0c0e12';try{localStorage.setItem('garment-site-theme',light?'light':'dark');}catch{}}
let storedTheme;try{storedTheme=localStorage.getItem('garment-site-theme');}catch{}setTheme(storedTheme!=='dark');$('#theme-toggle').addEventListener('click',()=>setTheme(!document.documentElement.classList.contains('light-theme')));
// Reuse the actual product identities supplied with the reference app.
function applyProductLogos(){ $$('.product-icon').forEach(el=>{const name=el.classList.contains('teal')?'vectitch':el.classList.contains('blue')?'pixtitch':'garment';el.innerHTML=`<img src="assets/${name}-logo.png" alt="" width="26" height="26">`;}); }
applyProductLogos();
new MutationObserver(applyProductLogos).observe($('#download-list'),{childList:true});




