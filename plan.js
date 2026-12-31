// Local street plan. Request only tiles intersecting the visible frame.
(()=>{
 const box=document.getElementById('plan');
 if(!box)return;
 const frame=box.querySelector('iframe'), view=box.querySelector('.street'), tiles=view.querySelector('.tiles'),toggle=box.querySelector('button');
 const lat=31.513796*Math.PI/180,lon=-9.758901,z=16,size=256*2**z;
 const x=Math.round((lon+180)/360*size), y=Math.round((1-Math.asinh(Math.tan(lat))/Math.PI)/2*size);
 let active=false, failed=false;
 function google(){
   view.hidden=true;frame.hidden=false;
   if(!frame.hasAttribute('src')) frame.src=frame.dataset.url;
   toggle.textContent=toggle.dataset.local;
 }
 function local(){
   view.hidden=false;frame.hidden=true;
   toggle.textContent=toggle.dataset.google;
   draw();
 }
 function draw(){
   if(!active||failed||view.hidden)return;
   const w=view.clientWidth,h=view.clientHeight;
   if(!w||!h)return;
   const left=x-Math.floor(w/2),top=y-Math.floor(h/2),keep=new Set();
   for(let i=Math.floor(left/256);i*256<left+w;i++){
    for(let j=Math.floor(top/256);j*256<top+h;j++){
     const id='t'+i+'-'+j;
     let img=tiles.querySelector('#'+id);
     if(!img){
       img=new Image(256,256);img.alt='';img.id=id;
       img.onerror=()=>{if(!img.isConnected||failed)return;failed=true;toggle.hidden=true;google()};
       tiles.append(img);
       img.src='https://tile.openstreetmap.org/'+z+'/'+i+'/'+j+'.png';
     }
     keep.add(img);img.style.left=(i*256-left)+'px';img.style.top=(j*256-top)+'px';
    }
   }
   for(const img of [...tiles.children])if(!keep.has(img))img.remove();
 }
 toggle.onclick=()=>{if(view.hidden)local();else google()};
 if(!window.IntersectionObserver||!window.ResizeObserver){google();return} const observer=new IntersectionObserver(entries=>{
   active=entries[0].isIntersecting;
   if(active)draw();
 });
 new ResizeObserver(draw).observe(box);observer.observe(box);
 toggle.hidden=false;local();
})();