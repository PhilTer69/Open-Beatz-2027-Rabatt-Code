(() => {
  const measurementId = 'G-1GSW1FLHVX';
  const storageKey = 'dosenbiergesicht-analytics-consent-v1';
  const consentLifetime = 180 * 24 * 60 * 60 * 1000;
  const banner = document.getElementById('analytics-consent');
  const settingsButton = document.getElementById('analytics-settings');
  let loaded = false;
  let returnFocus = false;

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && (saved.choice === 'granted' || saved.choice === 'denied')
          && saved.expires > Date.now() && saved.expires <= Date.now() + consentLifetime) {
        return saved.choice;
      }
    } catch {}
    return null;
  }

  function enableAnalytics() {
    if (loaded) return;
    loaded = true;
    window['ga-disable-' + measurementId] = false;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 60 * 60 * 24 * 180,
      cookie_update: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
  }

  function removeAnalyticsCookies() {
    const domains = location.hostname.split('.');
    document.cookie.split(';').forEach(cookie => {
      const name = cookie.split('=')[0].trim();
      if (name !== '_ga' && !name.startsWith('_ga_')) return;
      const expired = name + '=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie = expired;
      for (let i = 0; i < domains.length - 1; i++) {
        const domain = domains.slice(i).join('.');
        document.cookie = expired + '; domain=' + domain;
        document.cookie = expired + '; domain=.' + domain;
      }
    });
  }

  function chooseConsent(choice) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        choice, expires: Date.now() + consentLifetime
      }));
    } catch {}
    banner.hidden = true;
    if (returnFocus) settingsButton.focus();
    if (choice === 'granted') {
      enableAnalytics();
    } else {
      window['ga-disable-' + measurementId] = true;
      gtag('consent', 'update', { analytics_storage: 'denied' });
      removeAnalyticsCookies();
      // Unload an already running tag after withdrawal.
      if (loaded) location.reload();
    }
  }

  document.getElementById('analytics-accept').addEventListener('click', () => chooseConsent('granted'));
  document.getElementById('analytics-reject').addEventListener('click', () => chooseConsent('denied'));
  settingsButton.addEventListener('click', () => {
    returnFocus = true;
    banner.hidden = false;
    document.getElementById('analytics-reject').focus();
  });

  const consent = readConsent();
  if (consent === 'granted') enableAnalytics();
  else {
    removeAnalyticsCookies();
    banner.hidden = consent === 'denied';
  }
})();
