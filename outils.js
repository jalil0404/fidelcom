'use strict';
// Amounts use integer centimes throughout. A blank forecast cell represents zero.
function centimes(raw, signed=false) {
  const clean=raw.trim().replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632)
    .replace(/[۰-۹]/g,x=>x.charCodeAt(0)-1776).replace(/[٫,]/g,'.').replace(/−/g,'-');
  if(!clean)return 0;
  if(!signed && clean.startsWith('-'))return null;
  if(!/^-?(?:\d{1,12}|\d{1,3}(?:[ ٬\u00a0\u202f]\d{3}){1,3})(?:\.\d{0,2})?$/.test(clean))return null;
  const [whole,fraction='']=clean.replace(/[ ٬\u00a0\u202f-]/g,'').split('.');
  return (clean.startsWith('-')?-1:1)*(Number(whole)*100+Number(fraction.padEnd(2,'0')));
}
function balances(values) {
  let total=values[0];
  return [1,3,5].map(i=>{
    total=total===null || values[i]===null || values[i+1]===null ? null : total+values[i]-values[i+1];
    return total;
  });
}
function delayReceipt(values, month, amount) {
  const pos=month*2-1;
  if (![1,2].includes(month) || amount===null || amount<0 || values.includes(null) || amount>values[pos]) return null;
  const shifted=values.slice();
  shifted[pos]-=amount;
  shifted[pos+2]+=amount;
  const months=balances(shifted);
  return {months,first:months.findIndex(n=>n<0),gap:Math.max(0,-Math.min(...months))};
}
if(typeof document!=='undefined')(()=>{
 const params=new URLSearchParams(location.search);
 const id=key=>document.getElementById(key);
 const local=document.documentElement.lang;
 const guide=document.querySelector('.article');
 const profile=id('profile');
 const forecast=id('start');
 const reset=document.querySelector('[data-reset]');
 document.querySelectorAll('[data-print]').forEach(btn=>btn.addEventListener('click',()=>window.print()));
 if(profile){
   const groups=[...document.querySelectorAll('[data-group]')];
   const meter=document.querySelector('progress');
   function sync(){
     const active=groups.find(g=>g.dataset.group===profile.value);
     groups.forEach(g=>g.hidden=g!==active);
     meter.max=active.querySelectorAll('input').length;
     meter.value=active.querySelectorAll('input:checked').length;
     id('count').textContent=meter.value+' / '+meter.max;
     document.querySelectorAll('.lang a').forEach(link=>link.search='?profil='+profile.value);
     const btn=document.querySelector('.checklist [data-open]');
     btn.dataset.topic=active.querySelector('h2').textContent;
   }
   if(groups.some(g=>g.dataset.group===params.get('profil')))profile.value=params.get('profil');
   document.querySelector('.checklist').addEventListener('change',sync);
   reset.addEventListener('click',()=>{
     groups.forEach(g=>g.querySelectorAll('input').forEach(el=>el.checked=false));
     sync();
   });
   sync();
   window.addEventListener('pageshow',sync);
 }
 if(forecast){
   const fmt=new Intl.NumberFormat({fr:'fr-FR',en:'en-GB',ar:'ar-MA'}[local],{style:'currency',currency:'MAD',minimumFractionDigits:0,maximumFractionDigits:2});
   const fields=['start','in1','out1','in2','out2','in3','out3'].map(id);
   const month=id('late-month'),amount=id('late-value');
   function render(){
     const values=fields.map((el,i)=>{
       const n=centimes(el.value,i===0);
       el.setAttribute('aria-invalid',String(n===null));
       return n;
     });
     const totals=balances(values);
     const invalid=values.includes(null);
     id('error').hidden=!invalid;
     [...totals,totals[2]].forEach((n,i)=>{
       const out=id(i===3?'total':'end'+(i+1));
       out.textContent=n===null?'—':fmt.format(n/100);
       out.classList.toggle('negative',n!==null && n<0);
     });
     const late=centimes(amount.value);
     const result=delayReceipt(values,Number(month.value),late);
     const badAmount=!invalid && !result;
     amount.setAttribute('aria-invalid',String(badAmount));
     id('late-error').hidden=!badAmount;
     document.querySelector('[data-print]').disabled=invalid||badAmount;
     id('late-results').hidden=!result || !late;
     if(!result || !late)return;
     [0,1,2].forEach(i=>{
       const out=id('late-'+i);
       out.textContent=fmt.format(result.months[i]/100);
       out.classList.toggle('negative',result.months[i]<0);
     });
     id('late-cover').hidden=!result.gap;
     id('late-positive').hidden=!!result.gap;
     id('late-first').textContent=String(result.first+1);
     id('late-gap').textContent=fmt.format(result.gap/100);
   }
   [...fields,amount].forEach(el=>el.addEventListener('input',render));
   month.addEventListener('change',render);
   reset.addEventListener('click',()=>{
     [...fields,amount].forEach(el=>el.value='');
     month.value='1';
     render();
   });
   render();
   window.addEventListener('pageshow',render);
 }
 if(guide){
   const bar=document.createElement('div');
   bar.className='reading-progress';
   bar.setAttribute('aria-hidden','true');
   document.querySelector('header').append(bar);
   function update(){
     const box=guide.getBoundingClientRect();
     const y=Math.min(1,Math.max(0,(innerHeight-box.top)/Math.max(1,box.height)));
     bar.style.transform='scaleX('+y+')';
   }
   window.addEventListener('scroll',update,{passive:true});
   window.addEventListener('resize',update);
   update();
 }
})();
if(typeof module!=='undefined')module.exports={centimes,balances,delayReceipt};
