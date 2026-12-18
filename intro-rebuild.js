/* Original scroll-led page build. No extension source is used. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const $ = selector => [...document.querySelectorAll(selector)];
  function start() {
    const introEnd=document.querySelector('#ecosystem');
    const selectors=['header .brand','header nav','header .nav-actions',
      '.hero .hero-top','.hero .hero-copy h1','.hero .hero-description',
      '.hero .hero-actions','.hero .showcase','.hero .metrics','.hero .metric-note',
      '#ecosystem .section-heading','#ecosystem .workflow-card'];
    const elements = [...new Set(selectors.flatMap($))].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 12 && r.height > 8;
    }).sort((a,b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().height - b.getBoundingClientRect().height);
    const root=document.documentElement;
    // A single owner per region prevents a hidden parent delaying a child.
    const targets=elements.filter(el=>!elements.some(other=>other!==el && other.contains(el)));
    elements.splice(0,elements.length,...targets);
    if (!elements.length || reduced.matches || !root.classList.contains('build-boot')) {
      root.classList.remove('build-boot');
      return;
    }
    const mobileMotion = matchMedia('(max-width: 680px), (pointer: coarse)').matches;
    const overlay = document.createElement('div');
    overlay.className = 'intro-rebuild intro-rebuild-v2 intro-rebuild-scroll';
    overlay.innerHTML = `<div class="intro-rebuild-guides" aria-hidden="true"></div><div class="intro-rebuild-top"><span>GARMENT OS <em>/</em> INTERFACE BUILD</span><button class="intro-sound" type="button" aria-label="Bật âm thanh hiệu ứng" title="Bật âm thanh">♪</button><button class="intro-skip" type="button">Bỏ qua ↗</button></div><div class="intro-rebuild-grid" aria-hidden="true"></div><div class="intro-rebuild-status">Cuộn để tiếp tục <b>00 / ${String(elements.length).padStart(2,'0')}</b></div>`;
    document.body.append(overlay);
    const grid = overlay.querySelector('.intro-rebuild-grid');
    const guides = overlay.querySelector('.intro-rebuild-guides');
    const status = overlay.querySelector('.intro-rebuild-status b');
    const agents = ['LAYOUT','TYPE','VECTOR','MEDIA'];
    const cursors = agents.map((name,i) => {
      const el = document.createElement('div');
      el.className = `intro-swarm-cursor intro-agent-${i}`;
      el.innerHTML = `<svg class="intro-cursor-arrow" viewBox="0 0 28 32" aria-hidden="true"><path d="M2 2 L2 27 L8.5 21 L13 30 L17.5 28 L13 19 L23 18 Z" fill="currentColor" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg><small>${name}</small>`;
      el.style.left = `${innerWidth/2}px`;
      el.style.top = `${innerHeight/2}px`;
      grid.append(el);
      return el;
    });
    const seen = new Set();
    const hidden = window.Highlight && CSS.highlights ? new Highlight() : null;
    if (hidden) CSS.highlights.set('gos-untyped',hidden);
    let idle;
    function wake(){
      grid.classList.remove('is-idle');
      clearTimeout(idle);
      idle=setTimeout(()=>grid.classList.add('is-idle'),950);
    }
    // Keep original glyphs, wrapping and inline styles in the layout.
    function typeHeading(heading){
      if(!hidden || !heading || !Intl.Segmenter)return;
      const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
      const points=[];
      const segmenter=new Intl.Segmenter('vi',{granularity:'grapheme'});
      for(let node; (node=walker.nextNode());){
        for(const {index,segment} of segmenter.segment(node.data))
          points.push([node,index+segment.length]);
      }
      if(!points.length)return;
      const tail=document.createRange();
      tail.selectNodeContents(heading);
      hidden.add(tail);
      const begin=performance.now();
      const duration=Math.min(1200,points.length*31);
      let previous=0;
      function tick(now){
        if(finished || !heading.isConnected || now>=begin+duration){
          hidden.delete(tail);
          return;
        }
        const count=Math.floor((now-begin)/duration*points.length);
        if(count>previous){
          tail.setStart(...points[count-1]);
          if(count%3===1)sound('type');
          previous=count;
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    let timers = [], finished = false, soundOn = false, audioContext;
    const later = (fn,ms) => {const id=setTimeout(fn,ms);timers.push(id);};
    function sound(type) {
      if (!soundOn) return;
      try {
        audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
        if(audioContext.state !== 'running')return;
        const now=audioContext.currentTime;
        const oscillator=audioContext.createOscillator();
        const gain=audioContext.createGain();
        oscillator.type=type==='type'?'square':'sine';
        oscillator.frequency.setValueAtTime(type==='type'?640:type==='copy'?410:240,now);
        oscillator.frequency.exponentialRampToValueAtTime(type==='type'?470:type==='copy'?550:330,now+.07);
        gain.gain.setValueAtTime(.0001,now);
        gain.gain.exponentialRampToValueAtTime(.025,now+.008);
        gain.gain.exponentialRampToValueAtTime(.0001,now+.09);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(now);oscillator.stop(now+.1);
      }catch{}
    }
    overlay.querySelector('.intro-sound').addEventListener('click',async e=>{
      const button=e.currentTarget;
      soundOn=!soundOn;
      if(soundOn){audioContext ||= new (window.AudioContext || window.webkitAudioContext)();await audioContext.resume();sound('copy');}
      button.textContent=soundOn?'♫':'♪';
      button.setAttribute('aria-label',soundOn?'Tắt âm thanh hiệu ứng':'Bật âm thanh hiệu ứng');
      button.title=soundOn?'Tắt âm thanh':'Bật âm thanh';
    });
    function done() {
      if (finished) return;
      finished = true;
      stopCells.forEach(clear=>clear());
      observer.disconnect();
      root.classList.remove('build-running');
      elements.forEach(el=>el.removeAttribute('data-build-wait'));
      clearTimeout(idle);
      if(hidden)CSS.highlights.delete('gos-untyped');
      audioContext?.close();


      timers.forEach(clearTimeout);
      overlay.classList.add('is-leaving');
      setTimeout(() => overlay.remove(),500);
    }
    overlay.querySelector('.intro-skip').addEventListener('click',done);
    addEventListener('keydown',e=>{if(e.key==='Escape')done();});
    reduced.addEventListener('change',()=>{if(reduced.matches)done();});
    function visibleRect(el) {
      const r=el.getBoundingClientRect();
      const left=Math.max(0,r.left), top=Math.max(0,r.top);
      const right=Math.min(innerWidth,r.right), bottom=Math.min(innerHeight,r.bottom);
      if(right-left<12||bottom-top<8)return null;
      return {x:left,y:top,w:right-left,h:bottom-top};
    }
    function drawCells(el){
      const selector=el.matches('.table-scroll')?'th,td':
        el.matches('#payback-calculator')?'.payback-controls label,.payback-benefit,.payback-stats > span':
        el.matches('.metrics,.feature-tabs')?':scope > *':null;
      if(!selector)return;
      const cells=[...el.querySelectorAll(selector)].filter(cell=>cell.offsetWidth);
      if(!cells.length)return;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.style.cssText='position:absolute;overflow:hidden;pointer-events:none;color:#f97316';
      grid.append(svg);
      const active=[];
      const bounds=el.getBoundingClientRect();
      const align=()=>{
        const r=el.getBoundingClientRect();
        Object.assign(svg.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
        svg.setAttribute('viewBox',[el.scrollLeft,0,r.width,r.height].join(' '));
      };
      align();
      const events=new AbortController();
      const options={passive:true,signal:events.signal};
      window.addEventListener('scroll',align,options);
      el.addEventListener('scroll',align,options);
      function clear(){
        stopCells.delete(clear);
        events.abort();
        active.forEach(a=>a.cancel());
        svg.remove();
      }
      window.addEventListener('resize',clear,options);
      el.addEventListener('pointerdown',clear,options);
      el.addEventListener('focusin',clear,options);
      stopCells.add(clear);
      let end=0;
      cells.forEach((cell,i)=>{
        const r=cell.getBoundingClientRect();
        const row=cell.closest('tr');
        const delay=row?row.rowIndex*145+cell.cellIndex*65:i*86;
        const rect=document.createElementNS(svg.namespaceURI,'rect');
        const attrs={x:r.left-bounds.left+el.scrollLeft+1,y:r.top-bounds.top+1,
          width:r.width-2,height:r.height-2,rx:row?1:6,pathLength:1,
          stroke:cell.matches('th')?'#f97316':'#10b981','stroke-width':1.5,
          'stroke-dasharray':'1 1',fill:'none'};
        for(const [key,value] of Object.entries(attrs))rect.setAttribute(key,value);
        svg.append(rect);
        active.push(rect.animate([{strokeDashoffset:'1'},{strokeDashoffset:'0',offset:.62},
          {strokeDashoffset:'0',opacity:0}],{duration:540,delay,fill:'both'}));
        active.push(cell.animate([{opacity:0},{opacity:1}],{delay:delay+300,duration:240,fill:'backwards'}));
        end=Math.max(end,delay+560);
      });
      setTimeout(clear,end);
    }
    const stopCells=new Set();
    function build(el,index) {
      if(finished||seen.has(el))return;
      const r=visibleRect(el);
      if(!r)return;
      seen.add(el);
      const cursor=cursors[index%cursors.length];
      const box=document.createElement('div');
      const heading=el.matches('h1,h2')?el:el.querySelector('h2');
      const isText=!!heading;
      box.className=`intro-build-box${isText?' intro-build-typing':''}`;
      box.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
      box.innerHTML=`<span>${el.matches('h1,h2,h3,p')?'TYPE':el.id==='product-preview'?'MEDIA':'FRAME'} ${String(index+1).padStart(2,'0')}</span><i></i>`;
      wake();
      const guide=document.createElement('div');
      const source=el.matches('.workflow-card') && el.previousElementSibling;
      const copy=source && seen.has(source) && visibleRect(source);
      const revealDelay=copy ? (mobileMotion?780:1350) : (mobileMotion?210:550);
      if(copy){
        const from=source.getBoundingClientRect(), to=el.getBoundingClientRect();
        const ghost=source.cloneNode(true);
        ghost.removeAttribute('data-build-wait');
        ghost.inert=true;
        const label=document.createElement('span');
        label.textContent='Duplicate';
        const handle=cursor.cloneNode(true);
        handle.className='copy-handle';
        handle.querySelector('small').textContent='+';
        box.className='build-drag edit-copy';
        box.replaceChildren(ghost,label,handle);
        const align=()=>{
          const rect=el.getBoundingClientRect();
          Object.assign(box.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
        };
        align();
        window.addEventListener('scroll',align,{passive:true});
        const clear=()=>{
          window.removeEventListener('scroll',align);
          stopCells.delete(clear);
          box.remove();
        };
        stopCells.add(clear);
        later(clear,revealDelay);
        const start=`translate(${from.left-to.left}px,${from.top-to.top}px)`;
        box.animate([
          {transform:start,opacity:0},
          {transform:start,opacity:.92,offset:.14},
          {transform:'scale(.94)',opacity:1,offset:.58},
          {transform:'scale(.94)',opacity:1,offset:.76},
          {transform:'scale(1)',opacity:1,offset:.96},
          {transform:'scale(1)',opacity:0}
        ],{duration:revealDelay,fill:'both',easing:'ease-in-out'});
        later(()=>{
          label.textContent='Đổi nội dung';
          ghost.innerHTML=el.innerHTML;
          ghost.querySelector('h3').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],
            {duration:revealDelay*.2,easing:'steps(12)'});
          sound('type');
        },revealDelay*.56);
        later(()=>{label.textContent='Scale 94% → 100%';sound('copy');},revealDelay*.74);
      }
      setTimeout(()=>{
        if(finished)return;
        if(copy)box.remove();
        observer.unobserve(el);
        candidates.delete(el);
        el.removeAttribute('data-build-wait');
        drawCells(el);
        if(elements.every(item=>!item.hasAttribute('data-build-wait')))later(done,1500);
        if(heading)typeHeading(heading);
        else if(!copy)el.animate([{opacity:.5,scale:'.99'},{opacity:1,scale:'1'}],{duration:260,easing:'ease-out'});
      },revealDelay);
      status.textContent=seen.size+' / '+elements.length;
      grid.append(box);
      if(copy)return;
      guide.className='intro-build-guide';guide.style.top=`${r.y}px`;guides.append(guide);
      cursor.style.left=`${r.x}px`;cursor.style.top=`${r.y}px`;
      requestAnimationFrame(()=>{if(!copy)box.classList.add('is-drawn');cursor.style.left=`${Math.min(innerWidth-26,r.x+r.w)}px`;cursor.style.top=`${Math.min(innerHeight-26,r.y+r.h)}px`;});
      sound(copy?'copy':'box');

      setTimeout(()=>{box.classList.add('is-complete');guide.remove();},isText?1150:480);
      setTimeout(()=>box.remove(),isText?1550:1000);
    }
    // Enter the reading area before drawing. Tall panels only need their upper part.
    const candidates=new Set();
    let frame=0;
    const pending=new Set();
    function ready(el){
      const r=el.getBoundingClientRect();
      const top=el.closest('header') ? 0 : Math.min(80,innerHeight*.15);
      const visible=Math.min(innerHeight,r.bottom)-Math.max(top,r.top);
      const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
      const ratio=mobileMotion?.22:.38;
      return visible>=Math.min(r.height*ratio,innerHeight*.14) &&
        (atBottom || r.top<=innerHeight*(mobileMotion?.92:.78));
    }
    function schedule(){
      if(finished||frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        if(finished)return;
        const queue=[...candidates].filter(el=>!seen.has(el)&&!pending.has(el)&&ready(el))
          .sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
        queue.forEach((el,i)=>{
          pending.add(el);
          const card=el.matches('.workflow-card');
          const order=card?[...el.parentElement.children].indexOf(el):0;
          const delay=card&&!mobileMotion&&queue.includes(el.parentElement.firstElementChild)
            ? [0,620,1950][order] : Math.min(i*(mobileMotion?65:135),mobileMotion?260:850);
          later(()=>{
            pending.delete(el);
            if(!finished && visibleRect(el))build(el,elements.indexOf(el));
          },delay);
        });
      });
    }
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(isIntersecting)candidates.add(target);
        else candidates.delete(target);
      }
      schedule();
    },{rootMargin:'0px 0px 34% 0px',threshold:0});
    elements.forEach(el=>{
      el.setAttribute('data-build-wait','');
      observer.observe(el);
    });
    root.classList.replace('build-boot','build-running');
    function onScroll(){
      if(finished)return;
      if(!introEnd || introEnd.getBoundingClientRect().bottom<=80){done();return;}
      wake();
      schedule();
    }
    addEventListener('scroll',onScroll,{passive:true});
    onScroll();
    addEventListener('resize',schedule);
    document.addEventListener('focusin',e=>{
      if(e.target.closest('[data-build-wait]'))done();
    });
  }
  start();
})();
