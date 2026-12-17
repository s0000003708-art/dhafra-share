/* Dhafra Share v2 motion. One file owns every moving part, so the whole site moves the same way.

   Motion contract (what moves, why, and how it ends):
   1. Page arrival   main fades up 8px, 520ms, once. Between pages the browser cross-fades
                     (View Transitions); a product photo glides from its card into the product page.
   2. Scroll reveal  catalog cards and sections rise 16px as they enter, once; cards in one row
                     follow each other by 55ms, never more than 330ms in total.
   3. Feedback       the bag badge pops when something is added; the toast slides up from below;
                     a number that changes rolls to its new value.
   4. Sheets         slide up from the bottom on phones and in from the side on wide screens,
                     with the page dimming behind; closing is quicker than opening.
   5. Controls       the segmented control and the tab underline glide to the chosen item.
   6. Data           chart bars grow from the baseline and key figures count up, once, on first view.
   7. Success        the check mark draws itself.
   8. Place          a shop's cover settles from 1.04 to its resting crop as the shop opens, once,
                     so the page arrives at a place before it shows goods.
   Reduced motion: none of the above moves; every element is shown in its final state at once,
   and the setting is followed live if it changes. No decorative loops anywhere.            */
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const can = () => !RM.matches && typeof Element.prototype.animate === 'function';
  const OUT = 'cubic-bezier(.16,1,.3,1)';
  const SPRING = 'cubic-bezier(.34,1.4,.64,1)';
  const rtl = () => document.documentElement.dir === 'rtl';
  const set = () => document.documentElement.classList.toggle('motion', can());
  set(); RM.addEventListener && RM.addEventListener('change', set);

  // 1. page arrival
  function arrive() {
    const main = document.querySelector('main');
    if (main && can()) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); }
  }

  // 1b. shared product photo between card and product page
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a.pcard');
    if (!a || !can()) return;
    document.querySelectorAll('[style*="view-transition-name"]').forEach((n) => { n.style.viewTransitionName = ''; });
    const m = a.querySelector('.media > img, .media > .art');
    if (m) m.style.viewTransitionName = 'hero';
  });
  addEventListener('pageshow', () => document.querySelectorAll('.pcard .media > *').forEach((n) => { n.style.viewTransitionName = ''; }));

  // 2. scroll reveal, with a short stagger for items that enter together
  let io;
  function reveal(root) {
    const els = [...(root || document).querySelectorAll('[data-reveal]:not(.in)')];
    if (!can() || !('IntersectionObserver' in window)) { els.forEach((n) => n.classList.add('in')); return; }
    io = io || new IntersectionObserver((entries) => {
      const coming = entries.filter((en) => en.isIntersecting).map((en) => en.target)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      coming.forEach((el, i) => { el.style.setProperty('--delay', Math.min(i * 55, 330) + 'ms'); el.classList.add('in'); io.unobserve(el); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((n) => io.observe(n));
  }

  // 3. feedback
  function pop(el) { if (el && can()) el.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.18)', offset: .55 }, { transform: 'scale(1)' }], { duration: 420, easing: OUT }); }
  function roll(el, up) { if (el && can()) el.animate([{ opacity: 0, transform: `translateY(${up ? 8 : -8}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: OUT }); }
  function nudge(el) { if (el && can()) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); }
  function toastIn(el) {
    if (!can()) return;
    el.animate([{ opacity: 0, transform: 'translate(-50%, 18px) scale(.97)' }, { opacity: 1, transform: 'translate(-50%, 0) scale(1)' }], { duration: 420, easing: OUT });
  }
  function toastOut(el) {
    if (!can()) return Promise.resolve();
    return el.animate([{ opacity: 1, transform: 'translate(-50%, 0)' }, { opacity: 0, transform: 'translate(-50%, 10px)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  }
  document.addEventListener('bag', () => pop(document.getElementById('navBagN')));

  // 4. sheets
  const wide = () => matchMedia('(min-width: 760px)').matches;
  function sheetIn(el, scrim) {
    if (!can()) return;
    scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'linear' });
    const from = wide() ? `translateX(${rtl() ? -40 : 40}px)` : 'translateY(100%)';
    el.animate([{ transform: from, opacity: wide() ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: wide() ? 460 : 520, easing: OUT });
  }
  function sheetOut(el, scrim) {
    if (!can()) return Promise.resolve();
    const to = wide() ? `translateX(${rtl() ? -24 : 24}px)` : 'translateY(100%)';
    scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
    return el.animate([{ transform: 'none', opacity: 1 }, { transform: to, opacity: wide() ? 0 : 1 }], { duration: 240, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.catch(() => {});
  }

  // 5. segmented control and tab underline glide
  function glide(container, sel, cls) {
    const on = container.querySelector(sel);
    let g = container.querySelector('.' + cls);
    if (!g) { g = document.createElement('span'); g.className = cls; container.prepend(g); }
    if (!on) { g.style.width = '0'; return; }
    const x = on.offsetLeft;
    if (!can()) g.style.transition = 'none';
    g.style.width = on.offsetWidth + 'px';
    g.style.transform = `translateX(${x}px)`;
  }
  const segGlide = (seg) => glide(seg, '[aria-pressed="true"]', 'glide');
  const tabInk = (tabs) => glide(tabs, '[aria-selected="true"]', 'ink');
  addEventListener('resize', () => { document.querySelectorAll('.seg').forEach(segGlide); document.querySelectorAll('.tabs').forEach(tabInk); });
  function swap(el) { if (el && can()) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: OUT }); }

  // 6. data
  function bars(root) {
    if (!can()) return;
    (root || document).querySelectorAll('.bars i').forEach((b, i) => b.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 640, delay: 120 + i * 14, easing: OUT, fill: 'backwards' }));
    (root || document).querySelectorAll('.meter i').forEach((b, i) => b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 760, delay: 160 + i * 70, easing: OUT, fill: 'backwards' }));
  }
  // count up every [data-count] number; keeps the formatted final text
  function count(root) {
    if (!can()) return;
    (root || document).querySelectorAll('[data-count]').forEach((el) => {
      const to = Number(el.dataset.count); const fmt = el.dataset.fmt === 'money' ? DS.money : DS.num; const final = el.textContent;
      if (!to) return;
      const t0 = performance.now();
      const step = (now) => { const p = Math.min(1, (now - t0) / 900); const e = 1 - Math.pow(1 - p, 4); el.textContent = p < 1 ? fmt(Math.round(to * e)) : final; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  // 7. success
  function drawCheck(svg) {
    if (!svg) return;
    svg.querySelectorAll('circle, path').forEach((p, i) => {
      if (!can()) return;
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: i ? 420 : 640, delay: i ? 480 : 100, easing: OUT, fill: 'backwards' });
    });
  }
  const CHECK = '<svg class="check-draw" viewBox="0 0 64 64" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M20 33l8 8 16-17"/></svg>';

  // a step in a multi-step flow replaces another: the new one slides in from the side you are heading
  function step(el, dir) {
    if (!el || !can()) return;
    const d = (dir || 1) * (rtl() ? -1 : 1);
    el.animate([{ opacity: 0, transform: `translateX(${18 * d}px)` }, { opacity: 1, transform: 'none' }], { duration: 440, easing: OUT });
  }

  // 8. place: the shop cover settles once
  function settle(el) {
    if (!el || !can()) return;
    // move what sits inside the frame, never the frame itself, so nothing pushes past the page edge
    const t = el.querySelector('.peek') || el.querySelector(':scope > img') || el.querySelector('.place');
    if (t) t.animate([{ transform: 'scale(1.04)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: OUT });
  }

  window.DSM = { settle, can, arrive, reveal, pop, roll, nudge, toastIn, toastOut, sheetIn, sheetOut, segGlide, tabInk, swap, bars, count, drawCheck, CHECK, step };
})();
