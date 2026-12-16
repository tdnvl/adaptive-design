/* ==========================================================================
   v5 pager.

   `pos` is a continuous number: 0 = first section centred, 1 = second, …
   The slider at the bottom maps directly onto it (left end = top of the page).

   Each section sits at offset d = index - pos. Its horizontal position is
   sign(d) · ease(|d|) · stage width, with an ease-in-out curve. So as you drag
   at an even speed, the incoming section starts slowly at the right edge,
   speeds up through the middle and settles gently in the centre, and the
   outgoing one does the same on its way out to the left. Neighbours always
   stay edge to edge because the curve is symmetric.

   With reduced motion (the checkbox, or the OS setting), nothing travels:
   the nearest section crossfades in instead.
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const stage = document.querySelector('.stage');
  const sections = [...stage.querySelectorAll(':scope > .section')];
  const N = sections.length;
  const pager = document.querySelector('.pager');
  const range = document.getElementById('pager');
  const stopsList = document.getElementById('stops');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const reduceBox = document.getElementById('reduce-motion');
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const osReduce = matchMedia('(prefers-reduced-motion: reduce)');

  const names = sections.map((s) => s.dataset.label);
  const MAX = (N - 1) * 100;
  range.max = String(MAX);

  let pos = 0;
  let current = -1;
  let reduced = osReduce.matches;
  reduceBox.checked = reduced;

  // Ease-in-out cubic: slow, fast, slow.
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---------- stops under the track ---------- */
  const stopButtons = names.map((name, i) => {
    const li = document.createElement('li');
    li.style.setProperty('--at', i / (N - 1));
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.setAttribute('aria-label', `Go to ${name}`);
    b.addEventListener('click', () => go(i));
    li.append(b);
    stopsList.append(li);
    return b;
  });

  /* ---------- drawing ---------- */
  function render() {
    const W = stage.clientWidth;
    sections.forEach((s, i) => {
      const d = i - pos;
      const a = Math.min(1, Math.abs(d));
      if (!reduced) {
        const x = Math.sign(d) * ease(a) * W;
        s.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      }
      s.classList.toggle('is-away', a >= 1);
    });

    const near = Math.round(pos);
    pager.style.setProperty('--v', (pos / (N - 1)).toFixed(4));
    if (Number(range.value) !== Math.round(pos * 100)) range.value = String(Math.round(pos * 100));

    if (near !== current) {
      current = near;
      sections.forEach((s, i) => {
        const on = i === near;
        s.classList.toggle('is-current', on);
        s.inert = !on;
        if (on) s.removeAttribute('aria-hidden');
        else s.setAttribute('aria-hidden', 'true');
      });
      range.setAttribute('aria-valuetext', `${names[near]}, ${near + 1} of ${N}`);
      stopButtons.forEach((b, i) => b.setAttribute('aria-current', String(i === near)));
      navLinks.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${sections[near].id}`)));
      prev.disabled = near === 0;
      next.disabled = near === N - 1;
      history.replaceState(null, '', near === 0 ? location.pathname : `#${sections[near].id}`);
    }
  }

  function setPos(p) {
    pos = clamp(p, 0, N - 1);
    render();
  }

  /* ---------- animated moves ---------- */
  let raf = 0;
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  // Moving pos at a constant rate already gives the eased slide (the curve
  // lives in render). Longer jumps get an overall ease too, so passing
  // sections flick by and the destination still lands softly.
  function animateTo(target, { duration } = {}) {
    stop();
    target = clamp(target, 0, N - 1);
    const from = pos;
    const dist = Math.abs(target - from);
    if (dist < 0.001) { setPos(target); return; }
    if (reduced) { setPos(target); return; }
    const ms = duration || (dist <= 1 ? 650 * Math.sqrt(dist) : 650 + 220 * (dist - 1));
    const timing = dist > 1 ? (t) => (1 - Math.cos(Math.PI * t)) / 2 : (t) => t;
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      setPos(from + (target - from) * timing(t));
      if (t < 1) raf = requestAnimationFrame(step);
      else raf = 0;
    };
    raf = requestAnimationFrame(step);
  }

  function go(i) {
    animateTo(i);
    // Each slide starts at its own top.
    const s = sections[clamp(i, 0, N - 1)];
    if (s.scrollTop) s.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
  const snap = () => animateTo(Math.round(pos));

  /* ---------- slider ---------- */
  range.addEventListener('input', () => { stop(); setPos(Number(range.value) / 100); });
  range.addEventListener('change', snap);       // released
  range.addEventListener('pointerup', snap);
  range.addEventListener('keydown', (ev) => {
    const to = {
      ArrowRight: current + 1, ArrowUp: current + 1, PageDown: current + 1,
      ArrowLeft: current - 1, ArrowDown: current - 1, PageUp: current - 1,
      Home: 0, End: N - 1,
    }[ev.key];
    if (to === undefined) return;
    ev.preventDefault();
    go(to);
  });

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));

  // Left and right arrows work anywhere on the page, except in form fields.
  document.addEventListener('keydown', (ev) => {
    if (ev.defaultPrevented || ev.altKey || ev.metaKey || ev.ctrlKey) return;
    if (ev.target.closest('input, textarea, select, [contenteditable]')) return;
    if (ev.key === 'ArrowRight') { ev.preventDefault(); go(current + 1); }
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(current - 1); }
  });

  // In-page links (nav, buttons, brand) slide to their section.
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const i = sections.findIndex((s) => `#${s.id}` === a.hash);
    if (i < 0) return;
    ev.preventDefault();
    go(i);
  });

  // Two-finger horizontal swipe on a trackpad drags the slides, then snaps.
  let wheelTimer = 0;
  stage.addEventListener('wheel', (ev) => {
    if (Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) return; // vertical: scroll the slide
    ev.preventDefault();
    stop();
    setPos(pos + ev.deltaX / stage.clientWidth);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(snap, 140);
  }, { passive: false });

  /* ---------- reduced motion ---------- */
  function setReduced(on) {
    reduced = on;
    reduceBox.checked = on;
    root.classList.toggle('is-reduced', on);
    stop();
    setPos(Math.round(pos));
    if (!on) render();
  }
  reduceBox.addEventListener('change', () => setReduced(reduceBox.checked));
  osReduce.addEventListener('change', () => setReduced(osReduce.matches));

  /* ---------- start ---------- */
  const header = document.querySelector('.site-header');
  const measure = () => root.style.setProperty('--header-h', `${header.offsetHeight}px`);
  new ResizeObserver(() => { measure(); render(); }).observe(document.body);

  const start = sections.findIndex((s) => `#${s.id}` === location.hash);
  setReduced(reduced);
  setPos(start > 0 ? start : 0);
})();
