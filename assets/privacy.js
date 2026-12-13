(() => {
  const key = 'aa-analytics-v1';
  const id = 'G-TRG891XSW6';
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value?.until > Date.now() && typeof value.allow === 'boolean') return value.allow;
    } catch {}
    return null;
  };
  function clearAnalytics() {
    window['ga-disable-' + id] = true;
    for (const name of ['_ga', '_ga_TRG891XSW6']) {
      for (const scope of ['', '; Domain=attractacq.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + scope;
      }
    }
  }
  let active = false;
  function enable() {
    if (active) return;
    active = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      cookie_expires: 15552000, cookie_update: false,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      send_page_view: false
    });
    window.gtag('event', 'page_view', {page_location: location.origin + location.pathname});
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  const panel = document.createElement('aside');
  panel.id = 'aa-choice';
  panel.setAttribute('aria-label', 'Cookie choices');
  panel.innerHTML = '<p>May we use Google Analytics to understand which pages people visit? The site works either way. <a href="/cookie-policy/">Cookie Policy</a></p><div><button type="button">Decline</button><button type="button">Allow analytics</button></div>';
  const controls = panel.querySelectorAll('button');
  let opener;
  function sync() {
    const choice = read();
    panel.hidden = choice !== null;
    if (choice) enable();
    else {
      clearAnalytics();
      if (active) location.reload();
    }
  }
  sync();
  document.body.append(panel);
  controls.forEach((button, i) => button.onclick = () => {
    const allow = i === 1;
    try { localStorage.setItem(key, JSON.stringify({allow, until: Date.now()+15552000000})); } catch {}
    panel.hidden = true;
    opener?.focus();
    if (allow) enable();
    else {
      clearAnalytics();
      if (active) location.reload();
    }
  });
  document.querySelectorAll('[data-aa-settings]').forEach(button => {
    button.hidden = false;
    button.onclick = () => {
      opener = button;
      panel.hidden = false;
      controls[active ? 1 : 0].focus();
    };
  });
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
})();
