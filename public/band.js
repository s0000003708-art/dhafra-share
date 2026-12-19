/* Photo bands and the page progress line. Scroll drives both; reduced motion shows the band still. */
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const bands = [...document.querySelectorAll('.band')];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const bar = document.createElement('i'); bar.className = 'pagebar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  let raf = 0;
  function paint() {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = RM.matches || max < 200 ? 'scaleX(0)' : `scaleX(${clamp(scrollY / max, 0, 1).toFixed(4)})`;
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    bands.forEach((b) => {
      const w = b.querySelector('.w'), ph = b.querySelector('.ph'), arch = b.querySelector('.arch');
      if (RM.matches) { w.style.transform = ''; ph.style.clipPath = ''; ph.firstChild.style.transform = ''; arch.style.transform = ''; return; }
      const r = b.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);     // 0 entering, 1 gone
      w.style.transform = `translate3d(calc(-50% + ${((.5 - p) * 150 * dir).toFixed(2)}vw), -50%, 0)`;
      const t = ease(clamp((p - .12) / .3, 0, 1));
      ph.style.clipPath = `inset(${((1 - t) * 100).toFixed(2)}% 0 0 0 round 999px 999px 24px 24px)`;
      ph.firstChild.style.transform = `translate3d(0, ${((p - .5) * -10).toFixed(2)}%, 0) scale(${(1.18 - .14 * t).toFixed(3)})`;
      arch.style.transform = `translate3d(0, ${((.5 - p) * 60).toFixed(1)}px, 0) rotate(${((.5 - p) * 5 * dir).toFixed(2)}deg)`;
    });
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  RM.addEventListener && RM.addEventListener('change', kick);
  document.addEventListener('lang', kick);
  kick();
})();
