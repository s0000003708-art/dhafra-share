// Dhafra Share v2 shared helpers: language, icons, formatting, API, nav, bag, tracking,
// sheets, toasts and the HTML builders every page reuses. Exposed as window.DS.
(function () {
  // ---------- language ----------
  const STR = {
    brand: { en: 'Dhafra Share', ar: 'حصة الظفرة' },
    langSwitch: { en: 'العربية', ar: 'English' },
    shop: { en: 'Shop', ar: 'المتجر' },
    makers: { en: 'Makers', ar: 'المتاجر' },
    howItWorks: { en: 'How it works', ar: 'كيف يعمل' },
    sell: { en: 'Sell here', ar: 'البيع هنا' },
    myOrders: { en: 'My orders', ar: 'طلباتي' },
    bag: { en: 'Bag', ar: 'السلة' },
    aed: { en: 'AED', ar: 'درهم' },
    estimate: { en: 'estimate', ar: 'تقديري' },
    test: { en: 'Test', ar: 'تجربة' },
    verified: { en: 'Met in person at their stall', ar: 'تم التحقق في الكشك' },
    wrong: { en: 'Something went wrong. Please try again.', ar: 'حدث خطأ. حاول مرة أخرى.' },
    busy: { en: 'Someone saved at the same moment. Please try again.', ar: 'حفظ شخص آخر في اللحظة نفسها. حاول مرة أخرى.' },
    notFound: { en: 'This link is not valid.', ar: 'هذا الرابط غير صالح.' },
    added: { en: 'Added to your bag', ar: 'أضيف إلى سلتك' },
    viewBag: { en: 'View bag', ar: 'عرض السلة' },
    close: { en: 'Close', ar: 'إغلاق' },
    readyNow: { en: 'Ready now', ar: 'جاهز الآن' },
    leftN: { en: '{n} left', ar: 'متبقٍ {n}' },
    madeToOrder: { en: 'Made to order', ar: 'يُصنع حسب الطلب' },
    readyIn: { en: { one: 'Ready in 1 day', other: 'Ready in {n} days' }, ar: { one: 'جاهز خلال يوم', two: 'جاهز خلال يومين', few: 'جاهز خلال {n} أيام', other: 'جاهز خلال {n} يوماً' } },
    inSeason: { en: 'In season', ar: 'في موسمه' },
    outSeason: { en: 'Back in {m}', ar: 'يعود في {m}' },
    soldOut: { en: 'Sold out', ar: 'نفدت الكمية' },
    paused: { en: 'Paused', ar: 'متوقف' },
    forOccasions: { en: 'Occasions', ar: 'للمناسبات' },
    per: { en: 'per {u}', ar: 'لكل {u}' },
    reviewsN: { en: { one: '1 review', other: '{n} reviews' }, ar: { zero: 'لا تقييمات', one: 'تقييم واحد', two: 'تقييمان', few: '{n} تقييمات', other: '{n} تقييماً' } },
    reviewN1: { en: '1 review', ar: 'تقييم واحد' },
    footNote: { en: 'Dhafra Share is a pilot for the Tatweer Hackathon, Track 2: Community. Makers marked “Test” are samples. The app never holds money.', ar: 'حصة الظفرة تجربة لهاكاثون تطوير، المسار الثاني: المجتمع. المتاجر المعلّمة «تجربة» نماذج. التطبيق لا يحتفظ بالمال أبداً.' },
    footCount: { en: 'The live count', ar: 'العدّاد المباشر' },
    footPolicies: { en: 'Policies', ar: 'السياسات' },
    justNow: { en: 'just now', ar: 'الآن' },
    minAgo: { en: '{n} min ago', ar: 'قبل {n} د' },
    hAgo: { en: '{n} h ago', ar: 'قبل {n} س' },
    photoComing: { en: 'Photo coming', ar: 'الصورة قريباً' },
    stockN: { en: 'Photo for illustration', ar: 'صورة للتوضيح' },
    fromTown: { en: 'From {town}', ar: 'من {town}' },
    sample: { en: 'Sample', ar: 'نموذج' },
    kd_dates: { en: 'Dates', ar: 'تمور' },
    kd_sweets: { en: 'Sweets', ar: 'حلويات' },
    kd_bukhoor: { en: 'Bukhoor & oud', ar: 'بخور وعود' },
    kd_spices: { en: 'Spices & food', ar: 'بهارات وأطعمة' },
    kd_craft: { en: 'Crafts', ar: 'حِرف' },
    kd_honey: { en: 'Honey & dairy', ar: 'عسل وألبان' },
    kd_other: { en: 'Other goods', ar: 'منتجات أخرى' },
    // page titles (<title data-t="...">); shop, product, join, studio, report and policy pages set their own
    ti_home: { en: 'Dhafra Share · Made in Al Dhafra', ar: 'حصة الظفرة · صُنع في الظفرة' },
    ti_about: { en: 'Dhafra Share · How it works', ar: 'حصة الظفرة · كيف يعمل' },
    ti_bag: { en: 'Your bag · Dhafra Share', ar: 'سلتك · حصة الظفرة' },
    ti_card: { en: 'Dhafra Share · Stall card', ar: 'حصة الظفرة · بطاقة الكشك' },
    ti_count: { en: 'Dhafra Share · The live count', ar: 'حصة الظفرة · العدّاد المباشر' },
    ti_me: { en: 'My orders · Dhafra Share', ar: 'طلباتي · حصة الظفرة' },
    ti_ops: { en: 'Dhafra Share · Operator', ar: 'حصة الظفرة · المشغّل' },
    ti_order: { en: 'Your order · Dhafra Share', ar: 'طلبك · حصة الظفرة' },
    ti_reserve: { en: 'Reserve your share · Dhafra Share', ar: 'احجز حصتك · حصة الظفرة' },
    ti_thread: { en: 'Your question · Dhafra Share', ar: 'سؤالك · حصة الظفرة' },
    ti_404: { en: 'Dhafra Share · Page not found', ar: 'حصة الظفرة · الصفحة غير موجودة' },
  };
  const lang = () => (document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const add = (dict) => Object.assign(STR, dict);
  // A string may hold plural forms: { one, two, few, many, other, zero } chosen by Intl.PluralRules.
  // Arabic: 0 zero, 1 one, 2 two, 3-10 few, 11-99 many, 100+ other. A missing form falls back to "other".
  const rules = {};
  const form = (n) => { const l = lang(); try { return (rules[l] = rules[l] || new Intl.PluralRules(l)).select(Number(n) || 0); } catch { return Number(n) === 1 ? 'one' : 'other'; } };
  const fill = (s, vars) => (vars ? String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? '' : vars[k])) : s);
  const raw = (key) => (STR[key] ? STR[key][lang()] || STR[key].en : key);
  const t = (key, vars) => { const s = raw(key); return fill(s && typeof s === 'object' ? s.other : s, vars); };
  // t with a count: picks the plural form for n and fills {n} with the formatted number
  const tn = (key, n, vars) => { const s = raw(key); const f = s && typeof s === 'object' ? (s[form(n)] ?? s.other) : s; return fill(f, { n: num(n), ...(vars || {}) }); };
  const pick = (o) => (o && typeof o === 'object' ? o[lang()] || o.en : o);
  function applyText(root) {
    (root || document).querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    (root || document).querySelectorAll('[data-tp]').forEach((el) => { el.placeholder = t(el.dataset.tp); });
  }
  function setLang(l) {
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('ds-lang', l); } catch {}
    applyText();
    document.dispatchEvent(new CustomEvent('lang'));
  }
  function initLang() {
    let l = 'en';
    try { l = localStorage.getItem('ds-lang') || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en'); } catch {}
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') l = q;
    setLang(l);
  }

  // ---------- icons (original line drawings) ----------
  const S = (d, vb = 24, sw = 1.6) => `<svg viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    mark: S('<path d="M12 21V10"/><path d="M12 10c-1.5-3-4.5-4.5-8-4 2 1 3.5 2.5 4 5"/><path d="M12 10c1.5-3 4.5-4.5 8-4-2 1-3.5 2.5-4 5"/><path d="M12 10c-.5-3 .5-5.5 3-7"/><path d="M12 10c.5-3-.5-5.5-3-7"/><path d="M8 21h8"/>'),
    bag: S('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    search: S('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    user: S('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>'),
    x: S('<path d="M6 6l12 12M18 6L6 18"/>'),
    back: S('<path d="M15 5l-7 7 7 7"/>'),
    next: S('<path d="M9 5l7 7-7 7"/>'),
    tick: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 24, 2.4),
    seal: S('<path d="M12 2.8l2.3 1.7 2.8-.2.9 2.7 2.3 1.6-.9 2.7.9 2.7-2.3 1.6-.9 2.7-2.8-.2L12 21.2l-2.3-1.7-2.8.2-.9-2.7-2.3-1.6.9-2.7-.9-2.7 2.3-1.6.9-2.7 2.8.2z" fill="currentColor" stroke="none"/><path d="M8.6 12.2l2.3 2.3 4.6-4.8" stroke="#fff" stroke-width="2"/>'),
    chat: S('<path d="M4 5h16v11H9l-5 4z"/>'),
    heart: S('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    star: S('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="currentColor" stroke="none"/>'),
    pin: S('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'),
    truck: S('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'),
    calendar: S('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
    box: S('<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>'),
    chart: S('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    eye: S('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    qr: S('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>'),
    camera: S('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    plus: S('<path d="M12 5v14M5 12h14"/>'),
    share: S('<path d="M12 4v11M7 9l5-5 5 5"/><path d="M5 14v5h14v-5"/>'),
    wa: S('<path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.5z"/><path d="M9.2 9.2c.3 2.4 2.2 4.4 4.6 4.8l1-1.2 1.8.8-.3 1.5c-3.6.4-7-2.9-6.7-6.6l1.5-.3.8 1.8z" fill="currentColor" stroke="none"/>'),
    // goods
    dates: S('<path d="M19 13c-5 0-8 6-8 13s3 13 8 13 8-6 8-13-3-13-8-13z"/><path d="M19 13c0-3 1-5 3-6"/><path d="M31 17c-4 0-6.5 5-6.5 11s2.5 11 6.5 11 6.5-5 6.5-11-2.5-11-6.5-11z"/><path d="M16 22c-.6 2-.8 4-.6 6"/>', 48),
    sweets: S('<path d="M8 26h32c0 7-7 12-16 12S8 33 8 26z"/><circle cx="18" cy="21" r="4.5"/><circle cx="28" cy="20" r="4.5"/><circle cx="23" cy="14" r="4"/><path d="M14 38h20"/>', 48),
    bukhoor: S('<path d="M14 24h20l-3 8H17z"/><path d="M20 32l-2 8h12l-2-8"/><path d="M16 40h16"/><path d="M21 20c-2-2.5 2-4 0-7"/><path d="M27 20c-2-2.5 2-4 0-7"/>', 48),
    spices: S('<path d="M7 28h34c-1 6-8 10-17 10S8 34 7 28z"/><path d="M13 28c2-6 6-9 11-9s9 3 11 9"/><path d="M30 12l8-6"/><circle cx="20" cy="24" r=".8"/><circle cx="26" cy="23" r=".8"/><circle cx="23" cy="26" r=".8"/>', 48),
    craft: S('<rect x="9" y="11" width="30" height="26" rx="2"/><path d="M9 18h30M9 30h30"/><path d="M14 24l4-4 4 4-4 4zM26 24l4-4 4 4-4 4z"/>', 48),
    honey: S('<path d="M15 16h18v20a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z"/><path d="M13 12h22v4H13z"/><path d="M20 26l4-2.3 4 2.3v4.6L24 33l-4-2.4z"/>', 48),
    other: S('<rect x="9" y="19" width="30" height="19" rx="2"/><path d="M7 13h34v6H7zM24 13v25"/><path d="M24 13c-3-5-9-5-9-1s6 1 9 1zM24 13c3-5 9-5 9-1s-6 1-9 1z"/>', 48),
  };

  // ---------- formatting ----------
  const locale = () => (lang() === 'ar' ? 'ar-AE' : 'en-AE');
  const num = (n) => Number(n || 0).toLocaleString(locale());
  const money = (n) => (lang() === 'ar' ? `${num(n)} ${t('aed')}` : `${t('aed')} ${num(n)}`);
  const date = (iso, opts) => new Date(String(iso).length === 10 ? iso + 'T12:00:00+04:00' : iso).toLocaleDateString(lang() === 'ar' ? 'ar-AE' : 'en-GB', opts || { day: 'numeric', month: 'long' });
  const monthName = (m) => new Date(Date.UTC(2027, m - 1, 15)).toLocaleDateString(lang() === 'ar' ? 'ar-AE' : 'en-GB', { month: 'long' });
  const ago = (ms) => {
    const s = (Date.now() - ms) / 1000;
    if (s < 60) return t('justNow');
    if (s < 3600) return t('minAgo', { n: num(Math.floor(s / 60)) });
    if (s < 86400) return t('hAgo', { n: num(Math.floor(s / 3600)) });
    return date(new Date(ms).toISOString(), { day: 'numeric', month: 'short' });
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
  const qs = (k) => new URLSearchParams(location.search).get(k);
  const initial = (name) => esc(String(name || '?').trim().charAt(0).toUpperCase());
  // Arabic-Indic and Persian digits to 0-9 (mirrors server.js asciiDigits)
  const digits = (v) => String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) - 0x6f0));
  // a WhatsApp number as 971501234567, or '' (mirrors server.js normaliseNumber)
  function phone(raw) {
    const s = digits(raw).trim();
    const intl = /^(\+|00)/.test(s);
    let d = s.replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('9710')) d = '971' + d.slice(4);
    if (d.startsWith('05') && d.length === 10 && !intl) d = '971' + d.slice(1);
    else if (d.startsWith('5') && d.length === 9 && !intl) d = '971' + d;
    if (d.startsWith('971') || !intl) return /^9715\d{8}$/.test(d) ? d : '';
    return d.length >= 10 && d.length <= 15 ? d : '';
  }
  // shown back to the person so they can check it: +971 50 123 4567
  const phoneShow = (d) => (/^9715\d{8}$/.test(d) ? `+971 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : d ? '+' + d : '');
  const waLink = (number, text) => `https://wa.me/${encodeURIComponent(number || '')}${text ? '?text=' + encodeURIComponent(text) : ''}`;

  async function api(path, body, method) {
    let res;
    try { res = await fetch(path, body ? { method: method || 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}); }
    catch { return { ok: false, status: 0, data: { error: 'network' } }; }
    let data = {};
    try { data = await res.json(); } catch {}
    return { ok: res.ok, status: res.status, data };
  }
  const errText = (r, map) => (r.data && map && map[r.data.error] ? t(map[r.data.error]) : r.data && r.data.error === 'busy' ? t('busy') : t('wrong'));

  // ---------- local memory on this device (no account needed) ----------
  const LS = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const bag = {
    items: () => LS.get('ds-bag', []),
    count: () => bag.items().reduce((s, i) => s + i.qty, 0),
    set(items) { LS.set('ds-bag', items); document.dispatchEvent(new CustomEvent('bag')); },
    add(product, qty) {
      const items = bag.items();
      const it = items.find((i) => i.product === product);
      if (it) it.qty = Math.min(99, it.qty + qty); else items.push({ product, qty });
      bag.set(items);
    },
    qty(product, qty) { bag.set(bag.items().map((i) => (i.product === product ? { ...i, qty } : i)).filter((i) => i.qty > 0)); },
    clear() { bag.set([]); },
  };
  const mine = {
    list: () => LS.get('ds-mine', []),
    add(entry) { const l = mine.list().filter((x) => x.t !== entry.t); l.unshift({ ...entry, at: Date.now() }); LS.set('ds-mine', l.slice(0, 50)); },
    remove(t) { LS.set('ds-mine', mine.list().filter((x) => x.t !== t)); },
  };
  const vid = () => { let v = LS.get('ds-vid', null); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); LS.set('ds-vid', v); } return v; };
  const src = () => { const s = qs('src'); if (s) sessionStorage.setItem('ds-src', s); return sessionStorage.getItem('ds-src') || 'link'; };
  function track(type, maker, product, from) {
    const body = JSON.stringify({ type, maker, product, vid: vid(), src: from || src() });
    try { if (navigator.sendBeacon) return navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' })); } catch {}
    fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  }

  // ---------- nav and footer ----------
  function nav(active) {
    const el = document.createElement('header');
    el.className = 'nav';
    el.innerHTML = `<div class="in">
      <a class="brand" href="/">${ICON.mark}<span data-t="brand">${t('brand')}</span></a>
      <a class="link opt ${active === 'shop' ? 'on' : ''}" href="/#catalog" data-t="shop">${t('shop')}</a>
      <a class="link opt ${active === 'about' ? 'on' : ''}" href="/about" data-t="howItWorks">${t('howItWorks')}</a>
      <a class="link opt ${active === 'join' ? 'on' : ''}" href="/join" data-t="sell">${t('sell')}</a>
      <a class="iconbtn" href="/me" aria-label="${esc(t('myOrders'))}">${ICON.user}</a>
      <a class="iconbtn" href="/bag" id="navBag" aria-label="${esc(t('bag'))}">${ICON.bag}<span class="badge hidden" id="navBagN"></span></a>
      <button class="lang" type="button" data-t="langSwitch">${t('langSwitch')}</button>
    </div>`;
    el.querySelector('.lang').addEventListener('click', () => setLang(lang() === 'ar' ? 'en' : 'ar'));
    document.body.prepend(el);
    const paint = () => { const n = bag.count(); const b = $('#navBagN'); b.textContent = num(n); b.classList.toggle('hidden', !n); };
    paint();
    document.addEventListener('bag', paint);
    document.addEventListener('lang', paint);
    addEventListener('scroll', () => el.classList.toggle('scrolled', scrollY > 4), { passive: true });
  }
  // a minimal bar for private pages (studio, ops): brand and language only
  function navPlain(home) {
    const el = document.createElement('header');
    el.className = 'nav';
    el.innerHTML = `<div class="in"><a class="brand" href="${home || '/'}">${ICON.mark}<span data-t="brand">${t('brand')}</span></a><button class="lang" type="button" data-t="langSwitch">${t('langSwitch')}</button></div>`;
    el.querySelector('.lang').addEventListener('click', () => setLang(lang() === 'ar' ? 'en' : 'ar'));
    document.body.prepend(el);
    addEventListener('scroll', () => el.classList.toggle('scrolled', scrollY > 4), { passive: true });
  }
  function footer() {
    const f = document.createElement('footer');
    f.className = 'site';
    f.innerHTML = `<div class="in"><span data-t="footNote">${t('footNote')}</span><span><a href="/count" data-t="footCount">${t('footCount')}</a> · <a href="/about" data-t="howItWorks">${t('howItWorks')}</a> · <a href="/join" data-t="sell">${t('sell')}</a> · <a href="/policies" data-t="footPolicies">${t('footPolicies')}</a></span></div>`;
    document.body.appendChild(f);
  }

  // ---------- builders ----------
  const imgUrl = (id) => '/img/' + encodeURIComponent(id);
  // no photo yet: say so plainly. The line icon is kept only for small thumbnails (see .thumb .art in style.css).
  const kindName = (kind) => t('kd_' + (ICON[kind] && STR['kd_' + kind] ? kind : 'other'));
  const art = (kind) => `<div class="art k-${esc(kind || 'other')}" role="img" aria-label="${esc(kindName(kind) + ', ' + t('photoComing'))}">${ICON[kind] || ICON.other}<span class="art-k">${esc(kindName(kind))}</span><span class="art-n">${ICON.camera}${esc(t('photoComing'))}</span></div>`;
  // no photo of its own: a free stock photo for the kind, always labelled as an illustration.
  // The picture is chosen by a word in the name, else by the kind, so two listings rarely share one.
  const STOCK = { dates: 1, bukhoor: 1, craft: 1, spices: 2, sweets: 1, honey: 2, other: 1 };
  const HINT = [[/rutab|fresh|رطب/i, 'dates-2'], [/paste|syrup|dibs|معجون|دبس/i, 'dates-3'], [/oud|chip|عود/i, 'bukhoor-2'], [/mabkhara|burner|مبخر/i, 'craft-2']];
  function stockUrl(kind, seed) {
    const k = STOCK[kind] ? kind : 'other';
    const hit = HINT.find(([re, f]) => re.test(seed || '') && f.startsWith(k));
    if (hit) return '/photos/kinds/' + hit[1] + '.jpg';
    let h = 0; for (const c of String(seed || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const i = h % STOCK[k];
    return '/photos/kinds/' + k + (i ? '-' + (i + 1) : '') + '.jpg';
  }
  const stock = (kind, seed) => `<div class="stock"><img src="${stockUrl(kind, seed)}" alt="${esc(kindName(kind) + ', ' + t('stockN'))}" loading="lazy" decoding="async"><span class="stock-n">${esc(t('stockN'))}</span></div>`;
  const media = (photo, kind, alt) => (photo ? `<img src="${imgUrl(photo)}" alt="${esc(alt || '')}" loading="lazy" decoding="async">` : stock(kind, alt));
  const avatar = (m, cls) => `<span class="avatar ${cls || ''}">${m.photo ? `<img src="${imgUrl(m.photo)}" alt="" loading="lazy">` : initial(m.name)}</span>`;
  const verifiedTag = (m) => (m.verified ? `<span class="verified" title="${esc(t('verified'))}">${ICON.seal}</span>` : '');
  const testTag = (m) => (m.test ? ` <span class="pill">${t('test')}</span>` : '');
  function months(list) {
    if (!list || !list.length) return '';
    // a season can run across the new year (December to February): start after the longest gap
    let s = [...new Set(list)].sort((a, b) => a - b);
    if (s.length > 1 && s.length < 12) {
      let at = 0, gap = -1;
      s.forEach((m, i) => { const g = (s[(i + 1) % s.length] - m + 12) % 12; if (g > gap) { gap = g; at = (i + 1) % s.length; } });
      s = [...s.slice(at), ...s.slice(0, at)];
    }
    return s.length > 2 ? `${monthName(s[0])} – ${monthName(s[s.length - 1])}` : s.map(monthName).join(', ');
  }
  // the one-line availability label used everywhere
  function availLabel(p) {
    const a = p.avail || {};
    if (!a.buy) {
      if (a.reason === 'soldout') return { text: t('soldOut'), cls: 'red' };
      if (a.reason === 'season') return { text: t('outSeason', { m: monthName((a.months || p.months || [1]).slice().sort((x, y) => x - y)[0]) }), cls: '' };
      return { text: t('paused'), cls: '' };
    }
    if (p.mode === 'made') return { text: tn('readyIn', a.lead || p.lead || 7), cls: 'amber' };
    if (p.mode === 'season') return { text: t('inSeason'), cls: 'green' };
    if (a.left != null && a.left <= 5) return { text: t('leftN', { n: num(a.left) }), cls: 'amber' };
    return { text: t('readyNow'), cls: 'green' };
  }
  function productCard(p, opts) {
    const a = availLabel(p);
    return `<a class="pcard" href="/p/${encodeURIComponent(p.id)}" data-pid="${esc(p.id)}" ${opts && opts.reveal ? 'data-reveal' : ''}>
      <div class="media">${media(p.photo, p.kind, p.name)}<span class="pill ${a.cls}">${esc(a.text)}</span>${p.maker.test ? `<span class="sample">${t('test')}</span>` : ''}</div>
      <div class="meta">
        <div class="name"><bdi>${esc(p.name)}</bdi></div>
        <div class="by"><bdi>${esc(p.maker.name)}</bdi>${verifiedTag(p.maker)}${p.maker.town ? `<span class="town">· ${esc(p.maker.town)}</span>` : ''}</div>
        <div class="price">${esc(money(p.price))}${p.unit ? ` <span class="small">· <bdi>${esc(p.unit)}</bdi></span>` : ''}</div>
      </div></a>`;
  }
  function makerCard(m, opts) {
    return `<a class="mcard" href="/m/${encodeURIComponent(m.slug)}" ${opts && opts.reveal ? 'data-reveal' : ''}>${avatar(m)}
      <div class="grow"><div class="row" style="gap:6px"><b>${esc(m.name)}</b>${verifiedTag(m)}${testTag(m)}</div>
      <div class="small">${esc(m.town || '')}${m.rating && m.rating.count ? ` · ★ ${num(m.rating.avg)}` : ''}</div></div></a>`;
  }
  // the maker's chosen colour; only the six keys defined in style.css are accepted
  const ACCENTS = ['palm', 'date', 'henna', 'saffron', 'sea', 'oud'];
  const accent = (m) => (m && ACCENTS.includes(m.accent) ? m.accent : 'palm');
  // a shop's cover: its own cover photo, else a soft crop of its first product photo, else a sand panel with the town.
  // m: maker (uses m.cover, m.town); photo: id of a product photo or null
  function cover(m, photo, cls) {
    const rule = '<span class="rule" aria-hidden="true"></span>';
    if (m.cover) return `<div class="cover ${cls || ''}"><img src="${imgUrl(m.cover)}" alt="" decoding="async">${rule}</div>`;
    if (photo) return `<div class="cover from-product ${cls || ''}"><img src="${imgUrl(photo)}" alt="" decoding="async" aria-hidden="true"><span class="peek"><img src="${imgUrl(photo)}" alt="" loading="lazy" decoding="async"></span>${rule}</div>`;
    const k = (m.kinds || [])[0] || ((m.products || [])[0] || {}).kind;
    if (k) return `<div class="cover stocked ${cls || ''}"><img src="${stockUrl(k, m.name)}" alt="" decoding="async"><span class="stock-n">${esc(t('stockN'))}</span>${rule}</div>`;
    return `<div class="cover plain ${cls || ''}"><span class="place" aria-hidden="true">${esc(m.town || '')}</span>${rule}</div>`;
  }
  // a shop on the home shelf: cover strip, avatar, name, town
  function shopCard(m, photo, opts) {
    return `<a class="scard ${m.test ? 'sample' : ''}" href="/m/${encodeURIComponent(m.slug)}" data-accent="${accent(m)}" ${opts && opts.reveal ? 'data-reveal' : ''}>${cover(m, photo)}
      <div class="who">${avatar(m)}<div class="grow"><div class="row" style="gap:6px"><b><bdi>${esc(m.name)}</bdi></b>${verifiedTag(m)}${testTag(m)}</div>
      <div class="small">${m.town ? `${ICON.pin.replace('<svg', '<svg style="width:13px;height:13px"')}${esc(m.town)}` : ''}${m.rating && m.rating.count ? ` · ★ ${num(m.rating.avg)}` : ''}</div></div></div></a>`;
  }
  const stars = (n) => `<span style="color:var(--gold);letter-spacing:1px">${'★'.repeat(Math.round(n))}<span style="color:var(--line-2)">${'★'.repeat(5 - Math.round(n))}</span></span>`;
  const skeletonGrid = (n) => `<div class="grid products">${Array.from({ length: n }, () => '<div><div class="skel square"></div><div class="skel line" style="width:70%;margin-top:14px"></div><div class="skel line" style="width:40%"></div></div>').join('')}</div>`;

  // ---------- toast and sheet (motion supplied by motion.js) ----------
  let toastTimer;
  function toast(html, ms) {
    let el = $('#ds-toast');
    if (!el) { el = document.createElement('div'); el.id = 'ds-toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = html;
    el.classList.remove('hidden');
    window.DSM && DSM.toastIn(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { (window.DSM ? DSM.toastOut(el) : Promise.resolve()).then(() => el.classList.add('hidden')); }, ms || 3200);
  }
  // open a sheet with the given inner HTML; returns { el, close }
  function sheet(html, onClose) {
    const scrim = document.createElement('div'); scrim.className = 'scrim';
    const el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="grab"></div><button class="iconbtn x" type="button" aria-label="${esc(t('close'))}">${ICON.x}</button>${html}`;
    document.body.append(scrim, el);
    document.body.style.overflow = 'hidden';
    const prev = document.activeElement;
    window.DSM && DSM.sheetIn(el, scrim);
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      (window.DSM ? DSM.sheetOut(el, scrim) : Promise.resolve()).then(() => { scrim.remove(); el.remove(); document.body.style.overflow = ''; prev && prev.focus && prev.focus(); onClose && onClose(); });
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    scrim.addEventListener('click', close);
    el.querySelector('.x').addEventListener('click', close);
    setTimeout(() => { const f = el.querySelector('input, textarea, button:not(.x)'); f && f.focus({ preventScroll: true }); }, 60);
    return { el, close };
  }

  // shared contact form used by "Ask", "Follow" and "Notify me" sheets
  add({
    yourName: { en: 'Your name', ar: 'اسمك' },
    yourWa: { en: 'WhatsApp number', ar: 'رقم واتساب' },
    errName: { en: 'Please add your name.', ar: 'أضف اسمك من فضلك.' },
    errNumber: { en: 'Please check the WhatsApp number. For a number outside the UAE, start with + and the country code.', ar: 'تحقق من رقم واتساب. للرقم من خارج الإمارات، ابدأ بـ + ورمز الدولة.' },
    errConsent: { en: 'Please tick the box to agree.', ar: 'ضع علامة للموافقة من فضلك.' },
    errText: { en: 'Please write a message.', ar: 'اكتب رسالة من فضلك.' },
  });
  const contactFields = (saved) => `
    <div class="fields"><label class="field"><span class="label">${t('yourName')}</span><input type="text" name="name" autocomplete="name" maxlength="60" value="${esc(saved.name || '')}"></label>
    <label class="field"><span class="label">${t('yourWa')}</span><input type="tel" name="wa" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="05x xxx xxxx" value="${esc(saved.wa || '')}"></label></div>`;
  const me = { get: () => LS.get('ds-me', {}), set: (v) => LS.set('ds-me', { ...me.get(), ...v }) };

  window.DS = {
    t, tn, add, pick, lang, setLang, initLang, applyText, ICON, num, money, date, monthName, months, ago, esc, $, $$, qs, initial, waLink, digits, phone, phoneShow,
    api, errText, LS, bag, mine, me, vid, src, track, nav, navPlain, footer, imgUrl, art, media, stockUrl, avatar, verifiedTag, testTag,
    availLabel, productCard, makerCard, shopCard, cover, accent, kindName, stars, skeletonGrid, toast, sheet, contactFields,
  };
})();
