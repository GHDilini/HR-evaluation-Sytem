/* Shared data, state and layout for the prototype.
   Everything here is made-up sample data kept in the browser; there is no server. */
(function () {
  'use strict';

  var KEY = 'pes-proto-v12';
  // Weights for the overall final rating. Defined up here because the demo data uses them while it is being built.
  var WEIGHTS = { comp: 50, obj: 50 };
  var TODAY = '2026-11-12'; // fixed prototype clock, so due dates always look the same
  var CYCLE = '2026 annual review';
  var YEAR = 2026; // KPIs set in this cycle are reviewed in the next one (YEAR + 1)

  // Proficiency levels. 3 is the expected level for the role.
  var SCALE = [
    { v: 1, short: 'Basic', label: 'Basic', meaning: 'Needs guidance' },
    { v: 2, short: 'Developing', label: 'Developing', meaning: 'Applies the skill with some support' },
    { v: 3, short: 'Proficient', label: 'Proficient', meaning: 'Applies it independently. This is the expected level for the role' },
    { v: 4, short: 'Advanced', label: 'Advanced', meaning: 'Applies it in complex situations, and helps others' },
    { v: 5, short: 'Expert', label: 'Expert', meaning: 'Sets the standard, and shapes how the organisation does it' }
  ];
  // KPIs are not rated 1 to 5. Each one is marked with a progress status.
  var KPI_STATUS = [
    { v: 'met', label: 'Met', tone: 'ok', icon: 'check' },
    { v: 'partial', label: 'Partially met', tone: 'warn', icon: 'clock' },
    { v: 'not_done', label: 'Not done', tone: 'bad', icon: 'x' }
  ];
  // Behavioural examples for each level of each standard (a behaviourally anchored rating scale).
  var ANCHORS = {
    job_knowledge: ['Needs step-by-step guidance on routine parts of the role.', 'Handles routine tasks, and asks for help with unfamiliar ones.', 'Handles the full range of the role without help.', 'Solves unusual or complex cases, and colleagues come to them for answers.', 'Is the recognised authority; writes the guides and training others learn from.'],
    quality_of_work: ['Work often needs correcting before it can be used.', 'Work is usable after a review catches a few errors.', 'Work is accurate and complete the first time.', 'Keeps quality high on complex or rushed work, and reviews others\' work well.', 'Defines the quality standards and checks the whole company follows.'],
    communication: ['Needs help to put updates into clear words; messages often need follow-up questions.', 'Gives clear routine updates with some prompting.', 'Explains work clearly to colleagues and customers, and listens well.', 'Presents complex issues clearly to senior management.', 'Shapes how the company communicates, and coaches others to present well.'],
    problem_solving: ['Needs someone else to work out what is wrong and what to do.', 'Solves familiar problems, and needs support to find the cause of new ones.', 'Finds the cause of everyday problems and fixes them unaided.', 'Untangles problems that cross teams or systems, and guides others through them.', 'Creates the methods the company uses to prevent and solve problems.'],
    service_orientation: ['Responds to customers only when reminded.', 'Responds on time for simple requests, with guidance on difficult ones.', 'Meets customer needs reliably and politely without supervision.', 'Calms difficult situations, anticipates needs and helps colleagues do the same.', 'Sets the service standards others follow, and improves how the company serves customers.'],
    teamwork: ['Works mostly alone, and needs prompting to share or help.', 'Cooperates when asked, and shares information with some reminding.', 'Is reliable, respectful and contributes without being asked.', 'Brings people together across teams, and resolves friction.', 'Shapes the way teams across the company work together.'],
    initiative_reliability: ['Needs frequent reminders to finish assigned work.', 'Finishes assigned work with occasional reminders.', 'Finishes work on time without reminding, and raises risks early.', 'Takes on unassigned problems and sees them through, including complex ones.', 'Starts improvements that change how the company works.'],
    attendance: ['Is often late or absent without notice.', 'Is usually on time, with occasional reminders about giving notice.', 'Is present and on time on agreed days, and gives notice of absence.', 'Plans around busy periods so the team is always covered.', 'Sets the example, and helps design working patterns for the team.'],
    company_goals: ['Is unsure how their work connects to the company\'s goals.', 'Understands the goals when explained, and links some work to them.', 'Chooses daily priorities with the company\'s goals in mind.', 'Aligns their team\'s work to the goals, and explains the reasons to others.', 'Helps set the company\'s goals and how they are measured.'],
    strategic_thinking: ['Focuses on today\'s tasks, and needs guidance to see the wider picture.', 'Spots trends when prompted, and suggests small improvements.', 'Identifies trends that affect the team and proposes realistic improvements.', 'Turns a long-term vision into plans across several teams.', 'Shapes the company\'s strategy and direction.'],
    fiscal_responsibility: ['Needs guidance to stay within the budget.', 'Stays within the budget with some oversight.', 'Manages the budget independently and avoids waste.', 'Finds savings in complex areas, and teaches the team to conserve resources.', 'Sets the spending principles the company follows.'],
    individual_leadership: ['Needs coaching to guide or motivate others.', 'Leads small tasks with support from their own manager.', 'Sets a positive example and builds commitment in their team.', 'Leads through difficult change, and develops other leaders.', 'Defines the leadership standards for the company.'],
    planning_organising: ['Needs help to plan work and set priorities.', 'Plans their own work, with support on larger pieces.', 'Plans the team\'s work, assigns people well and follows up on results.', 'Coordinates plans that involve several teams or depend on other work.', 'Designs the planning approach the company uses.']
  };

  // Performance standards, rated by both sides. Part II applies only when the person being evaluated is a manager.
  var COMPS = [
    { id: 'job_knowledge', label: 'Job knowledge', helper: 'Knows what the role needs and applies that knowledge to daily responsibilities.' },
    { id: 'quality_of_work', label: 'Quality of work', helper: 'Work is accurate, valuable and meets the expected standard.' },
    { id: 'communication', label: 'Communication', helper: 'Communicates clearly with colleagues and customers, listens well and gives clear input.' },
    { id: 'problem_solving', label: 'Problem solving', helper: 'Reasons through problems soundly and reaches decisions that fit the task, needs and resources.' },
    { id: 'service_orientation', label: 'Service orientation', helper: 'Gives a high level of service to internal and external customers.' },
    { id: 'teamwork', label: 'Teamwork', helper: 'Reliable, cooperative and respectful, and contributes to the team\'s work.' },
    { id: 'initiative_reliability', label: 'Initiative and reliability', helper: 'Shows energy and ability, and finishes assigned work professionally with little reminding.' },
    { id: 'attendance', label: 'Attendance and punctuality', helper: 'Is present and on time on agreed working days.' },
    { id: 'company_goals', label: 'Commitment to company goals', helper: 'Keeps the company\'s objectives in mind in day-to-day work.' },
    { id: 'strategic_thinking', mgr: true, label: 'Strategic thinking', helper: 'Spots trends that affect the company, proposes ways to improve performance and helps turn a realistic vision into efficient work.' },
    { id: 'fiscal_responsibility', mgr: true, label: 'Fiscal responsibility', helper: 'Helps the company achieve more without extra spending, and explains to staff why resources should be conserved.' },
    { id: 'individual_leadership', mgr: true, label: 'Individual leadership', helper: 'Uses reasoning, values and enthusiasm to build commitment to company goals, and sets a positive example.' },
    { id: 'planning_organising', mgr: true, label: 'Planning and organising', helper: 'Sets a course of action to reach a goal, assigns people and resources well, and follows up on results.' }
  ];
  // Numbered names shown on screen: 1 to 9 for all staff, M1 to M4 for management skills.
  (function () {
    var n = 0, m = 0;
    COMPS.forEach(function (c) {
      c.title = c.mgr ? 'M' + (++m) + '. ' + c.label : (++n) + '. ' + c.label;
      c.part = c.mgr ? 'Part II: Management skills' : 'Part I: Standards for all staff';
      c.first = c.mgr ? m === 1 : n === 1;
    });
  })();

  // The three overall review questions. Each needs a rating and a comment.
  var QUESTIONS = [
    { id: 'performance', employee: 'Overall, how are you performing this year?', lead: 'Overall, how is your team member performing this year?', comment: 'Performance comments' },
    { id: 'development', employee: 'Are you tracking well against your planned development objectives?', lead: 'Is your team member tracking well against their planned development objectives?', comment: 'Development objectives comments' },
    { id: 'values', employee: 'Are you upholding the organisational expectations and values?', lead: 'Is your team member upholding the organisational expectations and values?', comment: 'Expectations and values comments' }
  ];

  var STAGES = {
    kpi_setup: { label: 'KPI setup', icon: 'target', tone: '', color: 'var(--border)' },
    blind: { label: 'Blind', icon: 'eyeOff', tone: '', color: 'var(--muted)' },
    revealed: { label: 'Revealed', icon: 'eye', tone: '', color: 'var(--accent)' },
    final_ratings: { label: 'Final ratings', icon: 'pencil', tone: '', color: 'var(--primary)', faded: true },
    employee_approval: { label: 'Employee approval', icon: 'inbox', tone: 'warn', color: 'var(--accent)', faded: true },
    awaiting_confirmation: { label: 'HR confirmation', icon: 'clock', tone: 'warn', color: 'var(--primary)' },
    director_signoff: { label: 'Director sign-off', icon: 'lock', tone: 'warn', color: 'var(--success)', faded: true },
    locked: { label: 'Review done', icon: 'check', tone: 'ok', color: 'var(--success)' }
  };

  var DUE = { kpi_setup: '2026-11-16', blind: '2026-11-20', revealed: '2026-11-27', final_ratings: '2026-12-04', employee_approval: '2026-12-08', awaiting_confirmation: '2026-12-11', director_signoff: '2026-12-16' };

  var PEOPLE = {
    kasun: { director: 'chamari', dept: 'Engineering', joined: '2023-02-06', name: 'Kasun Jayawardena', first: 'Kasun', email: 'kasun.jayawardena@example.test', title: 'Software Engineer', lead: 'ayesha', client: 'Inivos Tech' },
    dilhani: { director: 'sunil', dept: 'Quality Assurance', joined: '2024-06-17', name: 'Dilhani Wickramasinghe', first: 'Dilhani', email: 'dilhani.wickramasinghe@example.test', title: 'QA Engineer', lead: 'ayesha', client: 'Brave' },
    tharindu: { director: 'chamari', dept: 'Engineering', joined: '2022-09-12', name: 'Tharindu Bandara', first: 'Tharindu', email: 'tharindu.bandara@example.test', title: 'Software Engineer', lead: 'ayesha', client: 'ICT' },
    nimali: { director: 'chamari', dept: 'Engineering', joined: '2021-05-10', name: 'Nimali Perera', first: 'Nimali', email: 'nimali.perera@example.test', title: 'Software Engineer', lead: 'ayesha', client: 'Inivos Tech' },
    ayesha: { director: 'chamari', dept: 'Engineering', joined: '2019-03-04', name: 'Ayesha Fernando', first: 'Ayesha', email: 'ayesha.fernando@example.test', title: 'Engineering Lead', lead: 'roshan', isLead: true, client: 'Brave' },
    chamari: { dept: 'Engineering', joined: '2016-01-11', name: 'Chamari Dissanayake', first: 'Chamari', email: 'chamari.dissanayake@example.test', title: 'Director of Engineering', lead: null, isDirector: true },
    roshan: { dept: 'Engineering', joined: '2017-04-03', name: 'Roshan De Silva', first: 'Roshan', email: 'roshan.desilva@example.test', title: 'Engineering Manager', lead: null, isLead: true },
    sunil: { dept: 'Quality Assurance', joined: '2015-07-20', name: 'Sunil Amarasinghe', first: 'Sunil', email: 'sunil.amarasinghe@example.test', title: 'Director of Quality', lead: null, isDirector: true },
    malini: { dept: 'Delivery', joined: '2014-03-17', name: 'Malini Wijeratne', first: 'Malini', email: 'malini.wijeratne@example.test', title: 'Director of Consulting', lead: null, isDirector: true },
    ruwan: { dept: 'Human Resources', joined: '2020-08-03', name: 'Ruwan Silva', first: 'Ruwan', email: 'ruwan.silva@example.test', title: 'HR Officer', lead: null, isHR: true }
  };
  // Employees are grouped by the client or project they work for.
  var CLIENTS = ['Inivos Tech', 'Brave', 'ICT'];
  // The company has two departments. HR works on one at a time, and each has its own dashboard, cycles, people list and audit log.
  var UNITS = [{ key: 'tech', name: 'Inivos Tech' }, { key: 'consultancy', name: 'Inivos Consultancy' }];
  // Each team sits in one department.
  function unitOfTeam(team) { return team === 'Delivery' ? 'Inivos Consultancy' : 'Inivos Tech'; }
  var DEMO_USERS = ['kasun', 'nimali', 'tharindu', 'ayesha', 'ruwan', 'chamari', 'sunil'];
  // A department can have several directors. Who is responsible for each employee comes from the HR system (the `director` field on each person).
  // For the sample rows, the director is worked out from the lead.
  var DIRECTOR_OF_LEAD = { 'Roshan De Silva': 'chamari', 'Ayesha Fernando': 'chamari', 'Sunil Wickramaratne': 'sunil', 'Deepika Senaratne': 'malini' };

  // Forms that exist only as rows on the HR dashboard.
  var OTHERS = [
    { employee: 'Sanduni Rathnayake', lead: 'Roshan De Silva', stage: 'blind', waiting: 'Employee to submit', due: '2026-11-10' },
    { employee: 'Isuru Gunasekara', lead: 'Roshan De Silva', stage: 'blind', waiting: 'Lead to submit', due: '2026-11-10' },
    { employee: 'Nadeesha Karunaratne', lead: 'Roshan De Silva', stage: 'awaiting_confirmation', waiting: 'HR to confirm', due: '2026-12-11' },
    { employee: 'Hasini Abeysekara', lead: 'Roshan De Silva', stage: 'revealed', waiting: 'HR to set up the meeting', due: '2026-11-27' },
    { employee: 'Pasindu Herath', lead: 'Roshan De Silva', stage: 'employee_approval', waiting: 'Employee to agree or disagree', due: '2026-12-08' },
    { employee: 'Nimesha Ekanayake', lead: 'Roshan De Silva', stage: 'director_signoff', waiting: 'Director to sign off', due: '2026-12-16' },
    { employee: 'Malith Senanayake', lead: 'Roshan De Silva', stage: 'locked', waiting: 'Nobody', due: null, lockedOn: '2026-11-06' },
    { employee: 'Sachini Liyanage', lead: 'Roshan De Silva', stage: 'kpi_setup', waiting: 'Lead to publish KPIs', due: '2026-11-09' }
  ];
  // The other 45 forms in the cycle, by stage. With the 5 live forms this makes 50.
  var BASELINE = { kpi_setup: 3, blind: 18, revealed: 8, final_ratings: 4, employee_approval: 3, awaiting_confirmation: 3, director_signoff: 2, locked: 4 };

  var HISTORY = {
    kasun: {
      2025: {
        cycle: '2025 annual review', lockedOn: '2025-12-12', meeting: '2025-12-05', lead: 'Ayesha Fernando', overall: 4,
        reviewed: [
          { name: 'Automate the regression suite', target: '80% of cases automated', status: 'met' },
          { name: 'Reduce defects found after release', target: 'Fewer than 10 a quarter', status: 'met' },
          { name: 'Mentor one new joiner', target: 'Joiner works independently by September', status: 'partial' }
        ],
        set: [{ name: 'Release the reporting screens', target: 'Live by the end of June' }, { name: 'Keep the nightly import reliable', target: 'Above 99% success' }, { name: 'Cut average ticket age', target: 'Below 5 days' }],
        comps: [['1. Job knowledge', 4, 'Learned test automation quickly.'], ['2. Quality of work', 4, 'Thorough testing before every release.'], ['3. Communication', 3, 'Clear in writing; should speak up more in planning.'], ['4. Problem solving', 3, 'Sound approach to defects.'], ['5. Service orientation', 3, 'Helpful with client questions.'], ['6. Teamwork', 4, 'Trained two colleagues in test automation.'], ['7. Initiative and reliability', 3, 'Dependable on assigned work.'], ['8. Attendance and punctuality', 4, 'Reliable all year.'], ['9. Commitment to company goals', 3, 'Keeps release goals in view.']],
        pdf: { file: 'client-evaluation-2025.pdf', size: '0.9 MB', on: '2025-11-20' },
        notes: [{ on: '2026-01-08', text: 'The meeting date was 4 Dec 2025, not 5 Dec 2025. The locked ratings are unchanged.' }]
      },
      2024: {
        cycle: '2024 annual review', lockedOn: '2024-12-13', meeting: '2024-12-06', lead: 'Ayesha Fernando', overall: 3,
        reviewed: [
          { name: 'Complete onboarding to the billing product', target: 'Working alone on tickets by April', status: 'met' },
          { name: 'Close assigned support tickets', target: '90% within 5 days', status: 'partial' },
          { name: 'Write test cases for the invoice module', target: '120 cases', status: 'met' }
        ],
        set: [{ name: 'Automate the regression suite', target: '80% of cases automated' }, { name: 'Reduce defects found after release', target: 'Fewer than 10 a quarter' }, { name: 'Mentor one new joiner', target: 'Joiner works independently by September' }],
        comps: [['1. Job knowledge', 3, 'Learned the product quickly.'], ['2. Quality of work', 3, 'Solid work for a first year.'], ['3. Communication', 3, 'Asks good questions.'], ['4. Problem solving', 3, 'Improving steadily.'], ['5. Service orientation', 3, 'Careful with support tickets.'], ['6. Teamwork', 3, 'Fits in well with the team.'], ['7. Initiative and reliability', 3, 'Finishes what is assigned.'], ['8. Attendance and punctuality', 3, 'Reliable.'], ['9. Commitment to company goals', 3, 'No concerns.']],
        pdf: null, notes: []
      }
    }
  };

  // Two past years for Nimali, so the growth chart has a line to show.
  (function () {
    function comps(ratings, notes) { return COMPS.filter(function (c) { return !c.mgr; }).map(function (c, i) { return [c.title, ratings[i], notes[i] || '']; }); }
    HISTORY.nimali = {
      2025: {
        cycle: '2025 annual review', lockedOn: '2025-12-11', meeting: '2025-12-04', lead: 'Ayesha Fernando', overall: 4, avg: 3.6,
        reviewed: [
          { name: 'Deliver the invoice export feature', target: 'Live by the end of May', status: 'met' },
          { name: 'Fix high-priority defects quickly', target: 'Within 3 working days', status: 'met' },
          { name: 'Document the billing service', target: 'Runbook complete by October', status: 'partial' }
        ],
        set: [{ name: 'Move the billing service to the new platform', target: 'Live by the end of September' }, { name: 'Raise automated test coverage', target: 'From 55% to 75%' }, { name: 'Reduce page load time on the dashboard', target: 'Below 2 seconds' }],
        comps: comps([4, 4, 3, 4, 3, 4, 4, 3, 3], ['Strong grasp of the billing service.', 'Few defects reach testing.', '', 'Found the cause of two long-running faults.', '', 'Helps colleagues without being asked.', 'Reliable on deadlines.', '', '']),
        pdf: null, notes: []
      },
      2024: {
        cycle: '2024 annual review', lockedOn: '2024-12-12', meeting: '2024-12-05', lead: 'Ayesha Fernando', overall: 3, avg: 3.1,
        reviewed: [
          { name: 'Take over support for the payments module', target: 'Working alone by March', status: 'met' },
          { name: 'Reduce build failures', target: 'Fewer than 5 a month', status: 'partial' },
          { name: 'Complete the cloud fundamentals course', target: 'Certificate by August', status: 'not_done' }
        ],
        set: [{ name: 'Deliver the invoice export feature', target: 'Live by the end of May' }, { name: 'Fix high-priority defects quickly', target: 'Within 3 working days' }, { name: 'Document the billing service', target: 'Runbook complete by October' }],
        comps: comps([3, 3, 3, 3, 3, 4, 3, 3, 3], ['', '', '', '', '', 'A dependable team member.', '', '', '']),
        pdf: null, notes: []
      }
    };
    // Tharindu's 2026 review is already finished in the demo data, so two past years give the charts something to compare.
    HISTORY.tharindu = {
      2025: {
        cycle: '2025 annual review', lockedOn: '2025-12-10', meeting: '2025-12-03', lead: 'Ayesha Fernando', overall: 3, avg: 3.2,
        reviewed: [
          { name: 'Deliver assigned features on time', target: '85% delivered on the planned date', status: 'met' },
          { name: 'Write unit tests for new code', target: 'Coverage above 70%', status: 'partial' },
          { name: 'Join the on-call rota', target: 'Handling alerts alone by July', status: 'met' }
        ],
        set: [{ name: 'Deliver the assigned roadmap items', target: '90% delivered on the planned date' }, { name: 'Keep defects found after release low', target: 'Fewer than 8 a quarter' }, { name: 'Share knowledge with the team', target: 'Run 2 internal sessions' }],
        comps: comps([3, 3, 3, 3, 3, 4, 3, 3, 3], ['', '', '', '', '', 'Always willing to help.', '', '', '']),
        pdf: null, notes: []
      },
      2024: {
        cycle: '2024 annual review', lockedOn: '2024-12-11', meeting: '2024-12-04', lead: 'Ayesha Fernando', overall: 3, avg: 2.9,
        reviewed: [
          { name: 'Learn the notification services', target: 'Working alone on tickets by May', status: 'met' },
          { name: 'Close assigned defects', target: '90% within 5 days', status: 'partial' },
          { name: 'Finish the secure coding course', target: 'Certificate by September', status: 'not_done' }
        ],
        set: [{ name: 'Deliver assigned features on time', target: '85% delivered on the planned date' }, { name: 'Write unit tests for new code', target: 'Coverage above 70%' }, { name: 'Join the on-call rota', target: 'Handling alerts alone by July' }],
        comps: comps([3, 3, 3, 2, 3, 3, 3, 3, 3], ['', '', '', 'Needs support to find the cause of new problems.', '', '', '', '', '']),
        pdf: null, notes: []
      }
    };
  })();

  /* ---------- sample forms ---------- */
  function emptySide(n) {
    var kpi = [];
    for (var i = 0; i < n; i++) kpi.push({ status: null, result: '' });
    var comp = {};
    COMPS.forEach(function (c) { comp[c.id] = { rating: null, example: '' }; });
    var review = {};
    QUESTIONS.forEach(function (q) { review[q.id] = { rating: null, comment: '' }; });
    return { submitted: null, kpi: kpi, comp: comp, review: review, dev: [{ objective: '', action: '', support: '' }] };
  }
  function side(submitted, kpi, comp, review, dev) {
    var s = emptySide(kpi.length);
    s.submitted = submitted;
    s.kpi = kpi.map(function (k) { return { status: k[1] >= 100 ? 'met' : 'partial', result: k[0] }; });
    COMPS.forEach(function (c, i) { if (comp[i]) s.comp[c.id] = { rating: comp[i][0], example: comp[i][1] }; });
    if (review) QUESTIONS.forEach(function (q, i) { s.review[q.id] = { rating: review[i][0], comment: review[i][1] }; });
    if (dev) s.dev = dev.map(function (d) { return { objective: d[0], action: d[1], support: d[2] }; });
    return s;
  }
  function seedForms() {
    var std = [{ name: 'Deliver the assigned roadmap items', target: '90% delivered on the planned date' }, { name: 'Keep defects found after release low', target: 'Fewer than 8 a quarter' }, { name: 'Share knowledge with the team', target: 'Run 2 internal sessions' }];
    return {
      kasun: {
        id: 'kasun', employee: 'kasun', lead: 'ayesha', stage: 'kpi_setup', kpiDue: '2026-11-16', kpis: [],
        // KPIs set in the 2025 cycle. Their progress is recorded in this evaluation.
        prevKpis: [{ name: 'Release the reporting screens', target: 'Live by the end of June' }, { name: 'Keep the nightly import reliable', target: 'Above 99% success' }, { name: 'Cut average ticket age', target: 'Below 5 days' }],
        // New KPIs for the coming year: a draft the lead has saved but not published. They are reviewed in the 2027 evaluation.
        kpiDraft: [{ name: 'Lead the design of the invoicing feature', target: 'Design approved by the end of March' }, { name: 'Keep defects found after release low', target: 'Fewer than 6 a quarter' }, { name: 'Mentor one new joiner', target: 'Joiner works independently by September' }],
        pdf: { file: 'client-evaluation-2026.pdf', size: '1.2 MB', on: '2026-11-03', client: 'Northwind Retail (sample client)' },
        sides: {
          employee: side(null,
            [['Released on 14 June, two weeks early.', 100, 4, 'Release notes and the June client demo.'], ['99.6% success since the fix in March.', 100, 4, 'Import dashboard, April to October.'], ['Average age was 4.8 days in October.', 100, 3, 'Monthly support report.']],
            [[4, 'Learned the reporting data model well enough to answer most client questions myself.'], [4, 'Shipped the reporting screens with two minor defects found after release.'], [3, 'Sent weekly progress notes to the client contact.'], [4, 'Found and fixed the root cause of the nightly import failures.'], [4, 'Answered client questions within a day through the release period.'], [3, 'Helped two new joiners settle in and reviewed their first changes.'], [4, 'Took over the nightly import when it failed, without being asked.'], [4, 'In the office on every agreed day and reachable when working from home.'], [3, 'Kept the June release date in view when choosing what to build first.']],
            [[4, 'The early reporting release and a stable nightly import. Estimating larger work is still hard; two tasks ran over.'], [4, 'Completed the cloud fundamentals course and applied it to the deployment scripts.'], [4, 'I work for the team result and raise issues early.']],
            [['Lead the design of one feature from start to release.', 'Own the design review for the invoicing feature in the first quarter.', 'Monthly design sessions with my lead.']]),
          lead: side(null,
            [['Delivered early and stable.', 100, 4, 'Client sign-off on 16 June.'], ['Reliable since March.', 100, 4, 'Import dashboard.'], ['Reached the target late in the year.', 100, 3, 'Support report.']],
            [[4, 'Strong product knowledge for the role.'], [4, 'Consistently careful work. The reporting release needed almost no rework.'], [4, 'Clear, timely updates. The client mentioned this in their evaluation.'], [4, 'Good root-cause thinking on the import issue.'], [4, 'Responsive and professional with the client.'], [3, 'Supports new joiners well.'], [3, 'Reliable on assigned work. I would like to see more follow-up outside the sprint.'], [4, 'Reliable attendance all year.'], [3, 'Understands the release goals, and could link daily choices to them more often.']],
            [[4, 'A strong year, led by the reporting release. Needs to raise risks earlier when estimates slip.'], [3, 'Good progress on deployment tooling. Design ownership is the next step.'], [4, 'Lives the values, especially quality and honesty.']],
            [['Take design ownership of a full feature.', 'Lead the invoicing feature design in the first quarter.', 'Pair with a senior engineer for reviews.']])
        },
        meetingDate: null, final: null, returns: [], lockedOn: null
      },
      dilhani: { id: 'dilhani', employee: 'dilhani', lead: 'ayesha', stage: 'kpi_setup', kpiDue: '2026-11-18', kpis: [], prevKpis: [{ name: 'Automate the checkout regression tests', target: '70% of cases automated' }, { name: 'Shorten the release test cycle', target: 'From 3 days to 2' }, { name: 'Document the test environments', target: 'Guide published by June' }], pdf: null, sides: { employee: emptySide(3), lead: emptySide(3) }, meetingDate: null, final: null, returns: [], lockedOn: null },
      tharindu: {
        id: 'tharindu', employee: 'tharindu', lead: 'ayesha', stage: 'locked', prevKpis: std, kpis: [{ name: 'Lead the notifications feature', target: 'Released by the end of June' }, { name: 'Keep defects found after release low', target: 'Fewer than 6 a quarter' }, { name: 'Share knowledge with the team', target: 'Run 3 internal sessions' }], pdf: null,
        sides: {
          employee: side('2026-11-10',
            [['8 of 9 roadmap items delivered on time.', 89, 3, 'Roadmap tracker.'], ['5 defects a quarter on average.', 100, 4, 'Defect report.'], ['Ran 2 sessions on testing.', 100, 3, 'Session recordings.']],
            [[3, 'I know the notification services well.'], [3, 'My releases needed little rework.'], [3, 'I give short, clear updates in stand-ups.'], [3, 'I traced the duplicate-email defect to its cause.'], [3, 'I answer support questions the same day.'], [4, 'I helped two other teams unblock their releases.'], [3, 'I finish what I take on.'], [3, 'In the office on every agreed day.'], [3, 'I plan my work around the roadmap dates.']],
            [[3, 'A steady year with reliable delivery. I would like larger pieces of work.'], [3, 'I am on track with my automation plan.'], [3, 'I try to put the team first.']],
            [['Lead a medium-sized feature.', 'Take the notifications feature in the second quarter.', 'Weekly check-ins with my lead.']]),
          lead: side('2026-10-14',
            [['8 of 9 items delivered on the planned date.', 89, 3, ''], ['5 defects a quarter, under the limit of 8.', 100, 4, ''], ['Two useful sessions on testing.', 100, 3, '']],
            [[3, 'Solid knowledge of the notification services.'], [4, 'Releases needed very little rework.'], [3, 'Clear, short updates.'], [4, 'Found the cause of the duplicate-email defect quickly.'], [3, 'Answers support questions promptly.'], [4, 'Unblocked two other teams during the September release.'], [3, 'Dependable on assigned work.'], [3, 'Reliable attendance.'], [3, 'Plans around the roadmap dates.']],
            [[3, 'A reliable year. Ready for a larger piece of work.'], [3, 'On track with the automation plan.'], [4, 'Puts the team first.']],
            [['Lead a medium-sized feature.', 'Own the notifications feature from design to release.', 'Fortnightly check-ins with me.']])
        },
        meetingDate: null, final: null, returns: [], lockedOn: null, finished: true
      },
      // Both reviews are submitted, so each side can now see the other's answers. The meeting comes next.
      nimali: {
        id: 'nimali', employee: 'nimali', lead: 'ayesha', stage: 'revealed', revealedOn: '2026-11-11',
        prevKpis: [{ name: 'Move the billing service to the new platform', target: 'Live by the end of September' }, { name: 'Raise automated test coverage', target: 'From 55% to 75%' }, { name: 'Reduce page load time on the dashboard', target: 'Below 2 seconds' }],
        kpis: [{ name: 'Lead the payments redesign', target: 'Released by the end of August' }, { name: 'Keep automated test coverage high', target: 'Above 80%' }, { name: 'Coach one junior engineer', target: 'Junior leads a small feature by October' }],
        pdf: null,
        sides: {
          employee: side('2026-11-09',
            [['Went live on 22 September.', 100, 0, ''], ['Coverage reached 71% by October.', 90, 0, ''], ['Average load time is 1.8 seconds.', 100, 0, '']],
            [[4, 'I designed the billing migration plan and answered most platform questions for the team.'], [4, 'The migration went live with no rollbacks.'], [3, 'I shared weekly migration notes with support and finance.'], [4, 'I found the cause of the slow dashboard queries and fixed them.'], [3, 'I replied to finance requests within a day.'], [4, 'I paired with two colleagues through the migration.'], [4, 'I picked up the load time work without being asked.'], [3, 'In the office on every agreed day.'], [3, 'I planned the migration around the September finance close.']],
            [[4, 'A strong year: the billing migration and a faster dashboard. Test coverage fell short of the target.'], [3, 'I finished the platform course, but have not started the architecture reading.'], [4, 'I share what I learn and raise problems early.']],
            [['Design a service from the start.', 'Own the design of the payments redesign.', 'Design reviews with a senior engineer.']]),
          lead: side('2026-11-11',
            [['Delivered on time with a clean cut-over.', 100, 0, ''], ['71% against a 75% target.', 90, 0, ''], ['Close to the target, but still above 2 seconds at peak times.', 90, 0, '']],
            [[4, 'Deep knowledge of the billing platform.'], [4, 'Careful, well-tested work on the migration.'], [4, 'Clear updates. Finance praised the weekly notes.'], [4, 'Strong analysis of the dashboard performance problem.'], [3, 'Reliable with internal customers.'], [3, 'Works well in pairs. Could involve the wider team earlier.'], [4, 'Took on the load time work unprompted.'], [3, 'Reliable attendance.'], [3, 'Understands the business dates and plans around them.']],
            [[4, 'A very good year, led by the billing migration.'], [3, 'Steady progress. Architecture skills are the next step.'], [4, 'A positive example to the team.']],
            [['Grow into service design.', 'Lead the payments redesign design.', 'Monthly design reviews with me.']])
        },
        meetingDate: null, final: null, returns: [], lockedOn: null
      },
      ayesha: {
        id: 'ayesha', employee: 'ayesha', lead: 'roshan', stage: 'blind',
        prevKpis: [{ name: 'Deliver the 2026 engineering roadmap', target: '85% of items delivered' }, { name: 'Keep the team fully staffed', target: 'No role open longer than 60 days' }, { name: 'Improve release frequency', target: 'From monthly to every two weeks' }],
        kpis: [{ name: 'Deliver the 2027 engineering roadmap', target: '90% of items delivered' }, { name: 'Grow two engineers into senior roles', target: 'Both promoted by December' }, { name: 'Cut the time to fix urgent defects', target: 'Below 2 days on average' }],
        pdf: null,
        sides: {
          employee: side(null,
            [['88% of items delivered.', 100, 4, 'Roadmap review in October.'], ['One role was open for 75 days.', 80, 3, 'Hiring tracker.'], ['Releases every two weeks since May.', 100, 4, 'Release calendar.']],
            [[4, 'Know the product roadmap and its dependencies in detail.'], [5, ''], [4, 'Set up a weekly sync with the support team.']],
            null, null),
          lead: emptySide(3)
        },
        meetingDate: null, final: null, returns: [], lockedOn: null
      }
    };
  }
  // One review that has been through every stage, so the finished view, the charts and the exports can be seen straight away.
  function finishReview(f) {
    var cs = compsFor(f), finals = [3, 4, 3, 4, 3, 4, 3, 3, 3], notes = { 1: 'Releases needed very little rework this year.', 3: 'Traced a long-running defect to its cause.', 5: 'Helped two other teams through the September release.' };
    f.sides.employee.submitted = '2026-10-12';
    f.revealedOn = '2026-10-14';
    f.meetingPlan = { date: '2026-10-21', time: '14:00', place: 'Meeting room 1', setOn: '2026-10-15' };
    f.meetingDate = '2026-10-21';
    var comp = {};
    cs.forEach(function (c, i) { comp[c.id] = { rating: finals[i] || 3, comment: notes[i] || '' }; });
    f.final = {
      comp: comp,
      kpi: [{ status: 'partial', rating: 3, comment: '8 of 9 items delivered on the planned date.' }, { status: 'met', rating: 4, comment: 'Well under the limit all year.' }, { status: 'met', rating: 3, comment: '' }],
      dev: [{ objective: 'Lead a medium-sized feature.', action: 'Own the notifications feature from design to release.', support: 'Fortnightly check-ins with the lead.' }],
      summary: 'A reliable year with steady delivery and strong teamwork. The next step is leading a feature from start to finish.',
      sentOn: '2026-10-21', employeeComment: 'I agree. I look forward to leading the notifications feature.',
      decision: { agreed: true, comment: 'I agree. I look forward to leading the notifications feature.', on: '2026-10-23' },
      confirmedOn: '2026-10-28', hrNote: 'Discussed with management on 27 Oct 2026. No changes.',
      signedOffOn: '2026-11-03', signedOffBy: 'chamari', directorNote: 'Good progress. Agree with the development objective.'
    };
    var o = overallOf(f);
    f.final.overall = { rating: o.level, avg: o.avg, comp: o.comp, obj: o.obj, wc: o.wc, wo: o.wo };
    f.lockedOn = '2026-11-03';
    delete f.finished;
  }
  function seed() {
    return {
      v: 12, viewer: 'ayesha', theme: 'light', currentForm: null, historyPerson: null, flash: null,
      forms: (function () { var fs = seedForms(); Object.keys(fs).forEach(function (k) { if (fs[k].finished) finishReview(fs[k]); }); return fs; })(),
      // Messages the system sends to a person. In the real system each one is also an email.
      notices: [{ to: 'ruwan', on: '2026-11-11', text: 'Nimali Perera and Ayesha Fernando have both submitted their reviews. Set up their appraisal meeting.', form: 'nimali', page: 'form.html', read: false }],
      audit: [
        { at: '2026-11-11 16:05', who: 'Ayesha Fernando', event: 'form.revealed', about: 'Nimali Perera', result: 'Allowed' },
        { at: '2026-11-11 16:05', who: 'Ayesha Fernando', event: 'side.submitted', about: 'Nimali Perera', result: 'Allowed' },
        { at: '2026-11-10 15:40', who: 'Tharindu Bandara', event: 'side.submitted', about: 'Tharindu Bandara', result: 'Allowed' },
        { at: '2026-11-07 11:12', who: 'Kasun Jayawardena', event: 'access.refused', about: 'Tharindu Bandara', result: 'Refused' },
        { at: '2026-11-03 09:30', who: 'Ruwan Silva', event: 'pdf.uploaded', about: 'Kasun Jayawardena', result: 'Allowed' },
        { at: '2026-11-02 02:00', who: 'System', event: 'sync.completed', about: '50 employees', result: 'Allowed' },
        { at: '2026-10-30 10:00', who: 'Ayesha Fernando', event: 'kpis.published', about: 'Tharindu Bandara', result: 'Allowed' },
        { at: '2026-10-26 09:00', who: 'Ruwan Silva', event: 'cycle.opened', about: CYCLE, result: 'Allowed' }
      ]
    };
  }

  /* ---------- storage: localStorage, falling back to window.name ---------- */
  function load() {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw && window.name && window.name.indexOf('{"v":10') === 0) raw = window.name;
    try { var s = raw ? JSON.parse(raw) : null; if (s && s.v === 12 && s.forms) return s; } catch (e) { /* fall through to seed */ }
    return seed();
  }
  var state = load();
  if (!state.notices) state.notices = [];
  function save() {
    var raw = JSON.stringify(state);
    try { window.localStorage.setItem(KEY, raw); } catch (e) { /* storage blocked: window.name still carries it */ }
    window.name = raw;
  }

  /* ---------- small helpers ---------- */
  function h(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function date(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1] + ' ' + p[0];
  }
  function daysBetween(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 86400000); }
  function clock() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  var ICONS = {
    eyeOff: '<path d="M2 2l20 20"/><path d="M6.7 6.7C3.7 8.3 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M10.6 5.1c.5-.1.9-.1 1.4-.1 6.5 0 10 7 10 7a13 13 0 0 1-1.7 2.7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5"/><path d="M12 18h.01"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    error: '<circle cx="12" cy="12" r="10"/><path d="M12 8v5"/><path d="M12 16h.01"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    pencil: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    x: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    diff: '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  function chip(stage, lg) {
    var s = STAGES[stage];
    return '<span class="chip ' + s.tone + (lg ? ' lg' : '') + '">' + icon(s.icon) + (lg ? 'Stage: ' : '') + h(s.label) + '</span>';
  }
  function banner(tone, iconName, html) { return '<div class="banner ' + tone + '" role="status">' + icon(iconName, 'lg') + '<span>' + html + '</span></div>'; }
  function scaleOf(v) { return SCALE.filter(function (s) { return s.v === v; })[0] || null; }
  function ratingLabel(v) { var s = scaleOf(v); return s ? s.label : 'No rating'; }
  function ratingHtml(v) { return v ? '<div class="rating"><b>' + v + '</b><span class="small">' + h(ratingLabel(v)) + '</span></div>' : '<div class="small muted">No rating</div>'; }
  function needsText(r) { return r === 1 || r === 2 || r === 5; }
  // Editable 1 to 5 scale. Buttons carry data-rate (a path into the object being edited) and data-v.
  // The description of each level shows when you hover over or tab to its button.
  // anchors: optional list of five behavioural examples, one for each level, added to that description.
  function scaleHtml(path, value, labelId, anchors) {
    var out = '<div class="scale" role="group" aria-labelledby="' + labelId + '">';
    SCALE.forEach(function (s) {
      var tip = s.label + ': ' + s.meaning + '.' + (anchors ? ' Example: ' + anchors[s.v - 1] : '');
      out += '<button type="button" data-rate="' + path + '" data-v="' + s.v + '" data-tip="' + h(tip) + '" aria-pressed="' + (s.v === value) + '">' + s.v + ' ' + h(s.short) + '</button>';
    });
    return out + '</div>';
  }
  // The five levels explained once, near the top of the page.
  function levelsCard() {
    // Collapsed by default so the page starts closer to the content. One click opens it.
    return '<details class="card levels-card" aria-label="Rating levels"><summary><span class="h2">Rating levels</span><span class="small muted">What levels 1 to 5 mean. Hovering over a level further down also shows its description.</span></summary>' +
      '<div class="table-box"><table><thead><tr><th scope="col">Level</th><th scope="col">What it means</th></tr></thead><tbody>' +
      SCALE.map(function (s) { return '<tr><th scope="row" style="white-space:nowrap">' + s.v + ' ' + h(s.label) + '</th><td>' + h(s.meaning) + '.</td></tr>'; }).join('') + '</tbody></table></div></details>';
  }
  /* ---------- paging: long lists are shown a few items at a time ---------- */
  var PAGE_SIZE = 3, pageMem = {};
  function pageOf(key) { try { var v = window.sessionStorage.getItem('pes-page-' + key); if (v !== null) return Number(v) || 0; } catch (e) { /* fall back to memory */ } return pageMem[key] || 0; }
  function setPage(key, n) { pageMem[key] = n; try { window.sessionStorage.setItem('pes-page-' + key, String(n)); } catch (e) { /* memory only */ } }
  function pagerInfo(key, count, size) { var pages = Math.max(1, Math.ceil(count / (size || PAGE_SIZE))); return { cur: Math.min(pageOf(key), pages - 1), pages: pages }; }
  // items: list of html strings. Shows one page of them, with Previous, page numbers and Next underneath.
  function pager(key, items, size, noun) {
    size = size || PAGE_SIZE;
    var info = pagerInfo(key, items.length, size), from = info.cur * size, to = Math.min(from + size, items.length);
    var out = '<div class="paged" data-pager="' + key + '">' + items.slice(from, to).join('');
    if (info.pages > 1) {
      var nums = '';
      for (var i = 0; i < info.pages; i++) nums += '<button type="button" class="btn sm' + (i === info.cur ? ' primary' : '') + '" data-page-key="' + key + '" data-page-to="' + i + '"' + (i === info.cur ? ' aria-current="page"' : '') + ' aria-label="Page ' + (i + 1) + '">' + (i + 1) + '</button>';
      out += '<nav class="pager" aria-label="Pages"><span class="small muted">Showing ' + (from + 1) + ' to ' + to + ' of ' + items.length + (noun ? ' ' + noun : '') + '</span><div class="row" style="gap:6px">' +
        '<button type="button" class="btn sm" data-page-key="' + key + '" data-page-to="' + (info.cur - 1) + '"' + (info.cur === 0 ? ' disabled' : '') + '>Previous</button>' + nums +
        '<button type="button" class="btn sm" data-page-key="' + key + '" data-page-to="' + (info.cur + 1) + '"' + (info.cur === info.pages - 1 ? ' disabled' : '') + '>Next</button></div></nav>';
    }
    return out + '</div>';
  }
  // A row of tabs. list: [{ name, note }]; buttons carry data-tab.
  function tabsHtml(list, cur) {
    return '<div class="tabs" role="tablist" id="tabs">' + list.map(function (t, i) { return '<button type="button" role="tab" aria-selected="' + (i === cur) + '" data-tab="' + i + '">' + h(t.name) + (t.note ? ' <span class="xs muted" style="font-weight:400">' + h(t.note) + '</span>' : '') + '</button>'; }).join('') + '</div>';
  }
  // Back and Next that walk through the pages of a tab first, then on to the next tab. list: [{ name, pager, count }]
  function stepNav(list, cur, lastHtml) {
    var t = list[cur], info = t.pager ? pagerInfo(t.pager, t.count) : { cur: 0, pages: 1 }, back = '', next = '';
    if (info.cur > 0) back = '<button type="button" class="btn" data-page-key="' + t.pager + '" data-page-to="' + (info.cur - 1) + '">Back</button>';
    else if (cur > 0) back = '<button type="button" class="btn" data-tab="' + (cur - 1) + '">Back</button>';
    if (info.cur < info.pages - 1) next = '<button type="button" class="btn primary" data-page-key="' + t.pager + '" data-page-to="' + (info.cur + 1) + '">Next</button>';
    else if (cur < list.length - 1) next = '<button type="button" class="btn primary" data-tab="' + (cur + 1) + '">Next: ' + h(list[cur + 1].name) + '</button>';
    else next = lastHtml || '';
    return back + next;
  }
  function toTabs() { var el = document.getElementById('tabs') || document.querySelector('.paged'); if (el) { var y = el.getBoundingClientRect().top + window.scrollY - 16; window.scrollTo(0, Math.max(0, y)); } }

  // The KPIs set in this cycle. They carry no progress yet; that is recorded in next year's evaluation.
  function nextKpis(form, lockIcon) {
    if (!form.kpis.length) return '';
    return '<section class="stack-md"><h2>' + (lockIcon || '') + 'KPIs set for ' + (YEAR + 1) + '</h2><p class="small muted">Set at the start of this cycle. Their progress is recorded in the ' + (YEAR + 1) + ' evaluation.</p><div class="table-box"><table style="min-width:560px"><thead><tr><th scope="col">KPI</th><th scope="col">Target</th><th scope="col">Progress</th></tr></thead><tbody>' +
      form.kpis.map(function (k) { return '<tr><th scope="row">' + h(k.name) + '</th><td>' + h(k.target) + '</td><td style="white-space:nowrap"><span class="chip">' + icon('clock') + 'Reviewed in ' + (YEAR + 1) + '</span></td></tr>'; }).join('') + '</tbody></table></div></section>';
  }
  function statusOf(v) { return KPI_STATUS.filter(function (s) { return s.v === v; })[0] || null; }
  function statusHtml(v) { var s = statusOf(v); return s ? '<span class="chip ' + s.tone + '">' + icon(s.icon) + h(s.label) + '</span>' : '<span class="small muted">No status</span>'; }
  // Editable KPI status. Buttons carry data-status (a path) and data-v.
  function statusPick(path, value, labelId) {
    return '<div class="scale" role="group" aria-labelledby="' + labelId + '">' + KPI_STATUS.map(function (s) {
      return '<button type="button" data-status="' + path + '" data-v="' + s.v + '" aria-pressed="' + (s.v === value) + '">' + h(s.label) + '</button>';
    }).join('') + '</div>';
  }
  // Overall final rating = (competency weight x average competency rating) + (objective weight x average objective rating).
  // Competencies are the performance standards. Objectives are last cycle's KPIs. Both use the final ratings entered by the lead.
  function mean(list) { return list.length ? list.reduce(function (a, b) { return a + b; }, 0) / list.length : null; }
  function overallOf(form) {
    var fin = form.final, cs = compsFor(form), ks = form.prevKpis || [];
    var cGot = cs.map(function (c) { return fin ? fin.comp[c.id].rating : null; }).filter(Boolean);
    var oGot = ks.map(function (k, i) { return fin ? fin.kpi[i].rating : null; }).filter(Boolean);
    var total = cs.length + ks.length, done = cGot.length + oGot.length;
    // With no objectives to review (a first cycle), competencies carry the whole score.
    var wc = ks.length ? WEIGHTS.comp : 100, wo = ks.length ? WEIGHTS.obj : 0;
    var comp = mean(cGot), obj = mean(oGot), avg = null;
    if (done === total && total) avg = Math.round((wc / 100 * comp + wo / 100 * (obj || 0)) * 10) / 10;
    return { avg: avg, level: avg ? Math.round(avg) : null, done: done, total: total, comp: comp, obj: obj, wc: wc, wo: wo };
  }
  // parts: optional { comp, obj, wc, wo } to show how the score was worked out.
  function overallHtml(avg, parts) {
    if (!avg) return '<div class="small muted">Not available yet</div>';
    var out = '<div class="rating"><b>' + avg.toFixed(1) + '</b><span class="small">out of 5, ' + h(ratingLabel(Math.round(avg))) + '</span></div>';
    if (parts && parts.comp) out += '<p class="small muted num">(' + parts.wc + '% × ' + parts.comp.toFixed(1) + ' competencies average)' + (parts.wo ? ' + (' + parts.wo + '% × ' + parts.obj.toFixed(1) + ' objectives average)' : '') + ' = ' + avg.toFixed(1) + '</p>';
    return out;
  }
  /* ---------- charts ---------- */
  // Performance growth: the overall final rating for each year, as a line.
  // points: [{ year, value, pending }] in year order. pending marks a year that is not signed off yet.
  function growthChart(points, name) {
    if (!points.length) return '';
    var W = 640, H = 236, L = 118, R = 34, T = 26, B = 40, n = points.length;
    function x(i) { return n === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1); }
    function y(v) { return T + (5 - v) * (H - T - B) / 4; }
    var grid = SCALE.map(function (s) {
      return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(s.v) + '" y2="' + y(s.v) + '" style="stroke:var(--border)" stroke-width="1"/>' +
        '<text x="' + (L - 14) + '" y="' + (y(s.v) + 4) + '" text-anchor="end" style="fill:var(--muted);font-size:12px">' + s.v + ' ' + h(s.label) + '</text>';
    }).join('');
    var line = n > 1 ? '<polyline fill="none" style="stroke:var(--series-1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="' + points.map(function (p, i) { return x(i) + ',' + y(p.value); }).join(' ') + '"/>' : '';
    var dots = points.map(function (p, i) {
      var tip = p.year + ': ' + p.value.toFixed(1) + ' out of 5, ' + ratingLabel(Math.round(p.value)) + (p.pending ? '. Not signed off yet.' : '.');
      return '<g class="gp" tabindex="0" role="img" aria-label="' + h(tip) + '"><title>' + h(tip) + '</title>' +
        '<circle cx="' + x(i) + '" cy="' + y(p.value) + '" r="16" fill="transparent"/>' +
        '<circle cx="' + x(i) + '" cy="' + y(p.value) + '" r="5" stroke-width="2" style="stroke:' + (p.pending ? 'var(--series-1)' : 'var(--bg)') + ';fill:' + (p.pending ? 'var(--bg)' : 'var(--series-1)') + '"/>' +
        '<text x="' + x(i) + '" y="' + (y(p.value) - 12) + '" text-anchor="middle" style="fill:var(--text);font-size:13px;font-weight:600">' + p.value.toFixed(1) + '</text>' +
        '<text x="' + x(i) + '" y="' + (H - 14) + '" text-anchor="middle" style="fill:var(--muted);font-size:12px">' + p.year + (p.pending ? ' (not signed off)' : '') + '</text></g>';
    }).join('');
    var first = points[0], last = points[n - 1], diff = Math.round((last.value - first.value) * 10) / 10;
    var say = n === 1 ? 'One completed year so far. The line grows as more years are completed.'
      : (diff > 0 ? 'Up ' + diff.toFixed(1) : diff < 0 ? 'Down ' + Math.abs(diff).toFixed(1) : 'No change') + ' from ' + first.value.toFixed(1) + ' in ' + first.year + ' to ' + last.value.toFixed(1) + ' in ' + last.year + '.';
    return '<section class="card" aria-label="Performance growth"><div class="stack-sm"><h2>Performance growth</h2><p class="small muted">Overall final rating for each year. ' + h(say) + '</p></div>' +
      '<svg class="growth" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + h('Overall final rating by year' + (name ? ' for ' + name : '') + '. ' + say) + '">' + grid + line + dots + '</svg></section>';
  }
  // Year comparison: for each standard, last year's final rating beside this year's, for the same employee.
  // Shown only once the lead has submitted this year's final ratings.
  function analysisChart(form) {
    var fin = form.final;
    if (!fin || !fin.sentOn) return '';
    var e = PEOPLE[form.employee], cs = compsFor(form), prevYear = YEAR - 1;
    var last = (HISTORY[form.employee] || {})[prevYear] || null, lastBy = {};
    if (last) last.comps.forEach(function (x) { lastBy[x[0]] = x[1]; });
    var o = fin.overall || overallOf(form), nowAvg = o.avg, lastAvg = last ? (last.avg || last.overall) : null;
    var up = 0, same = 0, down = 0;
    var rows = cs.map(function (c) {
      var was = lastBy[c.title] || 0, now = fin.comp[c.id].rating || 0, d = now - was;
      if (was) { if (d > 0) up++; else if (d < 0) down++; else same++; }
      function bar(cls, year, v) {
        if (!v) return '<div class="an-line"><span class="an-who xs muted">' + year + '</span><span class="an-track"></span><span class="an-val small muted">Not rated</span></div>';
        var tip = c.label + '. ' + year + ': ' + v + ' ' + ratingLabel(v) + '.';
        return '<div class="an-line"><span class="an-who xs muted">' + year + '</span><span class="an-track"><span class="an-bar ' + cls + '" style="width:' + (v * 20) + '%" tabindex="0" role="img" aria-label="' + h(tip) + '" data-tip="' + h(tip) + '"></span></span><span class="an-val small"><b class="num">' + v + '</b> ' + h(ratingLabel(v)) + '</span></div>';
      }
      var change = !was ? 'Not rated in ' + prevYear : d > 0 ? 'Up ' + d : d < 0 ? 'Down ' + Math.abs(d) : 'No change';
      return '<div class="an-row"><div class="an-name"><b class="small">' + h(c.title) + '</b><span class="xs an-diff ' + (was && d > 0 ? 'up' : was && d < 0 ? 'down' : '') + '">' + h(change) + '</span></div><div class="an-bars">' + (last ? bar('s2', prevYear, was) : '') + bar('s1', YEAR, now) + '</div></div>';
    }).join('');
    var diff = lastAvg && nowAvg ? Math.round((nowAvg - lastAvg) * 10) / 10 : null;
    var tiles = (last ? '<div class="an-avg"><span class="xs muted">' + prevYear + ' overall</span><b class="num">' + lastAvg.toFixed(1) + '</b></div>' : '') +
      '<div class="an-avg"><span class="xs muted">' + YEAR + ' overall</span><b class="num">' + (nowAvg ? nowAvg.toFixed(1) : '') + '</b></div>' +
      (diff !== null ? '<div class="an-avg"><span class="xs muted">Change</span><b class="num">' + (diff > 0 ? '+' : '') + diff.toFixed(1) + '</b></div>' : '');
    var legend = (last ? '<span class="row" style="gap:6px"><span class="an-key s2"></span>' + prevYear + ' final rating</span>' : '') + '<span class="row" style="gap:6px"><span class="an-key s1"></span>' + YEAR + ' final rating</span>';
    var say = last ? 'Compared with ' + prevYear + ', ' + up + (up === 1 ? ' standard is' : ' standards are') + ' rated higher, ' + same + ' the same and ' + down + ' lower.'
      : 'There is no ' + prevYear + ' evaluation to compare with, so only ' + YEAR + ' is shown.';
    return '<section class="card" aria-label="Performance compared with last year"><div class="stack-sm"><h2>' + prevYear + ' and ' + YEAR + ' performance</h2><p class="small muted">' + h(e.first) + '\'s final rating for each standard, last year beside this year. ' + h(say) + '</p></div>' +
      '<div class="an-avgs">' + tiles + '</div><div class="row small" style="gap:8px 20px">' + legend + '</div><div class="an-chart">' + rows + '</div></section>';
  }
  /* ---------- everyone in the cycle ---------- */
  // One row for each form in the cycle: the live forms, then made-up rows for the rest of the company.
  // The HR dashboard and the Employee reviews page both list these.
  function companyRows() {
    var rows = Object.keys(state.forms).map(function (id) {
      var f = state.forms[id], p = PEOPLE[f.employee];
      return { key: id, id: id, client: p.client, dept: p.dept, title: p.title, employee: p.name, lead: PEOPLE[f.lead].name, stage: f.stage, waiting: waitingOn(f), due: isFinal(f) ? null : dueOf(f), lockedOn: f.lockedOn || f.closedOn };
    }).concat(OTHERS.map(function (o) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; }));
    var firsts = ['Amali', 'Buddhika', 'Chathura', 'Dinithi', 'Eranga', 'Gayani', 'Harsha', 'Iresha', 'Janaka', 'Kavindi', 'Lahiru', 'Madhavi', 'Nuwan', 'Oshadi', 'Prabath', 'Ruvini', 'Sahan', 'Thilini', 'Udara', 'Vindya', 'Yasas', 'Anjali', 'Bhanuka', 'Chamodi', 'Dilshan', 'Erandi', 'Fawaz', 'Gihan', 'Hiruni', 'Ishara', 'Jeewani', 'Kalana', 'Lakmini', 'Mihiran', 'Nethmi', 'Oshan', 'Piumi'];
    var lasts = ['Perera', 'Fernando', 'Silva', 'Jayasinghe', 'Wijesinghe', 'Edirisinghe', 'Gunawardena', 'Samarasinghe', 'Amarasinghe', 'Ratnayake', 'Weerasinghe', 'Kumara'];
    var bosses = ['Roshan De Silva', 'Sunil Wickramaratne', 'Deepika Senaratne'];
    var wait = { kpi_setup: 'Lead to set KPIs', revealed: 'HR to set up the meeting', final_ratings: 'Lead to enter the agreed final ratings', employee_approval: 'Employee to agree or disagree', awaiting_confirmation: 'HR to confirm', director_signoff: 'Director to sign off', locked: 'Nobody' };
    var n = 0;
    Object.keys(BASELINE).forEach(function (stage) {
      var need = BASELINE[stage] - OTHERS.filter(function (o) { return o.stage === stage; }).length;
      for (var i = 0; i < need; i++, n++) {
        rows.push({ employee: firsts[n % firsts.length] + ' ' + lasts[(n * 5 + 3) % lasts.length], lead: bosses[n % bosses.length], stage: stage,
          waiting: stage === 'blind' ? (i % 2 ? 'Lead to submit the manager review' : 'Employee to submit the self review') : wait[stage], due: DUE[stage] || null, lockedOn: stage === 'locked' ? '2026-11-0' + (4 + i) : null });
      }
    });
    // Each lead sits in one department, and every employee works for one client or project.
    var deptOf = { 'Roshan De Silva': 'Engineering', 'Ayesha Fernando': 'Engineering', 'Sunil Wickramaratne': 'Quality Assurance', 'Deepika Senaratne': 'Delivery' };
    rows.forEach(function (r, i) {
      if (!r.key) r.key = 'x' + i;
      if (!r.client) r.client = CLIENTS[i % CLIENTS.length];
      if (!r.dept) r.dept = deptOf[r.lead] || 'Engineering';
      r.unit = unitOfTeam(r.dept);
      r.directorId = r.id ? PEOPLE[r.id].director : DIRECTOR_OF_LEAD[r.lead] || null;
      r.director = r.directorId ? PEOPLE[r.directorId].name : 'Not assigned';
      if (!r.title) r.title = r.dept === 'Quality Assurance' ? 'QA Engineer' : r.dept === 'Delivery' ? 'Business Analyst' : 'Software Engineer';
    });
    return rows;
  }
  // The overall final rating for each year, for one row of the company list.
  // Live forms use their real records. Sample rows get made-up but steady numbers worked out from the name.
  function ratingsFor(row) {
    var pts = [];
    if (row.id) {
      var past = HISTORY[row.id] || {}, f = state.forms[row.id];
      pts = Object.keys(past).map(Number).sort().map(function (y) { return { year: y, value: past[y].avg || past[y].overall }; });
      if (f && f.final && f.final.overall) pts.push({ year: YEAR, value: f.final.overall.avg, pending: f.stage !== 'locked' });
      return pts;
    }
    var hash = 0;
    for (var i = 0; i < row.employee.length; i++) hash = (hash * 31 + row.employee.charCodeAt(i)) % 9973;
    function r1(v) { return Math.max(1.5, Math.min(4.8, Math.round(v * 10) / 10)); }
    var a = r1(2.6 + (hash % 13) / 10), b = r1(a + ((hash >> 3) % 8 - 2) / 10), c = r1(b + ((hash >> 5) % 8 - 3) / 10);
    if (hash % 5) pts.push({ year: YEAR - 2, value: a });
    pts.push({ year: YEAR - 1, value: b });
    if (['employee_approval', 'awaiting_confirmation', 'director_signoff', 'locked'].indexOf(row.stage) > -1) pts.push({ year: YEAR, value: c, pending: row.stage !== 'locked' });
    return pts;
  }
  // The department HR is working in. It comes from the page address (?unit=tech) and is remembered between pages.
  function hrUnit() {
    var m = window.location.search.match(/[?&]unit=([a-z]+)/), hit = m ? UNITS.filter(function (u) { return u.key === m[1]; })[0] : null;
    if (hit && state.hrUnit !== hit.key) { state.hrUnit = hit.key; save(); }
    return hit || UNITS.filter(function (u) { return u.key === state.hrUnit; })[0] || UNITS[0];
  }
  // Who may open the Employee reviews page: HR sees everyone, a director sees their own department.
  function reviewScope(id) {
    var p = PEOPLE[id || state.viewer];
    if (p.isHR) return { all: true };
    if (p.isDirector) return { director: id || state.viewer, unit: unitOfTeam(p.dept) };
    return null;
  }
  // The growth chart for one person: every completed year, plus this year once the lead has submitted the final ratings.
  function growthFor(id) {
    var past = HISTORY[id] || {}, f = state.forms[id];
    var pts = Object.keys(past).map(Number).sort().map(function (y) { return { year: y, value: past[y].avg || past[y].overall }; });
    if (f && f.final && f.final.overall) pts.push({ year: YEAR, value: f.final.overall.avg, pending: f.stage !== 'locked' });
    if (!pts.length) return '<section class="card soft" aria-label="Performance growth"><div class="stack-sm"><h2>Performance growth</h2><p class="small muted">No completed evaluation yet. The chart appears after the first one.</p></div></section>';
    return growthChart(pts, PEOPLE[id].name);
  }
  // Whose performance a person may look at: their own, everyone for HR, their department for a director.
  function viewablePeople(id) {
    var me = PEOPLE[id];
    return Object.keys(state.forms).filter(function (k) { var f = state.forms[k]; return k === id || me.isHR || isDirectorOf(f, id); });
  }

  /* ---------- export of a finished review ---------- */
  // Once a review is done, everyone who can see it (the employee, their lead, HR and the responsible director) can export it as a PDF.
  // The Excel export stays with the employee, HR and the responsible director.
  function canExportPdf(form) {
    if (!form || form.stage !== 'locked') return false;
    return form.employee === state.viewer || form.lead === state.viewer || !!PEOPLE[state.viewer].isHR || isDirectorOf(form);
  }
  function canExport(form) {
    if (!form || form.stage !== 'locked') return false;
    return form.employee === state.viewer || !!PEOPLE[state.viewer].isHR || isDirectorOf(form);
  }
  function statusText(v) { var s = KPI_STATUS.filter(function (x) { return x.v === v; })[0]; return s ? s.label : ''; }
  // The review as plain tables. The Excel file and the PDF page are both built from this.
  function exportData(form) {
    var e = PEOPLE[form.employee], l = PEOPLE[form.lead], d = PEOPLE[directorOf(form)], fin = form.final, o = fin.overall, se = form.sides.employee, sl = form.sides.lead, dec = fin.decision;
    var summary = [
      ['Employee', e.name], ['Position', e.title], ['Department', unitOfTeam(e.dept)], ['Team', e.dept], ['Client or project', e.client || 'Not assigned'],
      ['Lead', l.name], ['Responsible director', d ? d.name : ''], ['Review cycle', CYCLE],
      ['Meeting', form.meetingPlan ? meetingText(form.meetingPlan) : date(form.meetingDate)],
      ['Final ratings submitted', date(fin.sentOn)],
      ['Employee answer', dec ? (dec.agreed ? 'Agreed' : 'Disagreed') + ' on ' + date(dec.on) : ''], ['Employee comment', dec ? dec.comment : ''],
      ['HR confirmed', date(fin.confirmedOn)], ['Note from HR', fin.hrNote || ''],
      ['Director sign-off', (d ? d.name + ', ' : '') + date(form.lockedOn)], ['Note from the director', fin.directorNote || ''],
      ['Overall final rating', o.avg.toFixed(1) + ' out of 5, ' + ratingLabel(o.rating)],
      ['Competencies average', o.comp ? Number(o.comp.toFixed(2)) : ''], ['Objectives average', o.obj ? Number(o.obj.toFixed(2)) : ''],
      ['Weights', o.wc + '% competencies, ' + o.wo + '% objectives'], ['Summary', fin.summary || '']
    ];
    var standards = [['Standard', 'Employee rating', 'Employee example', 'Lead rating', 'Lead example', 'Final rating', 'Final level', 'Final comment']].concat(compsFor(form).map(function (c) {
      var a = se.comp[c.id], b = sl.comp[c.id], f = fin.comp[c.id];
      return [c.title, a.rating || '', a.example || '', b.rating || '', b.example || '', f.rating || '', ratingLabel(f.rating), f.comment || ''];
    }));
    var kpis = [['KPI', 'Target', 'Employee status', 'Employee result', 'Lead status', 'Lead result', 'Final status', 'Final rating', 'Final comment']].concat(form.prevKpis.map(function (k, i) {
      var a = se.kpi[i] || {}, b = sl.kpi[i] || {}, f = fin.kpi[i] || {};
      return [k.name, k.target, statusText(a.status), a.result || '', statusText(b.status), b.result || '', statusText(f.status), f.rating || '', f.comment || ''];
    }));
    var next = [['KPI for ' + (YEAR + 1), 'Target']].concat(form.kpis.map(function (k) { return [k.name, k.target]; }));
    var overall = [['Question', 'Employee rating', 'Employee comment', 'Lead rating', 'Lead comment']].concat(QUESTIONS.map(function (q) {
      var a = se.review[q.id] || {}, b = sl.review[q.id] || {};
      return [q.lead, a.rating || '', a.comment || '', b.rating || '', b.comment || ''];
    }));
    var dev = [['Objective', 'Action', 'Support']].concat(fin.dev.map(function (x) { return [x.objective, x.action, x.support || '']; }));
    return {
      title: CYCLE + ': ' + e.name, file: 'review-' + YEAR + '-' + e.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      sheets: [
        { name: 'Summary', rows: summary, side: true, widths: [28, 70] },
        { name: 'Standards', rows: standards, widths: [32, 16, 44, 12, 44, 12, 14, 44] },
        { name: 'KPIs reviewed', rows: kpis, widths: [36, 30, 16, 40, 14, 40, 14, 12, 40] },
        { name: 'KPIs for ' + (YEAR + 1), rows: next, widths: [40, 40] },
        { name: 'Overall review', rows: overall, widths: [56, 16, 50, 12, 50] },
        { name: 'Development', rows: dev, widths: [44, 44, 44] }
      ]
    };
  }
  // A small writer for a real .xlsx workbook: a zip of XML files, stored without compression.
  function xlsxBytes(data) {
    function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
    function col(i) { return String.fromCharCode(65 + i); }
    function sheetXml(sh) {
      var cols = '<cols>' + sh.widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
      var rows = sh.rows.map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
          var ref = col(ci) + (ri + 1), bold = sh.side ? ci === 0 : ri === 0, style = bold ? ' s="1"' : ' s="2"';
          if (typeof v === 'number') return '<c r="' + ref + '"' + style + '><v>' + v + '</v></c>';
          if (v === '' || v === null || v === undefined) return '';
          return '<c r="' + ref + '"' + style + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('');
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + cols + '<sheetData>' + rows + '</sheetData></worksheet>';
    }
    var n = data.sheets.length, parts = [];
    parts.push(['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      data.sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>']);
    parts.push(['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>']);
    parts.push(['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      data.sheets.map(function (s, i) { return '<sheet name="' + esc(s.name.slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>']);
    parts.push(['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      data.sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
      '<Relationship Id="rId' + (n + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>']);
    parts.push(['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>']);
    data.sheets.forEach(function (s, i) { parts.push(['xl/worksheets/sheet' + (i + 1) + '.xml', sheetXml(s)]); });

    var table = [];
    for (var t = 0; t < 256; t++) { var c = t; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; table[t] = c >>> 0; }
    function crc(bytes) { var x = 0xFFFFFFFF; for (var i = 0; i < bytes.length; i++) x = table[(x ^ bytes[i]) & 0xFF] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0; }
    var enc = new TextEncoder(), chunks = [], central = [], offset = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    parts.forEach(function (p) {
      var name = enc.encode(p[0]), body = enc.encode(p[1]), sum = crc(body);
      var common = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(sum), u32(body.length), u32(body.length), u16(name.length), u16(0));
      var local = new Uint8Array([].concat(u32(0x04034b50), common));
      chunks.push(local, name, body);
      central.push({ head: [].concat(u32(0x02014b50), u16(20), common, u16(0), u16(0), u16(0), u32(0), u32(offset)), name: name });
      offset += local.length + name.length + body.length;
    });
    var cdStart = offset, cdSize = 0;
    central.forEach(function (c) { var hd = new Uint8Array(c.head); chunks.push(hd, c.name); cdSize += hd.length + c.name.length; });
    chunks.push(new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(parts.length), u16(parts.length), u32(cdSize), u32(cdStart), u16(0))));
    return chunks;
  }
  function exportExcel(form) {
    if (!canExport(form)) return false;
    var data = exportData(form);
    var blob = new Blob(xlsxBytes(data), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = data.file + '.xlsx';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    audit('review.exported_excel', PEOPLE[form.employee].name); save();
    return true;
  }
  function exportPdf(form) {
    if (!canExportPdf(form)) return false;
    audit('review.exported_pdf', PEOPLE[form.employee].name); state.currentForm = form.id; save();
    window.open('export.html?print=1', '_blank');
    return true;
  }
  // The two export buttons, shown only to people who may export this review.
  function exportButtons(form) {
    if (!canExportPdf(form)) return '';
    return '<section class="card soft" aria-label="Export"><div class="row between"><div class="stack-sm"><h2>Export this review</h2><p class="small muted">The full review form: details, both reviews, final ratings, KPIs and sign-offs.</p></div>' +
      '<div class="row" style="gap:8px">' + (canExport(form) ? '<button type="button" class="btn" data-export="excel">Export to Excel</button>' : '') + '<button type="button" class="btn" data-export="pdf">Export to PDF</button></div></div></section>';
  }
  function getPath(obj, path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj); }
  function setPath(obj, path, value) {
    var keys = path.split('.'), last = keys.pop();
    var o = keys.reduce(function (acc, k) { return acc[k]; }, obj);
    o[last] = value;
  }

  /* ---------- people, roles, stage moves, audit ---------- */
  function compsFor(form) { var mgr = !!PEOPLE[form.employee].isLead; return COMPS.filter(function (c) { return !c.mgr || mgr; }); }
  // The meeting HR sets up once both reviews are in: { date, time, place }.
  function meetingText(m) { return date(m.date) + ' at ' + m.time + (m.place ? ', ' + m.place : ''); }
  function detailsCard(form) {
    var e = PEOPLE[form.employee];
    var items = [['Employee', e.name], ['Position', e.title], ['Department', unitOfTeam(e.dept)], ['Team', e.dept], ['Client or project', e.client || 'Not assigned'], ['Date of joining', date(e.joined)], ['Review period', '1 Jan 2026 to 31 Dec 2026'], ['Reviewer', PEOPLE[form.lead].name], ['Appraisal meeting', form.meetingPlan ? meetingText(form.meetingPlan) : form.meetingDate ? date(form.meetingDate) : form.stage === 'revealed' ? 'HR is setting it up' : 'Not set up yet']];
    // One line by default, so the page starts close to the content. "More details" opens the full list.
    var meet = items[items.length - 1][1];
    return '<details class="slim-details"><summary><span class="who-line"><b>' + h(e.name) + '</b><span class="muted">' + h(e.title) + ', ' + h(e.dept) + '</span><span class="muted">Reviewer: ' + h(PEOPLE[form.lead].name) + '</span><span class="muted">Meeting: ' + h(meet) + '</span></span></summary>' +
      '<dl class="details">' + items.map(function (i) { return '<div><dt>' + h(i[0]) + '</dt><dd>' + h(i[1]) + '</dd></div>'; }).join('') + '</dl></details>';
  }
  // Where an evaluation has got to, shown to the employee, the lead and HR alike.
  // It shows only whether each side has submitted, never the answers, so it is safe during Blind.
  function progress(form) {
    var e = PEOPLE[form.employee], l = PEOPLE[form.lead], st = form.stage, s = form.sides, fin = form.final;
    var after = function (list) { return list.indexOf(st) > -1; };
    var sent = after(['employee_approval', 'awaiting_confirmation', 'director_signoff', 'locked']);
    var dec = fin && fin.decision, dir = PEOPLE[directorOf(form)];
    var steps = [
      { name: 'KPIs set', who: l.first, done: st !== 'kpi_setup', now: st === 'kpi_setup' },
      { name: 'Self review', who: e.first, done: !!s.employee.submitted, on: s.employee.submitted, now: st === 'blind' && !s.employee.submitted },
      { name: 'Manager review', who: l.first, done: !!s.lead.submitted, on: s.lead.submitted, now: st === 'blind' && !!s.employee.submitted, wait: 'After the self review' },
      { name: 'Meeting', who: 'HR', done: !!form.meetingDate, on: form.meetingDate, now: st === 'revealed', plan: form.meetingPlan },
      { name: 'Final ratings', who: l.first, done: sent, on: sent && fin ? fin.sentOn : null, now: st === 'final_ratings' },
      { name: 'Employee approval', who: e.first, done: !!dec, on: dec ? dec.on : null, now: st === 'employee_approval', note: dec ? (dec.agreed ? 'Agreed' : 'Disagreed') : '' },
      { name: 'HR confirmation', who: 'HR', done: after(['director_signoff', 'locked']), on: fin ? fin.confirmedOn : null, now: st === 'awaiting_confirmation' },
      { name: 'Director sign-off', who: dir ? dir.first : 'the director', done: st === 'locked', on: form.lockedOn, now: st === 'director_signoff' }
    ];
    var count = steps.filter(function (x) { return x.done; }).length;
    var items = steps.map(function (x, i) {
      var cls = x.done ? 'done' : x.now ? 'now' : 'none';
      var state = x.done ? (i === 3 && x.plan ? 'Set for ' + date(x.plan.date) : (x.note || 'Done') + (x.on ? ' ' + date(x.on) : '')) : !x.now ? (x.wait && st === 'blind' ? x.wait : 'Not started')
        : i === 3 ? (x.plan ? 'Set for ' + date(x.plan.date) : 'HR is setting it up') : 'Waiting for ' + x.who;
      return '<li class="' + cls + '"' + (x.now && !x.done ? ' aria-current="step"' : '') + '><div class="step"><span class="bar"></span><span class="name">' + (x.done ? icon('check') : '') + (i + 1) + ' ' + x.name + '</span><span class="state">' + h(state) + '</span></div></li>';
    }).join('');
    var closed = st === 'locked' ? ' Review done.' : '';
    // A slim strip: one line saying where the evaluation is, and the six steps underneath.
    var nowIdx = -1; steps.forEach(function (x, i) { if (nowIdx < 0 && x.now && !x.done) nowIdx = i; });
    var line = st === 'locked' ? 'Review done. All ' + steps.length + ' steps are complete.' : nowIdx > -1 ? 'Step ' + (nowIdx + 1) + ' of ' + steps.length + ': ' + steps[nowIdx].name + '. Waiting for ' + steps[nowIdx].who + '.' : count + ' of ' + steps.length + ' steps done.';
    return '<section class="card progress slim" aria-label="Evaluation progress"><div class="small"><b>Progress</b> <span class="muted">' + h(line) + '</span></div><ol class="stepper">' + items + '</ol></section>';
  }
  function viewer() { var p = PEOPLE[state.viewer]; return { id: state.viewer, name: p.name, first: p.first, email: p.email, title: p.title, isLead: !!p.isLead, isHR: !!p.isHR, isDirector: !!p.isDirector }; }
  function roleOn(form) {
    if (!form) return null;
    if (form.employee === state.viewer) return 'employee';
    if (form.lead === state.viewer) return 'lead';
    if (PEOPLE[state.viewer].isHR) return 'hr';
    if (isDirectorOf(form)) return 'director';
    return null;
  }
  // The employee's responsible director signs off the review. Nobody signs off their own.
  function directorOf(form) { return PEOPLE[form.employee].director || null; }
  function isDirectorOf(form, id) { id = id || state.viewer; return !!form && directorOf(form) === id && form.employee !== id; }
  function audit(event, about, refused) {
    var d = new Date(Date.parse(TODAY));
    state.audit.unshift({ at: TODAY + ' ' + clock(), who: PEOPLE[state.viewer].name, event: event, about: about, result: refused ? 'Refused' : 'Allowed' });
    void d;
  }
  // Sends a notification to one person. It shows on their My tasks page until they have seen it.
  function notify(to, text, form, page) { state.notices.unshift({ to: to, on: TODAY, text: text, form: form, page: page || 'form.html', read: false }); }
  function noticesFor(id) { return state.notices.filter(function (n) { return n.to === id; }); }
  function hrPeople() { return Object.keys(PEOPLE).filter(function (id) { return PEOPLE[id].isHR; }); }
  // The one place a form's stage changes, like app.move_stage in the real design.
  var MOVES = { kpi_setup: ['blind'], blind: ['revealed'], revealed: ['final_ratings'], final_ratings: ['employee_approval'], employee_approval: ['awaiting_confirmation'], awaiting_confirmation: ['director_signoff'], director_signoff: ['locked'], locked: [] };
  function move(form, to) {
    if (MOVES[form.stage].indexOf(to) === -1) { audit('access.refused', PEOPLE[form.employee].name, true); return false; }
    form.stage = to;
    return true;
  }
  function isFinal(form) { return form.stage === 'locked'; }
  function formOf(id) { return state.forms[id] || null; }
  function currentForm() { return formOf(state.currentForm); }
  function go(page) { save(); window.location.href = page; }
  function openForm(id, page) { state.currentForm = id; go(page || 'form.html'); }
  function dueOf(form) { return (form.stage === 'kpi_setup' && form.kpiDue) || DUE[form.stage] || null; }
  function dueHtml(iso) {
    if (!iso) return '';
    var left = daysBetween(TODAY, iso);
    if (left < 0) return '<span class="due over">' + icon('alert') + 'Overdue: ' + date(iso) + '</span>';
    if (left <= 4) return '<span class="due soon">' + icon('clock') + 'Due soon: ' + date(iso) + '</span>';
    return '<span class="due">' + icon('clock') + 'Due ' + date(iso) + '</span>';
  }
  function waitingOn(form) {
    var e = PEOPLE[form.employee].first, s = form.sides;
    switch (form.stage) {
      case 'kpi_setup': return 'Lead to set KPIs';
      case 'blind': return !s.employee.submitted ? 'Employee to submit the self review' : 'Lead to submit the manager review';
      case 'revealed': return form.meetingPlan ? 'Lead to start final ratings after the meeting' : 'HR to set up the meeting';
      case 'final_ratings': return 'Lead to enter the agreed final ratings';
      case 'employee_approval': return 'Employee to agree or disagree';
      case 'awaiting_confirmation': return 'HR to confirm';
      case 'director_signoff': return 'Director to sign off';
      default: return 'Nobody';
    }
  }

  // What each person needs to do, worked out from the forms they are part of.
  function tasksFor(id) {
    var out = [], me = PEOPLE[id];
    Object.keys(state.forms).forEach(function (k) {
      var f = state.forms[k], emp = PEOPLE[f.employee], isEmp = f.employee === id, isLd = f.lead === id;
      var t = null, about = emp.name;
      var isDir = isDirectorOf(f, id) && f.stage === 'director_signoff';
      if (!isEmp && !isLd && !isDir && !(me.isHR && (f.stage === 'awaiting_confirmation' || f.stage === 'revealed'))) return;
      if (f.stage === 'kpi_setup') {
        t = isLd ? { act: true, title: 'Set KPIs for ' + about, help: 'These are ' + emp.first + '\'s KPIs for the coming year. ' + emp.first + ' can\'t open the review form until you publish them.', button: 'Set KPIs', page: 'form.html' }
          : { title: 'Your ' + CYCLE, help: 'Your lead is setting your KPIs for the coming year. Your review form opens once they are published, and we\'ll email you then.', page: 'form.html' };
      } else if (f.stage === 'blind') {
        // The self review comes first; the manager review opens only once it is submitted.
        var selfDone = !!f.sides.employee.submitted;
        if (isEmp && !selfDone) t = { act: true, title: 'Complete your self review', help: 'Your lead starts their review after you submit.', button: 'Continue', page: 'form.html' };
        else if (isEmp) t = { title: 'Your self review', help: 'You\'ve submitted. Your lead is now completing their review.', page: 'form.html' };
        else if (!selfDone) t = { title: 'Manager review of ' + about, help: 'Opens when ' + emp.first + ' submits the self review.', page: 'form.html' };
        else t = { act: true, title: 'Complete your manager review of ' + about, help: emp.first + ' has submitted the self review. You see those answers after you submit yours.', button: 'Start review', page: 'form.html' };
      } else if (f.stage === 'revealed') {
        // Both reviews are in: both people can read them, and HR is asked to set up the meeting.
        var plan = f.meetingPlan, when = plan ? meetingText(plan) : '';
        if (me.isHR && !isEmp && !isLd) t = plan ? { title: 'Meeting set up for ' + about, help: 'Set for ' + when + ', with ' + PEOPLE[f.lead].name + '.', page: 'form.html' }
          : { act: true, title: 'Set up the meeting for ' + about, help: about + ' and ' + PEOPLE[f.lead].name + ' have both submitted their reviews. Choose a date, time and place for their meeting.', button: 'Set up meeting', page: 'form.html' };
        else if (isLd) t = plan ? { act: true, title: 'Meet ' + about + ', then enter final ratings', help: 'Your meeting is set for ' + when + '.', button: 'Compare answers', page: 'form.html' }
          : { title: 'Read ' + emp.first + '\'s answers', help: 'You have both submitted, so you can now see each other\'s answers. HR is setting up your meeting.', button: 'Compare answers', page: 'form.html' };
        else t = plan ? { title: 'Your meeting with your lead', help: 'Set for ' + when + '. Read your lead\'s answers before you meet.', button: 'Compare answers', page: 'form.html' }
          : { title: 'Read your lead\'s answers', help: 'You have both submitted, so you can now see each other\'s answers. HR is setting up your meeting.', button: 'Compare answers', page: 'form.html' };
      } else if (f.stage === 'final_ratings') {
        var meet = f.meetingPlan ? 'Your meeting is set for ' + meetingText(f.meetingPlan) + '. ' : '';
        t = isLd ? { act: true, title: 'Enter final ratings for ' + about, help: meet + 'Enter the final rating you agree for each item during the meeting, and submit when it is over. They can\'t be changed after you submit.', button: 'Open final ratings', page: 'final.html' }
          : { title: 'Your final ratings', help: meet + 'Your lead enters the final ratings during the meeting. They are shown to you after the meeting.', button: 'Open final ratings', page: 'final.html' };
      } else if (f.stage === 'employee_approval') {
        // The lead has submitted the final ratings. The employee reads them and agrees or disagrees.
        t = isEmp ? { act: true, title: 'Agree or disagree with your final ratings', help: 'Your lead has submitted the final ratings from your meeting. Read them, then choose Agree or Disagree. If you disagree, you must say why.', button: 'Open final ratings', page: 'final.html' }
          : { title: 'Final ratings for ' + about, help: 'You\'ve submitted the final ratings. ' + emp.first + ' is reading them, and will agree or disagree.', button: 'View final ratings', page: 'final.html' };
      } else if (f.stage === 'awaiting_confirmation') {
        // The employee has answered. HR discusses the ratings with management and confirms.
        var said = f.final && f.final.decision ? (f.final.decision.agreed ? emp.first + ' agreed with the final ratings. ' : emp.first + ' disagreed with the final ratings and left a comment. ') : '';
        t = me.isHR && !isEmp && !isLd ? { act: true, title: 'Confirm the review for ' + about, help: said + 'Discuss them with management, then confirm. The review then goes to the director for sign-off.', button: 'Open final ratings', page: 'final.html' }
          : { title: isEmp ? 'Your final ratings' : 'Final ratings for ' + about, help: (isEmp ? '' : said) + 'HR is confirming the final ratings with management.', button: 'View final ratings', page: 'final.html' };
      } else if (f.stage === 'director_signoff') {
        // HR has confirmed. The director of the employee's department gives the last sign-off.
        var dn = PEOPLE[directorOf(f)] ? PEOPLE[directorOf(f)].name : 'the director';
        t = isDir ? { act: true, title: 'Sign off the review for ' + about, help: 'HR has confirmed the final ratings for ' + about + '. Read them, then sign off. The review is done once you sign off.', button: 'Open final ratings', page: 'final.html' }
          : { title: isEmp ? 'Your final ratings' : 'Final ratings for ' + about, help: 'HR has confirmed the final ratings. They are now with ' + dn + ' for director sign-off.', button: 'View final ratings', page: 'final.html' };
      }
      if (!t) return;
      t.form = f; t.due = dueOf(f);
      out.push(t);
    });
    out.sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; });
    return out;
  }

  /* ---------- toast and dialog ---------- */
  function toast(msg) {
    var box = document.querySelector('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = icon('check') + '<span>' + h(msg) + '</span>';
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  // opts: title, body (html), confirm, cancel, danger, onConfirm(dialogEl) -> false keeps it open
  function dialog(opts) {
    var back = document.createElement('div');
    back.className = 'overlay';
    back.innerHTML = '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title"><h2 id="dlg-title">' + h(opts.title) + '</h2><div class="stack-md small">' + opts.body + '</div>' +
      '<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-x="cancel">' + h(opts.cancel || 'Cancel') + '</button>' +
      (opts.confirm ? '<button type="button" class="btn ' + (opts.danger ? 'danger' : 'primary') + '" data-x="ok">' + h(opts.confirm) + '</button>' : '') + '</div></div>';
    var prev = document.activeElement;
    function close() { back.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    back.addEventListener('click', function (e) {
      var x = e.target.closest('[data-x]');
      if (e.target === back || (x && x.dataset.x === 'cancel')) return close();
      if (x && x.dataset.x === 'ok') { if (!opts.onConfirm || opts.onConfirm(back) !== false) close(); }
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(back);
    back.querySelector('[data-x="cancel"]').focus(); // focus starts on the safe choice
    return back;
  }
  function pdfDialog(pdf) {
    dialog({ title: pdf.file, cancel: 'Close', body: '<p>In the real system this opens the client PDF after checking you are allowed to see it. The prototype has no real file.</p><p class="muted">' + h(pdf.size) + ', uploaded by HR on ' + date(pdf.on) + '</p>' });
  }
  function pdfCard(pdf) {
    if (!pdf) return '';
    return '<section class="card"><div class="row between"><div class="stack-sm grow"><h2>Client evaluation</h2><p class="small muted">' + h(pdf.file) + ', ' + h(pdf.size) + ', uploaded by HR on ' + date(pdf.on) + '</p></div><button type="button" class="btn" data-pdf>' + icon('file') + 'Open PDF</button></div></section>';
  }

  /* ---------- page shell ---------- */
  function applyTheme() {
    if (state.theme === 'light' || state.theme === 'dark') document.documentElement.setAttribute('data-theme', state.theme);
    else document.documentElement.removeAttribute('data-theme');
  }
  // Builds the sidebar and returns the element each page fills. opts: id, crumbs (html), narrow
  function page(opts) {
    applyTheme();
    var v = viewer(), own = formOf(v.id);
    var link = function (href, id, label, attrs) { return '<a href="' + href + '"' + (opts.id === id ? ' aria-current="page"' : '') + (attrs || '') + '>' + label + '</a>'; };
    var unread = noticesFor(v.id).filter(function (n) { return !n.read; }).length;
    var nav = link('tasks.html', 'tasks', 'My tasks' + (unread ? ' <span class="badge" style="margin-left:6px">' + unread + ' new</span>' : ''));
    if (own) nav += link('form.html', 'mine', 'My evaluations', ' data-own');
    if (v.isLead) nav += link('team.html', 'team', 'My team');
    else if (v.isDirector) nav += link('team.html', 'team', 'My reportees');
    if (v.isDirector && !v.isHR) nav += link('reviews.html', 'reviews', 'Employee reviews');
    nav += link('history.html', 'history', 'History', ' data-history');
    if (v.isHR) {
      // One group for each department, each with its own five pages.
      var cu = hrUnit();
      UNITS.forEach(function (u) {
        var on = cu.key === u.key;
        function l(href, id, label) { return '<a href="' + href + '?unit=' + u.key + '"' + (on && opts.id === id ? ' aria-current="page"' : '') + '>' + label + '</a>'; }
        nav += '<div class="nav-group">' + h(u.name) + '</div>' + l('hr.html', 'hr', 'Dashboard') + l('reviews.html', 'reviews', 'Employee reviews') + l('hr-cycle.html', 'hr-cycle', 'New cycle') + l('hr-people.html', 'hr-people', 'People and sync') + l('hr-audit.html', 'hr-audit', 'Audit log');
      });
    }
    var who = DEMO_USERS.map(function (id) { var p = PEOPLE[id]; return '<option value="' + id + '"' + (id === v.id ? ' selected' : '') + '>' + h(p.name) + (p.isHR ? ' (HR)' : p.isDirector ? ' (director)' : p.isLead ? ' (lead)' : ' (employee)') + '</option>'; }).join('');
    var themes = ['device', 'light', 'dark'].map(function (t) { return '<option value="' + t + '"' + (state.theme === t ? ' selected' : '') + '>' + { device: 'Device setting', light: 'Light', dark: 'Dark' }[t] + '</option>'; }).join('');
    document.body.innerHTML =
      '<div class="shell"><aside class="sidebar"><div class="brand"><span class="row" style="gap:10px"><span class="brand-mark"></span>Performance Evaluations</span>' +
      '<button type="button" class="btn sm menu-btn" data-menu aria-label="Open menu">' + icon('menu') + '</button></div>' +
      '<nav class="nav" aria-label="Main">' + nav + '</nav>' +
      '<div class="side-foot"><div class="stack-sm"><div class="small" style="font-weight:500">' + h(v.name) + '</div><div class="xs muted">' + h(v.email) + '</div></div>' +
      '<div class="field"><label for="theme-switch">Theme</label><select id="theme-switch" class="input">' + themes + '</select></div>' +
      '<div class="demo"><div class="xs muted">Demo only</div><div class="field"><label for="view-as">Viewing as</label><select id="view-as" class="input">' + who + '</select></div>' +
      '<button type="button" class="btn sm" data-reset>Reset demo data</button></div>' +
      '<a class="small" href="index.html" style="padding:12px 0">Sign out</a></div></aside>' +
      '<main class="main"><div class="content' + (opts.narrow ? ' narrow' : '') + '" id="content"></div></main></div>';
    document.querySelector('[data-menu]').addEventListener('click', function () { document.querySelector('.sidebar').classList.toggle('open'); });
    document.getElementById('view-as').addEventListener('change', function (e) { state.viewer = e.target.value; state.currentForm = null; state.historyPerson = null; go('tasks.html'); });
    document.getElementById('theme-switch').addEventListener('change', function (e) { state.theme = e.target.value; save(); applyTheme(); });
    document.querySelector('[data-reset]').addEventListener('click', function () {
      dialog({ title: 'Reset demo data?', body: '<p>This puts every form back to its starting point. It only affects this prototype in your browser.</p>', confirm: 'Reset', onConfirm: function () { var keep = { viewer: state.viewer, theme: state.theme }; state = api.state = seed(); state.viewer = keep.viewer; state.theme = keep.theme; go('tasks.html'); } });
    });
    var ownLink = document.querySelector('[data-own]');
    if (ownLink) ownLink.addEventListener('click', function (e) { e.preventDefault(); var f = formOf(v.id); openForm(v.id, ['blind', 'kpi_setup', 'revealed'].indexOf(f.stage) > -1 ? 'form.html' : 'final.html'); });
    document.querySelector('[data-history]').addEventListener('click', function (e) { e.preventDefault(); state.historyPerson = null; go('history.html'); });
    var content = document.getElementById('content');
    if (state.flash) { content.insertAdjacentHTML('beforeend', '<div id="flash">' + banner(state.flash.tone, state.flash.icon, state.flash.html) + '</div>'); state.flash = null; save(); }
    return content;
  }
  function head(crumbs, title, right) {
    return '<div class="stack-sm"><div class="crumbs">' + crumbs + '</div><div class="row between"><h1>' + h(title) + '</h1>' + (right || '') + '</div></div>';
  }
  function flash(tone, iconName, html) { state.flash = { tone: tone, icon: iconName, html: html }; }
  function denied(content) { audit('access.refused', 'A page', true); save(); content.innerHTML = '<div class="empty">' + icon('lock') + '<p>This item isn\'t available.</p><a class="btn" href="tasks.html">Back to My tasks</a></div>'; }
  function empty(iconName, text, action) { return '<div class="empty">' + icon(iconName) + '<p>' + h(text) + '</p>' + (action || '') + '</div>'; }

  var api = window.PES = {
    pager: pager, pagerInfo: pagerInfo, setPage: setPage, tabsHtml: tabsHtml, stepNav: stepNav, toTabs: toTabs, notify: notify, noticesFor: noticesFor, hrPeople: hrPeople, directorOf: directorOf, isDirectorOf: isDirectorOf, CLIENTS: CLIENTS, meetingText: meetingText, state: state, save: save, TODAY: TODAY, CYCLE: CYCLE, YEAR: YEAR, nextKpis: nextKpis, SCALE: SCALE, COMPS: COMPS, QUESTIONS: QUESTIONS, compsFor: compsFor, detailsCard: detailsCard, progress: progress, STAGES: STAGES, PEOPLE: PEOPLE, OTHERS: OTHERS, BASELINE: BASELINE, HISTORY: HISTORY, DEMO_USERS: DEMO_USERS,
    h: h, date: date, clock: clock, icon: icon, chip: chip, banner: banner, KPI_STATUS: KPI_STATUS, ANCHORS: ANCHORS, statusHtml: statusHtml, statusPick: statusPick, overallOf: overallOf, WEIGHTS: WEIGHTS, growthChart: growthChart, analysisChart: analysisChart, growthFor: growthFor, viewablePeople: viewablePeople, companyRows: companyRows, ratingsFor: ratingsFor, reviewScope: reviewScope, UNITS: UNITS, unitOfTeam: unitOfTeam, hrUnit: hrUnit, canExport: canExport, canExportPdf: canExportPdf, exportData: exportData, xlsxBytes: xlsxBytes, exportExcel: exportExcel, exportPdf: exportPdf, exportButtons: exportButtons, overallHtml: overallHtml, ratingLabel: ratingLabel, ratingHtml: ratingHtml, needsText: needsText, scaleHtml: scaleHtml, levelsCard: levelsCard, getPath: getPath, setPath: setPath,
    viewer: viewer, roleOn: roleOn, audit: audit, move: move, isFinal: isFinal, formOf: formOf, currentForm: currentForm, go: go, openForm: openForm, dueOf: dueOf, dueHtml: dueHtml, waitingOn: waitingOn, tasksFor: tasksFor,
    toast: toast, dialog: dialog, pdfDialog: pdfDialog, pdfCard: pdfCard, page: page, head: head, flash: flash, denied: denied, empty: empty, applyTheme: applyTheme, emptySide: emptySide
  };
})();
