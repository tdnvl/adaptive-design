/* ==========================================================================
   Focus dial.
   The dot's position (x, y inside a unit circle) becomes two numbers per
   section, --grow and --shrink, which base.css turns into size, spacing and
   contrast. While the dot moves, the page scrolls to the emphasised section.
   ========================================================================== */

(() => {
  // Quadrants clockwise from top-left, in page order. Angles use screen
  // coordinates (y points down), so -135° is up-left.
  const QUADRANTS = [
    { id: 'features', label: 'Features',     angle: -135 },
    { id: 'how',      label: 'How it works', angle: -45 },
    { id: 'pricing',  label: 'Pricing',      angle: 45 },
    { id: 'faq',      label: 'FAQ',          angle: 135 },
  ].map((q) => ({ ...q, rad: (q.angle * Math.PI) / 180, el: document.getElementById(q.id) }));

  // Sections outside the four quadrants (hero, stories) always step back.
  const others = [...document.querySelectorAll('.page > .section')]
    .filter((el) => !QUADRANTS.some((q) => q.el === el));

  const pad = document.getElementById('dial-pad');
  const dot = document.getElementById('dial-dot');
  const wedges = [...pad.querySelectorAll('.dial__wedge')];
  const labels = [...pad.querySelectorAll('.dial__label')];
  const header = document.querySelector('.site-header');

  const DEAD_ZONE = 0.08;   // near the centre counts as "standard layout"
  const CLICK_SLOP = 4;     // px of movement still treated as a click
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let pos = { x: 0, y: 0 };  // unit circle
  let drag = null;           // { startX, startY, origin, moved }
  let anim = null;           // dot animation in flight
  let scrollTarget = null;   // where the page is being steered to
  let loopRunning = false;

  /* ---------- Geometry ---------- */

  const travel = () => pad.clientWidth / 2 - dot.offsetWidth / 2 - 4;

  function clampToCircle({ x, y }) {
    const d = Math.hypot(x, y);
    return d > 1 ? { x: x / d, y: y / d } : { x, y };
  }

  /* Each quadrant's weight is d · cos²(angle to its centre), within ±90°.
     Adjacent weights always sum to d, so crossing a boundary hands emphasis
     from one section to the next smoothly instead of snapping. */
  function weights({ x, y }) {
    const raw = Math.min(1, Math.hypot(x, y));
    const d = raw < DEAD_ZONE ? 0 : (raw - DEAD_ZONE) / (1 - DEAD_ZONE);
    const theta = Math.atan2(y, x);
    const w = QUADRANTS.map((q) => {
      let delta = Math.atan2(Math.sin(theta - q.rad), Math.cos(theta - q.rad));
      return Math.abs(delta) < Math.PI / 2 ? d * Math.cos(delta) ** 2 : 0;
    });
    return { d, w };
  }

  /* ---------- Render ---------- */

  function render() {
    const r = travel();
    dot.style.transform = `translate(${pos.x * r}px, ${pos.y * r}px)`;

    const { d, w } = weights(pos);
    QUADRANTS.forEach((q, i) => {
      q.el.style.setProperty('--grow', w[i].toFixed(3));
      q.el.style.setProperty('--shrink', (d - w[i]).toFixed(3));
      wedges[i].style.fillOpacity = (w[i] * 0.28).toFixed(3);
      labels[i].classList.toggle('is-active', w[i] > 0.35);
    });
    others.forEach((el) => {
      el.style.setProperty('--grow', 0);
      el.style.setProperty('--shrink', d.toFixed(3));
    });

    const top = w.indexOf(Math.max(...w));
    dot.setAttribute('aria-valuenow', Math.round(d * 100));
    dot.setAttribute(
      'aria-valuetext',
      d === 0 ? 'Standard layout' : `${QUADRANTS[top].label} emphasised, ${Math.round(w[top] * 100)}%`
    );

    // Steer the page toward the section with the most weight.
    scrollTarget = d > 0.05 ? QUADRANTS[top].el : (anim || drag ? scrollTarget : null);
  }

  /* ---------- Scrolling ---------- */

  function sectionTop(el) {
    return el.getBoundingClientRect().top + window.scrollY - header.offsetHeight;
  }

  // One rAF loop eases the scroll position toward the target while the dot
  // is moving (and briefly after), since sizes change every frame.
  let settleFrames = 0;
  function loop() {
    const active = drag || anim;
    if (active) settleFrames = 60;

    if (anim) stepAnimation();

    const goal = scrollTarget === 'top' ? 0 : scrollTarget ? sectionTop(scrollTarget) : null;
    if (goal !== null) {
      const diff = goal - window.scrollY;
      const ease = prefersReducedMotion.matches ? 1 : 0.16;
      if (Math.abs(diff) > 0.5) window.scrollTo({ top: window.scrollY + diff * ease, behavior: 'instant' });
    }

    if (active || settleFrames-- > 0) requestAnimationFrame(loop);
    else loopRunning = false;
  }
  function startLoop() {
    if (!loopRunning) { loopRunning = true; requestAnimationFrame(loop); }
  }

  /* ---------- Dot animation (reset, label clicks, keyboard) ---------- */

  function animateTo(target, { duration = 450, scrollTo } = {}) {
    if (prefersReducedMotion.matches) duration = 0;
    anim = { from: { ...pos }, to: target, start: performance.now(), duration, scrollTo };
    startLoop();
  }

  function stepAnimation() {
    const t = anim.duration ? Math.min(1, (performance.now() - anim.start) / anim.duration) : 1;
    const e = 1 - (1 - t) ** 3; // ease-out cubic
    pos = {
      x: anim.from.x + (anim.to.x - anim.from.x) * e,
      y: anim.from.y + (anim.to.y - anim.from.y) * e,
    };
    render();
    if (anim.scrollTo) scrollTarget = anim.scrollTo;
    if (t >= 1) anim = null;
  }

  function reset() {
    animateTo({ x: 0, y: 0 }, { scrollTo: 'top' });
  }

  /* ---------- Pointer: drag, or click to reset ---------- */

  dot.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dot.setPointerCapture(e.pointerId);
    dot.focus({ preventScroll: true });
    anim = null;
    drag = { startX: e.clientX, startY: e.clientY, origin: { ...pos }, moved: false };
    dot.classList.add('is-dragging');
    startLoop();
  });

  dot.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < CLICK_SLOP) return;
    drag.moved = true;
    const r = travel();
    pos = clampToCircle({ x: drag.origin.x + dx / r, y: drag.origin.y + dy / r });
    render();
  });

  function endDrag() {
    if (!drag) return;
    const wasClick = !drag.moved;
    drag = null;
    dot.classList.remove('is-dragging');
    if (wasClick) reset();
  }
  dot.addEventListener('pointerup', endDrag);
  dot.addEventListener('pointercancel', endDrag);

  /* ---------- Quadrant labels: jump the dot to that quadrant ---------- */

  labels.forEach((label, i) => {
    label.addEventListener('click', () => {
      const q = QUADRANTS[i];
      animateTo({ x: Math.cos(q.rad) * 0.9, y: Math.sin(q.rad) * 0.9 }, { duration: 550 });
    });
  });

  /* ---------- Keyboard ---------- */

  dot.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.25 : 0.1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      const [mx, my] = moves[e.key];
      animateTo(clampToCircle({ x: pos.x + mx, y: pos.y + my }), { duration: 160 });
    } else if (['Enter', ' ', 'Escape', 'Home'].includes(e.key)) {
      e.preventDefault();
      reset();
    }
  });

  window.addEventListener('resize', render);
  render();
})();
