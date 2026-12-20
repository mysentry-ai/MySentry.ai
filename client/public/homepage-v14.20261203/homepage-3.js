
(() => {
 const stack=document.querySelector('#features .peace-stack'); if(!stack)return;
 const stage=stack.querySelector('.peace-coverflow-stage'), steps=[...stage.querySelectorAll('.peace-step')], cards=steps.map(e=>e.querySelector('.peace-card'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const mobileCards=matchMedia('(max-width:760px), (min-width:761px) and (max-width:980px) and (max-height:500px) and (hover:none) and (pointer:coarse)');
 const hint=null;
 let active=false, paused=false, pauseY=0, frame=0, stride=1, H=0, peek=0, stageTop=0, lastWidth=0, lastHeight=0;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)), lerp=(a,b,t)=>a+(b-a)*t;
 function setPause(value){paused=value;stack.dataset.paused=String(value);if(hint)hint.textContent=active?(value?'Paused · Scroll to continue ↓':'Scroll to explore · Tap to pause ↓'):'Scroll to explore ↓';}
 function layout(){
  frame=0;stack.classList.remove('coverflow-ready');setPause(false);
  H=Math.max(...cards.map(c=>c.offsetHeight));
  const nav=document.querySelector('#siteHeader'), cta=document.querySelector('.mobile-cta');
  stageTop=(nav?.offsetHeight||72)+6;
  const bottom=cta&&getComputedStyle(cta).display!=='none'?cta.offsetHeight:0;
  const available=innerHeight-stageTop-bottom-8;
  active=!mobileCards.matches&&!reduced.matches&&available>=H+46;
  if(!active){cards.forEach(c=>{c.removeAttribute('tabindex');c.style.removeProperty('--depth-visible');});setPause(false);return;}
  peek=Math.min(innerWidth<=760?84:140,(available-H)*.35);
  stride=Math.max(320,Math.min(640,Math.round(innerHeight*.68)));
  stack.style.setProperty('--stage-top',stageTop+'px');stack.style.setProperty('--stage-height',available+'px');
  stack.style.setProperty('--track-height',(available+stride*(cards.length-1)+Math.round(stride*.25))+'px');
  stack.classList.add('coverflow-ready');setPause(false);paint();
 }
 function pose(d){
  const a=Math.abs(d), k=Math.min(3,Math.floor(a)), t=clamp(a-k,0,1);
  const scales=[1,.66,.46,.32,.25];
  const edges=[H/2,H/2+peek,H/2+peek*1.56,H/2+peek*1.85,H/2+peek*2];
  const scale=lerp(scales[k],scales[k+1],t), extent=lerp(edges[k],edges[k+1],t);
  return {y:Math.sign(d)*(extent-H*scale/2),scale,opacity:lerp(1,.25,clamp(a/2.8,0,1))};
 }
 function paint(){
  frame=0;if(!active||paused)return;
  const raw=clamp((stageTop-stack.getBoundingClientRect().top)/stride,0,cards.length-1);
  const n=Math.floor(raw), f=raw-n;
  // Hold each card in a readable focus position for the first and last 22% of the scroll interval.
  const t=clamp((f-.22)/.56,0,1), eased=t*t*(3-2*t), progress=n+eased;
  const front=Math.round(progress);
  stack.dataset.activeCard=String(front+1);
  steps.forEach((step,i)=>{
   const d=i-progress,p=pose(d),isFront=i===front,card=cards[i];
   step.classList.toggle('is-front',isFront);step.style.setProperty('--depth-z',String(isFront?100:Math.max(1,80-Math.round(Math.abs(d)*20))));
   card.style.setProperty('--depth-y',p.y.toFixed(2)+'px');card.style.setProperty('--depth-scale',p.scale.toFixed(4));
   card.style.setProperty('--depth-opacity','1');card.style.setProperty('--depth-veil',isFront?'0':(1-p.opacity).toFixed(3));card.style.setProperty('--depth-visible',Math.abs(d)<3.1?'visible':'hidden');
   card.tabIndex=isFront?0:-1;
  });
 }
 function pause(){if(!active)return;pauseY=scrollY;setPause(true);if(frame){cancelAnimationFrame(frame);frame=0;}}
 function schedule(){if(!active)return;if(paused){if(Math.abs(scrollY-pauseY)<1)return;setPause(false);}if(!frame)frame=requestAnimationFrame(paint);}
 cards.forEach(c=>{c.addEventListener('click',()=>{if(c.parentElement.classList.contains('is-front'))pause();});c.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&c.parentElement.classList.contains('is-front')){e.preventDefault();pause();}});});
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',()=>{if(innerWidth!==lastWidth||innerHeight!==lastHeight){lastWidth=innerWidth;lastHeight=innerHeight;layout();}},{passive:true});
 mobileCards.addEventListener('change',layout);reduced.addEventListener('change',layout);lastWidth=innerWidth;lastHeight=innerHeight;layout();
 if(document.fonts?.ready)document.fonts.ready.then(layout);
})();
