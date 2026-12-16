/* ==========================================================================
   Adaptive profile switcher.
   The page never changes its HTML. A profile is just two attributes on
   <html>: data-focus="pricing|product|explore" and data-reading="dyslexia large calm".
   CSS does the rest. View Transitions animate the change where supported.
   ========================================================================== */

(() => {
  const KEY = 'adaptive-profile';
  const DEFAULT = { focus: 'explore', reading: [] };

  const root = document.documentElement;
  const dialog = document.getElementById('prefs');
  const form = document.getElementById('prefs-form');
  const status = document.getElementById('profile-status');

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
  };
  const save = (profile) => localStorage.setItem(KEY, JSON.stringify(profile));

  function applyProfile(profile) {
    const update = () => {
      root.dataset.focus = profile.focus;
      root.dataset.reading = profile.reading.join(' ');
    };
    const reduceMotion =
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      profile.reading.includes('calm');

    if (!reduceMotion && document.startViewTransition) {
      document.startViewTransition(update);
    } else {
      update();
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    status.textContent = `Page adjusted: ${describe(profile)}.`;
  }

  function describe({ focus, reading }) {
    const parts = {
      pricing: 'pricing shown first',
      product: 'features and setup shown first',
      explore: 'standard layout',
    };
    const extras = {
      dyslexia: 'dyslexia-friendly text',
      large: 'larger text',
      calm: 'less motion',
    };
    return [parts[focus], ...reading.map((r) => extras[r])].join(', ');
  }

  function fillForm({ focus, reading }) {
    form.querySelector(`input[name="intent"][value="${focus}"]`).checked = true;
    form.querySelectorAll('input[name="reading"]').forEach((box) => {
      box.checked = reading.includes(box.value);
    });
  }

  function readForm() {
    const data = new FormData(form);
    return { focus: data.get('intent') || 'explore', reading: data.getAll('reading') };
  }

  function openDialog() {
    fillForm(load() || DEFAULT);
    dialog.returnValue = '';
    dialog.showModal();
  }

  dialog.addEventListener('close', () => {
    const choice = dialog.returnValue; // 'apply', 'skip', or '' (Esc)
    if (choice === 'apply') {
      const profile = readForm();
      save(profile);
      applyProfile(profile);
    } else if (!load()) {
      // First visit, skipped or dismissed: remember that, keep the default.
      save(DEFAULT);
    }
  });

  document.getElementById('open-prefs').addEventListener('click', openDialog);

  document.getElementById('reset-prefs').addEventListener('click', () => {
    localStorage.removeItem(KEY);
    applyProfile(DEFAULT);
    openDialog();
  });

  // First visit: ask. Returning visit: the inline <head> script already applied it.
  if (!load()) openDialog();
})();
