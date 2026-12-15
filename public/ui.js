// Shared helpers: language, icons, money, dates, the top bar and the API.
(function () {
  const STR = {
    brand: { en: 'Dhafra Share', ar: 'حصة الظفرة' },
    langSwitch: { en: 'العربية', ar: 'English' },
    aed: { en: 'AED', ar: 'درهم' },
    estimate: { en: 'estimate', ar: 'تقديري' },
    test: { en: 'Test', ar: 'تجربة' },
    wrong: { en: 'Something went wrong. Please try again.', ar: 'حدث خطأ. حاول مرة أخرى.' },
    notFound: { en: 'This link is not valid.', ar: 'هذا الرابط غير صالح.' },
  };
  const lang = () => document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const add = (dict) => Object.assign(STR, dict);
  const t = (key, vars) => {
    const s = STR[key] ? STR[key][lang()] || STR[key].en : key;
    return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? '' : vars[k])) : s;
  };
  const pick = (obj) => (obj && typeof obj === 'object' ? obj[lang()] || obj.en : obj);

  function setLang(l) {
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('ds-lang', l); } catch {}
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('[data-tp]').forEach((el) => { el.placeholder = t(el.dataset.tp); });
    document.dispatchEvent(new CustomEvent('lang'));
  }
  function initLang() {
    let l = 'en';
    try { l = localStorage.getItem('ds-lang') || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en'); } catch {}
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') l = q;
    setLang(l);
  }

  const ICON = {
    mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V10"/><path d="M12 10c-1.5-3-4.5-4.5-8-4 2 1 3.5 2.5 4 5"/><path d="M12 10c1.5-3 4.5-4.5 8-4-2 1-3.5 2.5-4 5"/><path d="M12 10c-.5-3 .5-5.5 3-7"/><path d="M12 10c.5-3-.5-5.5-3-7"/><path d="M8 21h8"/></svg>',
    dates: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M19 13c-5 0-8 6-8 13s3 13 8 13 8-6 8-13-3-13-8-13z"/><path d="M19 13c0-3 1-5 3-6"/><path d="M31 17c-4 0-6.5 5-6.5 11s2.5 11 6.5 11 6.5-5 6.5-11-2.5-11-6.5-11z"/><path d="M16 22c-.6 2-.8 4-.6 6"/></svg>',
    sweets: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M8 26h32c0 7-7 12-16 12S8 33 8 26z"/><circle cx="18" cy="21" r="4.5"/><circle cx="28" cy="20" r="4.5"/><circle cx="23" cy="14" r="4"/><path d="M14 38h20"/></svg>',
    bukhoor: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 24h20l-3 8H17z"/><path d="M20 32l-2 8h12l-2-8"/><path d="M16 40h16"/><path d="M21 20c-2-2.5 2-4 0-7"/><path d="M27 20c-2-2.5 2-4 0-7"/></svg>',
    spices: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 28h34c-1 6-8 10-17 10S8 34 7 28z"/><path d="M13 28c2-6 6-9 11-9s9 3 11 9"/><path d="M30 12l8-6"/><circle cx="20" cy="24" r=".8"/><circle cx="26" cy="23" r=".8"/><circle cx="23" cy="26" r=".8"/></svg>',
    craft: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="11" width="30" height="26" rx="2"/><path d="M9 18h30M9 30h30"/><path d="M14 24l4-4 4 4-4 4zM26 24l4-4 4 4-4 4z"/></svg>',
    other: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="19" width="30" height="19" rx="2"/><path d="M7 13h34v6H7zM24 13v25"/><path d="M24 13c-3-5-9-5-9-1s6 1 9 1zM24 13c3-5 9-5 9-1s-6 1-9 1z"/></svg>',
    tick: '<svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>',
    visitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/></svg>',
    maker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16"/><path d="M6 20V10l6-5 6 5v10"/><path d="M10 20v-5h4v5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></svg>',
  };

  const num = (n) => Number(n || 0).toLocaleString(lang() === 'ar' ? 'ar-AE' : 'en-AE');
  const money = (n) => (lang() === 'ar' ? `${num(n)} ${t('aed')}` : `${t('aed')} ${num(n)}`);
  const date = (iso, opts) => new Date(iso + 'T12:00:00+04:00').toLocaleDateString(lang() === 'ar' ? 'ar-AE' : 'en-GB', opts || { day: 'numeric', month: 'long' });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const qs = (k) => new URLSearchParams(location.search).get(k);

  async function api(path, body, method) {
    const res = await fetch(path, body ? { method: method || 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
    let data = {};
    try { data = await res.json(); } catch {}
    return { ok: res.ok, status: res.status, data };
  }

  function bar(home) {
    const el = document.createElement('header');
    el.className = 'bar';
    el.innerHTML = `<a class="brand" href="${home || '/'}">${ICON.mark}<span data-t="brand">${t('brand')}</span></a><button class="lang" type="button" data-t="langSwitch">${t('langSwitch')}</button>`;
    el.querySelector('.lang').addEventListener('click', () => setLang(lang() === 'ar' ? 'en' : 'ar'));
    document.body.prepend(el);
  }

  // Re-run the step's fade each time it is shown.
  function show(el) { el.classList.remove('hidden', 'enter'); void el.offsetWidth; el.classList.add('enter'); window.scrollTo({ top: 0 }); }

  window.DS = { t, add, pick, lang, setLang, initLang, ICON, num, money, date, esc, $, qs, api, bar, show };
})();
