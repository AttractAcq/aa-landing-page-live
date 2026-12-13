(() => {
  const form = document.getElementById('consultForm');
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  const fallback = form.querySelector('.fallback');
  const endpoint = 'https://runtime.attractacq.com/public/aa-enquiry';
  const inbox = 'mailto:alex@attractacq.com';
  let ready = false, busy = false;
  function label(text) { button.firstChild.textContent = text + ' '; }
  function draft(data) {
    const subject = 'Acquisition conversation — ' + (data.business || data.name);
    const body = ['Hello Attract Acquisition,', '', 'Name: ' + data.name, 'Email: ' + data.email,
      'Business / website: ' + (data.business || 'Not provided'), '',data.challenge].join('\n');
    return inbox + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function showFallback() {
    ready = false;
    label('Prepare email enquiry');
    status.textContent = 'Direct sending is unavailable. Review and send your enquiry in your email app.';
    fallback.hidden = false;
  }
  async function check() {
    try {
      const res = await fetch(endpoint, {signal:AbortSignal.timeout(4500),credentials:'omit'});
      if (!res.ok || (await res.json()).ready !== true) throw Error();
      ready = true;
    } catch { showFallback(); }
  }
  const checking = check();
  form.addEventListener('input', () => {
    if (ready && !busy) { status.textContent = ''; fallback.hidden = true; }
    fallback.querySelector('a').href = inbox;
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    const data = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    if (!data.name || !data.challenge) {
      status.textContent = 'Please enter your name and what you want to improve.';
      form.elements.namedItem(data.name ? 'challenge' : 'name').focus();
      return;
    }
    busy = true;
    button.disabled = true;
    const wasChecking = !ready && fallback.hidden;
    await checking;
    const link = draft(data);
    fallback.querySelector('a').href = link;
    if (!ready) {
      busy = false;
      button.disabled = false;
      if (!wasChecking) location.href = link;
      return;
    }
    label('Sending…');
    status.textContent = '';
    fallback.hidden = true;
    const inputs = [...form.querySelectorAll('input,textarea')];
    inputs.forEach(el => el.readOnly = true);
    try {
      const res = await fetch(endpoint, {method:'POST',headers:{'Content-Type':'application/json'},
        credentials:'omit',signal:AbortSignal.timeout(15000),body:JSON.stringify(data)});
      if (res.status === 429) {
        status.textContent = 'Too many attempts. Please try again later or use email.';
        fallback.hidden = false;
        return;
      }
      if (!res.ok || (await res.json()).sent !== true) throw Error();
      form.reset();
      status.textContent = 'Thank you. Your enquiry has been sent. We’ll reply by email.';
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Your details are still here. Try again or use email.';
      fallback.hidden = false;
    } finally {
      inputs.forEach(el => el.readOnly = false);
      button.disabled = false;
      busy = false;
      label('Send my enquiry');
    }
  });
})();
