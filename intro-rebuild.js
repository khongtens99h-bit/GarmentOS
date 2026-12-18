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
    function typeHeading(heading,delay=0,letterMs=31){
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
      const begin=performance.now()+delay;
      const duration=Math.min(1200,points.length*letterMs);
      let previous=0,lastBeat=-Infinity;
      function tick(now){
        if(finished || !heading.isConnected || now>=begin+duration){
          hidden.delete(tail);
          return;
        }
        const count=Math.floor((now-begin)/duration*points.length);
        if(count>previous){
          tail.setStart(...points[count-1]);
          if(now-lastBeat>=80){
            sound('type');
            lastBeat=now;
          }
          previous=count;
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    let timers = [], finished = false, soundOn = true, audioContext;
    const later = (fn,ms) => {const id=setTimeout(fn,ms);timers.push(id);};
    const keys=[];
    let lastKey=-1;
    function keystroke(ctx,now){
      if(now-lastKey<.08)return;
      lastKey=now;
      const variant=Math.floor(Math.random()*6);
      if(!keys[variant]){
        const rate=ctx.sampleRate;
        const buffer=ctx.createBuffer(1,Math.ceil(rate*.115),rate);
        const pcm=buffer.getChannelData(0);
        // Short switch click, resonant key bottoming out and a lighter return.
        function hit(time,level,pitch,decay){
          let previous=0;
          const start=Math.round(time*rate);
          for(let i=0;i+start<pcm.length;i++){
            const t=i/rate;
            const phase=2*Math.PI*pitch*(t+.0014*(1-Math.exp(-t/.004)));
            const noise=Math.random()*2-1;
            previous+=.28*(noise-previous);
            const click=previous*Math.exp(-t/.0024);
            const body=Math.sin(phase)+.55*Math.sin(phase*2.18)+.18*Math.sin(phase*3.7);
            pcm[start+i]+=level*(1-Math.exp(-t/.00035))*(click+.68*body*Math.exp(-t/decay));
          }
        }
        hit(0,.036,610+variant*12,.0025);
        hit(.003,.17,178+variant*5,.016);
        hit(.044+variant*.002,.025,390+variant*10,.004);
        keys[variant]=buffer;
      }
      const source=ctx.createBufferSource();
      source.buffer=keys[variant];
      source.playbackRate.value=.82+Math.random()*.04;
      source.connect(ctx.destination);
      source.start(now);
    }
    function sound(type) {
      if (!soundOn) return;
      try {
        audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
        if(audioContext.state !== 'running')return;
        const now=audioContext.currentTime;
        if(type==='type')return keystroke(audioContext,now);
        const oscillator=audioContext.createOscillator();
        const gain=audioContext.createGain();
        oscillator.type='sine';
        oscillator.frequency.setValueAtTime(type==='copy'?235:185,now);
        oscillator.frequency.exponentialRampToValueAtTime(type==='copy'?185:145,now+.055);
        gain.gain.setValueAtTime(.0001,now);
        gain.gain.exponentialRampToValueAtTime(.025,now+.008);
        gain.gain.exponentialRampToValueAtTime(.0001,now+.09);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(now);oscillator.stop(now+.1);
      }catch{}
    }
    const button=overlay.querySelector('.intro-sound');
    const gestures=new AbortController();
    function updateSound(){
      button.textContent=soundOn?'♫':'♪';
      button.setAttribute('aria-pressed',String(soundOn));
      button.setAttribute('aria-label',soundOn?'Tắt âm thanh hiệu ứng':'Bật âm thanh hiệu ứng');
      button.title=soundOn?'Tắt âm thanh':'Bật âm thanh';
    }
    async function enableAudio(){
      if(finished || !soundOn || audioContext?.state==='running')return;
      try{
        audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
        await audioContext.resume();
        if(!finished && soundOn)sound('type');
      }catch{}
    }
    updateSound();
    for(const event of ['pointerdown','touchend','keydown','click']){
      window.addEventListener(event,e=>{
        if(!overlay.contains(e.target) && e.key!=='Escape')enableAudio();
      },{signal:gestures.signal,passive:true});
    }
    button.addEventListener('click',()=>{
      soundOn=!soundOn;
      updateSound();
      if(soundOn){
        if(audioContext?.state==='running')sound('type');
        else enableAudio();
      }
    });
    function done() {
      if (finished) return;
      finished = true;
      gestures.abort();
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
    function animateHeader(el) {
      const animations=[], copies=[];
      const logo=el.querySelector('.brand-logo');
      if(logo) {
        typeHeading(logo.nextElementSibling,mobileMotion?240:420,48);
        const {left,top,width,height}=logo.getBoundingClientRect();
        const frame=document.createElement('div');
        frame.setAttribute('aria-hidden','true');
        frame.style.cssText=`position:fixed;pointer-events:none;z-index:2147483646;left:${left}px;top:${top}px;width:${width}px;height:${height}px;outline:1px solid #ff7415`;
        frame.innerHTML='<i style="position:absolute;bottom:-3px;right:-3px;width:7px;height:7px;background:white;border:1px solid #ff7415"></i><svg style="position:absolute;left:100%;top:100%;filter:drop-shadow(0 1px 2px #0005)" width="19" height="23" viewBox="0 0 19 23"><path d="M1 1L17 10L10 11L14 20L10 22L6 13L2 18Z" fill="#ff7415" stroke="white" stroke-width="1.6" stroke-linejoin="round"/></svg>';
        document.body.append(frame);
        copies.push(frame);
        const timing={duration:mobileMotion?780:1120};
        const drag=[{offset:0},{offset:.18,easing:'cubic-bezier(.35,0,.2,1)'},{offset:.82},{offset:1}];
        animations.push(logo.animate(drag.map(k=>({...k,transformOrigin:'0 0',scale:k.offset<.8?'.38':'1'})),timing),
          frame.animate(drag.map(k=>({...k,width:width*(k.offset < .8 ? .38 : 1)+'px',height:height*(k.offset < .8 ? .38 : 1)+'px',opacity:k.offset===1?0:1})),timing));
      }
      else {
        const links=[...el.querySelectorAll('a')];
        const rects=links.map(link=>link.getBoundingClientRect());
        const prev=rects[0];
        const timing={duration:1500,fill:'backwards'};
        const lengths=links.map(link=>link.textContent.length);
        const lead=lengths.indexOf(Math.max(...lengths));
        links.forEach((link,i)=>{
          const rect=rects[i];
          const dx=prev.left-rect.left+(prev.width-rect.width)/2;
            const copy=document.createElement('span');
            copy.textContent='text';
            copy.setAttribute('aria-hidden','true');
            const style=getComputedStyle(links[0]);
            copy.style.cssText=`position:fixed;z-index:2147483646;pointer-events:none;white-space:nowrap;left:${prev.left}px;top:${prev.top}px;width:${prev.width}px;height:${prev.height}px;display:grid;place-items:center;font:${style.font};color:${style.color};letter-spacing:${style.letterSpacing}`;
            document.body.append(copy);
            copies.push(copy);
            animations.push(copy.animate([
              {opacity:0,translate:'0px 0'},
              {opacity:i ? 0 : 1,translate:'0px 0',offset:.16,easing:'ease-in-out'},
              {opacity:1,offset:.44},
              {opacity:1,translate:-dx+'px 0',offset:.64},
              {opacity:1,translate:-dx+'px 0',offset:.8},
              {opacity:0,translate:-dx+'px 0',offset:.84},
              {opacity:0,translate:-dx+'px 0'}
            ],{...timing,fill:'both'}));
          // Reveal whole letters at their actual positions in the menu.
          const range=document.createRange();
          const label=link.firstChild;
          const frames=[{clipPath:'inset(0 100% 0 0)',offset:0}];
          if(label?.nodeType===Node.TEXT_NODE){
            range.setStart(label,0);
            for(let n=1;n<label.length;n++){
              range.setEnd(label,n);
              const right=Math.max(0,rect.right-range.getBoundingClientRect().right);
              frames.push({clipPath:'inset(0 '+right+'px 0 0)',offset:n/label.length});
            }
          }
          frames.push({clipPath:'inset(0 0 0 0)',offset:1});
          animations.push(link.animate(frames,{
            delay:timing.duration*.84,duration:(frames.length-1)*55,fill:'backwards',
            easing:'steps('+(frames.length-1)+',end)'
          }));
          // One shared rhythm for the simultaneously typed menu labels.
          if(i===lead){
            const typing=animations[animations.length-1];
            for(let n=1;n<frames.length;n+=2){
              later(()=>{
                if(!finished && typing.playState==='running')sound('type');
              },timing.duration*.84+n*55);
            }
          }
        });
      }
      const clear=()=>{
        animations.forEach(a=>a.cancel());
        copies.forEach(c=>c.remove());
        stopCells.delete(clear);
        window.removeEventListener('resize',clear);
        window.removeEventListener('scroll',clear);
      };
      stopCells.add(clear);
      window.addEventListener('resize',clear);
      window.addEventListener('scroll',clear,{passive:true});
      Promise.allSettled(animations.map(a=>a.finished)).then(clear);
    }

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
      const copy=source && !source.hasAttribute('data-build-wait') && visibleRect(source);
      status.textContent=seen.size+' / '+elements.length;
      function reveal(){
        observer.unobserve(el);
        candidates.delete(el);
        el.removeAttribute('data-build-wait');
        if(elements.every(item=>!item.hasAttribute('data-build-wait')))later(done,1500);
      }
      if(copy){
        reveal();
        // Keep both layers in the same grid cell throughout scrolling.
        const duration=mobileMotion?510:1080;
        const from=source.getBoundingClientRect(), to=el.getBoundingClientRect();
        const horizontal=Math.abs(from.top-to.top)<10;
        const offset=horizontal?'translateX(-32%)':'translateY(-16%)';
        const ghost=document.createElement('article');
        ghost.className='workflow-card workflow-copy';
        const pointer=cursor.cloneNode(true);
        pointer.className='build-pointer intro-agent-1';
        pointer.querySelector('small').textContent='+';
        ghost.inert=true;
        for(const child of source.children){
          if(!child.classList.contains('workflow-copy'))ghost.append(child.cloneNode(true));
        }
        const previous=el.style.position;
        el.style.position='relative';
        const content=[...el.children];
        ghost.append(pointer);
        el.append(ghost);
        const timing={duration,easing:'cubic-bezier(.35,0,.25,1)'};
        const motion=el.animate([
          {transform:offset+' scale(.965)',opacity:0},
          {opacity:1,offset:.2},
          {transform:'translate(0) scale(.965)',offset:.54},
          {transform:'translate(0) scale(1)',opacity:1}
        ],timing);
        const layers=[ghost.animate([{opacity:1},{opacity:1,offset:.38},{opacity:0,offset:.58},{opacity:0}],{...timing,fill:'forwards'})];
        content.forEach(child=>layers.push(child.animate([
          {opacity:0},{opacity:0,offset:.48},{opacity:1,offset:.82},{opacity:1}
        ],timing)));
        function clearCopy(){
          stopCells.delete(clearCopy);
          motion.cancel();
          layers.forEach(layer=>layer.cancel());
          ghost.remove();
          el.style.position=previous;
        }
        motion.onfinish=clearCopy;
        stopCells.add(clearCopy);
        sound('copy');
        return;
      }
      function releaseFrame(){
        guide.remove();
        if(finished)return;
        reveal();
        if(el.matches('header .brand, header nav')){
          animateHeader(el);
          return;
        }
        drawCells(el);
        if(heading)typeHeading(heading);
        else el.animate([{opacity:.5,scale:'.99'},{opacity:1,scale:'1'}],{duration:260,easing:'ease-out'});
      }
      // The pointer rides the resize handle, even during overlapping draws.
      const hand=cursor.cloneNode(true);
      hand.style.cssText='left:calc(100% - 1px);top:calc(100% - 1px);transition:none;transform-origin:2px 2px';
      box.style.cssText+=';width:2px;height:2px;opacity:1;transform:none;transition:none;border-color:transparent;box-shadow:none';
      box.append(hand);
      const marks=box.querySelectorAll(':scope > span,:scope > i');
      marks.forEach(mark=>mark.hidden=true);
      grid.append(box);
      const fromRight=r.x+r.w/2>innerWidth/2;
      const entryX=fromRight ? innerWidth+24 : -100;
      const entryY=Math.min(innerHeight-24,r.y+(mobileMotion?28:60));
      const travel=mobileMotion?165:390;
      const approach=travel+(mobileMotion?35:80);
      hand.style.opacity=0;
      const drag=mobileMotion?175:440;
      const start=performance.now();
      let pressed=false;
      function draw(now){
        if(finished)return;
        const bounds=visibleRect(el);
        if(!bounds){box.remove();releaseFrame();return;}
        box.style.left=bounds.x+'px';
        box.style.top=bounds.y+'px';
        const elapsed=now-start;
        if(elapsed<approach){
          const t=Math.min(1,Math.max(0,elapsed/travel));
          const remaining=(1-t)**2;
          const x=(entryX-bounds.x)*remaining;
          const y=(entryY-bounds.y)*remaining;
          const press=Math.max(0,(elapsed-travel)/(approach-travel));
          hand.style.opacity=1;
          hand.style.transform='translate('+x+'px,'+y+'px) scale('+(1-.14*press)+')';
        }else{
          if(!pressed){
            pressed=true;
            guide.className='intro-build-guide';
            guides.append(guide);
            hand.style.opacity=1;
            hand.style.transform='scale(.86)';
            marks.forEach(mark=>mark.hidden=false);
            box.style.removeProperty('border-color');
            if(!isText)sound('box');
          }
          guide.style.top=bounds.y+'px';
          const t=Math.min(1,(elapsed-approach)/drag);
          const progress=t*t*(3-2*t);
          box.style.width=2+(bounds.w-2)*progress+'px';
          box.style.height=2+(bounds.h-2)*progress+'px';
          if(t===1){
            hand.style.transition='transform 120ms';
            hand.style.transform='scale(1)';
            releaseFrame();
            box.animate([{opacity:1},{opacity:0}],{delay:90,duration:180,fill:'forwards'}).onfinish=()=>box.remove();
            return;
          }
        }
        requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);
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
          .sort((a,b)=>{
            const first=a.getBoundingClientRect(), second=b.getBoundingClientRect();
            if(a.closest('header') && b.closest('header'))return first.left-second.left;
            return first.top-second.top || first.left-second.left;
          });
        const stagger=i=>mobileMotion ? 85*i : 205*i;
        queue.forEach((el,i)=>{
          pending.add(el);
          const card=el.matches('.workflow-card');
          const order=card?[...el.parentElement.children].indexOf(el):0;
          const firstCard=card ? queue.indexOf(el.parentElement.firstElementChild) : -1;
          const delay=firstCard>=0
            ? stagger(firstCard)+(mobileMotion?[0,410,950]:[0,960,2060])[order]
            : stagger(i);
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
