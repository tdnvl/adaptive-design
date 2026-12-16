/* ==========================================================================
   v3 conversational guide.

   Flow: every message (typed or a suggestion chip) is turned into "facts"
   (focus, team size, pain point, FAQ topic, reading needs). Facts update a
   small profile. The profile is turned into the page: section order,
   --grow / --shrink / --clarity per section, highlighted items, and
   data-reading on <html>. When focus, a detail and reading needs are known,
   the page is fully solid and the guide tucks itself into the corner.

   The "understanding" is keyword rules so the prototype runs anywhere with
   no API key. It's isolated in understand() so an LLM could replace it later.
   ========================================================================== */

(() => {
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const root = document.documentElement;

  const guide = $('#guide');
  const log = $('#guide-log');
  const chipsEl = $('#guide-chips');
  const form = $('#guide-form');
  const input = $('#guide-input');
  const page = $('.page');
  const sections = {
    hero: $('#top'), features: $('#features'), how: $('#how'),
    pricing: $('#pricing'), stories: $('#stories'), faq: $('#faq'),
  };
  const pageParts = [$('.skip-link'), $('.site-header'), page, $('.site-footer')];
  const reduceMotion = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches || state.reading.has('calm');

  /* ---------------------------------------------------------------------
     Profile
     --------------------------------------------------------------------- */

  const fresh = () => ({
    focus: null,          // pricing | product | faq | explore
    team: null,           // number of people
    pain: null,           // meetings | stuck | overload | tools | clarity
    topic: null,          // free | switch | nonprofit | data
    detailSkipped: false,
    reading: new Set(),   // dyslexia | large | calm
    readingAsked: false,
    asking: null,         // which question is on screen: focus | detail | reading
    done: false,
  });
  let state = fresh();

  const detailDone = () =>
    state.focus === 'explore' || !!(state.team || state.pain || state.topic || state.detailSkipped);

  function clarity() {
    if (state.done) return 1;
    const known = (state.focus ? 1 : 0) + (state.focus && detailDone() ? 1 : 0) + (state.readingAsked ? 1 : 0);
    return Math.min(1, 0.06 + known * 0.31);
  }

  const planFor = (n) => (n <= 3 ? 'starter' : n <= 25 ? 'team' : 'business');
  const PLAN = { starter: 'Starter', team: 'Team', business: 'Business' };
  const teamText = (n) => (n === 1 ? 'just you' : `a team of ${n}`);

  /* ---------------------------------------------------------------------
     Understanding free text (keyword rules)
     --------------------------------------------------------------------- */

  const NUMBER_WORDS = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
  };

  function understand(text) {
    const t = ` ${text.toLowerCase()} `;
    const f = { reading: [] };

    if (/\b(start over|reset|restart|begin again)\b/.test(t)) f.reset = true;
    if (/\b(skip|show me everything|whole page|show me the (whole )?site)\b/.test(t)) f.skip = true;

    if (/(pric|cost|\bplans?\b|\bpay|paid|cheap|expensive|budget|afford|money|subscri|billing|how much)/.test(t)) f.focus = 'pricing';
    else if (/(how (does|do|it|would)|\bworks?\b|feature|demo|set ?up|tour|what (is|does) (it|tidewater)|onboard|capabilit)/.test(t)) f.focus = 'product';
    else if (/(question|faq|secur|privacy|gdpr|\bdata\b|nonprofit|non-profit|charity|discount|cancel|refund)/.test(t)) f.focus = 'faq';
    else if (/(brows|look(ing)? around|curious|explor|nothing (specific|in particular)|not sure|just looking)/.test(t)) f.focus = 'explore';

    if (/(meeting|status|stand-?up|\bsync|check-?in)/.test(t)) f.pain = 'meetings';
    else if (/(stuck|stall|block|late|deadline|slip|forgot|falls? through|dropp)/.test(t)) f.pain = 'stuck';
    else if (/(overload|burn ?out|workload|too busy|capacity|too much|stretched|swamped)/.test(t)) f.pain = 'overload';
    else if (/(slack|integrat|calendar|github|trello|asana|spreadsheet|jira|notion|tools)/.test(t)) f.pain = 'tools';
    else if (/(who.?s doing|who is doing|ownership|unclear|keep track|visib|overview|chaos|scattered|messy|organi[sz])/.test(t)) f.pain = 'clarity';

    if (/(free (plan|tier|version)|is it free|for free)/.test(t)) f.topic = 'free';
    else if (/(switch|upgrade|downgrade|change (our |my )?plan|cancel)/.test(t)) f.topic = 'switch';
    else if (/(nonprofit|non-profit|charity|school|discount|education)/.test(t)) f.topic = 'nonprofit';
    else if (/(\bdata\b|secur|privacy|gdpr|stored|encrypt|hosting)/.test(t)) f.topic = 'data';

    if (/\b(just me|myself|solo|alone|freelanc|only me)\b/.test(t)) f.team = 1;
    else {
      const digits = t.match(/(?<![$\d])(\d{1,4})(?:\s*(?:-|–|to)\s*(\d{1,4}))?(?!\s*%)/);
      const word = t.match(new RegExp(`\\b(${Object.keys(NUMBER_WORDS).join('|')})\\b`));
      if (digits) f.team = parseInt(digits[2] || digits[1], 10);
      else if (word && /(people|person|of us|members|users|folks|employees|team|seats)/.test(t)) f.team = NUMBER_WORDS[word[1]];
      else if (/small team/.test(t)) f.team = 6;
      else if (/((large|big) (team|company|org)|enterprise|whole company|company-wide)/.test(t)) f.team = 60;
    }

    if (/(dyslex|easier to read|hard to read|reading is hard|struggle (to|with) read)/.test(t)) f.reading.push('dyslexia');
    if (/((bigger|larger|large|increase).{0,12}(text|font|type)|(text|font).{0,12}(bigger|larger|too small)|can.?t see|low vision|zoom)/.test(t)) f.reading.push('large');
    if (/((less|no|reduce|stop).{0,12}(motion|animation|movement)|motion sick|dizzy|vestibular)/.test(t)) f.reading.push('calm');
    if (/^\s*(no|nope|nah|none|nothing|fine|i'?m (good|fine|ok|okay)|all good|no thanks|that'?s (fine|all)|not really|skip this)\b/.test(t)) f.none = true;

    // A question about a specific FAQ topic shouldn't also hijack the focus.
    if (f.topic && state.focus && state.focus !== 'faq' && f.focus !== 'pricing') delete f.focus;
    if (f.topic === 'free' && f.focus === 'pricing' && state.focus) delete f.focus;
    return f;
  }

  /* ---------------------------------------------------------------------
     Applying facts to the profile, with a short acknowledgement for each
     --------------------------------------------------------------------- */

  const ACK = {
    focus: {
      pricing: 'Pricing moves to the top.',
      product: 'Bringing “How it works” and the features forward.',
      faq: 'Moving the FAQ up.',
      explore: 'Sure, I’ll keep the full tour.',
    },
    pain: {
      meetings: 'Highlighting how the Monday plan replaces status meetings.',
      stuck: 'Highlighting Gentle nudges, which catches stalled work early.',
      overload: 'Highlighting the workload view.',
      tools: 'Highlighting the integrations and import step.',
      clarity: 'Highlighting the shared plan.',
    },
    topic: {
      free: 'I opened the answer about the free plan.',
      switch: 'I opened the answer about switching plans.',
      nonprofit: 'I opened the answer about nonprofit discounts.',
      data: 'I opened the answer about where data is stored.',
    },
    reading: {
      dyslexia: 'Switched to a dyslexia-friendly font with more spacing.',
      large: 'Text is now 25% larger.',
      calm: 'Animations are off.',
    },
  };

  function applyFacts(f) {
    const acks = [];
    if (f.focus && f.focus !== state.focus) {
      state.focus = f.focus;
      acks.push(ACK.focus[f.focus]);
    }
    if (f.team && f.team !== state.team && f.team < 100000) {
      state.team = f.team;
      if (!state.focus || state.focus === 'explore') state.focus = 'pricing';
      acks.push(`For ${teamText(f.team)}, the ${PLAN[planFor(f.team)]} plan fits best. I’ve marked it.`);
    }
    if (f.pain && f.pain !== state.pain) {
      state.pain = f.pain;
      if (!state.focus || state.focus === 'explore') state.focus = 'product';
      acks.push(ACK.pain[f.pain]);
    }
    if (f.topic && f.topic !== state.topic) {
      state.topic = f.topic;
      if (!state.focus || state.focus === 'explore') state.focus = 'faq';
      acks.push(ACK.topic[f.topic]);
    }
    (f.reading || []).forEach((r) => {
      if (!state.reading.has(r)) {
        state.reading.add(r);
        acks.push(ACK.reading[r]);
      }
      state.readingAsked = true;
    });
    if (f.none) {
      if (state.asking === 'reading') { state.readingAsked = true; acks.push('Great, nothing to change there.'); }
      else if (state.asking === 'detail') { state.detailSkipped = true; acks.push('No problem.'); }
      else if (state.asking === 'focus') { state.focus = 'explore'; acks.push(ACK.focus.explore); }
    }
    return acks;
  }

  /* ---------------------------------------------------------------------
     Questions
     --------------------------------------------------------------------- */

  const chip = (label, facts) => ({ label, facts: { reading: [], ...facts } });

  const QUESTIONS = {
    focus: {
      text: 'What brings you to Tidewater today?',
      chips: [
        chip('Pricing and plans', { focus: 'pricing' }),
        chip('How does it work?', { focus: 'product' }),
        chip('I have a question', { focus: 'faq' }),
        chip('Just looking around', { focus: 'explore' }),
      ],
    },
    detail: {
      pricing: {
        text: 'How many people would be using it?',
        chips: [chip('Just me', { team: 1 }), chip('A team of 8', { team: 8 }), chip('About 40 people', { team: 40 })],
      },
      product: {
        text: 'What’s the biggest headache for your team right now?',
        chips: [
          chip('Too many status meetings', { pain: 'meetings' }),
          chip('Work gets stuck', { pain: 'stuck' }),
          chip('Some people are overloaded', { pain: 'overload' }),
          chip('Connecting our tools', { pain: 'tools' }),
        ],
      },
      faq: {
        text: 'What would you like to know?',
        chips: [
          chip('Is there a free plan?', { topic: 'free' }),
          chip('Can we switch plans later?', { topic: 'switch' }),
          chip('Nonprofit discount?', { topic: 'nonprofit' }),
          chip('Where is our data stored?', { topic: 'data' }),
        ],
      },
    },
    reading: {
      text: 'Last one: is there anything that would make reading easier for you?',
      chips: [
        chip('I’m dyslexic', { reading: ['dyslexia'] }),
        chip('Larger text', { reading: ['large'] }),
        chip('Less motion', { reading: ['calm'] }),
        chip('I’m good, thanks', { none: true }),
      ],
    },
  };

  const DOCKED_CHIPS = [
    chip('Show pricing first', { focus: 'pricing' }),
    chip('How does it work?', { focus: 'product' }),
    chip('Dyslexia-friendly text', { reading: ['dyslexia'] }),
    chip('Start over', { reset: true }),
  ];

  function nextQuestion() {
    if (!state.focus) return ['focus', QUESTIONS.focus];
    if (!detailDone()) return ['detail', QUESTIONS.detail[state.focus]];
    if (!state.readingAsked) return ['reading', QUESTIONS.reading];
    return [null, null];
  }

  /* ---------------------------------------------------------------------
     Building the page from the profile
     --------------------------------------------------------------------- */

  function emphasis() {
    const e = { hero: 0, features: 0, how: 0, pricing: 0, stories: 0, faq: 0 };
    const up = (k, v) => { e[k] = Math.max(e[k], v); };
    if (state.focus === 'pricing') { up('pricing', 1); up('faq', 0.35); }
    if (state.focus === 'product') { up('how', 0.9); up('features', 0.85); up('stories', 0.3); }
    if (state.focus === 'faq') { up('faq', 1); up('pricing', 0.35); }
    if (state.team) up('pricing', 0.85);
    if (state.pain === 'meetings') { up('how', 1); up('stories', 0.6); up('features', 0.5); }
    else if (state.pain) { up('features', 1); up('stories', 0.45); if (state.pain === 'tools') up('how', 0.75); }
    if (state.topic) up('faq', 0.9);
    return e;
  }

  // FLIP: remember where things were, change the layout, then animate each
  // element from its old position to its new one.
  function flip(change) {
    const els = $$('.page > .section, .card, .quote, .faq details, .steps li');
    const before = new Map(els.map((el) => [el, el.getBoundingClientRect()]));
    change();
    if (reduceMotion()) return;
    els.forEach((el) => {
      const a = before.get(el);
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
          { duration: 750, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
        );
      }
    });
  }

  function buildPage() {
    const e = emphasis();
    const any = Math.max(...Object.values(e)) > 0;
    const c = clarity();

    root.style.setProperty('--page-clarity', c.toFixed(3));
    root.classList.toggle('is-mirage', c < 0.6);
    root.dataset.reading = [...state.reading].join(' ');

    // Most relevant first; the hero always stays on top.
    const ranked = Object.keys(sections)
      .filter((k) => k !== 'hero')
      .sort((a, b) => e[b] - e[a]);

    flip(() => {
      sections.hero.style.order = 0;
      ranked.forEach((k, i) => { sections[k].style.order = i + 1; });

      Object.entries(sections).forEach(([k, el]) => {
        el.style.setProperty('--grow', e[k].toFixed(3));
        el.style.setProperty('--shrink', (any ? Math.max(0, 0.85 - e[k] * 1.2) : 0).toFixed(3));
        // Relevant sections solidify ahead of the rest.
        el.style.setProperty('--clarity', Math.min(1, c + e[k] * 0.45).toFixed(3));
      });

      // Item-level highlights
      $$('.is-match').forEach((el) => { el.classList.remove('is-match'); el.style.order = ''; });
      $$('.plan__fit').forEach((el) => { el.textContent = ''; });
      $$('.faq details').forEach((d) => { d.open = false; });

      if (state.pain) {
        $$(`[data-match="${state.pain}"]`).forEach((el) => { el.classList.add('is-match'); el.style.order = -1; });
      }
      if (state.team) {
        const plan = $(`.plan[data-match="${planFor(state.team)}"]`);
        plan.classList.add('is-match');
        $('.plan__fit', plan).textContent = `Best fit for ${teamText(state.team)}`;
      }
      if (state.topic) {
        const d = $(`.faq details[data-match="${state.topic}"]`);
        d.classList.add('is-match');
        d.style.order = -1;
        d.open = true;
      }
    });
  }

  /* ---------------------------------------------------------------------
     Chat rendering
     --------------------------------------------------------------------- */

  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion() ? Math.min(ms, 150) : ms));

  function addMessage(text, who) {
    const p = document.createElement('p');
    p.className = `msg msg--${who}`;
    p.textContent = text;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  async function botSays(text, delay = 650) {
    guide.classList.add('is-thinking');
    const typing = document.createElement('p');
    typing.className = 'msg msg--bot msg--typing';
    typing.setAttribute('aria-hidden', 'true');
    typing.innerHTML = '<i></i><i></i><i></i>';
    log.append(typing);
    log.scrollTop = log.scrollHeight;
    await wait(delay);
    typing.remove();
    guide.classList.remove('is-thinking');
    addMessage(text, 'bot');
  }

  function showChips(list) {
    chipsEl.replaceChildren(
      ...list.map((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = c.label;
        b.addEventListener('click', () => handle(c.label, c.facts));
        return b;
      })
    );
  }

  async function ask() {
    const [key, q] = nextQuestion();
    state.asking = key;
    if (q) {
      await botSays(q.text, 500);
      showChips(q.chips);
    }
    return !!q;
  }

  /* ---------------------------------------------------------------------
     Conversation
     --------------------------------------------------------------------- */

  let busy = false;

  async function handle(text, presetFacts) {
    if (busy || !text.trim()) return;
    busy = true;
    addMessage(text, 'user');
    chipsEl.replaceChildren();

    const facts = presetFacts || understand(text);

    if (facts.reset) { busy = false; return restart(); }
    if (facts.skip) { busy = false; return skip(); }

    const acks = applyFacts(facts);

    if (!acks.length) {
      await botSays('I didn’t quite catch that. You can type things like “pricing for 5 people” or “I’m dyslexic”, or pick one of these:');
      const [, q] = nextQuestion();
      showChips(q ? q.chips : DOCKED_CHIPS);
      busy = false;
      return;
    }

    await botSays(acks.join(' '));
    buildPage();

    const asked = await ask();
    if (!asked) {
      if (!state.done) {
        await botSays('Your page is ready. I’ll wait in the corner if you want to change anything.');
        await finish();
      } else {
        showChips(DOCKED_CHIPS);
      }
    }
    busy = false;
  }

  /* ---------------------------------------------------------------------
     Guide states: open (centred) → min (bubble) ⇄ docked (panel)
     --------------------------------------------------------------------- */

  function setState(next) {
    const swap = () => {
      guide.classList.remove('is-open', 'is-min', 'is-docked');
      guide.classList.add(`is-${next}`);
      const open = next === 'open';
      root.classList.toggle('guide-open', open);
      pageParts.forEach((el) => { el.inert = open; });
      if (next === 'min') { guide.removeAttribute('role'); guide.removeAttribute('aria-modal'); }
      else { guide.setAttribute('role', 'dialog'); guide.toggleAttribute('aria-modal', open); if (open) guide.setAttribute('aria-modal', 'true'); }
      $('#guide-minimize').hidden = next !== 'docked';
    };
    if (document.startViewTransition && !reduceMotion()) return document.startViewTransition(swap).finished;
    swap();
    return Promise.resolve();
  }

  async function finish() {
    state.done = true;
    state.asking = null;
    buildPage();
    await wait(1400);
    window.scrollTo({ top: 0, behavior: 'instant' });
    await setState('min');
    // Clean up: fully solid sections need no filter at all.
    Object.values(sections).forEach((el) => el.style.removeProperty('--clarity'));
    // Move focus to the most relevant section so keyboard and screen-reader users land there.
    const first = [...page.children].sort((a, b) => a.style.order - b.style.order)[state.focus && state.focus !== 'explore' ? 1 : 0];
    const heading = $('h1, h2', first);
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  async function skip() {
    if (!state.focus) state.focus = 'explore';
    state.readingAsked = true;
    chipsEl.replaceChildren();
    await botSays('No problem, here’s the whole page. I’ll be in the corner if you need me.', 400);
    await finish();
  }

  async function restart() {
    state = fresh();
    log.replaceChildren();
    chipsEl.replaceChildren();
    Object.values(sections).forEach((el) => el.style.setProperty('--clarity', 0.06));
    if (!guide.classList.contains('is-open')) await setState('open');
    buildPage();
    window.scrollTo({ top: 0, behavior: 'instant' });
    input.focus();
    await welcome();
  }

  async function welcome() {
    busy = true;
    await botSays('Hi! I’m the Tidewater guide. Tell me what you’re after and I’ll build this page around you.', 700);
    await ask();
    busy = false;
  }

  /* ---------------------------------------------------------------------
     Wiring
     --------------------------------------------------------------------- */

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    input.value = '';
    handle(text);
  });

  $('#guide-skip').addEventListener('click', () => { if (!busy) { addMessage('Skip and show me the whole page', 'user'); skip(); } });

  $('#guide-bubble').addEventListener('click', async () => {
    await setState('docked');
    if (!chipsEl.children.length) showChips(DOCKED_CHIPS);
    input.focus();
  });

  $('#guide-minimize').addEventListener('click', async () => {
    await setState('min');
    $('#guide-bubble').focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (guide.classList.contains('is-docked')) $('#guide-minimize').click();
    else if (guide.classList.contains('is-open') && !busy) { addMessage('Skip and show me the whole page', 'user'); skip(); }
  });

  // Start
  pageParts.forEach((el) => { el.inert = true; });
  buildPage();
  input.focus();
  welcome();
})();
