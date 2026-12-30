'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const many = selector => [...document.querySelectorAll(selector)];
const nav = one('#nav');
const toggle = one('.toggle');
const lang = one('.lang');
const header = one('header');
// Motion stays optional. No scroll locking, simulated inertia, or auto-advancing slides.
const root = document.documentElement;
const systemReduce = matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = one('#motion');
// Sample a near-critically damped response for short UI transitions.
function spring(damping, duration){
  const frequency = 2*Math.PI;
  const beta = frequency*Math.sqrt(1-damping*damping);
  const values = Array.from({length:41},(_,i)=>{
    if(i===40) return 1;
    const t = duration*i/40;
    const a = frequency*damping;
    return (1-Math.exp(-a*t)*(Math.cos(beta*t)+a/beta*Math.sin(beta*t))).toFixed(5);
  });
  const easing='linear('+values.join(',')+')';
  return typeof CSS!=='undefined' && CSS.supports('animation-timing-function',easing)?easing:'cubic-bezier(.2,.82,.22,1)';
}
const DIALOG_EASE=spring(.88,1.22);
const finePointer=matchMedia('(pointer: fine)');
function listenMedia(query,fn){
  if(query.addEventListener) query.addEventListener('change',fn);
  else if(query.addListener) query.addListener(fn);
}
const playing = new Set();
let preferStill = false;
try { preferStill = localStorage.getItem('fidelcom-reduce') === '1'; } catch {}
const isStill = () => systemReduce.matches || preferStill;
const unit = n => Math.min(1,Math.max(0,n));
function play(target,frames,duration,delay=0){
  if (isStill() || typeof target.animate !== 'function') return null;
  const animation = target.animate(frames,{duration,delay,easing:DIALOG_EASE,fill:'backwards'});
  if(!animation.finished) return null;
  playing.add(animation);
  animation.finished.then(()=>playing.delete(animation),()=>playing.delete(animation));
  return animation;
}
function applyMotion(){
  root.classList.toggle('still',isStill());
  motionButton.hidden=systemReduce.matches;
  one('span',motionButton).textContent=preferStill?motionButton.dataset.on:motionButton.dataset.off;
  if (isStill()){
    for (const animation of playing) animation.cancel();

  }
  refresh();
}
motionButton.addEventListener('click',()=>{
  preferStill=!preferStill;
  try { localStorage.setItem('fidelcom-reduce',preferStill?'1':'0'); } catch {}
  applyMotion();
});
listenMedia(systemReduce,applyMotion);


const engraved=one('.engraving');
const portrait=one('.firm .portrait');
function syncFrame(){
  if(!engraved)return;
  if(isStill()) {engraved.style.removeProperty('transform');return;}
  const rect=engraved.getBoundingClientRect();
  if(rect.bottom>0 && rect.top<innerHeight){
    engraved.style.transform='translate3d(0,'+Math.min(54,Math.max(0,scrollY)*.11)+'px,0)';
  }
}
function refresh(){requestAnimationFrame(syncFrame);}
let pending=false;
window.addEventListener('scroll',()=>{
 if(pending)return;
 pending=true;
 requestAnimationFrame(()=>{pending=false;syncFrame()});
},{passive:true});
applyMotion();
function revealSections(){
  if(!('IntersectionObserver' in window)) return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting) continue;
      const item=entry.target;
      observer.unobserve(item);
      const cards=many('.tiles article');
      const index=cards.indexOf(item);
      const delay=index>=0 && innerWidth>740 ? index% (innerWidth<=1210?2:4)*75:0;
      if(entry.boundingClientRect.top < -5 || item.contains(document.activeElement)) continue;
      play(item,[{opacity:.12,transform:'translate3d(0,32px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],650,delay);
    }
  },{rootMargin:'0px 0px -2% 0px',threshold:.03});
  many('.reveal').forEach(item=>observer.observe(item));
}
function openPanel(modal,trigger){
  const origin=trigger.closest('article') || trigger;
  const from=origin.getBoundingClientRect();
  if(typeof modal.showModal!=='function'){
    location.hash='contact';
    return;
  }
  modal.showModal();
  modal.scrollTop=0;
  if(isStill()) return;
  const to=modal.getBoundingClientRect();
  const dx=from.width?from.left+from.width/2-to.left-to.width/2:0;
  const dy=from.width?from.top+from.height/2-to.top-to.height/2:0;
  const small=innerWidth<=740;
  const pose=small?'translateY(52px)':'translate('+dx*.14+'px,'+dy*.14+'px) scale(.93)';
  play(modal,[{opacity:.35,transform:pose},{opacity:1,transform:'none'}],small?380:305);
  const art=one('.object',modal);
  if(art) play(art,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],385,55);
}
function closePanel(modal){
  if(!modal.open || modal.dataset.closing) return;
  const anim=play(modal,[{opacity:1,transform:'none'},{opacity:0,transform:innerWidth<=740?'translateY(36px)':'translateY(8px) scale(.98)'}],150);
  if(!anim){modal.close();return;}
  modal.dataset.closing='1';
  const finish=()=>{delete modal.dataset.closing;if(modal.open)modal.close();};
  anim.finished.then(finish,finish);
}

