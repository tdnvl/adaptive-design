/* ==========================================================================
   All copy for v4, at five levels:

     [ Zen,  Simple,  Standard,  Detailed,  Full ]
        -2     -1        0          1         2

   Standard is the same text as v1-v3. `null` means the element is hidden at
   that level. Arrays render as list items. ==text== renders as a highlight.
   ========================================================================== */

window.COPY = {
  /* Header ----------------------------------------------------------- */
  'nav.features': [null, 'Features', 'Features', 'Features', 'Features'],
  'nav.how':      [null, 'How it works', 'How it works', 'How it works', 'How it works'],
  'nav.pricing':  ['Pricing', 'Pricing', 'Pricing', 'Pricing', 'Pricing'],
  'nav.faq':      [null, null, 'FAQ', 'FAQ', 'FAQ'],
  'header.cta':   [null, 'Try it', 'Start free', 'Start free trial', 'Start your free trial'],

  'announce': [null, null, null, null,
    'New: Friday summaries now post straight to Slack. Your week, written for you.'],

  /* Hero ------------------------------------------------------------- */
  'hero.eyebrow': [null, null,
    'Project planning for teams of 2–50',
    'Weekly planning for teams of 2–50',
    'Weekly planning for teams of 2–50 · Set up in 15 minutes'],
  'hero.title': [
    'Plan the week. Calmly.',
    'Plan your week, together.',
    'Plan the week, not the meeting about the week.',
    'Plan the week, not ==the meeting about the week==.',
    'Stop planning the meeting. ==Start shipping the week.==',
  ],
  'hero.lede': [
    'One quiet plan for your team.',
    'Tidewater keeps your team’s work in one simple, shared plan.',
    'Tidewater turns scattered to-dos into one calm, shared plan. See who’s doing what, spot what’s stuck, and get back to the actual work.',
    'Tidewater turns scattered to-dos into one shared weekly plan. See who’s doing what, catch what’s stuck, and rebalance work before anyone burns out.',
    'Tidewater turns scattered to-dos, Slack threads and spreadsheets into one live weekly plan. See every owner and deadline at a glance, get nudged the moment work stalls, and rebalance the load with a drag.',
  ],
  'hero.cta1': ['Begin', 'Get started', 'See plans and pricing', 'Start free for 14 days', 'Start your free trial'],
  'hero.cta2': [null, null, 'How it works', 'Take the 2-minute tour', 'Book a live demo'],
  'hero.note': [null, null, null,
    'Free for up to 3 people. No credit card.',
    'Free for up to 3 people · No credit card · Cancel any time'],

  /* Stats strip (Full only, built from facts elsewhere on the page) */
  'stat1.value': [null, null, null, null, '15 min'],
  'stat1.label': [null, null, null, null, 'Monday planning, start to finish'],
  'stat2.value': [null, null, null, null, '40+'],
  'stat2.label': [null, null, null, null, 'Integrations with two-way sync'],
  'stat3.value': [null, null, null, null, '50%'],
  'stat3.label': [null, null, null, null, 'Off for nonprofits and schools'],

  /* Features --------------------------------------------------------- */
  'features.eyebrow': [null, null, 'Features', 'Features', 'What you get'],
  'features.title': [
    'Less, but better.',
    'Everything in one place.',
    'Everything a small team needs. Nothing it doesn’t.',
    'Everything a small team needs. ==Nothing it doesn’t.==',
    'Four tools that replace your ==status meeting==, your spreadsheet and your reminder pings.',
  ],
  'f1.title': ['One plan', 'One shared plan', 'One shared plan', 'One shared plan', 'One live, shared plan'],
  'f1.body': [null,
    'Everyone sees the same week.',
    'Every project, task and deadline in a single weekly view, so nobody has to ask “where are we on this?”',
    'Every project, task and deadline in a single weekly view. No more asking “where are we on this?”',
    'Every project, task, owner and deadline in one weekly view that updates live, so status questions answer themselves.'],
  'f1.tag': [null, null, null, null, 'Replaces status meetings'],

  'f2.title': ['Nudges', 'Gentle nudges', 'Gentle nudges', 'Gentle nudges', 'Automatic nudges'],
  'f2.body': [null,
    'We flag work that has stopped moving.',
    'Tidewater notices work that has stalled and quietly flags it before it becomes a fire drill.',
    'Tidewater spots stalled work early and flags it quietly, long before it turns into a fire drill.',
    'Stalled tasks are flagged to their owner automatically, with one click to ask for help or move the date.'],
  'f2.tag': [null, null, null, null, 'Catches slips early'],

  'f3.title': ['Balance', 'Balanced workload', 'Workload at a glance', 'Workload at a glance', 'Workload heat map'],
  'f3.body': [null,
    'See who has too much, and share it out.',
    'See who’s overloaded and who has room, then rebalance by dragging a task from one person to another.',
    'See who’s overloaded and who has room, then rebalance by dragging a task from one person to another.',
    'Everyone’s week as a heat map, so overload shows up instantly. Drag a task to someone with room and both calendars update.'],
  'f3.tag': [null, null, null, null, 'Prevents burnout'],

  'f4.title': ['Your tools', 'Works with your tools', 'Works with your tools', 'Works with your tools', '40+ integrations'],
  'f4.body': [null,
    'Slack, calendar, GitHub and more.',
    'Connects to Slack, Google Calendar, GitHub and 40+ other apps. Two-way sync, no copy-pasting.',
    'Two-way sync with Slack, Google Calendar, GitHub and 40+ other apps, so nobody copies anything twice.',
    'Slack, Google Calendar, GitHub and 40+ more, with two-way sync. Update a task anywhere and it updates everywhere.'],
  'f4.tag': [null, null, null, null, 'No copy-paste'],

  /* How it works ----------------------------------------------------- */
  'how.eyebrow': [null, null, 'How it works', 'How it works', 'Set up in 3 steps'],
  'how.title': [
    'Three steps.',
    'Simple to start.',
    'Up and running before your coffee cools.',
    'Up and running ==before your coffee cools==.',
    'From scattered lists to a shared plan in ==15 minutes==.',
  ],
  's1.title': ['Import', 'Bring your tasks', 'Import what you have', 'Import what you have', 'Import in one click'],
  's1.body': [null,
    'Add tasks from any list or tool.',
    'Pull in tasks from spreadsheets, Trello, Asana or plain lists. Tidewater sorts them by week and owner.',
    'Pull in tasks from spreadsheets, Trello, Asana or plain lists. Tidewater sorts them by week and owner automatically.',
    'Connect Trello, Asana or a spreadsheet and every task arrives sorted by week and owner. Nothing to clean up first.'],
  's2.title': ['Plan', 'Plan on Monday', 'Plan on Monday', 'Plan on Monday', 'Plan in 15 minutes'],
  's2.body': [null,
    'A short check-in sets the week.',
    'A 15-minute guided check-in sets the week’s priorities. Everyone sees the same plan.',
    'A guided 15-minute check-in sets the week’s priorities. Everyone leaves with the same plan.',
    'A guided 15-minute check-in replaces the hour-long status meeting. Priorities, owners and deadlines agreed before 10am.'],
  's3.title': ['Work', 'Work as usual', 'Work the rest of the week', 'Work the rest of the week', 'Work where you already are'],
  's3.body': [null,
    'Updates happen on their own.',
    'Updates happen where you already work. Friday’s summary writes itself.',
    'Updates happen in Slack, GitHub and your calendar. Friday’s summary writes itself.',
    'Updates flow in from Slack, GitHub and your calendar. On Friday a written summary lands in every inbox, ready to forward.'],
  'how.callout': [null, null, null,
    'Your first Monday plan takes about 15 minutes.',
    'Tip: invite your team before Monday. The guided check-in works best when everyone joins.'],

  /* Pricing ---------------------------------------------------------- */
  'pricing.eyebrow': [null, null, 'Pricing', 'Pricing', 'Plans and pricing'],
  'pricing.title': [
    'Simple pricing.',
    'Fair, simple pricing.',
    'Simple pricing that grows with you.',
    'Simple pricing that ==grows with you==.',
    'Start free. ==Upgrade when your team grows.==',
  ],
  'pricing.intro': [null,
    'Every plan has unlimited projects.',
    'Every plan includes unlimited projects. Pay monthly or save 20% yearly. Cancel any time.',
    'Every plan includes unlimited projects. Pay monthly or save 20% yearly. Cancel any time, no questions asked.',
    'Unlimited projects on every plan · Save 20% with yearly billing · Cancel any time'],

  'p1.per': ['free', 'free, up to 3 people', 'free for up to 3 people', 'free for up to 3 people', 'free forever for up to 3 people'],
  'p1.list': [null,
    ['The basics, free.'],
    ['Weekly plan and task board', '3 integrations', '30 days of history'],
    ['Weekly plan and task board', '3 integrations', '30 days of history', 'Unlimited projects'],
    ['Weekly plan and task board', '3 integrations', '30 days of history', 'Unlimited projects', 'No credit card needed']],
  'p1.cta': ['Start', 'Start free', 'Start free', 'Start free', 'Create a free workspace'],

  'p2.badge': [null, null, 'Most popular', 'Most popular', 'Most popular · Best value'],
  'p2.per': ['per person', 'per person, per month', 'per person / month', 'per person / month', 'per person / month, or $9.60 billed yearly'],
  'p2.list': [null,
    ['Everything most teams need.'],
    ['Everything in Starter', 'Workload view and nudges', 'Unlimited integrations', 'Unlimited history'],
    ['Everything in Starter', 'Workload view and nudges', 'Unlimited integrations', 'Unlimited history', '14-day free trial'],
    ['Everything in Starter', 'Workload heat map and nudges', 'Unlimited integrations, two-way sync', 'Unlimited history', 'Friday summaries in Slack', '14-day free trial, no card']],
  'p2.cta': ['Try', 'Try Team', 'Try Team free for 14 days', 'Try Team free for 14 days', 'Start 14-day trial, no card'],

  'p3.per': ['per person', 'per person, per month', 'per person / month', 'per person / month', 'per person / month, or $19.20 billed yearly'],
  'p3.list': [null,
    ['For larger, growing teams.'],
    ['Everything in Team', 'SSO and audit log', 'Priority support', 'Dedicated onboarding'],
    ['Everything in Team', 'SSO and audit log', 'Priority support', 'Dedicated onboarding'],
    ['Everything in Team', 'SSO and audit log', 'Priority support', 'Dedicated onboarding', 'Data in the EU or US, your choice']],
  'p3.cta': ['Talk', 'Talk to us', 'Talk to us', 'Talk to us', 'Book a call with sales'],

  'pricing.callout': [null, null, null,
    'Nonprofits and schools get 50% off Team and Business.',
    'Nonprofits and schools: 50% off Team and Business. Switching plans is instant and prorated.'],

  /* Stories ---------------------------------------------------------- */
  'stories.eyebrow': [null, null, 'Customer stories', 'Customer stories', 'What teams say'],
  'stories.title': [
    'Calmer weeks.',
    'Teams feel the difference.',
    'Teams that stopped drowning in status updates.',
    'Teams that ==stopped drowning== in status updates.',
    'From an hour of status updates to ==fifteen minutes==.',
  ],
  'q1.text': [
    'Our Monday meeting is fifteen minutes now.',
    'We cut our Monday meeting to fifteen minutes.',
    'We cut our Monday meeting from an hour to fifteen minutes. Nobody misses the old one.',
    'We cut our Monday meeting from an hour to ==fifteen minutes==. Nobody misses the old one.',
    'We cut our Monday meeting from an hour to ==fifteen minutes==. Nobody misses the old one, and everyone knows the plan by 10am.',
  ],
  'q1.who': ['Priya', 'Priya, design studio', 'Priya N., Operations lead at a 12-person design studio', 'Priya N., Operations lead at a 12-person design studio', 'Priya N. · Operations lead · 12-person design studio'],
  'q2.text': [null,
    'We finally saw who was overloaded.',
    'The workload view showed us we’d been piling everything on two people. That alone paid for it.',
    'The workload view showed us we’d been piling everything on two people. ==That alone paid for it.==',
    'The workload view showed us we’d been piling everything on two people. ==That alone paid for it== in the first month.',
  ],
  'q2.who': [null, 'Marcus, agency founder', 'Marcus O., Founder of a 25-person agency', 'Marcus O., Founder of a 25-person agency', 'Marcus O. · Founder · 25-person agency'],

  /* FAQ -------------------------------------------------------------- */
  'faq.eyebrow': [null, null, 'FAQ', 'FAQ', 'Before you start'],
  'faq.title': ['Questions', 'Questions', 'Questions, answered.', 'Questions, answered.', 'Everything you need to know before you start.'],
  'faq1.q': ['Is it free?', 'Is it free?', 'Is there really a free plan?', 'Is there really a free plan?', 'Is there really a free plan?'],
  'faq1.a': ['Yes, for up to three people.', 'Yes, for up to 3 people.', 'Yes. Starter is free forever for up to 3 people. No credit card needed.', 'Yes. Starter is free forever for up to 3 people. No credit card needed.', 'Yes. Starter is free forever for up to 3 people, with no credit card and no time limit.'],
  'faq2.q': [null, 'Can I change plans?', 'Can I switch plans later?', 'Can I switch plans later?', 'Can I switch plans later?'],
  'faq2.a': [null, 'Yes, any time.', 'Any time. Upgrades take effect immediately and we prorate the difference. Downgrades apply at your next billing date.', 'Any time. Upgrades take effect immediately and we prorate the difference. Downgrades apply at your next billing date.', 'Any time. Upgrades are instant and prorated to the day. Downgrades apply at your next billing date, and you keep your history.'],
  'faq3.q': [null, null, 'Do you offer discounts for nonprofits?', 'Do you offer discounts for nonprofits?', 'Do you offer discounts for nonprofits?'],
  'faq3.a': [null, null, 'Registered nonprofits and schools get 50% off Team and Business. Just ask.', 'Registered nonprofits and schools get 50% off Team and Business. Just ask.', 'Yes: 50% off Team and Business for registered nonprofits and schools. Ask us and we’ll apply it to your account.'],
  'faq4.q': [null, null, 'Where is my data stored?', 'Where is my data stored?', 'Where is my data stored, and is it secure?'],
  'faq4.a': [null, null, 'In the EU or US, your choice, encrypted at rest and in transit.', 'In the EU or US, your choice, encrypted at rest and in transit.', 'In the EU or US, your choice. Everything is encrypted at rest and in transit, and Business adds SSO and an audit log.'],
  'faq5.q': [null, null, null, null, 'Can I import from Trello or Asana?'],
  'faq5.a': [null, null, null, null, 'Yes. Connect either one, or upload a spreadsheet, and your tasks arrive sorted by week and owner.'],

  /* Footer ----------------------------------------------------------- */
  'footer.text': [
    'Tidewater',
    'Tidewater is a fictional product.',
    'Tidewater is a fictional product for this adaptive design prototype.',
    'Tidewater is a fictional product for this adaptive design prototype.',
    'Tidewater is a fictional product for this adaptive design prototype. v4: the zen-to-power slider.',
  ],
};

window.LEVEL_NAMES = ['Zen', 'Simple', 'Standard', 'Detailed', 'Full power'];
