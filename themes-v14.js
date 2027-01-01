// The select remains the source of truth for filters and deep links.
(() => {
  const form=document.querySelector('.news-filter');
  const topic=form?.elements.topic;
  if (!topic) return;
  const group=document.createElement('div');
  group.className='v14-topics';
  group.setAttribute('role','group');
  group.setAttribute('aria-label', topic.labels[0].firstChild.textContent.trim());
  const tabs=Array.from(topic.options, option=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=option.textContent;
    button.addEventListener('click',()=>{
      topic.value=option.value;
      topic.dispatchEvent(new Event('input',{bubbles:true}));
    });
    group.append(button);
    return button;
  });
  const sync=()=>tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===topic.selectedIndex)));
  form.append(group);
  form.classList.add('v14-enhanced');
  form.addEventListener('input',sync);
  form.addEventListener('reset',()=>setTimeout(sync,0));
  window.addEventListener('pageshow',sync);
  document.addEventListener('DOMContentLoaded',sync,{once:true});
  sync();
})();
