(() => {
 const form=document.querySelector('.news-filter');
 if(!form)return;
 const grid=document.querySelector('#news-grid'), cards=Array.from(grid.children);
 const {q,topic,month,order}=form.elements;
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065fـ]/g,'').replace(/ى/g,'ي').replace(/[’'–-]/g,' ');
 const cache=new Map(cards.map(c=>[c,norm(c.textContent+' '+c.dataset.search)]));
 function apply(save){
  const words=norm(q.value.trim()).split(/\s+/);
  let count=0;
  const sorted=cards.slice().sort((a,b)=>(order.value==='asc'?1:-1)*a.dataset.date.localeCompare(b.dataset.date));
  for(const c of sorted){
   c.hidden=!(c.dataset.date.startsWith(month.value)&&c.dataset.topic.includes(topic.value)&&words.every(w=>cache.get(c).includes(w)));
   if(!c.hidden)count++;
   grid.append(c);
  }
  document.querySelector('#news-count').textContent=count;
  document.querySelector('#news-empty').hidden=!!count;
  if(save){
   const url=new URL(location.href);
   for(const f of [topic,month,order]){if(f.value)url.searchParams.set(f.name,f.value);else url.searchParams.delete(f.name)}
   history.replaceState(null,'',url);
  }
 }
 const params=new URLSearchParams(location.search);
 for(const f of [topic,month,order])if([...f.options].some(o=>o.value===params.get(f.name)))f.value=params.get(f.name);
 form.addEventListener('input',()=>apply(true));
 form.addEventListener('submit',e=>{e.preventDefault();apply(true)});
 form.addEventListener('reset',()=>setTimeout(()=>apply(true),0));
 form.hidden=false;apply(false);
})();