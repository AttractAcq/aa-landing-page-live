(() => {
  const byId = id => document.getElementById(id);
  const lines = [
    [byId('direction').textContent, byId('line').textContent],
    ['Upbeat · Fitness', '“First class tomorrow? Here’s what to bring and who to look for at the door.”'],
    ['Warm · Coffee', '“Before we open the doors each morning, we make one cup just for us.”']
  ];
  let i = 0;
  byId('next').onclick = () => {
    i = (i + 1) % lines.length;
    byId('count').textContent = '0' + (i + 1) + ' — 03';
    [byId('direction').textContent, byId('line').textContent] = lines[i];
  };
  const form = byId('castingForm');
  const button = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  const fallback = byId('fallback');
  form.addEventListener('input', e => e.target.setCustomValidity(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const f = Object.fromEntries([...new FormData(form)].map(([k,v]) => [k,v.trim()]));
    for (const key of ['name','email','city','languages','availability','bio']) {
      if (!f[key] || (key === 'email' && !/^[^\s@<>,;:]+@[^\s@<>,;:]+\.[^\s@<>,;:]+$/.test(f.email))) {
        byId(key).setCustomValidity(key === 'email' ? 'Enter a valid email address.' : 'Please complete this field.');
        form.reportValidity();
        return;
      }
    }
    const payload = {
      name:f.name, email:f.email, website_confirm:f.website_confirm,
      business:'Avatar Partnership — ' + f.name,
      challenge:[
        'AVATAR PARTNERSHIP APPLICATION',
        'Location: ' + f.city,
        'Languages: ' + f.languages,
        'Availability: ' + f.availability,
        'Social / reel: ' + (f.portfolio || 'Not supplied'),
        '18+ confirmed and permission given for 12 months of casting consideration: ' + new Date().toISOString(),
        '', f.bio
      ].join('\n')
    };
    const fields = [...form.elements];
    fields.forEach(field => field.disabled = true);
    status.textContent = 'Sending your application…';
    fallback.hidden = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 16000);
    try {
      const response = await fetch('https://runtime.attractacq.com/public/aa-enquiry', {
        method:'POST', credentials:'omit', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload), signal:controller.signal
      });
      if (response.status === 429) {
        status.textContent = 'Too many attempts. Please wait before trying again.';
      } else if (response.ok && (await response.json()).sent === true) {
        form.reset();
        button.hidden = true;
        status.textContent = 'Application sent. We’ll email you if a brand brief matches your profile.';
        status.focus();
        return;
      } else throw new Error('Delivery unconfirmed');
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Please check your connection before retrying.';
    } finally {
      clearTimeout(timer);
      if (!button.hidden) {
        fields.forEach(field => field.disabled = false);
        fallback.hidden = false;
        status.focus();
      }
    }
  });
  button.disabled = false;
})();
