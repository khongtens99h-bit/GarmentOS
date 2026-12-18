/* Progressive motion layer: no dependencies, no background animation loops. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const preview=document.querySelector('#product-preview');
 const animations=new Set();
 function animate(el,frames,options){if(!el||reduced.matches||!el.animate)return;const a=el.animate(frames,options);animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a));return a;}
 reduced.addEventListener('change',()=>{if(reduced.matches){animations.forEach(a=>a.cancel());document.querySelectorAll('.fx-spotlight').forEach(el=>el.classList.remove('fx-hover'));}});
 const progress=document.createElement('div');progress.className='fx-reading-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
 let scrollFrame=0;
 function updateProgress(){scrollFrame=0;const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;}
 addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateProgress);},{passive:true});addEventListener('resize',updateProgress,{passive:true});updateProgress();
 function wireSpotlights(root){root.querySelectorAll('.workflow-card,.bento article,.price-card,.directory-tool,.showcase').forEach(el=>{if(el.classList.contains('fx-spotlight'))return;el.classList.add('fx-spotlight');let frame=0,lastX=0,lastY=0;el.addEventListener('pointermove',e=>{if(!fine.matches||reduced.matches||e.pointerType==='touch')return;lastX=e.clientX;lastY=e.clientY;if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const r=el.getBoundingClientRect();el.style.setProperty('--fx-x',`${lastX-r.left}px`);el.style.setProperty('--fx-y',`${lastY-r.top}px`);el.classList.add('fx-hover');});},{passive:true});el.addEventListener('pointerleave',()=>{if(frame){cancelAnimationFrame(frame);frame=0;}el.classList.remove('fx-hover');});});}
 wireSpotlights(document);
 new MutationObserver(()=>wireSpotlights(document.querySelector('#pricing-cards'))).observe(document.querySelector('#pricing-cards'),{childList:true});
 new MutationObserver(()=>wireSpotlights(document.querySelector('#tool-grid'))).observe(document.querySelector('#tool-grid'),{childList:true});
 document.addEventListener('click',e=>{const button=e.target.closest('.button,.showcase-tabs button,.lp-tool-list button,.ds-size-picks button');if(!button||reduced.matches)return;const r=button.getBoundingClientRect();const ring=document.createElement('span');ring.className='fx-click-ring';ring.setAttribute('aria-hidden','true');ring.style.left=(e.detail?e.clientX:r.left+r.width/2)+'px';ring.style.top=(e.detail?e.clientY:r.top+r.height/2)+'px';document.body.append(ring);const a=animate(ring,[{opacity:.55,transform:'translate(-50%,-50%) scale(.3)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.7)'}],{duration:480,easing:'ease-out'});if(a)a.finished.catch(()=>{}).finally(()=>ring.remove());else ring.remove();});
 function animatePieces(){const pieces=preview.querySelectorAll('#ds-nest-pieces>g');pieces.forEach((g,i)=>animate(g,[{opacity:0,translate:`${i%2?18:-18}px -16px`},{opacity:1,translate:'0 0'}],{duration:450,delay:i*28,easing:'cubic-bezier(.22,1,.36,1)'}));}
 let lastScreen=null,lastContents=null,queued=false;
 function enhancePreview(){queued=false;const screen=preview.querySelector('#lp-screen');if(!screen)return;const contents=screen.firstElementChild;if(screen!==lastScreen||contents!==lastContents){lastScreen=screen;lastContents=contents;animate(screen,[{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:330,easing:'cubic-bezier(.22,1,.36,1)'});animatePieces();}
 const compare=preview.querySelector('.ds-compare');if(compare&&!compare.dataset.dragReady){compare.dataset.dragReady='true';compare.title='Kéo trực tiếp trên ảnh để so sánh Trước / Sau';const hint=document.createElement('span');hint.className='fx-drag-hint';hint.textContent='↔ Kéo để so sánh';compare.append(hint);let active=null,startX=0,startY=0,dragging=false;
 const setPosition=e=>{const rect=compare.getBoundingClientRect();const value=Math.round(Math.min(100,Math.max(0,(e.clientX-rect.left)/rect.width*100)));const slider=preview.querySelector('[data-ds-range="compare"]');slider.value=String(value);slider.dispatchEvent(new Event('input',{bubbles:true}));};
 compare.addEventListener('pointerdown',e=>{if(e.button!==0)return;active=e.pointerId;startX=e.clientX;startY=e.clientY;dragging=e.pointerType!=='touch';compare.setPointerCapture(active);if(dragging)setPosition(e);});
 compare.addEventListener('pointermove',e=>{if(e.pointerId!==active)return;if(!dragging){if(Math.abs(e.clientY-startY)>Math.abs(e.clientX-startX)&&Math.abs(e.clientY-startY)>6){active=null;return;}if(Math.abs(e.clientX-startX)>6)dragging=true;}if(dragging){compare.classList.add('is-dragging');setPosition(e);}});
 const end=()=>{active=null;dragging=false;compare.classList.remove('is-dragging');};compare.addEventListener('pointerup',end);compare.addEventListener('pointercancel',end);compare.addEventListener('lostpointercapture',end);}
 const toolbar=preview.querySelector('.lp-toolbar');if(toolbar&&!toolbar.querySelector('.fx-tour')){const button=document.createElement('button');button.className='fx-tour';button.type='button';button.innerHTML='▷ <span>Khám phá nhanh</span>';button.title='Lần lượt xem Size Master, Auto Nesting Ultra và CMYK';button.addEventListener('click',()=>{const steps=['Size Master','Auto Nesting Ultra','CMYK Image Matcher'];const current=preview.querySelector('.lp-feature-title h3')?.textContent.trim();const next=steps[(steps.indexOf(current)+1)%steps.length];const search=preview.querySelector('#lp-search');search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));const target=[...preview.querySelectorAll('[data-lp-tool]')].find(b=>b.dataset.lpTool===next);target?.click();const screen=preview.querySelector('#lp-screen');screen.scrollTop=0;const status=preview.querySelector('.lp-status>span');if(status){status.setAttribute('role','status');status.textContent=`● Khám phá ${steps.indexOf(next)+1}/3 · ${next} · Bản mô phỏng`;}});toolbar.insertBefore(button,toolbar.querySelector('.lp-target'));}
 }
 new MutationObserver(records=>{if(records.some(r=>r.target.id==='ds-nest-pieces'))animatePieces();if(!queued){queued=true;queueMicrotask(enhancePreview);}}).observe(preview,{childList:true,subtree:true});enhancePreview();
 document.addEventListener('click',e=>{if(e.target.closest('[data-ds-tab]'))animate(preview.querySelector('#ds-size-settings'),[{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});});
 document.querySelectorAll('.faq details').forEach(el=>el.addEventListener('toggle',()=>{if(el.open)animate(el.querySelector('p'),[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});}));
})();
// Lower sections stay readable even during a fast swipe.
(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      const el=entry.target;
      reveal.unobserve(el);
      const compact=innerWidth<680;
      const distance=compact?16:26;
      el.animate([{opacity:.24,translate:'0 '+distance+'px'},{opacity:1,translate:'0 0'}],
        {duration:compact?490:690,easing:'cubic-bezier(.2,.7,.25,1)'});
    }
  });
  const cards='.vt-feature-card,.bento article,.price-card,.faq-items details';
  document.querySelectorAll('main > section:not(.hero):not(#ecosystem) > *,footer').forEach(el=>{
    const items=el.querySelectorAll(cards);
    if(items.length)items.forEach(item=>reveal.observe(item));
    else reveal.observe(el);
  });
})();
