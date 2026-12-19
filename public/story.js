/* Dhafra Share v3 home story. Scroll drives everything here; nothing plays on its own except the
   first arrival. Motion contract:
   - one arch stays centred while the section is pinned; scroll position picks the scene
   - the next photo rises inside the arch from the bottom; the old one stays underneath
   - each scene's word crosses behind the arch from one side to the other, tied to scroll
   - the room colour blends from one scene to the next; text switches between dark and light
   - the arch leans a little toward the pointer on desktop
   - scrolling back plays all of it in reverse; the section releases when the last scene is done
   Reduced motion or no JavaScript: the plain layout in story.css is used and nothing moves. */
(function () {
  const story = document.getElementById('story');
  if (!story) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = story.querySelector('.stage');
  const scs = [...story.querySelectorAll('.sc')];
  const n = scs.length;
  const NAV = 56;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const cols = scs.map((s) => ({ bg: hex(s.dataset.bg), dark: s.dataset.tone === 'dark' }));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rtl = () => document.documentElement.dir === 'rtl';

  // build the arch once from each scene's photo
  const arch = document.createElement('div');
  arch.className = 'arch'; arch.setAttribute('aria-hidden', 'true');
  arch.innerHTML = `<div class="tilt"><div class="bezel"></div>${scs.map((s) => `<div class="ph" style="--img:${s.style.getPropertyValue('--img')}"><i></i></div>`).join('')}</div>`;
  stage.prepend(arch);
  const tilt = arch.querySelector('.tilt');
  const phs = [...arch.querySelectorAll('.ph')];
  const words = scs.map((s) => { const w = s.querySelector('.w'); w.style.color = s.dataset.wc || ''; return w; });
  const bar = story.querySelector('.prog i');
  const hint = story.querySelector('.hint');
  story.style.setProperty('--n', n);

  // headline: wrap each word so it can rise from behind a mask
  function split(still) {
    story.querySelectorAll('[data-split]').forEach((el) => {
      const text = el.textContent.trim();
      el.classList.add('rise'); el.classList.toggle('still', !!still);
      el.setAttribute('aria-label', text);
      el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="wd" aria-hidden="true"><span style="--i:${i}">${w.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span></span>`).join(' ');
    });
  }

  let live = false, raf = 0, cur = 0, target = 0, on = -1, intro = 0, t0 = 0;
  let px = 0, py = 0, tx = 0, ty = 0, seen = false;

  function measure() {
    const r = story.getBoundingClientRect();
    const total = story.offsetHeight - stage.offsetHeight;
    target = total > 0 ? clamp((NAV - r.top) / total, 0, 1) * (n - 1) : 0;
    seen = r.bottom > 0 && r.top < innerHeight;
  }

  function paint(now) {
    raf = 0;
    if (!live) return;
    cur += (target - cur) * .14;
    if (Math.abs(target - cur) < .0004) cur = target;
    if (intro < 1) intro = clamp((now - t0) / 1300, 0, 1);
    const s = cur;
    const a = Math.min(n - 1, Math.floor(s)), b = Math.min(n - 1, a + 1), f = s - a;
    const g = ease(clamp((f - .18) / .64, 0, 1));          // each scene rests, then hands over
    const A = cols[a].bg, B = cols[b].bg;
    stage.style.backgroundColor = `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * g)).join(',')})`;
    stage.classList.toggle('dark', g < .5 ? cols[a].dark : cols[b].dark);
    const act = g < .5 ? a : b;
    if (act !== on) { on = act; scs.forEach((sc, k) => sc.classList.toggle('on', k === on)); }
    const dir = rtl() ? -1 : 1;
    for (let k = 0; k < n; k++) {
      const d = s - k;                                       // -1 before this scene, +1 after it
      const w = words[k];
      if (Math.abs(d) < 1.05) {
        const x = -d * 120 * dir + (k === 0 ? (1 - ease(intro)) * 40 * dir : 0);
        w.style.opacity = k === 0 ? ease(intro) : 1;
        w.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}vw), -50%, 0)`;
      } else w.style.opacity = 0;
      const t = k === 0 ? ease(intro) : k <= a ? 1 : k === b ? g : 0;
      phs[k].style.clipPath = `inset(${((1 - t) * 100).toFixed(2)}% 0 0 0 round 999px 999px 24px 24px)`;
      phs[k].firstChild.style.transform = `translate3d(0, ${(clamp(d, -1, 1) * -3).toFixed(2)}%, 0) scale(${(1.16 - .16 * t + Math.abs(clamp(d, -1, 1)) * .04).toFixed(4)})`;
    }
    px += (tx - px) * .08; py += (ty - py) * .08;
    const lean = Math.sin((f) * Math.PI) * (g < 1 && f > 0 ? 3.5 : 0);
    tilt.style.transform = `rotateY(${(px * 9).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg) rotateZ(${(lean * dir).toFixed(2)}deg) translateY(${((1 - ease(intro)) * 40).toFixed(1)}px)`;
    bar.style.transform = `scaleX(${(s / (n - 1)).toFixed(4)})`;
    if (hint) hint.classList.toggle('gone', s > .08);
    const moving = Math.abs(target - cur) > .0004 || intro < 1 || Math.abs(tx - px) > .002 || Math.abs(ty - py) > .002;
    if (moving && seen) raf = requestAnimationFrame(paint);
  }
  const kick = () => { if (live && !raf) raf = requestAnimationFrame(paint); };
  const onScroll = () => { measure(); kick(); };
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const r = stage.getBoundingClientRect();
    tx = clamp((e.clientX - r.left) / r.width - .5, -.5, .5) * 2; ty = clamp((e.clientY - r.top) / r.height - .5, -.5, .5) * 2; kick();
  };

  function start() {
    if (live) return;
    live = true; story.classList.add('live'); split(false);
    t0 = performance.now(); intro = 0; on = -1;
    measure(); cur = target; if (cur > .05) intro = 1;
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
    kick();
  }
  function stop() {
    if (!live) return;
    live = false; story.classList.remove('live'); cancelAnimationFrame(raf); raf = 0;
    removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll);
    stage.style.backgroundColor = ''; stage.classList.remove('dark');
    scs.forEach((sc) => sc.classList.remove('on'));
    story.querySelectorAll('[data-split]').forEach((el) => { el.textContent = el.getAttribute('aria-label') || el.textContent; el.classList.remove('rise'); });
  }
  const sync = () => (RM.matches ? stop() : start());
  RM.addEventListener && RM.addEventListener('change', sync);
  // the language switch rewrites the headline text; wrap it again, without replaying the rise
  document.addEventListener('lang', () => { if (live) { split(true); kick(); } });
  sync();

  // the ribbon moves with the scroll, a little faster than the page
  const track = document.querySelector('.ribbon .track');
  if (track) {
    const move = () => {
      if (RM.matches) { track.style.transform = ''; return; }
      const r = track.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const x = ((innerHeight - r.top) * .35) % (track.scrollWidth / 2);
      track.style.transform = `translate3d(${(rtl() ? x : -x).toFixed(1)}px, 0, 0)`;
    };
    addEventListener('scroll', move, { passive: true }); move();
  }
  window.DSStory = { kick };
})();
