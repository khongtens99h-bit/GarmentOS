/* Video demo: link MP4/WebM hoặc YouTube trong SITE_CONFIG.toolVideos. */
window.toolDemo = (() => {
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function safeUrl(value){
  if(!value)return '';
  try{const url=new URL(value,location.href);return ['http:','https:'].includes(url.protocol)?url.href:'';}catch{return '';}
 }
 function resolve(value){
  const src=safeUrl(value);if(!src)return {type:'empty'};
  const url=new URL(src),host=url.hostname.toLowerCase();
  const youtube=['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com','youtu.be','www.youtu.be'].includes(host);
  if(host==='drive.google.com'){
   const id=url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1]||url.searchParams.get('id');
   return /^[\w-]+$/.test(id||'')?{type:'drive',src:'https://drive.google.com/file/d/'+id+'/preview',watch:'https://drive.google.com/file/d/'+id+'/view'}:{type:'invalid'};
  }
  if(!youtube)return {type:'file',src};
  const parts=url.pathname.split('/').filter(Boolean);
  const id=host.endsWith('youtu.be')?parts[0]:parts[0]==='watch'?url.searchParams.get('v'):['embed','shorts','live'].includes(parts[0])?parts[1]:null;
  return /^[\w-]{11}$/.test(id||'')?{type:'youtube',src:`https://www.youtube-nocookie.com/embed/${id}?rel=0`,watch:`https://www.youtube.com/watch?v=${id}`}:{type:'invalid'};
 }
 let dialog,opener,currentName;
 const toolNames=()=>window.TOOL_CATALOG.map(tool=>tool.name);
 let videoFilter='all';
 const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().trim();
 function filterToolList(){
  const query=normalize(dialog.querySelector('#demo-tool-search').value);
  let count=0;
  dialog.querySelectorAll('[data-demo-pick]').forEach(button=>{
   const tool=window.TOOL_CATALOG.find(tool=>tool.name===button.dataset.demoPick);
   const matches=normalize(`${tool.name} ${tool.alias||''}`).includes(query);
   button.hidden=!matches||(videoFilter==='video'&&!button.classList.contains('has-video'));
   if(!button.hidden)count++;
  });
  dialog.querySelector('.demo-tool-results').textContent=`${count} / ${toolNames().length} công cụ`;
  const empty=dialog.querySelector('.demo-tool-empty');
  empty.hidden=count>0;
  empty.querySelector('p').textContent=videoFilter==='video'&&!query?'Chưa có video demo được cập nhật.':'Không tìm thấy demo phù hợp. Thử tên khác hoặc chọn Tất cả.';
  dialog.querySelectorAll('[data-demo-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.demoFilter===videoFilter)));
 }
 function updateToolList(playing=false){
  dialog.querySelectorAll('[data-demo-pick]').forEach(button=>{
   const name=button.dataset.demoPick,selected=name===currentName;
   const ready=['file','youtube','drive'].includes(resolve(window.SITE_CONFIG.toolVideos?.[name]?.src).type);
   button.setAttribute('aria-pressed',String(selected));
   button.classList.toggle('has-video',ready);
   button.querySelector('.demo-tool-state').textContent=ready?'Có video':'Chưa có video';
   button.querySelector('.demo-tool-current').textContent=selected?(playing?'Đang phát':'Đang xem'):'';
  });
  filterToolList();
  const selected=dialog.querySelector('[data-demo-pick][aria-pressed="true"]:not([hidden])');
  const list=dialog.querySelector('.demo-tool-list');
  if(selected){const r=selected.getBoundingClientRect(),p=list.getBoundingClientRect();if(r.bottom>p.bottom)list.scrollTop+=r.bottom-p.bottom;if(r.top<p.top)list.scrollTop-=p.top-r.top;}
 }
 function clearPlayer(){
  dialog.querySelector('video')?.pause();
  dialog.querySelector('.demo-dialog-content').replaceChildren();
 }
 function syncShowcase(name){
  const preview=document.querySelector('#product-preview');
  const search=preview.querySelector('#lp-search');
  if(search?.value){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}
  const tool=[...preview.querySelectorAll('[data-lp-tool]')].find(button=>button.dataset.lpTool===name);
  tool?.click();
  const screen=preview.querySelector('#lp-screen');if(screen)screen.scrollTop=0;
  const list=preview.querySelector('.lp-tool-list');
  if(tool&&list){const r=tool.getBoundingClientRect(),p=list.getBoundingClientRect();if(r.bottom>p.bottom)list.scrollTop+=r.bottom-p.bottom;if(r.top<p.top)list.scrollTop-=p.top-r.top;}
  opener=[...preview.querySelectorAll('[data-demo-tool]')].find(button=>button.dataset.demoTool===name)||opener;
 }
 function navigate(offset){
  const names=toolNames();if(!names.length)return;
  const index=names.indexOf(currentName);
  const name=names[(index+offset+names.length)%names.length];
  syncShowcase(name);open(name,opener);
 }
 function ensureDialog(){
  if(dialog)return;
  dialog=document.createElement('dialog');dialog.className='tool-video-dialog';dialog.setAttribute('aria-labelledby','demo-dialog-title');
  dialog.innerHTML='<div class="demo-dialog-header"><div><span>VIDEO DEMO / GARMENT OS</span><h2 id="demo-dialog-title"></h2></div><button type="button" class="demo-dialog-close" aria-label="Đóng video demo" autofocus>×</button></div><div class="demo-dialog-content"></div>';
  document.body.append(dialog);
  const navigation=document.createElement('div');navigation.className='demo-dialog-navigation';
  navigation.innerHTML='<button type="button" data-demo-prev><span>← Trước</span><small></small></button><span class="demo-dialog-position" role="status" aria-live="polite"></span><button type="button" data-demo-next><span>Tiếp theo →</span><small></small></button>';
  dialog.append(navigation);
  const library=document.createElement('section');library.className='demo-tool-library';
  library.setAttribute('aria-label','Chọn nhanh demo công cụ');
  library.innerHTML=`<div class="demo-tool-library-heading"><h3>Danh sách demo</h3><span>${toolNames().length} công cụ · Chọn để xem</span></div><div class="demo-tool-list">${toolNames().map((name,i)=>`<button type="button" data-demo-pick="${escape(name)}" aria-pressed="false"><span class="demo-tool-number">${String(i+1).padStart(2,'0')}</span><span class="demo-tool-info"><b>${escape(name)}</b><span class="demo-tool-state"></span></span><span class="demo-tool-current"></span></button>`).join('')}</div>`;
  dialog.append(library);
  const filters=document.createElement('div');filters.className='demo-tool-filters';
  filters.innerHTML='<label for="demo-tool-search">Tìm công cụ<input id="demo-tool-search" type="search" placeholder="Nhập tên tool…" autocomplete="off" aria-controls="demo-tool-results-list"></label><div role="group" aria-label="Lọc demo theo video"><button type="button" data-demo-filter="all" aria-pressed="true">Tất cả</button><button type="button" data-demo-filter="video" aria-pressed="false">Có video</button></div>';
  const list=library.querySelector('.demo-tool-list');list.id='demo-tool-results-list';
  library.insertBefore(filters,list);
  library.querySelector('.demo-tool-library-heading>span').className='demo-tool-results';
  library.querySelector('.demo-tool-results').setAttribute('role','status');
  const empty=document.createElement('div');empty.className='demo-tool-empty';empty.hidden=true;
  empty.innerHTML='<p></p><button type="button">Xóa tìm kiếm & bộ lọc</button>';library.append(empty);
  filters.querySelector('input').addEventListener('input',()=>{filterToolList();list.scrollTop=0;});
  filters.querySelectorAll('[data-demo-filter]').forEach(button=>button.addEventListener('click',()=>{videoFilter=button.dataset.demoFilter;filterToolList();list.scrollTop=0;}));
  empty.querySelector('button').addEventListener('click',()=>{videoFilter='all';filters.querySelector('input').value='';filterToolList();list.scrollTop=0;filters.querySelector('input').focus();});
  library.addEventListener('click',e=>{
   const button=e.target.closest('[data-demo-pick]');if(!button||button.dataset.demoPick===currentName)return;
   const name=button.dataset.demoPick;syncShowcase(name);open(name,opener);
  });
  navigation.querySelector('[data-demo-prev]').addEventListener('click',()=>navigate(-1));
  navigation.querySelector('[data-demo-next]').addEventListener('click',()=>navigate(1));
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener('close',()=>{
   clearPlayer();
   document.documentElement.classList.remove('demo-modal-open');
   if(opener?.isConnected)opener.focus({preventScroll:true});
  });
 }
 function open(name,button){
  ensureDialog();opener=button;currentName=name;clearPlayer();
  const names=toolNames(),index=names.indexOf(name),count=names.length;
  const previous=names[(index-1+count)%count],next=names[(index+1)%count];
  dialog.querySelector('[data-demo-prev] small').textContent=previous||'';
  dialog.querySelector('[data-demo-next] small').textContent=next||'';
  dialog.querySelector('[data-demo-prev]').setAttribute('aria-label',`Demo trước: ${previous||''}`);
  dialog.querySelector('[data-demo-next]').setAttribute('aria-label',`Demo tiếp theo: ${next||''}`);
  dialog.querySelector('.demo-dialog-position').textContent=`${index+1} / ${count} · ${name}`;
  const config=window.SITE_CONFIG.toolVideos?.[name]||{},media=resolve(config.src),poster=safeUrl(config.poster);
  dialog.querySelector('h2').textContent=name;
  const body=dialog.querySelector('.demo-dialog-content');
  if(media.type==='youtube'||media.type==='drive'){
   body.innerHTML=`<div class="tool-video-frame"><iframe src="${escape(media.src)}" title="Video demo ${escape(name)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="demo-dialog-note">Nếu video không cho phép phát tại đây, <a href="${escape(media.watch)}" target="_blank" rel="noopener noreferrer">mở video gốc ↗</a></p>`;
  }else if(media.type==='file'){
   body.innerHTML=`<div class="tool-video-frame"><video controls playsinline preload="metadata" aria-label="Video demo ${escape(name)}" ${poster?`poster="${escape(poster)}"`:''}><source src="${escape(media.src)}">Trình duyệt không hỗ trợ video.</video></div><p class="demo-dialog-note" role="status">Bấm phát để xem thao tác thực tế.</p>`;
   const note=body.querySelector('.demo-dialog-note');
   const error=()=>{if(note.isConnected)note.textContent='Không tải được video. Vui lòng thử lại sau.';};
   body.querySelector('video').addEventListener('error',error);body.querySelector('source').addEventListener('error',error);
   const video=body.querySelector('video');
   video.addEventListener('play',()=>{if(video.isConnected)updateToolList(true);});
   ['pause','ended'].forEach(event=>video.addEventListener(event,()=>{if(video.isConnected)updateToolList();}));
  }else{
   body.innerHTML=`<div class="tool-video-frame"><div class="tool-video-placeholder"><span class="tool-video-play" aria-hidden="true">▷</span><strong>Demo ${escape(name)}</strong><p>${media.type==='invalid'?'Video hiện chưa khả dụng.':'Video thao tác thực tế đang được chuẩn bị.'}</p><span class="tool-video-format">16:9 · HƯỚNG DẪN THAO TÁC</span></div></div>`;
  }
  document.dispatchEvent(new Event('tool-demo-open'));
  document.documentElement.classList.add('demo-modal-open');if(!dialog.open)dialog.showModal();
  updateToolList();
 }

 let youtubeApi;
 const inlinePlayers=new Map();
 function loadYouTube(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(!youtubeApi)youtubeApi=new Promise((resolve,reject)=>{
   const previous=window.onYouTubeIframeAPIReady;
   window.onYouTubeIframeAPIReady=()=>{previous?.();resolve(window.YT);};
   const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';
   script.onerror=()=>reject(new Error('YouTube unavailable'));document.head.append(script);
  });
  return youtubeApi;
 }
 function pauseInline(){
  document.querySelectorAll('#product-preview [data-inline-drive]').forEach(frame=>{frame.src=frame.src;});
  document.querySelectorAll('#product-preview video').forEach(video=>video.pause());
  inlinePlayers.forEach(player=>player.pauseVideo?.());
 }
 function stopInline(){
  pauseInline();inlinePlayers.forEach(player=>player.destroy());inlinePlayers.clear();
  document.querySelectorAll('#product-preview video').forEach(video=>{video.removeAttribute('src');video.querySelectorAll('source').forEach(source=>source.removeAttribute('src'));video.load();});
 }
 function render(name){
  const config=window.SITE_CONFIG.toolVideos?.[name]||{},media=resolve(config.src),poster=safeUrl(config.poster);
  let content;
  if(media.type==='file')content='<video controls playsinline preload="none" aria-label="Demo '+escape(name)+'" '+(poster?'poster="'+escape(poster)+'"':'')+'><source src="'+escape(media.src)+'"></video>';
  else if(media.type==='drive')content='<iframe data-inline-drive loading="lazy" src="'+escape(media.src)+'" title="Demo '+escape(name)+'" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>';
  else if(media.type==='youtube')content='<iframe data-inline-youtube src="'+escape(media.src+'&enablejsapi=1&playsinline=1&origin='+encodeURIComponent(location.origin))+'" title="Demo '+escape(name)+'" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  else content='<div class="tool-video-placeholder"><span class="tool-video-play" aria-hidden="true">▷</span><strong>Demo '+escape(name)+'</strong><p>Video thao tác thực tế đang được chuẩn bị.</p></div>';
  return '<section class="tool-video tool-video-preview" aria-label="Video demo '+escape(name)+'"><div class="tool-video-frame">'+content+'</div><p class="inline-video-note" role="status"></p></section>';
 }
 function bind(root){
  root.querySelectorAll('.tool-video video').forEach(video=>{
   video.addEventListener('play',()=>document.dispatchEvent(new Event('tool-demo-open')));
   const error=()=>{if(video.isConnected)video.closest('.tool-video').querySelector('.inline-video-note').textContent='Không tải được video. Vui lòng thử lại sau.';};
   video.addEventListener('error',error);video.querySelector('source').addEventListener('error',error);
  });
  root.querySelectorAll('[data-inline-youtube]').forEach(frame=>{
   loadYouTube().then(YT=>{
    if(!frame.isConnected)return;
    const player=new YT.Player(frame,{events:{onStateChange:event=>{if(frame.isConnected&&(event.data===1||event.data===3))document.dispatchEvent(new Event('tool-demo-open'));},onError:()=>{if(frame.isConnected)frame.closest('.tool-video').querySelector('.inline-video-note').textContent='Video không khả dụng hoặc không cho phép nhúng.';}}});
    inlinePlayers.set(frame,player);
   }).catch(()=>{if(frame.isConnected){document.dispatchEvent(new Event('tool-demo-open'));}});
  });
 }
 // Iframe clicks do not bubble: pause the tour as soon as focus enters YouTube.
 window.addEventListener('blur',()=>{setTimeout(()=>{if(document.activeElement?.matches('#product-preview iframe'))document.dispatchEvent(new Event('tool-demo-open'));},0);});
 return {render,bind,stopInline,pauseInline};
})();
