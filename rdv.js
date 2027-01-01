(() => {
  const panel = document.querySelector('#appointment');
  const booking = panel?.querySelector('.wa-book');
  const format = panel?.querySelector('.fc-request select');
  const time = panel?.querySelector('.fc-request input');
  if (!booking || !format || !time) return;
  const url = new URL(booking.href);
  const email = panel.querySelector('.fc-mail');
  const copy = {
    fr:['Prendre rendez-vous','Proposez un créneau. Le cabinet vous confirmera sa disponibilité.','E-mail','Adresse et itinéraire'],
    en:['Book an appointment','Suggest a time. Our team will confirm availability.','Email','Address and directions'],
    ar:['طلب موعد','اقترحوا وقتًا مناسبًا وسنؤكد لكم إمكانية الموعد.','البريد الإلكتروني','العنوان والاتجاهات']
  }[document.documentElement.lang];
  if (copy && email) {
    panel.querySelector('#book-title').textContent = copy[0];
    const note = panel.querySelector('.topic + p');
    if (note) note.textContent = copy[1];
    const channels = document.createElement('div');
    channels.className = 'channels';
    booking.before(channels);
    for (const link of [booking,email]) {
      link.setAttribute('aria-label',link.textContent.trim());
      link.textContent = link === booking ? (document.documentElement.lang === 'ar' ? 'واتساب' : 'WhatsApp') : copy[2];
      channels.append(link);
    }
    const address = panel.querySelector('address');
    if (address) {
      const details = document.createElement('details');
      details.className = 'location';
      const summary = document.createElement('summary');
      summary.textContent = copy[3];
      address.before(details);
      details.append(summary,address,...panel.querySelectorAll('.show-map,.map-link'));
    }
  }
  const subject = email?.getAttribute('href');
  const intro = url.searchParams.get('text') || '';
  const request = {fr:'Je souhaite un rendez-vous', en:'I would like an appointment', ar:'أود طلب موعد'}[document.documentElement.lang];
  function update() {
    const lines = [intro, request + ' · ' + format.value];
    if (time.value.trim()) lines.push(time.parentElement.firstChild.textContent + ' · ' + time.value.trim());
    url.searchParams.set('text', lines.join('\n'));
    booking.href = url.href;
    if (email) email.href = subject + '&body=' + encodeURIComponent(lines.join('\r\n'));
  }
  format.addEventListener('change', update);
  time.addEventListener('input', update);
  booking.addEventListener('click', update);
  update();
})();
