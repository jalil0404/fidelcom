(() => {
'use strict';

const $=q=>document.querySelector(q),deck=$('.v14-deck'),slides=[...document.querySelectorAll('.v14-slide')],tabs=[...document.querySelectorAll('.v14-indicators button')];
const dir=document.dir==='rtl'?-1:1;
let index=0,origin=null,swiped=false;
function selectSlide(n){
 index=(n+slides.length)%slides.length;
 slides.forEach((s,i)=>{
  const active=index===i;
  s.classList.toggle('on',active);
  s.toggleAttribute('inert',!active);
  s.setAttribute('aria-hidden',String(!active));
  s.querySelector('a').tabIndex=active?0:-1;
  tabs[i].setAttribute('aria-current',String(active));
 });
 $('.v14-only').textContent=tabs[index].getAttribute('aria-label')+' · ' + slides[index].getAttribute('aria-label');
}
tabs.forEach((button,i)=>button.onclick=()=>selectSlide(i));
$('.v14-left').onclick=()=>selectSlide(index-dir);
$('.v14-right').onclick=()=>selectSlide(index+dir);
deck.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();selectSlide(index+dir*(e.key==='ArrowLeft'?-1:1));tabs[index].focus({preventScroll:true});
 }
});
deck.addEventListener('pointerdown',e=>{
 swiped=false;
 if(e.isPrimary===false||e.button!==0){origin=null;return;}
 origin={id:e.pointerId,x:e.clientX,y:e.clientY};
});
deck.addEventListener('pointercancel',()=>{origin=null;swiped=false});
deck.addEventListener('pointerup',e=>{
 if(!origin||origin.id!==e.pointerId)return;
 const x=e.clientX-origin.x,y=e.clientY-origin.y;origin=null;
 if(Math.abs(x)>39&&Math.abs(x)>Math.abs(y)*1.25){
  swiped=true;selectSlide(index+dir*(x<0?1:-1));
 }
});
deck.addEventListener('click',e=>{
 if(swiped&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();swiped=false}
},true);
selectSlide(0);
})();