const mobile = window.matchMedia('(max-width:960px)');
function setMenu(open) {
  nav.classList.toggle('show', open);
  toggle.setAttribute('aria-expanded', String(open));
  if (open) lang.open = false;
}
toggle.addEventListener('click', () => {
  const opening = !nav.classList.contains('show');
  setMenu(opening);
  if (opening) one('a', nav).focus({preventScroll:true});
});
listenMedia(mobile,()=>setMenu(false));
lang.addEventListener('toggle', () => { if (lang.open) setMenu(false); });
document.addEventListener('click', event => {
  if (!event.target.closest('.lang')) lang.open = false;
  if (!event.target.closest('.toggle')) setMenu(false);
});
document.addEventListener('focusin',event => {
  if(!header.contains(event.target)) setMenu(false);
  if(!lang.contains(event.target)) lang.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (lang.open) {lang.open=false; one('summary',lang).focus();}
  if (nav.classList.contains('show')) {setMenu(false);toggle.focus();}
});
many('.lang a').forEach(a => a.addEventListener('click', () => {a.hash=location.hash;}));
revealSections();
const statusMsg=one('#status');
const topic=one('.topic');
const copy=one('#copy');
many('[data-open]').forEach(button=>button.addEventListener('click',()=>{
  const existing=button.closest('dialog');
  if(existing) existing.close();
  topic.textContent=button.dataset.topic||'';
  topic.hidden=!topic.textContent;
  statusMsg.textContent='';
  openPanel(document.getElementById(button.dataset.open),button);
}));
many('dialog').forEach(modal=>{
  const handle=one('.grab',modal);
  let y=null,drag=0;
  if(handle){
    handle.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || innerWidth>740 || modal.dataset.closing) return;
      handle.setPointerCapture(e.pointerId);
      y=e.clientY;drag=0;
    });
    handle.addEventListener('pointermove',e=>{
      if(y===null) return;
      drag=Math.max(0,e.clientY-y);
      if(!isStill()) modal.style.transform='translateY('+drag+'px)';
    });
    const release=e=>{
      if(y===null) return;
      y=null;
      modal.style.removeProperty('transform');
      if(drag>70 && e.type==='pointerup'){
        modal.close();
      }else if(drag>0){
        play(modal,[{transform:'translateY('+drag+'px)'},{transform:'none'}],340);
      }
    };
    handle.addEventListener('pointerup',release);
    handle.addEventListener('pointercancel',release);
    modal.addEventListener('close',()=>{y=null;modal.style.removeProperty('transform');});
  }
  one('[data-dismiss]',modal).addEventListener('click',()=>closePanel(modal));
  modal.addEventListener('cancel',e=>{e.preventDefault();closePanel(modal);});
  modal.addEventListener('click',event=>{if(event.target===modal) closePanel(modal);});
});
copy.addEventListener('click',async()=>{
  try {
    await navigator.clipboard.writeText(copy.dataset.number);
    statusMsg.textContent=copy.dataset.ok;
  } catch {
    const selection=window.getSelection();
    const range=document.createRange();
    range.selectNodeContents(one('.call bdi'));
    selection.removeAllRanges();
    selection.addRange(range);
    statusMsg.textContent=copy.dataset.fail;
  }
});

const picks=many('[data-pick]'), panels=many('.panel');
function service(index,scroll){
  picks.forEach((b,i)=>{
    panels[i].hidden=i!==index;
    b.setAttribute('aria-pressed',String(i===index));
  });
  const image=one('img',panels[index]);
  play(image,[{opacity:.15,clipPath:'inset(0 15% 0 0)'},{opacity:1,clipPath:'inset(0)'}],460);
  play(one('div',panels[index]),[{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],340);
  if(scroll)one('.dock').scrollIntoView({block:'start',behavior:isStill()?'instant':'smooth'});
}
picks.forEach((p,i)=>p.addEventListener('click',()=>service(i,true)));
const scenes=many('[data-scene]'), images=many('.sceneimg'), lines=many('.storyline');
if(scenes.length){
 const headings=JSON.parse(one('#headings').textContent);
 let now=0;
 function choose(i){
   if(i===now)return;
   now=i;
   scenes.forEach((btn,j)=>{
     btn.setAttribute('aria-pressed',String(j===i));
     images[j].classList.toggle('chosen',i===j);
     lines[j].hidden=i!==j;
   });
   one('#one').textContent=headings[i][0];
   one('#two').textContent=headings[i][1];
   play(one('#two'),[{opacity:.2,transform:'translateY(15px)'},{opacity:1,transform:'none'}],370);
   play(lines[i],[{opacity:.4,transform:'translateY(10px)'},{opacity:1,transform:'none'}],345);
   if(innerWidth<761 && one('.lead').getBoundingClientRect().top<40) one('#accueil').scrollIntoView({block:'start'});
 }
 scenes.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
 let start;
 one('.scene').addEventListener('touchstart',ev=>{start=ev.touches[0]},{passive:true});
 one('.scene').addEventListener('touchend',ev=>{
   if(!start)return;
   const dx=ev.changedTouches[0].clientX-start.clientX, dy=ev.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>55 && Math.abs(dx)>1.65*Math.abs(dy))choose((now+3+Math.sign(dx)*(document.dir==='rtl'?1:-1))%3);
   start=null;
 },{passive:true});
}
