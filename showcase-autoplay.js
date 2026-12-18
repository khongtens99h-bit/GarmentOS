/* Autoplay stays separate from the launcher: user input always takes priority. */
(() => {
 'use strict';
 const showcase=document.querySelector('.showcase');
 const preview=document.querySelector('#product-preview');
 const steps=['Size Master','Auto Nesting Ultra','CMYK Image Matcher'];
 const interval=8000;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const controls=document.createElement('div');
 controls.className='showcase-playback';
 controls.innerHTML='<div><span class="playback-dot" aria-hidden="true"></span><span id="playback-status" role="status" aria-live="polite"></span><small>Size Master → Auto Nesting → CMYK · 8 giây / màn hình</small></div><button type="button" id="playback-toggle" aria-controls="product-preview"></button>';
 showcase.insertBefore(controls,showcase.querySelector('.showcase-footer'));
 const toggle=controls.querySelector('button');
 const navigation=document.createElement('nav');
 navigation.className='playback-steps';
 navigation.setAttribute('aria-label','Chọn nhanh màn hình showcase');
 navigation.innerHTML=steps.map((name,i)=>`<button type="button" data-playback-step="${i}" aria-controls="product-preview" aria-pressed="false"><span>0${i+1}</span>${name==='CMYK Image Matcher'?'CMYK':name}</button>`).join('');
 controls.append(navigation);
 const progress=document.createElement('div');
 progress.className='playback-progress';
 progress.innerHTML='<div class="playback-timing"><span id="playback-next"></span><span id="playback-countdown" aria-hidden="true">8 / 8 giây</span></div><div class="playback-track" role="progressbar" aria-label="Thời gian đến màn hình tiếp theo" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"><span></span></div>';
 controls.append(progress);
 const track=progress.querySelector('.playback-track');
 const fill=track.querySelector('span');
 let frame=null,started=0,elapsed=0;
 const currentName=()=>preview.querySelector('.lp-feature-title h3')?.textContent.trim();
 function syncSteps(){
  const current=currentName();
  navigation.querySelectorAll('button').forEach((button,i)=>{button.setAttribute('aria-pressed',String(current===steps[i]));button.disabled=!available();});
  const next=steps[(steps.indexOf(current)+1)%steps.length];
  progress.querySelector('#playback-next').textContent=`Tiếp theo: ${next} →`;
 }
 function drawProgress(){
  const seconds=Math.min(interval,elapsed)/1000;
  fill.style.transform=`scaleX(${seconds/(interval/1000)})`;
  track.setAttribute('aria-valuenow',String(Math.floor(seconds)));
  progress.querySelector('#playback-countdown').textContent=`${Math.ceil((interval-Math.min(interval,elapsed))/1000)} / ${interval/1000} giây`;
 }
 function animate(){elapsed=performance.now()-started;drawProgress();frame=requestAnimationFrame(animate);}
 const status=controls.querySelector('#playback-status');
 let enabled=!reduced.matches;
 let visible=false;
 let timer=null;
 let internal=false;
 let reason=reduced.matches?'Đã dừng theo cài đặt giảm chuyển động':'Đang tự động khám phá';
 const available=()=>!window.SITE_CONFIG.screenshots.garment;
 function clear(){if(timer!==null){clearTimeout(timer);timer=null;}if(frame!==null){cancelAnimationFrame(frame);frame=null;}}
 function paint(){
  controls.classList.toggle('is-playing',enabled&&visible&&!document.hidden);
  toggle.textContent=enabled?'Ⅱ Tạm dừng':'▷ Tiếp tục';
  toggle.setAttribute('aria-label',enabled?'Tạm dừng tự động chuyển showcase':'Tiếp tục tự động chuyển showcase');
  toggle.disabled=!available();
  const text=!available()?'Tự động chuyển không áp dụng cho ảnh chụp tĩnh':enabled?(document.hidden||!visible?'Sẽ tiếp tục khi showcase được hiển thị':'Đang tự động khám phá'):reason;
  if(status.textContent!==text)status.textContent=text;
  syncSteps();
 }
 function show(name){
  if(!available())return false;
  internal=true;
  try{
   const tab=document.querySelector('[data-showcase="garment"]');
   if(tab.getAttribute('aria-selected')!=='true')tab.click();
   const search=preview.querySelector('#lp-search');
   if(!search)return false;
   if(search.value){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}
   const button=[...preview.querySelectorAll('[data-lp-tool]')].find(el=>el.dataset.lpTool===name);
   if(!button)return false;
   button.click();
   preview.querySelector('#lp-screen').scrollTop=0;
   // Scroll only the internal list; never move the visitor's page or keyboard focus.
   const list=preview.querySelector('.lp-tool-list');
   if(list){const r=button.getBoundingClientRect(),p=list.getBoundingClientRect();if(r.bottom>p.bottom)list.scrollTop+=r.bottom-p.bottom;if(r.top<p.top)list.scrollTop-=p.top-r.top;}
   return true;
  }finally{internal=false;}
 }
 function schedule(){
  clear();paint();
  if(!enabled||!visible||document.hidden||!available())return;
  elapsed=0;started=performance.now();drawProgress();frame=requestAnimationFrame(animate);
  timer=setTimeout(()=>{
   timer=null;
   if(!enabled||!visible||document.hidden)return;
   const current=preview.querySelector('.lp-feature-title h3')?.textContent.trim();
   if(!show(steps[(steps.indexOf(current)+1)%steps.length])){enabled=false;reason='Chưa có màn hình để trình chiếu';}
   schedule();
  },interval);
 }
 function pause(message){enabled=false;reason=message;clear();paint();}
 function selectStep(index){
  pause('Đã tạm dừng để bạn tự khám phá');
  show(steps[index]);
  elapsed=0;drawProgress();paint();
 }
 navigation.addEventListener('click',e=>{
  const button=e.target.closest('[data-playback-step]');
  if(!button||!available())return;
  selectStep(Number(button.dataset.playbackStep));
 });
 const swipeHint=document.createElement('p');
 swipeHint.className='playback-swipe-hint';
 swipeHint.textContent='← Vuốt trái / phải để đổi công cụ →';
 controls.insertBefore(swipeHint,navigation);
 const phone=matchMedia('(max-width: 680px)');
 let swipe=null;
 // Native vertical scrolling, pinch zoom and nested controls keep their gestures.
 const excluded='button,a,input,select,textarea,label,video,.tool-video,[contenteditable],.ds-compare,.ds-tabs,.lp-tool-list';
 showcase.addEventListener('touchstart',e=>{
  swipe=null;
  if(!phone.matches||!available()||e.touches.length!==1)return;
  const target=e.target;
  if(!target.closest('#lp-screen,.playback-swipe-hint')||target.closest(excluded))return;
  if(!steps.includes(currentName()))return;
  const touch=e.touches[0];
  swipe={id:touch.identifier,x:touch.clientX,y:touch.clientY,time:performance.now(),horizontal:false};
 },{passive:true});
 showcase.addEventListener('touchmove',e=>{
  if(!swipe)return;
  if(e.touches.length!==1){swipe=null;return;}
  const touch=e.touches[0];
  const dx=Math.abs(touch.clientX-swipe.x),dy=Math.abs(touch.clientY-swipe.y);
  if(!swipe.horizontal){
   if(dy>10&&dy>=dx){swipe=null;return;}
   if(dx>12&&dx>dy*1.5){swipe.horizontal=true;pause('Đã tạm dừng để bạn tự khám phá');}
  }
  if(swipe.horizontal&&e.cancelable)e.preventDefault();
 },{passive:false});
 showcase.addEventListener('touchend',e=>{
  const gesture=swipe;swipe=null;
  if(!gesture||!phone.matches||e.touches.length)return;
  const touch=[...e.changedTouches].find(t=>t.identifier===gesture.id);
  if(!touch)return;
  const dx=touch.clientX-gesture.x,dy=touch.clientY-gesture.y;
  if(Math.abs(dx)<60||Math.abs(dx)<=Math.abs(dy)*1.5||performance.now()-gesture.time>1200)return;
  const index=steps.indexOf(currentName());
  if(index>=0)selectStep((index+(dx<0?1:-1)+steps.length)%steps.length);
 },{passive:true});
 showcase.addEventListener('touchcancel',()=>{swipe=null;},{passive:true});
 // Keep the active shortcut accurate when visitors select tools in the launcher.
 let lastName;
 new MutationObserver(()=>{const name=currentName();if(name!==lastName){lastName=name;elapsed=0;drawProgress();syncSteps();}}).observe(preview,{childList:true,subtree:true});
 function userAction(e){
  if(internal||controls.contains(e.target))return;
  if(enabled)pause('Đã tạm dừng để bạn tự khám phá');
 }
 // Capture before controls replace their content. Synthetic autoplay events are guarded above.
 ['pointerdown','keydown','click','input','change','focusin'].forEach(type=>showcase.addEventListener(type,userAction,true));
 preview.addEventListener('play',()=>pause('Đã tạm dừng để bạn xem video'),true);
 document.addEventListener('tool-demo-open',()=>pause('Đã tạm dừng để bạn xem video'));
 toggle.addEventListener('click',()=>{
  if(enabled){pause('Đã tạm dừng');return;}
  if(!available())return;
  window.toolDemo.pauseInline();
  enabled=true;
  reason='Đang tự động khám phá';
  const current=preview.querySelector('.lp-feature-title h3')?.textContent.trim();
  const garment=document.querySelector('[data-showcase="garment"]').getAttribute('aria-selected')==='true';
  if(!garment||!steps.includes(current))show(steps[0]);
  schedule();
 });
 document.addEventListener('visibilitychange',schedule);
 reduced.addEventListener('change',()=>{if(reduced.matches)pause('Đã dừng theo cài đặt giảm chuyển động');});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:0}).observe(preview);
 if(available()){if(enabled)show(steps[0]);}else enabled=false;
 paint();
})();
