(() => {
  const section = document.querySelector('#avis');
  if (!section) return;
  const labels = {
    fr: ['Sélection d’avis Google 5 étoiles', 'Avis précédent', 'Avis suivant', '5 étoiles sur 5', 'Lire la suite', 'Réduire'],
    en: ['Selected 5-star Google reviews', 'Previous review', 'Next review', '5 out of 5 stars', 'Read more', 'Show less'],
    ar: ['مختارات من تقييمات Google بخمس نجوم', 'التقييم السابق', 'التقييم التالي', 'خمس نجوم من خمس', 'اقرأ المزيد', 'عرض أقل']
  }[document.documentElement.lang];
  function selectReviews(data) {
    const seen = new Set();
    return data.filter(r => {
      if (!r || r.rating !== 5 || typeof r.author !== 'string' || !r.author.trim() ||
          typeof r.text !== 'string' || !r.text.trim()) return false;
      const key = r.author.trim()+'\n'+r.text.trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  function el(tag, text, cls) {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    if (cls) item.className = cls;
    return item;
  }
  async function render() {
    const response = await fetch('avis-google.json', {cache:'no-cache'});
    if (!response.ok) return;
    const reviews = selectReviews(await response.json());
    if (!reviews.length) return;
    const row = el('div', '', 'reviews-row');
    row.id = 'google-reviews';
    row.tabIndex = 0;
    row.setAttribute('role','region');
    row.setAttribute('aria-label',labels[0]);
    const rtl = document.documentElement.dir === 'rtl';
    for (const review of reviews) {
      const card = el('article', '', 'review-card');
      const stars = el('span','★★★★★','review-stars');
      stars.setAttribute('role','img');
      stars.setAttribute('aria-label',labels[3]);
      const quote = el('blockquote',review.text.trim());
      quote.dir='auto';
      const author = el('strong', review.author.trim());
      author.dir='auto';
      card.append(stars,quote);
      if (review.text.length>260) {
        const more=el('button',labels[4],'line');
        let expanded=false;
        const update=()=>{
          quote.textContent=expanded ? review.text : Array.from(review.text).slice(0,240).join('').trimEnd()+'…';
          more.textContent=labels[expanded?5:4];
          more.setAttribute('aria-expanded',String(expanded));
        };
        more.onclick=()=>{ expanded=!expanded; update(); };
        update();
        card.append(more);
      }
      quote.lang='fr';
      const source = review.excerpt ? {fr:'Google · Extrait',en:'Google · Excerpt',ar:'Google · مقتطف'}[document.documentElement.lang] : 'Google';
      card.append(author,el('small',source));
      row.append(card);
    }
    const nav = el('div','','review-nav');
    const prev = el('button',rtl?'→':'←');
    const next = el('button',rtl?'←':'→');
    [prev,next].forEach((button,i)=>{
      button.setAttribute('aria-controls',row.id);
      button.setAttribute('aria-label',labels[i+1]);
      button.onclick=()=>row.scrollBy({left:(rtl?-1:1)*(i?1:-1)*(row.firstElementChild.offsetWidth+20),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
    nav.append(prev,next);
    const wrap=section.querySelector('.wrap');
    section.querySelector('h2').textContent=labels[0];
    wrap.append(row,nav);
    function sync(){
      const max=row.scrollWidth-row.clientWidth;
      nav.hidden=max<2;
      prev.disabled=Math.abs(row.scrollLeft)<2;
      next.disabled=Math.abs(row.scrollLeft)>=max-2;
    }
    row.addEventListener('scroll',sync,{passive:true});
    window.addEventListener('resize',sync);
    sync();
  }
  render().catch(()=>{ /* Keep the direct Google listing available if offline. */ });
})();