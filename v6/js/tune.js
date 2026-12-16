/* ==========================================================================
   v6: every section with an h2 has its own level, -2 (zen) … 2 (full power).
   The bolt raises it, the cairn lowers it.

   Raising:  new and changed text sprouts up from its base like a cartoon
             mushroom (stretch, overshoot, squash, settle), staggered, with
             a little synthesized pop.
   Lowering: silent. Changed text crossfades, removed text fades and folds.
   ========================================================================== */

(() => {
  const COPY = window.COPY;
  const NAMES = window.LEVEL_NAMES;
  const status = document.getElementById('tune-status');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const LABELS = { features: 'Features', how: 'How it works', pricing: 'Pricing', stories: 'Stories', faq: 'FAQ' };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---------- copy rendering (text + ==marks==, never innerHTML) ---------- */
  function appendMarked(parent, text) {
    text.split(/==(.+?)==/).forEach((part, i) => {
      if (!part) return;
      if (i % 2) {
        const m = document.createElement('mark');
        m.textContent = part;
        parent.append(m);
      } else parent.append(document.createTextNode(part));
    });
  }
  function render(el, value) {
    el.replaceChildren();
    if (Array.isArray(value)) {
      value.forEach((t) => { const li = document.createElement('li'); appendMarked(li, t); el.append(li); });
    } else appendMarked(el, value);
    el._shown = JSON.stringify(value);
  }
  function setOff(el, off) {
    el.classList.toggle('is-off', off);
    el.inert = off;
    if (off) el.setAttribute('aria-hidden', 'true');
    else el.removeAttribute('aria-hidden');
  }
  const isInline = (el) => getComputedStyle(el).display.startsWith('inline') && getComputedStyle(el).display !== 'inline-block';

  /* ---------- the pop ---------- */
  let audio = null;
  function blip(ctx, t, f0, f1, f2, peak, len) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.4);
    o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  function pop(level) {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const k = 1 + 0.18 * level;            // a touch higher each step up
      const t = audio.currentTime + 0.01;
      blip(audio, t, 180 * k, 760 * k, 520 * k, 0.32, 0.16);         // "bl-oop"
      blip(audio, t + 0.085, 520 * k, 1250 * k, 1000 * k, 0.12, 0.1); // "-ip"
    } catch { /* no audio: stay silent */ }
  }

  /* ---------- motion ---------- */
  const SPROUT = [
    { transform: 'scale(0.4, 0)', opacity: 0 },
    { transform: 'scale(0.85, 1.22)', opacity: 1, offset: 0.42 },
    { transform: 'scale(1.14, 0.84)', offset: 0.62 },
    { transform: 'scale(0.96, 1.06)', offset: 0.8 },
    { transform: 'scale(1, 1)' },
  ];

  function sprout(el, i) {
    if (reduceMotion.matches) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
      return;
    }
    const inline = isInline(el);
    if (inline) el.style.display = 'inline-block';
    el.classList.add('is-sprouting');
    el.animate(SPROUT, {
      duration: 620,
      delay: Math.min(i * 55, 700),
      easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)',
      fill: 'backwards',
    }).finished.catch(() => {}).then(() => {
      el.classList.remove('is-sprouting');
      if (inline) el.style.display = '';
    });
  }

  function growHeight(el, h0) {
    if (reduceMotion.matches || isInline(el)) return;
    const h1 = el.getBoundingClientRect().height;
    if (Math.abs(h1 - h0) < 1) return;
    el.animate([{ height: `${h0}px` }, { height: `${h1}px` }], {
      duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    });
  }

  // Simplifying: fade the old words out, put the new ones in, fade them up.
  async function fadeSwap(el, value) {
    el._target = value;
    if (reduceMotion.matches) { render(el, value); return; }
    el.getAnimations().forEach((a) => a.cancel());
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    try { await out.finished; } catch { return; }
    if (el._target !== value) return;
    const h0 = el.getBoundingClientRect().height;
    render(el, value);
    out.cancel();
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
    growHeight(el, h0);
  }

  function sproutSwap(el, value, i) {
    el._target = value;
    el.getAnimations().forEach((a) => a.cancel());
    const h0 = el.getBoundingClientRect().height;
    render(el, value);
    growHeight(el, h0);
    sprout(el, i);
  }

  /* ---------- a section's level ---------- */
  function apply(section, level, { animate = true } = {}) {
    const from = Number(section.dataset.level || 0);
    const up = level > from;
    section.dataset.level = String(level);
    section.style.setProperty('--e', String(level / 2));

    let i = 0;
    section.querySelectorAll('[data-copy]').forEach((el) => {
      const value = COPY[el.dataset.copy][level + 2];
      if (value === null || value === undefined) { setOff(el, true); return; }
      const changed = el._shown !== JSON.stringify(value);
      const appearing = el.classList.contains('is-off');
      if (appearing) {
        render(el, value);
        setOff(el, false);
        if (animate) sprout(el, i++);
      } else if (changed) {
        if (!animate) render(el, value);
        else if (up) sproutSwap(el, value, i++);
        else fadeSwap(el, value);
      }
    });

    section.querySelectorAll('[data-min], [data-max]').forEach((el) => {
      const min = el.dataset.min !== undefined ? Number(el.dataset.min) : -2;
      const max = el.dataset.max !== undefined ? Number(el.dataset.max) : 2;
      const off = level < min || level > max;
      const appearing = !off && el.classList.contains('is-off');
      setOff(el, off);
      if (appearing && animate) sprout(el, i++);
    });

    const more = section.querySelector('.tune__btn--more');
    const less = section.querySelector('.tune__btn--less');
    more.disabled = level >= 2;
    less.disabled = level <= -2;
    const name = LABELS[section.id] || section.id;
    more.querySelector('.visually-hidden').textContent = level >= 2 ? 'Fully expanded' : `Expand: ${NAMES[level + 3]}`;
    less.querySelector('.visually-hidden').textContent = level <= -2 ? 'Fully simplified' : `Simplify: ${NAMES[level + 1]}`;
    if (animate) status.textContent = `${name}: ${NAMES[level + 2]}`;
  }

  const sections = [...document.querySelectorAll('.section')].filter((s) => s.querySelector('.tune'));
  sections.forEach((section) => {
    apply(section, 0, { animate: false });
    section.querySelectorAll('[data-copy]').forEach((el) => {
      const v = COPY[el.dataset.copy][2];
      if (v !== null && v !== undefined) el._shown = JSON.stringify(v);
    });

    section.querySelector('.tune').addEventListener('click', (ev) => {
      const btn = ev.target.closest('.tune__btn');
      if (!btn || btn.disabled) return;
      const dir = Number(btn.dataset.dir);
      const from = Number(section.dataset.level);
      const to = clamp(from + dir, -2, 2);
      if (to === from) return;
      apply(section, to);
      if (dir > 0) {
        pop(to);
        btn.classList.remove('is-firing');
        void btn.offsetWidth;
        btn.classList.add('is-firing');
      }
      // Don't strand keyboard focus on a button that just became disabled.
      if (btn.disabled) section.querySelector(dir > 0 ? '.tune__btn--less' : '.tune__btn--more').focus();
    });
  });
})();
