(() => {
  const panel = document.querySelector('#appointment');
  const booking = panel?.querySelector('.wa-book');
  const format = panel?.querySelector('.fc-request select');
  const time = panel?.querySelector('.fc-request input');
  if (!booking || !format || !time) return;
  const url = new URL(booking.href);
  const email = panel.querySelector('.fc-mail');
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
