/* ==========================================================================
   v4 slider.

   Continuous: the slider value becomes --e on <html> (-1 … 1). All visual
   properties in base.css follow it on every frame of the drag.

   Stepped: the value also maps to one of five copy levels (-2 … 2). When the
   level changes, every [data-copy] element crossfades to its new text,
   elements with no copy at that level fold away, and new ones unfold.
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const slider = document.getElementById('energy');
  const bubble = document.getElementById('energy-bubble');
  const panel = document.querySelector('.energy');
  const COPY = window.COPY;
  const NAMES = window.LEVEL_NAMES;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const SNAP = 0.06; // a small detent around "Standard"

  let level = 0;

  /* ---------- value → level ---------- */

  function levelFor(e) {
    if (e <= -0.7) return -2;
    if (e <= -0.25) return -1;
    if (e < 0.25) return 0;
    if (e < 0.7) return 1;
    return 2;
  }

  /* ---------- rendering copy ---------- */

  // "Plan ==the week==" → text + <mark>
  function appendMarked(parent, text) {
    text.split(/==(.+?)==/).forEach((part, i) => {
      if (!part) return;
      if (i % 2) {
        const m = document.createElement('mark');
        m.textContent = part;
        parent.append(m);
      } else {
        parent.append(document.createTextNode(part));
      }
    });
  }

  function render(el, value) {
    el.replaceChildren();
    if (Array.isArray(value)) {
      value.forEach((t) => {
        const li = document.createElement('li');
        appendMarked(li, t);
        el.append(li);
      });
    } else {
      appendMarked(el, value);
    }
    el._shown = JSON.stringify(value);
  }

  function setOff(el, off) {
    el.classList.toggle('is-off', off);
    el.inert = off;
    if (off) el.setAttribute('aria-hidden', 'true');
    else el.removeAttribute('aria-hidden');
  }

  const isInline = (el) => getComputedStyle(el).display.startsWith('inline');

  async function swap(el, value, index) {
    el._target = value;
    const animate = !reduceMotion.matches;
    if (!animate) { render(el, value); return; }

    // Fade + blur out, staggered a little so the page ripples rather than blinks.
    const out = el.animate(
      [{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(4px)' }],
      { duration: 140, delay: Math.min(index * 6, 140), easing: 'ease-in', fill: 'forwards' }
    );
    try { await out.finished; } catch { return; }
    if (el._target !== value) return; // a newer level arrived while fading out

    const h0 = el.getBoundingClientRect().height;
    render(el, value);
    const h1 = el.getBoundingClientRect().height;
    el.getAnimations().forEach((a) => a.cancel());

    el.animate(
      [{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(4px)' },
       { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
      { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    );
    // Smoothly grow or shrink the box to fit the new text.
    if (Math.abs(h1 - h0) > 1 && !isInline(el)) {
      el.style.overflow = 'clip';
      el.animate([{ height: `${h0}px` }, { height: `${h1}px` }], {
        duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      }).finished.catch(() => {}).then(() => { el.style.overflow = ''; });
    }
  }

  function applyLevel(next, { animate = true } = {}) {
    level = next;
    root.dataset.level = String(level);

    let i = 0;
    document.querySelectorAll('[data-copy]').forEach((el) => {
      const value = COPY[el.dataset.copy][level + 2];
      if (value === null || value === undefined) {
        setOff(el, true); // keep the old text while it folds away
        return;
      }
      const changed = el._shown !== JSON.stringify(value);
      if (el.classList.contains('is-off')) {
        render(el, value); // appearing: fill it, then unfold
        setOff(el, false);
      } else if (changed) {
        if (animate) swap(el, value, i++);
        else render(el, value);
      }
    });

    document.querySelectorAll('[data-min], [data-max]').forEach((el) => {
      const min = el.dataset.min !== undefined ? Number(el.dataset.min) : -2;
      const max = el.dataset.max !== undefined ? Number(el.dataset.max) : 2;
      setOff(el, level < min || level > max);
    });
  }

  /* ---------- slider value ---------- */

  function setValue(v) {
    const e = Math.abs(v) < SNAP ? 0 : Math.max(-1, Math.min(1, v));
    root.style.setProperty('--e', e.toFixed(3));
    panel.style.setProperty('--v', ((e + 1) / 2).toFixed(3));
    slider.value = Math.round(e * 100);

    const next = levelFor(e);
    bubble.textContent = NAMES[next + 2];
    slider.setAttribute('aria-valuetext', NAMES[next + 2]);
    if (next !== level) applyLevel(next);
  }

  let tween = null;
  function animateTo(target, duration = 700) {
    cancelAnimationFrame(tween);
    const from = Number(slider.value) / 100;
    if (reduceMotion.matches) { setValue(target); return; }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; // ease-in-out cubic
      setValue(from + (target - from) * k);
      if (t < 1) tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  }

  slider.addEventListener('input', () => {
    cancelAnimationFrame(tween);
    setValue(Number(slider.value) / 100);
  });

  // Arrow keys move one whole level (the native step of 1% is too fine).
  slider.addEventListener('keydown', (ev) => {
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
    if (dir === undefined && ev.key !== 'Home' && ev.key !== 'End') return;
    ev.preventDefault();
    const current = Number(slider.value) / 100;
    let target;
    if (ev.key === 'Home') target = -1;
    else if (ev.key === 'End') target = 1;
    else target = Math.max(-1, Math.min(1, Math.round(current * 2 + dir) / 2));
    animateTo(target, 450);
  });

  ['pointerdown', 'focus'].forEach((t) => slider.addEventListener(t, () => panel.classList.add('is-active')));
  ['pointerup', 'blur'].forEach((t) => slider.addEventListener(t, () => panel.classList.remove('is-active')));

  // Icons jump to the extremes; pressing the same icon again returns to Standard.
  document.getElementById('to-zen').addEventListener('click', () =>
    animateTo(Number(slider.value) <= -95 ? 0 : -1));
  document.getElementById('to-bolt').addEventListener('click', () =>
    animateTo(Number(slider.value) >= 95 ? 0 : 1));

  // Start at Standard, with all copy in place.
  applyLevel(0, { animate: false });
  setValue(0);
})();
