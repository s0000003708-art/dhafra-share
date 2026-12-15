// Dhafra Share motion layer. One place for timing, easing and every moving part.
// Rules: transform and opacity only; content is visible without this file;
// everything stops under "reduce motion".
(function () {
  const DS = window.DS;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const ok = () => !RM.matches && 'animate' in Element.prototype;
  const EASE = 'cubic-bezier(.2,.7,.2,1)';
  const SPRING = 'cubic-bezier(.34,1.45,.64,1)';
  const T = { stage: 460, rise: 560, step: 70, pop: 380 };
  const rtl = () => document.documentElement.dir === 'rtl';
  if (ok()) document.documentElement.classList.add('motion');

  // ---------- stage entry: the page slides in the direction you are going, then its blocks rise in turn ----------
  function blocks(el) {
    const out = [];
    [...el.children].forEach((c) => {
      if (c.classList.contains('hidden') || c.offsetParent === null) return;
      if (c.matches('.tiles, .stat-row')) out.push(...[...c.children].slice(0, 8));
      else out.push(c);
    });
    return out.slice(0, 14);
  }
  function rise(list, delay, step) {
    list.forEach((n, i) => n.animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: T.rise, delay: delay + i * (step || T.step), easing: EASE, fill: 'backwards' }));
  }
  function grow(root) {
    root.querySelectorAll('.meter i').forEach((m, i) => m.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: 900, delay: 250 + i * 90, easing: EASE, fill: 'backwards' }));
  }
  function show(el, dir) {
    el.classList.remove('hidden', 'enter');
    window.scrollTo({ top: 0 });
    const d = (dir == null ? DS.dir || 1 : dir) * (rtl() ? -1 : 1);
    DS.dir = 1;
    if (!ok()) return;
    el.animate([{ opacity: 0, transform: `translateX(${16 * d}px)` }, { opacity: 1, transform: 'none' }], { duration: T.stage, easing: EASE });
    rise(blocks(el), 60);
    grow(el);
    countIn(el);
    el.querySelectorAll('.check-draw').forEach(drawCheck);
  }

  // ---------- numbers count up to their value ----------
  function tween(el, to, fmt, ms) {
    if (!ok()) return;
    const start = performance.now();
    const f = fmt === 'money' ? DS.money : DS.num;
    const final = el.textContent;
    (function frame(now) {
      const p = Math.min(1, (now - start) / (ms || 1100));
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? f(Math.round(to * e)) : final;
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }
  function countIn(root) {
    root.querySelectorAll('[data-count]').forEach((el) => tween(el, Number(el.dataset.count), el.dataset.fmt));
  }

  // ---------- scroll reveal for story-style pages ----------
  let io;
  function reveal(root) {
    if (!ok() || !('IntersectionObserver' in window)) return;
    io = io || new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      el.classList.add('in');
      countIn(el);
      grow(el);
      el.dispatchEvent(new CustomEvent('reveal'));
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    (root || document).querySelectorAll('[data-reveal]').forEach((el) => {
      [...el.querySelectorAll('[data-stagger] > *')].forEach((c, i) => c.style.setProperty('--i', i));
      el.classList.add('rv');
      io.observe(el);
    });
  }

  // ---------- headline: words rise out of a mask ----------
  function words(el) {
    if (!ok() || !el) return;
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${DS.esc(w)}</span></span>`).join(' ');
    el.classList.add('words');
  }

  // ---------- tiny responses: tick pops, quantities roll, totals settle ----------
  function pop(el) { el && el.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1)' }], { duration: T.pop, easing: SPRING }); }
  function roll(el, up) {
    el && el.animate([{ opacity: 0, transform: `translateY(${up ? 9 : -9}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE });
  }
  function drawCheck(svg) {
    svg.querySelectorAll('circle, path').forEach((p, i) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: i ? 420 : 700, delay: i ? 520 : 120, easing: EASE, fill: 'backwards' });
    });
  }
  const snap = (box) => [...box.children].map((c) => ({
    on: c.getAttribute('aria-pressed') === 'true' || c.classList.contains('on'),
    q: (c.querySelector('output') || {}).textContent,
  }));
  const asNum = (s) => Number(String(s || '0').replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  new MutationObserver((muts) => {
    const seen = new Set();
    muts.forEach((m) => {
      const t = m.target;
      if (!t.classList || seen.has(t)) return;
      seen.add(t);
      if (t.classList.contains('tiles')) {
        const now = snap(t);
        if (t._snap && ok()) [...t.children].forEach((c, i) => {
          const p = t._snap[i];
          if (!p) return;
          if (now[i].on && !p.on) pop(c.querySelector('.tick') || c.querySelector('.art svg'));
          if (now[i].q !== p.q) roll(c.querySelector('output'), asNum(now[i].q) > asNum(p.q));
        });
        t._snap = now;
      }
      if (t.id === 'sumWhat') {
        const b = t.querySelector('b');
        const v = b ? b.textContent : '';
        if (t._v != null && v !== t._v && ok()) roll(b, asNum(v) > asNum(t._v));
        t._v = v;
      }
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  // ---------- the top bar gains a hairline shadow once you scroll ----------
  const onScroll = () => { const b = document.querySelector('.bar'); if (b) b.classList.toggle('scrolled', window.scrollY > 6); };
  addEventListener('scroll', onScroll, { passive: true });

  const refresh = (root) => { if (ok()) { countIn(root); grow(root); } };
  Object.assign(DS, { refresh, show, reveal, words, tween, countIn, motionOk: ok, EASE });
})();
