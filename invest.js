(() => {
  const panel = document.querySelector('#project-options');
  if (!panel) return;
  const actions = [...panel.querySelectorAll('button[data-case]')];
  const cards = [...panel.querySelectorAll('[data-project]')];
  function choose(key, reflect) {
    const chosen = actions.find(b => b.dataset.case === key) || actions[0];
    actions.forEach(b => b.setAttribute('aria-pressed',String(b===chosen)));
    cards.forEach(c => c.hidden = c.dataset.project !== chosen.dataset.case);
    document.querySelectorAll('.lang a').forEach(a => a.search = '?projet='+chosen.dataset.case);
    if(reflect){
      const url = new URL(location.href);
      url.searchParams.set('projet',chosen.dataset.case);
      history.replaceState(history.state,'',url);
    }
  }
  actions.forEach(b => b.addEventListener('click',()=>choose(b.dataset.case,true)));
  choose(new URLSearchParams(location.search).get('projet'),false);
  panel.querySelector('.project-picker').hidden=false;
  try {
    const locale=document.documentElement.lang;
    const fmt={weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'};
    const here=new Intl.DateTimeFormat(locale,fmt);
    const office=new Intl.DateTimeFormat(locale,{...fmt,timeZone:'Africa/Casablanca'});
    function clock(){
      const now=new Date();
      document.getElementById('office-time').textContent=office.format(now);
      document.getElementById('local-time').textContent=here.format(now);
      document.querySelector('.timezones').hidden=false;
    }
    clock();
    setInterval(clock,30000);
    document.addEventListener('visibilitychange',clock);
  } catch { /* The published office hours remain available without Intl. */ }
})();