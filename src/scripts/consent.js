import { analyticsUrl } from "../lib/analytics-url";
import policy from "../config/consent-policy.json";
/* Consent controller: no analytics network requests until an explicit CMP decision. */
(() => {
  const measurementId = 'G-B12R6YDNES';
  const storageKey = 'usterka.consent.v1';
  const banner = document.getElementById('consent-banner');
  const dialog = document.getElementById('consent-dialog');
  const statisticsInput = document.getElementById('consent-statistics');
  const adsInput = document.getElementById('consent-ads-measurement');
  let record = null;
  const validRecord = item => item && item.version === policy.version && typeof item.statistics === 'boolean' && typeof item.adsMeasurement === 'boolean' && item.marketing === false && item.personalization === false && ['pending', 'confirmed'].includes(item.status) && typeof item.eventId === 'string' && typeof item.consentId === 'string' && Number.isFinite(item.expiresAt) && item.expiresAt > Date.now() && item.expiresAt <= Date.now() + policy.validDays * 86400000;
  const read = () => {
    try {
      const item = JSON.parse(localStorage.getItem(storageKey));
      return validRecord(item) ? item : null;
    } catch { return null; }
  };
  record = read();
  let statisticsStarted = false;
  let googleStarted = false;
  let adsStarted = false;
  let previous = { statistics: false, adsMeasurement: false };
  let expiryTimer;
  let reloading = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  if (!window.usterkaConsentDefaultsSet) {
    window.gtag('consent', 'default', { ...denied, functionality_storage: 'denied', personalization_storage: 'denied', security_storage: 'granted' });
    window.usterkaConsentDefaultsSet = true;
  }
  window.gtag('set', 'ads_data_redaction', true);
  window.gtag('set', 'url_passthrough', false);
  const state = () => {
    // Pending additions retain only previously confirmed, still-selected purposes.
    // The snapshot is bounded by its original expiry and survives reloads/tab sync.
    const confirmed = record?.status === 'confirmed' ? record : record?.confirmed;
    const valid = validRecord(record) && validRecord(confirmed) && confirmed.status === 'confirmed'
      && confirmed.consentId === record.consentId;
    return { statistics: !!(valid && record.statistics && confirmed.statistics), adsMeasurement: !!(valid && record.adsMeasurement && confirmed.adsMeasurement), personalization: false, marketing: false };
  };
  const script = (src, id) => {
    if (document.getElementById(id)) return;
    const element = document.createElement('script');
    element.id = id;
    element.src = src;
    element.async = true;
    document.head.appendChild(element);
  };
  const clearOptionalCookies = (statistics, ads) => {
    const parts = location.hostname.split('.');
    const domains = ['', ...parts.map((_, i) => parts.slice(i).join('.'))];
    for (const item of document.cookie.split(';')) {
      const name = item.trim().split('=')[0];
      if (!(statistics && /^(_ga($|_)|_gid$|_gat|_clck$|_clsk$)/.test(name)) && !(ads && /^(_gcl_|_gac_)/.test(name))) continue;
      for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ''}`;
    }
  };
  const update = () => {
    const consent = state();
    window[`ga-disable-${measurementId}`] = !consent.statistics;
    window.gtag('consent', 'update', {
      ...denied,
      analytics_storage: consent.statistics ? 'granted' : 'denied',
      ad_storage: consent.adsMeasurement ? 'granted' : 'denied',
      ad_user_data: consent.adsMeasurement ? 'granted' : 'denied',
      ad_personalization: 'denied',
    });
    window.dispatchEvent(new CustomEvent('usterka:consent'));
    const withdrawnStatistics = previous.statistics && !consent.statistics;
    const withdrawnAds = previous.adsMeasurement && !consent.adsMeasurement;
    clearTimeout(expiryTimer);
    const expiresAt = Math.min(record?.expiresAt ?? Infinity, record?.status === 'pending' && validRecord(record.confirmed) ? record.confirmed.expiresAt : Infinity);
    if (Number.isFinite(expiresAt) && expiresAt > Date.now()) expiryTimer = setTimeout(refresh, Math.min(expiresAt - Date.now(), 2147483647));
    if (withdrawnStatistics || withdrawnAds) {
      if (withdrawnStatistics) window.clarity?.('consentv2', { analytics_Storage: 'denied', ad_Storage: 'denied' });
      clearOptionalCookies(withdrawnStatistics, withdrawnAds);
      if (googleStarted && !reloading) { reloading = true; location.reload(); }
      return;
    }
    previous = consent;
    // Basic mode: no Google runtime before a confirmed grant for either purpose.
    if (!consent.statistics && !consent.adsMeasurement) return;
    if (!['usterka.net', 'www.usterka.net'].includes(location.hostname) ||
        new URL(location.href).searchParams.get('measurement_test') === '1') return;
    window.gtag('set', 'linker', {
      domains: consent.statistics && consent.adsMeasurement ? ['www.usterka.net', 'usterka.net', 'app2.usterka.net'] : [],
      accept_incoming: consent.statistics && consent.adsMeasurement,
    });
    // app2 loads its tag only after its own confirmed consent decision.
    if (!googleStarted) {
      googleStarted = true;
      window.gtag('js', new Date());
      script(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`, 'usterka-ga');
    }
    if (consent.adsMeasurement && !adsStarted) {
      adsStarted = true;
      window.gtag('config', 'AW-17689312654', {
        groups: 'usterka_ads',
        send_page_view: false,
        allow_ad_personalization_signals: false,
        page_location: analyticsUrl(location.href, true, true),
        page_referrer: analyticsUrl(document.referrer),
      });
    }
    if (statisticsStarted) {
      // A new ads grant must refresh the sanitized URL without another config/page_view.
      window.gtag('set', 'page_location', analyticsUrl(location.href, true, consent.adsMeasurement));
      return;
    }
    if (!consent.statistics) return; // Ads-only does not authorize GA4 or Clarity hits.
    statisticsStarted = true;
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: analyticsUrl(location.href, true, consent.adsMeasurement),
      page_referrer: analyticsUrl(document.referrer),
    });
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' });
    script('https://www.clarity.ms/tag/yzb8f2lnj0', 'usterka-clarity');
  };
  const status = message => document.querySelectorAll('[data-consent-status]').forEach(node => { node.textContent = message; });
  let retryTimer;
  let retryDelay = 2000;
  const inFlight = new Set();
  const cancelRetry = () => { clearTimeout(retryTimer); retryTimer = undefined; };
  const retryLater = () => {
    cancelRetry();
    retryTimer = setTimeout(() => { void submit(); }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 60000);
  };
  const persist = () => { try { localStorage.setItem(storageKey, JSON.stringify(record)); return true; } catch { try { localStorage.removeItem(storageKey); } catch {} return false; } };
  const open = () => {
    statisticsInput.checked = record?.statistics === true;
    adsInput.checked = record?.adsMeasurement === true;
    document.getElementById('consent-receipt-info').textContent = record?.consentId ? `Identyfikator decyzji: ${record.consentId}. Wersja informacji: ${policy.version}.` : `Wersja informacji: ${policy.version}.`;
    dialog.showModal();
  };
  const submit = async () => {
    const pending = record;
    if (!pending || pending.status !== 'pending' || inFlight.has(pending.eventId)) return;
    // A removal/new decision in another tab wins even before its storage event arrives.
    let persistedAtStart = false;
    try { persistedAtStart = localStorage.getItem(storageKey) !== null; } catch {}
    const isCurrent = () => {
      if (record?.eventId !== pending.eventId) return false;
      const stored = read();
      return stored ? stored.eventId === pending.eventId : !persistedAtStart;
    };
    inFlight.add(pending.eventId);
    try {
      const response = await fetch('/api/consent', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify({ consentId: pending.consentId, eventId: pending.eventId, version: policy.version, statistics: pending.statistics, adsMeasurement: pending.adsMeasurement, personalization: false, marketing: false, action: pending.action }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok || result.receiptId !== pending.eventId || result.version !== policy.version || result.statistics !== pending.statistics || result.adsMeasurement !== pending.adsMeasurement || result.personalization !== false || result.marketing !== false || !Number.isFinite(Date.parse(result.recordedAt))) throw new Error('receipt');
      if (!isCurrent()) return;
      const { confirmed: _prior, ...decision } = pending;
      record = { ...decision, status: 'confirmed', recordedAt: result.recordedAt };
      persist();
      cancelRetry();
      retryDelay = 2000;
      status('Ustawienia zapisane.');
      update();
    } catch {
      if (!isCurrent()) return;
      status('Wybór zapamiętany. Synchronizujemy go w tle. Nowe zgody pozostają nieaktywne do potwierdzenia zapisu; wcześniej potwierdzone i nadal wybrane zgody pozostają aktywne.');
      retryLater();
    } finally { inFlight.delete(pending.eventId); }
  };
  const choose = (statistics, adsMeasurement = false) => {
    const current = state();
    const withdrew = (current.statistics && !statistics) || (current.adsMeasurement && !adsMeasurement);
    const prior = record?.status === 'confirmed' ? record : record?.confirmed;
    // Mask the snapshot on every decision: withdrawing then reselecting a purpose
    // must never revive it without a new server acknowledgment. Never nest snapshots.
    const confirmed = validRecord(prior) && prior.status === 'confirmed' ? {
      consentId: prior.consentId, eventId: prior.eventId, version: prior.version,
      status: 'confirmed', recordedAt: prior.recordedAt, expiresAt: prior.expiresAt,
      statistics: current.statistics && statistics, adsMeasurement: current.adsMeasurement && adsMeasurement,
      marketing: false, personalization: false,
    } : undefined;
    record = { confirmed, consentId: record?.consentId || crypto.randomUUID(), eventId: crypto.randomUUID(), version: policy.version,
      statistics, adsMeasurement, personalization: false, marketing: false, action: withdrew ? 'withdraw' : statistics || adsMeasurement ? 'accept' : 'reject',
      status: 'pending', expiresAt: Date.now() + policy.validDays * 86400000 };
    persist();
    cancelRetry();
    retryDelay = 2000;
    banner.hidden = true;
    dialog.close();
    status('Wybór zapamiętany. Zapis w tle.');
    // A rejection is effective immediately. New pending grants never enable measurement; unchanged confirmed grants stay active.
    void submit();
    update();
  };
  window.usterkaConsent = { open, state };
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-cookie-settings]')) { open(); return; }
    const action = event.target.closest('[data-consent-action]')?.dataset.consentAction;
    if (action === 'open') open();
    if (action === 'close') dialog.close();
    if (action === 'accept') choose(true, true);
    if (action === 'reject') choose(false, false);
    if (action === 'save') choose(statisticsInput.checked, adsInput.checked);
  });
  const refresh = () => {
    record = read();
    banner.hidden = !!record;
    update();
    if (record?.status === 'pending') void submit();
  };
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    cancelRetry();
    record = read();
    banner.hidden = !!record;
    update();
    if (record?.status === 'pending') void submit();
  });
  window.addEventListener('online', () => { cancelRetry(); void submit(); });
  banner.hidden = !!record;
  update();
  if (record?.status === 'pending') void submit();
})();
