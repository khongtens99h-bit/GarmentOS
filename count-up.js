/* Animate formatted results without changing calculator inputs or calculations. */
window.countResult = (() => {
  const states=new Map();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const numbers=/\d[\d.]*(?:,\d+)?/g;
  function visible(el){
    const r=el.getBoundingClientRect();
    return r.top<innerHeight*.85 && r.bottom>80 &&
      !document.hidden &&
      !el.closest('[data-build-wait]') &&
      !el.getAnimations().some(a=>a.playState==='running') &&
      !el.closest('.price-card')?.getAnimations().some(a=>a.playState==='running');
  }
  function play(el,state){
    if(!visible(el)||state.running||state.done)return;
    state.running=true;
    const tokens=[...state.text.matchAll(numbers)];
    const targets=tokens.map(t=>Number(t[0].replaceAll('.','').replace(',','.')));
    const from=state.values?.length===targets.length?state.values:targets.map(()=>0);
    const duration=state.started?650:1100;
    state.started=true;
    const begin=performance.now();
    function tick(now){
      if(!el.isConnected)return;
      const p=reduced.matches?1:Math.min(1,(now-begin)/duration);
      const ease=1-Math.pow(1-p,3);
      state.values=targets.map((n,i)=>from[i]+(n-from[i])*ease);
      let index=0;
      el.textContent=state.text.replace(numbers,token=>{
        const digits=token.includes(',')?token.split(',')[1].length:0;
        return new Intl.NumberFormat('vi-VN',{maximumFractionDigits:digits}).format(state.values[index++]);
      });
      if(p<1)state.frame=requestAnimationFrame(tick);
      else{
        el.textContent=state.text;state.running=false;state.done=true;
        if(state.repeatMs){
          state.nextRun=performance.now()+state.repeatMs;
          clearTimeout(state.repeatTimer);
          state.repeatTimer=setTimeout(scan,state.repeatMs);
        }
      }
    }
    state.frame=requestAnimationFrame(tick);
  }
  let queued=false;
  function scan(){
    if(queued)return;
    queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      let waiting=false;
      states.forEach((s,el)=>{
        if(!el.isConnected){clearTimeout(s.repeatTimer);cancelAnimationFrame(s.frame);states.delete(el);observer.unobserve(el);}
        else{
          if(s.done&&s.repeatMs&&performance.now()>=s.nextRun&&visible(el)&&!reduced.matches){
            s.done=false;s.values=null;s.started=false;
          }
          play(el,s);
          const r=el.getBoundingClientRect();
          if(!s.done&&!s.running&&!el.closest('[data-build-wait]')&&r.top<innerHeight*.85&&r.bottom>80)waiting=true;
        }
      });
      if(waiting)setTimeout(scan,120);
    });
  }
  addEventListener('scroll',scan,{passive:true});
  addEventListener('resize',scan);
  document.addEventListener('visibilitychange',scan);
  document.addEventListener('animationend',scan,true);
  new MutationObserver(records=>{
    if(records.some(r=>r.attributeName==='data-build-wait'||r.target===document.documentElement))scan();
  }).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['data-build-wait','class']});
  const observer=new IntersectionObserver(scan);
  return (el,text,options={})=>{
    if(!el)return;
    if(!el.closest('.hero')){el.textContent=text;return;}
    let state=states.get(el);
    if(state?.text===text)return;
    if(state)cancelAnimationFrame(state.frame);
    else{state={started:false};states.set(el,state);observer.observe(el);}
    clearTimeout(state.repeatTimer);
    Object.assign(state,{text,running:false,done:false,repeatMs:options.repeatMs||0});
    el.textContent=text;
    el.style.fontVariantNumeric='tabular-nums';
    if(reduced.matches){state.done=true;return;}
    scan();
    // Cell drawing can still be finishing after the parent is revealed.
    setTimeout(scan,900);
    setTimeout(scan,1600);
  };
})();

// Price cards can be rendered again when a billing option changes.
document.addEventListener('DOMContentLoaded',()=>{
  const pricing=document.querySelector('#pricing-cards');
  if(!pricing)return;
  const wired=new WeakSet();
  function attach(){
    pricing.querySelectorAll('.price').forEach(el=>{
      if(wired.has(el))return;
      wired.add(el);
      window.countResult(el,el.textContent,{repeatMs:15000});
    });
  }
  new MutationObserver(attach).observe(pricing,{childList:true,subtree:true});
  attach();
});
