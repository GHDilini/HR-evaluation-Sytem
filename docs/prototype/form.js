/* The evaluation form for the first three stages: KPI setup, Blind (own side only) and Revealed (both sides).
   While a side is being filled in, each part of the form is its own page: form-standards.html, form-management.html and so on.
   Those pages set data-section on <body>; form.html has none and shows everything that is not being edited. */
(function () {
  var P = window.PES, h = P.h;
  var f = P.currentForm(), role = P.roleOn(f);
  // A director reads the form the same way HR does: both sides, nothing to fill in.
  var isDirectorView = role === 'director';
  if (isDirectorView) role = 'hr';
  var content = P.page({ id: !f ? 'tasks' : role === 'employee' ? 'mine' : role === 'lead' ? 'team' : isDirectorView ? 'tasks' : 'hr' });
  if (!f || !role) return P.denied(content);

  var emp = P.PEOPLE[f.employee], lead = P.PEOPLE[f.lead], comps = P.compsFor(f);
  var base = 'sides.' + role + '.';
  var NEED = 'Add an example for ratings of 1, 2 or 5.';
  var SECTIONS = [{ key: 'standards', file: 'form-standards.html', name: 'Standards' }]
    .concat(comps.some(function (c) { return c.mgr; }) ? [{ key: 'management', file: 'form-management.html', name: 'Management' }] : [])
    .concat([{ key: 'overall', file: 'form-overall.html', name: 'Overall review' }, { key: 'development', file: 'form-development.html', name: 'Development' }, { key: 'kpis', file: 'form-kpis.html', name: 'KPIs' }, { key: 'review', file: 'form-review.html', name: 'Review' }]);
  var pageKey = document.body.getAttribute('data-section'); // null on form.html
  var section = SECTIONS.map(function (x) { return x.key; }).indexOf(pageKey), LAST = SECTIONS.length - 1;
  var showErrors = !!(f.showErr || {})[role], savedAt = P.clock(); // showErrors is kept on the form so it follows you from page to page
  function secIndex(key) { return SECTIONS.map(function (x) { return x.key; }).indexOf(key); }
  function leave(file) { P.save(); window.location.replace(file); }
  var notice = content.innerHTML; // a message carried over from the previous page, shown once
  var other = role === 'employee' ? 'your lead' : emp.first;

  if (role === 'hr' && f.stage !== 'kpi_setup' && f.stage !== 'blind') { P.audit('answers.read_by_hr', emp.name); P.save(); }

  function mySide() { return f.sides[role]; }
  function fid(path) { return 'f-' + path.replace(/\./g, '-'); }
  function blank(v) { return v === null || v === undefined || String(v).trim() === ''; }

  /* ---------- validation ---------- */
  function collect() {
    var s = mySide(), out = [];
    function req(sec, path, label, msg) { if (blank(P.getPath(f, base + path))) out.push({ sec: sec, path: base + path, label: label, msg: msg }); }
    f.prevKpis.forEach(function (k, i) {
      var n = 'KPI ' + (i + 1);
      req('kpis', 'kpi.' + i + '.status', n + ' progress', 'Choose Met, Partially met or Not done.');
      req('kpis', 'kpi.' + i + '.result', n + ' result', 'Describe the result.');
    });
    comps.forEach(function (c) {
      req(c.mgr ? 'management' : 'standards', 'comp.' + c.id + '.rating', c.label + ' rating', 'Choose a rating.');
      if (P.needsText(s.comp[c.id].rating) && blank(s.comp[c.id].example)) out.push({ sec: c.mgr ? 'management' : 'standards', path: base + 'comp.' + c.id + '.example', label: c.label + ' example', msg: NEED });
    });
    P.QUESTIONS.forEach(function (q, i) {
      req('overall', 'review.' + q.id + '.rating', 'Question ' + (i + 1) + ' rating', 'Choose a rating.');
      req('overall', 'review.' + q.id + '.comment', q.comment, 'Add a comment for this question.');
    });
    s.dev.forEach(function (d, i) {
      req('development', 'dev.' + i + '.objective', 'Objective ' + (i + 1), 'Enter the objective.');
      req('development', 'dev.' + i + '.action', 'Objective ' + (i + 1) + ' action', 'Enter an action for this objective.');
    });
    return out;
  }
  function touched(i) {
    var s = mySide();
    if (i === 'standards' || i === 'management') return comps.some(function (c) { return !!c.mgr === (i === 'management') && (s.comp[c.id].rating || !blank(s.comp[c.id].example)); });
    if (i === 'overall') return P.QUESTIONS.some(function (q) { return s.review[q.id].rating || !blank(s.review[q.id].comment); });
    if (i === 'development') return s.dev.some(function (d) { return !blank(d.objective) || !blank(d.action) || !blank(d.support); });
    if (i === 'kpis') return s.kpi.some(function (k) { return !blank(k.result) || k.status; });
    return false;
  }

  /* ---------- field builders ---------- */
  var errMap = {};
  function errFor(path) { var m = errMap[path]; return m && (showErrors || m === NEED) ? m : ''; }
  function errDiv(path, msg) { return '<div class="err" id="' + fid(path) + '-err"' + (msg ? '' : ' hidden') + ' role="alert">' + P.icon('error') + '<span>' + h(msg || NEED) + '</span></div>'; }
  function input(path, label, o) {
    o = o || {};
    var v = P.getPath(f, path), id = fid(path), err = errFor(path), cls = 'input' + (err ? ' invalid' : '');
    var control = o.area
      ? '<textarea class="' + cls + '" id="' + id + '" data-path="' + path + '"' + (o.need ? ' data-need' : '') + ' rows="3" maxlength="4000">' + h(v) + '</textarea>'
      : '<input class="' + cls + '" id="' + id + '" data-path="' + path + '" type="' + (o.type || 'text') + '" value="' + h(v) + '" maxlength="4000"' + (o.attrs || '') + '>';
    return '<div class="field"' + (o.width ? ' style="max-width:' + o.width + '"' : '') + '><label for="' + id + '">' + h(label) + '</label>' + control + errDiv(path, err) + '</div>';
  }
  function rating(path, label, anchors) {
    var id = fid(path) + '-l';
    return '<div class="field"><div class="label" id="' + id + '">' + h(label) + '</div>' + P.scaleHtml(path, P.getPath(f, path), id, anchors) + errDiv(path, errFor(path)) + '</div>';
  }
  function status(path, label) {
    var id = fid(path) + '-l';
    return '<div class="field"><div class="label" id="' + id + '">' + h(label) + '</div>' + P.statusPick(path, P.getPath(f, path), id) + errDiv(path, errFor(path)) + '</div>';
  }

  /* ---------- read-only pieces, shared by the review, waiting and comparison views ---------- */
  function partHead(c) { return c.first ? '<h3>' + h(c.part) + (c.mgr ? ' <span class="muted" style="font-weight:400">(managers only)</span>' : '') + '</h3>' : ''; }
  function text(v) { return blank(v) ? '<span class="muted">Not answered</span>' : h(v); }
  function kpiCell(x) { return '<div>' + P.statusHtml(x.status) + '</div><p class="small pre">' + text(x.result) + '</p>'; }
  function compCell(x) { return P.ratingHtml(x.rating) + (blank(x.example) ? '' : '<p class="small pre">' + h(x.example) + '</p>'); }
  function reviewCell(x) { return P.ratingHtml(x.rating) + '<p class="small pre">' + text(x.comment) + '</p>'; }
  function ask(q) { return role === 'employee' ? q.employee : q.lead.replace('your team member', emp.first); }
  function devCell(list) {
    return list.map(function (d, i) { return '<div class="stack-sm small"><div class="pre"><b>Objective ' + (i + 1) + ':</b> ' + text(d.objective) + '</div><div class="pre"><b>Action:</b> ' + text(d.action) + '</div>' + (blank(d.support) ? '' : '<div class="pre"><b>Support:</b> ' + h(d.support) + '</div>') + '</div>'; }).join('');
  }
  function summary(s) {
    var out = '<section class="card"><h2>Performance standards</h2>' + comps.map(function (c) { return '<div class="stack-sm"><h3>' + h(c.title) + '</h3>' + compCell(s.comp[c.id]) + '</div>'; }).join('') + '</section>';
    out += '<section class="card"><h2>Overall review</h2>' + P.QUESTIONS.map(function (q) { return '<div class="stack-sm"><h3>' + h(ask(q)) + '</h3>' + reviewCell(s.review[q.id]) + '</div>'; }).join('') + '</section>';
    out += '<section class="card"><h2>Development</h2>' + devCell(s.dev) + '</section>';
    out += '<section class="card"><h2>KPIs from last cycle</h2>' + f.prevKpis.map(function (k, i) { return '<div class="stack-sm"><h3>' + h(k.name) + '</h3><p class="xs muted">Target: ' + h(k.target) + '</p>' + kpiCell(s.kpi[i]) + '</div>'; }).join('') + '</section>';
    return out + P.nextKpis(f);
  }

  /* ---------- KPI setup ---------- */
  function kpiErrors() {
    var out = {};
    f.kpiDraft.forEach(function (k, i) {
      if (blank(k.name)) out['kpiDraft.' + i + '.name'] = 'Enter a name for this KPI.';
      if (blank(k.target)) out['kpiDraft.' + i + '.target'] = 'Enter a target for this KPI.';
    });
    return out;
  }
  function kpiSetup() {
    if (role !== 'lead') return P.banner('', 'info', (role === 'employee' ? '<b>Your review form isn\'t open yet.</b> Your lead is setting your KPIs for the coming year first.' : h(lead.name) + ' is setting the KPIs.') + ' The review form opens when they are published. Due ' + P.date(P.dueOf(f)) + '.');
    if (!f.kpiDraft) f.kpiDraft = [{ name: '', target: '' }, { name: '', target: '' }, { name: '', target: '' }];
    errMap = showErrors ? kpiErrors() : {};
    var n = f.kpiDraft.length;
    var out = P.banner('', 'info', 'Set 3 to 6 KPIs for ' + h(emp.first) + ' for the coming year. Each needs a name and a target. Their progress is recorded in the ' + (P.YEAR + 1) + ' evaluation. ' + h(emp.first) + ' can\'t open the review form until you publish them. Due ' + P.date(P.dueOf(f)) + '.');
    out += f.kpiDraft.map(function (k, i) {
      return '<fieldset class="card"><legend>KPI ' + (i + 1) + '</legend>' + input('kpiDraft.' + i + '.name', 'Name') + input('kpiDraft.' + i + '.target', 'Target') +
        (n > 3 ? '<button type="button" class="btn sm" data-del-kpi="' + i + '" style="align-self:flex-start">Remove this KPI</button>' : '') + '</fieldset>';
    }).join('');
    out += '<div class="row between"><button type="button" class="btn" data-add-kpi' + (n >= 6 ? ' disabled' : '') + '>Add another KPI</button><span class="small muted">' + n + ' of 6' + (n >= 6 ? '. That is the most a form can have.' : '') + '</span></div>';
    out += '<div class="row between" style="border-top:1px solid var(--border);padding-top:16px"><span class="due" id="save-status">' + P.icon('check') + 'Saved at ' + savedAt + '</span><button type="button" class="btn primary" data-publish>Publish KPIs</button></div>';
    return out;
  }

  /* ---------- Blind: the editor ---------- */
  function stepper(errs) {
    return '<ol class="stepper" aria-label="Form pages">' + SECTIONS.map(function (sec, i) {
      var name = sec.name, bad = errs.filter(function (e) { return e.sec === sec.key; }).length;
      var st = i === LAST ? (errs.length ? 'none' : 'done') : !bad ? 'done' : showErrors ? 'bad' : touched(sec.key) ? 'progress' : 'none';
      var label = { done: i === LAST ? 'Ready to submit' : 'Complete', bad: 'Has errors', progress: 'In progress', none: 'Not started' }[st];
      return '<li class="' + st + '"' + (i === section ? ' aria-current="step"' : '') + '><button type="button" data-step="' + i + '"><span class="bar"></span><span class="name">' + (st === 'done' ? P.icon('check') : st === 'bad' ? P.icon('error') : '') + (i + 1) + ' ' + name + '</span><span class="state">' + label + '</span></button></li>';
    }).join('') + '</ol>';
  }
  // Paging inside a form page: three standards or KPIs at a time.
  function pageKey_(sec) { return 'self-' + role + '-' + f.id + '-' + sec; }
  function pageCount(sec) { return sec === 'kpis' ? f.prevKpis.length : sec === 'standards' || sec === 'management' ? comps.filter(function (c) { return !!c.mgr === (sec === 'management'); }).length : 0; }
  // Which form page and which page within it holds a field.
  function pageForPath(path) {
    var m = /comp\.([a-z_]+)/.exec(path), k = /kpi\.(\d+)/.exec(path);
    if (m) { var c = comps.filter(function (x) { return x.id === m[1]; })[0], sec = c.mgr ? 'management' : 'standards'; return { sec: sec, page: Math.floor(comps.filter(function (x) { return !!x.mgr === !!c.mgr; }).indexOf(c) / 3) }; }
    if (k) return { sec: 'kpis', page: Math.floor(Number(k[1]) / 3) };
    return null;
  }
  function editor() {
    var s = mySide(), errs = collect(), out = '';
    errMap = {};
    errs.forEach(function (e) { errMap[e.path] = e.msg; });
    out += P.banner('', 'info', (role === 'employee' ? 'Only you can see your answers. Your lead starts their review after you submit, and you see each other\'s answers once both are in.' : h(emp.first) + ' has submitted the self review. You see those answers only after you submit yours, so your review stays independent.') + ' Submit by ' + P.date(P.dueOf(f)) + '.');
    out += stepper(errs);
    if (pageKey === 'standards' || pageKey === 'management') {
      var mgr = pageKey === 'management';
      out += '<div class="stack-sm"><h2>' + (mgr ? 'Part II: Management skills' : 'Part I: Standards for all staff') + '</h2><p class="small muted">' + (mgr ? 'These apply to managers only. ' : '') + 'Choose the level that best describes ' + (role === 'employee' ? 'you' : h(emp.first)) + ' on each one, using the rating levels at the top of the page. 3 Proficient is the expected level for the role. Levels 1, 2 and 5 need an example.</p></div>';
      out += P.pager(pageKey_(pageKey), comps.filter(function (c) { return !!c.mgr === mgr; }).map(function (c) {
        var p = base + 'comp.' + c.id;
        return '<fieldset class="card"><legend>' + h(c.title) + '</legend><p class="small muted">' + h(c.helper) + '</p>' + rating(p + '.rating', 'Level', P.ANCHORS[c.id]) + input(p + '.example', role === 'employee' ? 'Example of your work' : 'Example', { area: true, need: true }) + '</fieldset>';
      }), 3, mgr ? 'skills' : 'standards');
    } else if (pageKey === 'overall') {
      out += '<div class="stack-sm"><h2>Overall review</h2><p class="small muted">Three questions about the year as a whole. Each needs a rating and a comment.</p></div>';
      out += P.QUESTIONS.map(function (q) {
        var p = base + 'review.' + q.id;
        return '<fieldset class="card"><legend>' + h(ask(q)) + '</legend>' + rating(p + '.rating', 'Rating') + input(p + '.comment', q.comment, { area: true }) + '</fieldset>';
      }).join('');
    } else if (pageKey === 'development') {
      var n = s.dev.length;
      out += '<div class="stack-sm"><h2>Development</h2><p class="small muted">Add 1 to 3 personal development objectives for next year. Each needs an action.</p></div>';
      out += s.dev.map(function (d, i) {
        var p = base + 'dev.' + i;
        return '<fieldset class="card"><legend>Objective ' + (i + 1) + '</legend>' + input(p + '.objective', 'Objective') + input(p + '.action', 'Action') + input(p + '.support', 'Support needed (optional)') +
          (n > 1 ? '<button type="button" class="btn sm" data-del-dev="' + i + '" style="align-self:flex-start">Remove this objective</button>' : '') + '</fieldset>';
      }).join('');
      out += '<button type="button" class="btn" data-add-dev style="align-self:flex-start"' + (n >= 3 ? ' disabled' : '') + '>Add another objective</button>';
    } else if (pageKey === 'kpis') {
      out += '<div class="stack-sm"><h2>KPIs from last cycle</h2><p class="small muted">These KPIs were set in the ' + (P.YEAR - 1) + ' cycle. For each one, say whether it was met, partially met or not done, and describe the result. KPIs don\'t get a 1 to 5 rating.</p></div>';
      out += P.pager(pageKey_('kpis'), f.prevKpis.map(function (k, i) {
        var p = base + 'kpi.' + i;
        return '<fieldset class="card"><legend>' + h(k.name) + '</legend><p class="small muted">Target: ' + h(k.target) + '</p>' + status(p + '.status', 'Progress') + input(p + '.result', 'Result', { area: true }) + '</fieldset>';
      }), 3, 'KPIs') + P.nextKpis(f);
    } else {
      out += '<div class="stack-sm"><h2>Review</h2><p class="small muted">Check your answers. You can\'t change them after you submit.</p></div>';
      if (showErrors && errs.length) {
        out += '<div class="banner bad" role="alert" id="error-summary" tabindex="-1">' + P.icon('error', 'lg') + '<div class="stack-sm"><b>Fix ' + errs.length + (errs.length === 1 ? ' problem' : ' problems') + ' before you submit</b>' +
          errs.map(function (e) { return '<button type="button" class="btn sm ghost" data-step="' + secIndex(e.sec) + '" data-epath="' + e.path + '" style="justify-content:flex-start;color:var(--primary);padding-left:0">' + h(e.label) + ': ' + h(e.msg) + '</button>'; }).join('') + '</div></div>';
      }
      out += summary(s);
    }
    out += '<div class="row between" style="border-top:1px solid var(--border);padding-top:16px"><span class="due" id="save-status">' + P.icon('check') + 'Saved at ' + savedAt + '</span><div class="row">' +
      (function () {
        // Back and Next walk through the pages of this part first, then move to the previous or next part.
        var n = pageCount(pageKey), info = n ? P.pagerInfo(pageKey_(pageKey), n) : { cur: 0, pages: 1 }, k = pageKey_(pageKey);
        var back = info.cur > 0 ? '<button type="button" class="btn" data-page-key="' + k + '" data-page-to="' + (info.cur - 1) + '">Back</button>' : section > 0 ? '<button type="button" class="btn" data-step="' + (section - 1) + '">Back</button>' : '';
        var next = info.cur < info.pages - 1 ? '<button type="button" class="btn primary" data-page-key="' + k + '" data-page-to="' + (info.cur + 1) + '">Next</button>'
          : section < LAST ? '<button type="button" class="btn primary" data-step="' + (section + 1) + '">Next: ' + SECTIONS[section + 1].name + '</button>' : '<button type="button" class="btn primary" data-submit>Submit evaluation</button>';
        return back + next;
      })() + '</div></div>';
    return out;
  }
  function submitted() {
    return P.banner('ok', 'check', 'You\'ve submitted your self review. ' + h(lead.first) + ' is now completing the manager review, and we\'ll email you when it\'s in. Your answers below can\'t be changed.') + summary(mySide()) + P.pdfCard(f.pdf);
  }
  function notOpenYet() {
    return P.banner('', 'clock', '<b>The manager review isn\'t open yet.</b> It opens when ' + h(emp.first) + ' submits the self review, due ' + P.date(P.dueOf(f)) + '. We\'ll email you then.');
  }
  function hrBlind() {
    function line(who, s) { return '<tr><th scope="row">' + h(who) + '</th><td>' + (s.submitted ? '<span class="chip ok">' + P.icon('check') + 'Submitted on ' + P.date(s.submitted) + '</span>' : '<span class="chip">' + P.icon('clock') + 'Not submitted yet</span>') + '</td></tr>'; }
    return P.banner('', 'eyeOff', 'Answers are hidden until both sides have submitted. You can see who has submitted, and nothing else.') +
      '<div class="table-box"><table><thead><tr><th scope="col">Side</th><th scope="col">Status</th></tr></thead><tbody>' + line(emp.name + ' (employee)', f.sides.employee) + line(lead.name + ' (lead)', f.sides.lead) + '</tbody></table></div>';
  }

  /* ---------- Revealed and later: both sides ---------- */
  function row(title, sub, a, b, differs) {
    var eWho = role === 'employee' ? 'You (employee)' : emp.first + ' (employee)', lWho = role === 'lead' ? 'You (lead)' : lead.first + ' (lead)';
    return '<section class="card"><div class="row between"><div class="stack-sm"><h3>' + h(title) + '</h3>' + (sub ? '<p class="xs muted">' + h(sub) + '</p>' : '') + '</div>' + (differs ? '<span class="badge">' + P.icon('diff') + 'Different rating</span>' : '') + '</div>' +
      '<div class="sides"><div class="side"><div class="who">' + h(eWho) + '</div>' + a + '</div><div class="side"><div class="who">' + h(lWho) + '</div>' + b + '</div></div></section>';
  }
  // The appraisal meeting. HR sets it up once both reviews are in; the lead starts final ratings after it.
  function meetingCard(plan, when) {
    var out = '<section class="card soft" id="meeting-card"><div class="stack-sm"><h2>Appraisal meeting</h2>';
    if (plan) out += '<p><b>' + h(when) + '</b></p><p class="small muted">Set up by HR on ' + P.date(plan.setOn) + '. ' + h(emp.name) + ' and ' + h(lead.name) + ' have both been told.</p>';
    else out += '<p class="small muted">' + (role === 'hr' ? 'Choose a date, time and place. ' + h(emp.first) + ' and ' + h(lead.first) + ' are notified straight away, and the Final ratings page opens. The lead enters the final ratings during the meeting, and they are shown after it.' : 'HR has been told that you have both submitted, and is setting up your meeting. You\'ll see the date here and get an email.') + '</p>';
    out += '</div>';
    if (role === 'hr') {
      out += '<div class="row" style="align-items:flex-end"><div class="field" style="flex:0 1 180px"><label for="meet-date">Date</label><input class="input" id="meet-date" type="date" min="' + P.TODAY + '" value="' + (plan ? plan.date : '') + '"></div>' +
        '<div class="field" style="flex:0 1 130px"><label for="meet-time">Time</label><input class="input" id="meet-time" type="time" value="' + (plan ? plan.time : '') + '"></div>' +
        '<div class="field" style="flex:1 1 200px"><label for="meet-place">Place or link</label><input class="input" id="meet-place" type="text" maxlength="200" value="' + h(plan ? plan.place : '') + '"></div>' +
        '<button type="button" class="btn primary" data-plan>' + (plan ? 'Change meeting' : 'Set up meeting') + '</button></div><div class="err" id="meeting-err" hidden role="alert">' + P.icon('error') + '<span></span></div>';
    }
    return out + '</section>';
  }
  var ctab = 0; // which tab of the side-by-side view is open
  function compare() {
    var e = f.sides.employee, l = f.sides.lead, diffs = 0, total = f.prevKpis.length + comps.length + P.QUESTIONS.length;
    var compRows = comps.map(function (c) { var d = e.comp[c.id].rating !== l.comp[c.id].rating; if (d) diffs++; return partHead(c) + row(c.title, '', compCell(e.comp[c.id]), compCell(l.comp[c.id]), d); });
    var review = P.QUESTIONS.map(function (q) { var d = e.review[q.id].rating !== l.review[q.id].rating; if (d) diffs++; return row(q.lead.replace('your team member', emp.first), '', reviewCell(e.review[q.id]), reviewCell(l.review[q.id]), d); });
    var kpis = f.prevKpis.map(function (k, i) { var d = e.kpi[i].status !== l.kpi[i].status; if (d) diffs++; return row(k.name, 'Target: ' + k.target, kpiCell(e.kpi[i]), kpiCell(l.kpi[i]), d); });
    var out = '';
    if (f.stage === 'revealed' || (f.stage === 'final_ratings' && role === 'hr' && f.meetingPlan)) {
      var plan = f.meetingPlan, when = plan ? P.meetingText(plan) : '';
      var seen = role === 'hr' ? h(emp.first) + ' and ' + h(lead.first) + ' have both submitted, so they can each see the other\'s answers. Your view of these answers is recorded in the audit log.' : 'You have both submitted, so you can each see the other\'s answers. Neither side can be edited now.';
      out += P.banner('', 'info', seen + (f.stage === 'final_ratings' ? ' <button type="button" class="btn sm" data-final style="margin-left:8px">Go to final ratings</button>' : ''));
      out += meetingCard(plan, when);
    } else {
      out += P.banner('', 'info', 'These are the answers each of you submitted on your own. This form is now in ' + h(P.STAGES[f.stage].label) + '. <button type="button" class="btn sm" data-final style="margin-left:8px">Go to final ratings</button>');
    }
    // The answers are split into tabs, with the standards shown three at a time.
    var list = [{ name: 'Standards', pager: 'cmp-' + f.id + '-comp', count: compRows.length }, { name: 'Overall review' }, { name: 'Development' }]
      .concat(f.prevKpis.length || f.kpis.length ? [{ name: 'KPIs', pager: 'cmp-' + f.id + '-kpi', count: kpis.length }] : []);
    if (ctab >= list.length) ctab = 0;
    out += P.tabsHtml(list, ctab) + '<p class="small muted">' + diffs + ' of ' + total + ' ratings differ across the form. They are marked "Different rating".</p>';
    var name = list[ctab].name;
    if (name === 'Standards') out += P.pager(list[0].pager, compRows, 3, 'standards');
    else if (name === 'Overall review') out += review.join('');
    else if (name === 'Development') out += row('Development objectives', '', devCell(e.dev), devCell(l.dev), false);
    else out += (kpis.length ? '<h2>KPIs from last cycle</h2>' + P.pager(list[ctab].pager, kpis, 3, 'KPIs') : '') + P.nextKpis(f);
    out += '<div class="row between" style="border-top:1px solid var(--border);padding-top:16px"><span></span><div class="row">' + P.stepNav(list, ctab, '') + '</div></div>';
    out += P.pdfCard(f.pdf);
    return out;
  }

  /* ---------- page ---------- */
  function render() {
    var crumbs = role === 'employee' ? '<a href="tasks.html">My evaluations</a> / ' + h(P.CYCLE) : role === 'lead' ? '<a href="team.html">My team</a> / ' + h(emp.name) + ' / ' + h(P.CYCLE) : '<a href="hr.html">HR</a> / ' + h(emp.name) + ' / ' + h(P.CYCLE);
    var title = role === 'employee' ? (f.stage === 'blind' ? 'Self-evaluation' : 'Your evaluation') : 'Evaluation of ' + emp.name;
    var editing = f.stage === 'kpi_setup' || f.stage === 'blind';
    var selfDone = !!f.sides.employee.submitted;
    var filling = f.stage === 'blind' && role !== 'hr' && !mySide().submitted && (role === 'employee' || selfDone); // the manager review opens after the self review
    if (filling && section < 0) return leave(SECTIONS[0].file); // form.html sends you to the first page of the form
    if (!filling && pageKey) return leave('form.html');
    if (filling) document.title = SECTIONS[section].name + ' - ' + (role === 'employee' ? 'Self-evaluation' : 'Evaluation of ' + emp.name);
    var body = f.stage === 'kpi_setup' ? kpiSetup() : f.stage !== 'blind' ? compare() : role === 'hr' ? hrBlind() : mySide().submitted ? submitted() : !filling ? notOpenYet() : editor();
    content.classList.toggle('narrow', editing);
    content.innerHTML = P.head(crumbs, title, P.chip(f.stage, true)) + notice + (role === 'hr' && f.stage === 'blind' ? '' : P.detailsCard(f)) + (f.stage === 'kpi_setup' || (f.stage === 'blind' && (role === 'hr' || (!filling && !mySide().submitted))) ? '' : P.levelsCard()) + P.progress(f) + body;
    notice = '';
  }
  function saved() { P.save(); savedAt = P.clock(); var el = document.getElementById('save-status'); if (el) el.innerHTML = P.icon('check') + 'Saved at ' + savedAt; }
  function top() { window.scrollTo(0, 0); }

  content.addEventListener('input', function (e) {
    var path = e.target.dataset.path;
    if (!path) return;
    var v = e.target.value;
    P.setPath(f, path, e.target.type === 'number' && v !== '' ? Number(v) : v);
    if (e.target.hasAttribute('data-need')) { // keep the "add an example" message in step with typing
      var need = P.needsText(P.getPath(f, path.replace(/\.[a-z]+$/, '.rating'))) && blank(v), err = document.getElementById(e.target.id + '-err');
      err.hidden = !need; e.target.classList.toggle('invalid', need);
    }
    saved();
  });

  content.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    var d = t.dataset;
    if (d.status) { P.setPath(f, d.status, d.v); saved(); render(); var st = content.querySelector('[data-status="' + d.status + '"][data-v="' + d.v + '"]'); if (st) st.focus(); }
    else if (d.rate) { P.setPath(f, d.rate, Number(d.v)); saved(); render(); var again = content.querySelector('[data-rate="' + d.rate + '"][data-v="' + d.v + '"]'); if (again) again.focus(); }
    else if (d.tab !== undefined) { ctab = Number(d.tab); render(); P.toTabs(); }
    else if (d.pageKey) { P.setPage(d.pageKey, Number(d.pageTo)); render(); var top_ = document.querySelector('ol.stepper[aria-label]') || document.getElementById('tabs'); if (top_) window.scrollTo(0, Math.max(0, top_.getBoundingClientRect().top + window.scrollY - 16)); }
    else if (d.step !== undefined) {
      var target = SECTIONS[Number(d.step)], at = d.epath ? pageForPath(d.epath) : null;
      P.setPage(pageKey_(target.key), at && at.sec === target.key ? at.page : 0); // open the page that holds the field, or start at the first
      P.go(target.file);
    }
    else if ('addDev' in d) { mySide().dev.push({ objective: '', action: '', support: '' }); saved(); render(); }
    else if (d.delDev !== undefined) { mySide().dev.splice(Number(d.delDev), 1); saved(); render(); }
    else if ('addKpi' in d) { f.kpiDraft.push({ name: '', target: '' }); saved(); render(); }
    else if (d.delKpi !== undefined) { f.kpiDraft.splice(Number(d.delKpi), 1); saved(); render(); }
    else if ('pdf' in d) { P.audit('pdf.opened', emp.name); P.save(); P.pdfDialog(f.pdf); }
    else if ('final' in d) { P.openForm(f.id, 'final.html'); }
    else if ('publish' in d) publish();
    else if ('submit' in d) submit();
    else if ('plan' in d) planMeeting();
  });

  function publish() {
    showErrors = true;
    if (Object.keys(kpiErrors()).length) { render(); return; }
    P.dialog({
      title: 'Publish KPIs?', confirm: 'Publish KPIs', cancel: 'Keep editing',
      body: '<p>' + h(emp.first) + ' will see these ' + f.kpiDraft.length + ' KPIs for the coming year, and the review form opens so the self review can start. You can\'t change the KPIs after publishing.</p>',
      onConfirm: function () {
        f.kpis = f.kpiDraft; delete f.kpiDraft;
        P.move(f, 'blind'); P.audit('kpis.published', emp.name); P.save();
        P.flash('ok', 'check', '<b>KPIs published.</b> ' + h(emp.first) + ' can start the self review now. Your manager review opens once it is submitted.');
        P.go('form.html');
      }
    });
  }
  function submit() {
    showErrors = true;
    f.showErr = f.showErr || {}; f.showErr[role] = true; P.save();
    if (collect().length) { render(); top(); var s = document.getElementById('error-summary'); if (s) s.focus(); return; }
    P.dialog({
      title: 'Submit your evaluation?', confirm: 'Submit evaluation', cancel: 'Keep editing',
      body: '<p>You can\'t change it afterwards. ' + (role === 'employee' ? h(lead.first) + ' is then asked to complete the manager review.' : 'You and ' + h(emp.first) + ' will both see each other\'s answers straight away.') + '</p>',
      onConfirm: function () {
        mySide().submitted = P.TODAY;
        P.audit('side.submitted', emp.name);
        if (f.sides.employee.submitted && f.sides.lead.submitted) {
          P.move(f, 'revealed'); f.revealedOn = P.TODAY; P.audit('form.revealed', emp.name); P.audit('hr.notified', emp.name);
          P.hrPeople().forEach(function (id) { P.notify(id, emp.name + ' and ' + lead.name + ' have both submitted their reviews. Set up their appraisal meeting.', f.id); });
          P.notify(role === 'employee' ? f.lead : f.employee, (role === 'employee' ? emp.name : lead.name) + ' has submitted, so you can now see each other\'s answers. HR will set up your meeting.', f.id);
          P.flash('ok', 'check', '<b>Evaluation submitted.</b> You have both submitted, so this form is now Revealed and you can see each other\'s answers. HR has been told and will set up your meeting.');
        } else {
          P.flash('ok', 'check', '<b>Self review submitted.</b> ' + h(lead.first) + ' can now start the manager review. This form stays Blind until that is submitted too.');
        }
        f.showErr[role] = false;
        P.go('form.html');
      }
    });
  }
  function planMeeting() {
    var d = document.getElementById('meet-date').value, t = document.getElementById('meet-time').value, place = document.getElementById('meet-place').value.trim();
    var err = document.getElementById('meeting-err'), msg = '';
    if (!d) msg = 'Choose the date of the meeting.';
    else if (d < P.TODAY) msg = 'The meeting date must be today or later.';
    else if (!t) msg = 'Choose a time for the meeting.';
    else if (!place) msg = 'Enter a place or a meeting link.';
    if (msg) { err.hidden = false; err.querySelector('span').textContent = msg; return; }
    var changed = !!f.meetingPlan;
    f.meetingPlan = { date: d, time: t, place: place, setOn: P.TODAY };
    P.audit(changed ? 'meeting.changed' : 'meeting.scheduled', emp.name);
    var when = P.meetingText(f.meetingPlan), verb = changed ? 'changed' : 'set up';
    P.notify(f.employee, 'HR has ' + verb + ' your appraisal meeting with ' + lead.name + ': ' + when + '. Your final ratings will be shown after the meeting.', f.id, 'final.html');
    P.notify(f.lead, 'HR has ' + verb + ' your appraisal meeting with ' + emp.name + ': ' + when + '. Enter the final ratings on the Final ratings page during the meeting.', f.id, 'final.html');
    f.meetingDate = d;
    if (!changed) startFinal(); // setting up the meeting opens the Final ratings page for the lead, the employee and HR
    P.flash('ok', 'check', '<b>Meeting ' + (changed ? 'changed to ' : 'set up for ') + h(when) + '.</b> ' + h(emp.first) + ' and ' + h(lead.first) + ' have been notified.' + (changed ? '' : ' The Final ratings page is now open.'));
    P.openForm(f.id, changed ? 'form.html' : 'final.html');
  }
  function startFinal() {
    var l = f.sides.lead, e = f.sides.employee, comp = {};
    // Where both sides already chose the same level, that level is filled in. Everything else is left for the manager to enter.
    comps.forEach(function (c) { comp[c.id] = { rating: l.comp[c.id].rating === e.comp[c.id].rating ? l.comp[c.id].rating : null, comment: '' }; });
    f.final = {
      kpi: l.kpi.map(function (k, i) { return { status: k.status === e.kpi[i].status ? k.status : null, rating: null, comment: '' }; }), comp: comp, overall: { rating: null, avg: null }, summary: '',
      dev: f.sides.employee.dev.map(function (x) { return { objective: x.objective, action: x.action, support: x.support }; }), sentOn: null, employeeComment: '', confirmedOn: null
    };
    P.move(f, 'final_ratings'); P.audit('final.opened', emp.name);
  }

  render();
})();
