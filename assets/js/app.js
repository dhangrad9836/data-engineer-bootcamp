/* ==========================================================================
   PULSE — static app
   Hash routing + localStorage progress. No build step, GitHub Pages ready.
   ========================================================================== */

(function () {
  "use strict";

  var main = document.getElementById("main");
  var announcer = document.getElementById("announcer");
  var headerBar = document.getElementById("header-progress");
  var headerLabel = document.getElementById("header-progress-label");
  var menuBtn = document.getElementById("menu-btn");
  var STORE = "pulse-progress-v1";
  var state = loadState();

  /* ---------------------------------------------------------------- utils */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function phaseById(id) {
    return PROGRAM.phases.find(function (p) { return p.id === id; });
  }

  function weekByN(n) {
    return PROGRAM.weeks.find(function (w) { return w.n === Number(n); });
  }

  function loadState() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE));
      if (raw && raw.done && typeof raw.done === "object") return { done: raw.done };
    } catch (err) { /* storage unavailable — progress just won't persist */ }
    return { done: {} };
  }

  function saveState() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (err) { /* ignore */ }
  }

  function isDone(id) { return state.done[id] === true; }

  function setDone(id, value) {
    if (value) state.done[id] = true;
    else delete state.done[id];
    saveState();
  }

  function weekIds(w) {
    return w.labs.map(function (_, i) { return "w" + w.n + "-l" + i; }).concat(["w" + w.n + "-d"]);
  }

  function isWeekComplete(w) {
    return weekIds(w).every(isDone);
  }

  function weekPct(w) {
    var ids = weekIds(w);
    var done = ids.filter(isDone).length;
    return Math.round((done / ids.length) * 100);
  }

  function allItems() {
    var items = [];
    PROGRAM.weeks.forEach(function (w) {
      items.push({ id: "w" + w.n + "-l0", week: w.n });
      items.push({ id: "w" + w.n + "-l1", week: w.n });
      items.push({ id: "w" + w.n + "-l2", week: w.n });
      items.push({ id: "w" + w.n + "-d", week: w.n });
    });
    CAPSTONE.deliverables.forEach(function (_, i) {
      items.push({ id: "cap-" + i, week: null });
    });
    return items;
  }

  function counts() {
    var items = allItems();
    var done = items.filter(function (item) { return isDone(item.id); }).length;
    return {
      done: done,
      total: items.length,
      pct: Math.round((done / items.length) * 100),
      weeks: PROGRAM.weeks.filter(isWeekComplete).length
    };
  }

  function nextWeek() {
    return PROGRAM.weeks.find(function (w) { return !isWeekComplete(w); }) || PROGRAM.weeks[0];
  }

  function totalHours() {
    return PROGRAM.weeks.reduce(function (sum, w) { return sum + w.hours; }, 0);
  }

  function totalLabs() {
    return PROGRAM.weeks.reduce(function (sum, w) { return sum + w.labs.length; }, 0);
  }

  function toolChips(tools, limit) {
    return tools.slice(0, limit || 99).map(function (t) {
      return '<span class="chip">' + esc(t) + "</span>";
    }).join("");
  }

  function externalList(links) {
    return links.map(function (r) {
      return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.label) + "</a></li>";
    }).join("");
  }

  function checkRow(id, title, detail, meta) {
    var done = isDone(id);
    return (
      '<label class="check-row' + (done ? " is-done" : "") + '">' +
        '<input type="checkbox" data-item="' + esc(id) + '"' + (done ? " checked" : "") + ">" +
        '<span class="check-row__title">' + esc(title) +
          (detail ? '<span class="check-row__detail">' + esc(detail) + "</span>" : "") +
        "</span>" +
        (meta ? '<span class="check-row__time">' + esc(meta) + "</span>" : "") +
      "</label>"
    );
  }

  /* ------------------------------------------------------- walkthroughs */

  function weekWalk(n) {
    var table = (typeof WALKTHROUGHS !== "undefined" && WALKTHROUGHS.weeks) || {};
    return table[n] || null;
  }

  function codeBlock(code) {
    return '<div class="code-block"><pre>' + esc(String(code).trim()) + '</pre><button class="copy-btn" type="button" data-copy>Copy</button></div>';
  }

  function walkthrough(steps, intro) {
    var n = 0;
    var body = steps.map(function (step) {
      n += 1;
      return (
        (step.group ? '<div class="walk__group"><span>' + esc(step.group) + "</span></div>" : "") +
        '<article class="walk__step">' +
          '<div class="walk__num" aria-hidden="true">' + String(n).padStart(2, "0") + "</div>" +
          '<div class="walk__body">' +
            '<h3><span class="walk__step-label">Step ' + n + "</span>" + esc(step.title) + "</h3>" +
            '<p class="walk__text">' + esc(step.body) + "</p>" +
            (step.code ? codeBlock(step.code) : "") +
            (step.code2 ? codeBlock(step.code2) : "") +
            (step.expect ? '<p class="walk__expect"><span>Expect</span>' + esc(step.expect) + "</p>" : "") +
            (step.note ? '<p class="walk__note"><span>Note</span>' + esc(step.note) + "</p>" : "") +
          "</div>" +
        "</article>"
      );
    }).join("");
    return (
      (intro ? '<div class="walk__intro"><p>' + esc(intro) + "</p></div>" : "") +
      '<div class="walk">' + body + "</div>"
    );
  }

  /* --------------------------------------------------------------- router */

  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, "");
    try { raw = decodeURIComponent(raw); } catch (err) { /* keep raw */ }
    var parts = raw.split("/").filter(Boolean);
    if (!parts.length) return { view: "home" };
    if (parts[0] === "week") {
      var n = Number(parts[1]);
      if (weekByN(n)) return { view: "week", n: n };
      return { view: "notfound" };
    }
    var known = ["curriculum", "capstone", "toolkit", "progress"];
    if (known.indexOf(parts[0]) !== -1) return { view: parts[0] };
    return { view: "notfound" };
  }

  function updateNav(view) {
    var key = view === "week" ? "curriculum" : view;
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === key) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function refreshGlobal() {
    var c = counts();
    if (headerBar) headerBar.style.width = c.pct + "%";
    if (headerLabel) headerLabel.textContent = c.done + " / " + c.total;
    var pill = document.querySelector(".progress-pill");
    if (pill) pill.setAttribute("aria-label", "Your progress: " + c.pct + " percent, " + c.done + " of " + c.total + " steps complete");
  }

  function announce(view, extra) {
    if (!announcer) return;
    var text = "Page loaded";
    if (view === "week") text = "Week " + extra + " loaded";
    else if (view === "home") text = "Overview loaded";
    else text = view.charAt(0).toUpperCase() + view.slice(1) + " page loaded";
    announcer.textContent = text;
  }

  function render() {
    var route = parseHash();
    var view = route.view;
    var html = "";
    var title = "PULSE — MRI-Inspired Data Engineering Bootcamp";

    if (view === "home") {
      html = homeView();
    } else if (view === "curriculum") {
      html = curriculumView();
      title = "Curriculum — PULSE";
    } else if (view === "week") {
      html = weekView(route.n);
      title = "Week " + String(route.n).padStart(2, "0") + " — PULSE";
    } else if (view === "capstone") {
      html = capstoneView();
      title = "Capstone — PULSE";
    } else if (view === "toolkit") {
      html = toolkitView();
      title = "Toolkit — PULSE";
    } else if (view === "progress") {
      html = progressView();
      title = "Your progress — PULSE";
    } else {
      html = notFoundView();
      title = "Page not found — PULSE";
    }

    main.innerHTML = html;
    document.title = title;
    updateNav(view);
    document.body.classList.remove("nav-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    refreshGlobal();
    initReveal();
    window.scrollTo(0, 0);
    announce(view, route.n);
    main.focus({ preventScroll: true });
  }

  /* ----------------------------------------------------------------- home */

  function homeView() {
    var c = counts();
    var resume = nextWeek();
    var resumeLabel = c.done === 0 ? "Start Week 01" : (c.weeks === PROGRAM.weeks.length ? "Revisit the capstone" : "Continue Week " + String(resume.n).padStart(2, "0"));
    var resumeHref = c.weeks === PROGRAM.weeks.length ? "#/capstone" : "#/week/" + resume.n;

    var weekCards = PROGRAM.weeks.map(function (w) {
      var pct = weekPct(w);
      var phase = phaseById(w.phase);
      return (
        '<a class="week-card" href="#/week/' + w.n + '" data-phase="' + esc(w.phase) + '" data-week-card="' + w.n + '">' +
          '<div class="week-card__top">' +
            '<span class="week-card__num">WEEK ' + String(w.n).padStart(2, "0") + "</span>" +
            '<span class="week-card__phase">' + esc(phase ? phase.name : "") + "</span>" +
          "</div>" +
          "<h3>" + esc(w.title) + "</h3>" +
          "<p>" + esc(w.tagline) + "</p>" +
          '<div class="week-card__tools">' + toolChips(w.tools) + "</div>" +
          '<div class="week-card__foot">' +
            "<span>" + w.hours + " hrs</span>" +
            '<span class="mini-track"><span data-card-track="' + w.n + '" style="width:' + pct + '%"></span></span>' +
            '<span data-card-status="' + w.n + '">' + pct + "%</span>" +
          "</div>" +
        "</a>"
      );
    }).join("");

    var phases = PROGRAM.phases.map(function (p) {
      return (
        '<article class="phase" data-phase="' + esc(p.id) + '">' +
          '<div class="phase__num">PHASE ' + esc(p.num) + "</div>" +
          "<h3>" + esc(p.name) + "</h3>" +
          "<p>" + esc(p.summary) + "</p>" +
          '<div class="phase__weeks">Weeks ' + p.weeks[0] + "–" + p.weeks[p.weeks.length - 1] + "</div>" +
        "</article>"
      );
    }).join("");

    return (
      '<section class="hero">' +
        '<div class="container hero__grid">' +
          '<div class="hero__copy">' +
            '<div class="eyebrow">12-week bootcamp · MRI-inspired</div>' +
            '<h1>Become a data engineer, <span class="accent">slice by slice.</span></h1>' +
            '<p class="hero__lede">A project-first bootcamp set inside a fictional imaging department. You will build the pipelines that keep three MRI scanners running — and finish with a portfolio capstone you can defend in an interview.</p>' +
            '<div class="hero__actions">' +
              '<a class="btn btn--primary" href="' + resumeHref + '">' + esc(resumeLabel) + " →</a>" +
              '<a class="btn btn--ghost" href="#/capstone">See the capstone</a>' +
            "</div>" +
            '<div class="hero__meta">' +
              '<span class="chip chip--cyan">' + PROGRAM.weeks.length + " weeks</span>" +
              '<span class="chip">~10 hrs / week</span>' +
              '<span class="chip">Python · SQL · dbt</span>' +
              '<span class="chip">Airflow · Power BI</span>' +
            "</div>" +
            '<p class="hero__footnote">Synthetic scanner logs, exams and scheduling feeds. No PHI, no real patient data, no cloud bill.</p>' +
          "</div>" +
          '<div class="scan-wrap">' +
            '<figure class="scan-frame" style="margin:0">' +
              '<img src="assets/img/kspace-hero.jpg" alt="" width="1392" height="752">' +
              '<div class="scan-line" aria-hidden="true"></div>' +
              '<div class="scan-frame__corners" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
              '<div class="scan-frame__hud scan-frame__hud--tl" aria-hidden="true">K-SPACE / 256 × 256<br><strong>ACQ 04:12</strong></div>' +
              '<div class="scan-frame__hud scan-frame__hud--br" aria-hidden="true">SNR 42.1<br>RECON → ROWS</div>' +
            "</figure>" +
            '<p class="scan-caption"><span>Fig. 01 — raw signal</span><span>insight is downstream</span></p>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--tight">' +
        '<div class="container">' +
          '<div class="stats reveal">' +
            '<div class="stat"><div class="stat__value">' + PROGRAM.weeks.length + '</div><div class="stat__label">Weeks, phased</div></div>' +
            '<div class="stat"><div class="stat__value">' + totalLabs() + '</div><div class="stat__label">Guided labs</div></div>' +
            '<div class="stat"><div class="stat__value">' + totalHours() + '</div><div class="stat__label">Hours of practice</div></div>' +
            '<div class="stat"><div class="stat__value">1</div><div class="stat__label">Portfolio capstone</div></div>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container premise">' +
          '<div class="premise__copy reveal">' +
            '<div class="eyebrow">The premise</div>' +
            '<h2 class="section-title">One department. Three scanners. A mess of data.</h2>' +
            "<p>" + esc(PROGRAM.scenario) + "</p>" +
            "<p>Every lab uses the same fictional world, so week 10 is not a new project — it is the same platform, finally visible. <strong>You build one system for twelve weeks.</strong></p>" +
          "</div>" +
          '<div class="premise__cards">' +
            '<article class="premise-card reveal"><div class="premise-card__num">01</div><div><h3>Raw signal</h3><p>Land scanner logs, DICOM metadata and scheduling feeds. Make ingestion repeatable, idempotent and boring.</p></div></article>' +
            '<article class="premise-card reveal"><div class="premise-card__num">02</div><div><h3>Clean slices</h3><p>Model a star schema in Postgres, then build tested, documented dbt marts with a declared grain.</p></div></article>' +
            '<article class="premise-card reveal"><div class="premise-card__num">03</div><div><h3>Clear diagnosis</h3><p>Orchestrate daily runs in Airflow and ship a Power BI report that answers operational questions.</p></div></article>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--line">' +
        '<div class="container">' +
          '<div class="section-head reveal">' +
            "<div><div class=\"eyebrow\">The arc</div><h2 class=\"section-title\">Four phases, one growing platform</h2></div>" +
            '<p class="section-head__aside">Each phase ends with something that runs. Nothing is thrown away at the end of a week.</p>' +
          "</div>" +
          '<div class="phases">' + phases + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal">' +
            "<div><div class=\"eyebrow\">The 12 weeks</div><h2 class=\"section-title\">From calibration to shipped</h2></div>" +
            '<p class="section-head__aside">Open any week for a numbered step-by-step walkthrough, the labs to tick, the deliverable and the gate you must pass.</p>' +
          "</div>" +
          '<div class="week-grid">' + weekCards + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--line">' +
        '<div class="container">' +
          '<div class="section-head reveal">' +
            "<div><div class=\"eyebrow\">The rhythm</div><h2 class=\"section-title\">How a week actually runs</h2></div>" +
            '<p class="section-head__aside">About ten focused hours. Same shape every week, so you spend energy on the work instead of the schedule.</p>' +
          "</div>" +
          '<div class="rhythm reveal">' +
            '<div class="rhythm-step"><div class="rhythm-step__time">30–45 min</div><h3>Brief</h3><p>Read the week, the why, and the gate. Write down what you cannot explain yet.</p></div>' +
            '<div class="rhythm-step"><div class="rhythm-step__time">4–6 hrs</div><h3>Drill</h3><p>Work the walkthrough in order: commands, files, expected output. Break things, read errors, fix them.</p></div>' +
            '<div class="rhythm-step"><div class="rhythm-step__time">2–3 hrs</div><h3>Build</h3><p>Ship the deliverable into your repo. It becomes a portfolio artefact, not a throwaway exercise.</p></div>' +
            '<div class="rhythm-step"><div class="rhythm-step__time">~1 hr</div><h3>Defend</h3><p>Pass the gate out loud, then tick the week complete and write one line in your log.</p></div>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container outcomes">' +
          '<div class="reveal">' +
            '<div class="eyebrow">Outcomes</div>' +
            '<h2 class="section-title">What you can do at the end</h2>' +
            '<p class="section-sub">Not a certificate checklist — evidence you can point to in a technical conversation.</p>' +
          "</div>" +
          '<div class="reveal">' +
            '<ul class="check-list">' +
              "<li>Design and load a star schema from messy operational sources.</li>" +
              "<li>Write analytical SQL you can explain line by line.</li>" +
              "<li>Build dbt projects with tests, docs, incremental models and snapshots.</li>" +
              "<li>Orchestrate idempotent pipelines in Airflow with retries and backfills.</li>" +
              "<li>Model and publish a Power BI report on a proper semantic layer.</li>" +
              "<li>Ship a documented, testable capstone with a five-minute demo.</li>" +
            "</ul>" +
            '<div class="tool-cloud">' +
              ["VS Code", "Git", "Python", "pandas", "PostgreSQL", "dbt", "Airflow", "Docker", "Power BI", "DAX", "GitHub Actions"].map(function (t) {
                return '<span class="chip chip--tool">' + esc(t) + "</span>";
              }).join("") +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--tight">' +
        '<div class="container">' +
          '<div class="teaser reveal">' +
            '<div class="eyebrow" style="color:var(--rose)">The finish line</div>' +
            "<h2>" + esc(CAPSTONE.title) + "</h2>" +
            "<p>" + esc(CAPSTONE.summary) + "</p>" +
            '<div class="flow" aria-label="Capstone data flow">' +
              ["Sources", "Landing", "Postgres", "dbt", "Airflow", "Power BI"].map(function (node, i, arr) {
                return '<span class="flow__node">' + esc(node) + "</span>" + (i < arr.length - 1 ? '<span class="flow__arrow" aria-hidden="true">→</span>' : "");
              }).join("") +
            "</div>" +
            '<div class="teaser__actions"><a class="btn btn--primary" href="#/capstone">Open the capstone brief →</a></div>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="cta-band">' +
        '<div class="container">' +
          "<h2>Ready for your first scan?</h2>" +
          "<p>Start with a terminal, a blank folder and a scanner log. Twelve weeks later, you will have a platform.</p>" +
          '<div class="hero__actions">' +
            '<a class="btn btn--primary" href="#/week/1">Start Week 01 →</a>' +
            '<a class="btn btn--ghost" href="#/toolkit">Set up your lab</a>' +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ----------------------------------------------------------- curriculum */

  function curriculumView() {
    var groups = PROGRAM.phases.map(function (p) {
      var rows = p.weeks.map(function (n) {
        var w = weekByN(n);
        var done = isWeekComplete(w);
        return (
          '<a class="week-row" href="#/week/' + w.n + '">' +
            '<span class="week-row__num">W' + String(w.n).padStart(2, "0") + "</span>" +
            '<span class="week-row__title">' + esc(w.title) + "<small>" + esc(w.tagline) + "</small></span>" +
            '<span class="week-row__tools">' + toolChips(w.tools, 3) + "</span>" +
            '<span class="week-row__status' + (done ? " is-done" : "") + '">' + (done ? "Complete" : weekIds(w).filter(isDone).length + " / 4") + "</span>" +
          "</a>"
        );
      }).join("");

      return (
        '<section class="curriculum-phase">' +
          '<div class="curriculum-phase__head">' +
            "<h2>" + esc(p.name) + "</h2>" +
            "<span>PHASE " + esc(p.num) + " · WEEKS " + p.weeks[0] + "–" + p.weeks[p.weeks.length - 1] + "</span>" +
          "</div>" +
          '<div class="week-list">' + rows + "</div>" +
        "</section>"
      );
    }).join("");

    return (
      '<section class="page-hero">' +
        '<div class="container page-hero__grid">' +
          '<div><div class="eyebrow">Curriculum</div>' +
            '<h1>Twelve weeks, built as one system.</h1>' +
            '<p class="lede">Each week adds a layer to the Northstar platform: environment, Python, SQL, modeling, dbt, Airflow, reliability, Power BI, then the capstone. The labs are sequential on purpose — week 8 orchestrates the models you wrote in week 6. Every week opens with a numbered walkthrough: the exact commands, the files to write and what a correct result looks like.</p>' +
          "</div>" +
          '<div class="page-hero__aside"><strong>' + totalLabs() + " labs · " + totalHours() + " hours</strong>Roughly 10 hours a week. Every week ends with a gate you can pass or fail honestly.</div>" +
        "</div>" +
      "</section>" +
      '<section class="section">' +
        '<div class="container">' + groups +
          '<div class="note"><div class="note__label">How to use this</div><p>Do the weeks in order. If you already know a topic, pass the gate instead of skipping it — the gate is the evidence. Keep every deliverable in one repository; the capstone is mostly assembly by week 11.</p></div>' +
        "</div>" +
      "</section>"
    );
  }

  /* ------------------------------------------------------------ week view */

  function weekView(n) {
    var w = weekByN(n);
    if (!w) return notFoundView();
    var wt = weekWalk(n);
    var phase = phaseById(w.phase);
    var prev = weekByN(n - 1);
    var next = weekByN(n + 1);
    var pct = weekPct(w);
    var complete = isWeekComplete(w);
    var doneCount = weekIds(w).filter(isDone).length;

    var objectives = w.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("");

    var sessions = w.sessions.map(function (s, i) {
      return (
        '<div class="session">' +
          '<div class="session__num">' + String(i + 1).padStart(2, "0") + "</div>" +
          "<div><h3>" + esc(s.title) + "</h3><p>" + esc(s.detail) + "</p></div>" +
        "</div>"
      );
    }).join("");

    var labs = w.labs.map(function (lab, i) {
      var id = "w" + w.n + "-l" + i;
      return (
        '<div class="lab' + (isDone(id) ? " is-done" : "") + '">' +
          checkRow(id, lab.title, lab.detail, lab.minutes + " min") +
        "</div>"
      );
    }).join("");

    var resources = externalList(w.resources);

    return (
      '<section class="week-head">' +
        '<div class="container">' +
          '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/curriculum">Curriculum</a><span aria-hidden="true">/</span><span>' + esc(phase ? phase.name : "") + '</span><span aria-hidden="true">/</span><span>Week ' + String(w.n).padStart(2, "0") + "</span></nav>" +
          '<div class="week-head__grid">' +
            "<div>" +
              '<div class="eyebrow">Week ' + String(w.n).padStart(2, "0") + " · " + esc(phase ? phase.name : "") + "</div>" +
              "<h1>" + esc(w.title) + "</h1>" +
              '<p class="week-head__tagline">' + esc(w.tagline) + "</p>" +
              '<div class="week-meta">' +
                '<span class="chip chip--cyan">' + w.hours + " hours</span>" +
                '<span class="chip">' + w.labs.length + " labs</span>" +
                '<span class="chip">' + w.sessions.length + " sessions</span>" +
                (wt ? '<span class="chip chip--cyan">' + wt.steps.length + " steps</span>" : "") +
                w.tools.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") +
              "</div>" +
            "</div>" +
            '<div class="week-badge"><span class="mono">WEEK</span><span class="week-badge__num">' + String(w.n).padStart(2, "0") + "</span></div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<div class="container detail-layout">' +
        '<div class="detail-main">' +
          "<section>" +
            '<div class="detail-h">Why this matters</div>' +
            "<p>" + esc(w.why) + "</p>" +
          "</section>" +

          "<section>" +
            '<div class="detail-h">Objectives</div>' +
            '<ul class="objective-list">' + objectives + "</ul>" +
          "</section>" +

          "<section>" +
            '<div class="detail-h">Sessions</div>' +
            sessions +
          "</section>" +

          "<section id=\"walkthrough\">" +
            '<div class="detail-h">Step-by-step walkthrough</div>' +
            (wt
              ? '<p class="walk__lede">' + wt.steps.length + " steps · do them in order · every command runs in your repo</p>" + walkthrough(wt.steps, wt.summary)
              : '<p class="walk__text">The walkthrough for this week is coming. Use the labs below as the task list.</p>') +
          "</section>" +

          "<section>" +
            '<div class="detail-h">Labs</div>' +
            labs +
            '<p style="margin-top:14px;font-size:0.8rem;color:var(--dim)">Tick a lab when it is pushed and working. Progress is saved in this browser.</p>' +
          "</section>" +

          "<section>" +
            '<div class="detail-h">Deliverable</div>' +
            '<div class="deliverable">' +
              '<div class="deliverable__label">Portfolio drop</div>' +
              "<h3>" + esc(w.deliverable.name) + "</h3>" +
              "<p>" + esc(w.deliverable.detail) + "</p>" +
              checkRow("w" + w.n + "-d", "Deliverable complete and pushed", "", "") +
            "</div>" +
          "</section>" +

          "<section>" +
            '<div class="detail-h">Gate</div>' +
            '<div class="note"><div class="note__label">Checkpoint · pass before moving on</div><p>' + esc(w.gate) + "</p></div>" +
          "</section>" +

          "<section>" +
            '<div class="detail-h">Resources</div>' +
            '<ul class="resource-list">' + resources + "</ul>" +
          "</section>" +

          '<nav class="pager" aria-label="Week navigation">' +
            (prev ? '<a href="#/week/' + prev.n + '"><span>← Previous</span>Week ' + String(prev.n).padStart(2, "0") + " · " + esc(prev.title) + "</a>" : "<span></span>") +
            (next ? '<a href="#/week/' + next.n + '"><span>Next →</span>Week ' + String(next.n).padStart(2, "0") + " · " + esc(next.title) + "</a>" : '<a href="#/capstone"><span>Next →</span>Capstone brief</a>') +
          "</nav>" +
        "</div>" +

        '<aside class="side-panel" aria-label="Week at a glance">' +
          "<h2>At a glance</h2>" +
          '<dl style="margin:0">' +
            '<div class="side-panel__row"><dt>Phase</dt><dd>' + esc(phase ? phase.name : "") + "</dd></div>" +
            '<div class="side-panel__row"><dt>Time</dt><dd>' + w.hours + " hours</dd></div>" +
            '<div class="side-panel__row"><dt>Labs</dt><dd>' + w.labs.length + "</dd></div>" +
            '<div class="side-panel__row"><dt>Tools</dt><dd><span class="side-panel__tools">' + toolChips(w.tools) + "</span></dd></div>" +
            '<div class="side-panel__row"><dt>Walkthrough</dt><dd>' + (wt ? '<button class="link-btn" type="button" data-jump="walkthrough">' + wt.steps.length + " steps →</button>" : "—") + "</dd></div>" +
          "</dl>" +
          '<div class="side-panel__progress">' +
            '<div class="side-panel__progress-label"><span>Week progress</span><span data-week-progress-label="' + w.n + '">' + pct + "%</span></div>" +
            '<div class="track"><span data-week-progress="' + w.n + '" style="width:' + pct + '%"></span></div>' +
            '<div style="margin-top:8px;font-family:var(--font-mono);font-size:0.6rem;color:var(--dim)" data-week-status="' + w.n + '">' + doneCount + " of 4 steps complete</div>" +
          "</div>" +
          '<button class="btn ' + (complete ? "btn--ghost" : "btn--primary") + '" type="button" data-week-toggle="' + w.n + '" aria-pressed="' + complete + '">' + (complete ? "Week complete — undo" : "Mark week complete") + "</button>" +
          '<p style="margin-top:12px;font-size:0.72rem;color:var(--dim)">Read the gate first. Completing a week is a claim you should be able to defend.</p>' +
        "</aside>" +
      "</div>"
    );
  }

  /* ------------------------------------------------------------ capstone */

  function capstoneView() {
    var capWalk = (typeof WALKTHROUGHS !== "undefined" && WALKTHROUGHS.capstone) || null;
    var questions = CAPSTONE.questions.map(function (q, i) {
      return '<div class="question"><div class="question__num">Q' + String(i + 1).padStart(2, "0") + "</div><p>" + esc(q) + "</p></div>";
    }).join("");

    var arch = CAPSTONE.architecture.map(function (layer) {
      return (
        '<div class="arch__layer">' +
          "<dt>" + esc(layer.layer) + "</dt>" +
          "<dd>" + layer.items.map(function (item) { return "<span>" + esc(item) + "</span>"; }).join("") + "</dd>" +
        "</div>"
      );
    }).join("");

    var modelRows = CAPSTONE.model.map(function (m) {
      return "<tr><td><strong>" + esc(m.mart) + "</strong></td><td>" + esc(m.grain) + "</td><td>" + esc(m.purpose) + "</td></tr>";
    }).join("");

    var milestones = CAPSTONE.milestones.map(function (m) {
      return (
        '<div class="milestone">' +
          '<div class="milestone__week">' + esc(m.week) + "</div>" +
          "<div><h3>" + esc(m.title) + "</h3><p>" + esc(m.detail) + "</p></div>" +
        "</div>"
      );
    }).join("");

    var rubric = CAPSTONE.rubric.map(function (r) {
      return "<tr><td><strong>" + esc(r.criterion) + "</strong></td><td class=\"weight\">" + r.weight + "</td><td>" + esc(r.good) + "</td></tr>";
    }).join("");

    var deliverables = CAPSTONE.deliverables.map(function (d, i) {
      var id = "cap-" + i;
      return '<div class="lab' + (isDone(id) ? " is-done" : "") + '">' + checkRow(id, d.name, d.detail, "") + "</div>";
    }).join("");
    var capDone = CAPSTONE.deliverables.filter(function (_, i) { return isDone("cap-" + i); }).length;

    var portfolio = CAPSTONE.portfolio.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
    var rules = CAPSTONE.rules.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("");

    return (
      '<section class="page-hero">' +
        '<div class="container page-hero__grid">' +
          "<div>" +
            '<div class="eyebrow" style="color:var(--rose)">Portfolio capstone</div>' +
            "<h1>" + esc(CAPSTONE.title) + "</h1>" +
            '<p class="lede">' + esc(CAPSTONE.summary) + "</p>" +
          "</div>" +
          '<div class="page-hero__aside"><strong>Weeks 11–12 · milestones from Week 6</strong>Six operational questions, one platform, one portfolio piece. Synthetic data only.</div>' +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">The brief</div><h2 class="section-title">What Northstar needs</h2></div></div>' +
          '<div class="two-col">' +
            "<div>" + CAPSTONE.brief.map(function (p) { return "<p style=\"color:var(--muted);font-size:0.94rem;margin-bottom:12px\">" + esc(p) + "</p>"; }).join("") + "</div>" +
            '<div class="note"><div class="note__label">Rules of the road</div><ul class="check-list" style="margin-top:10px">' + rules + "</ul></div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--line">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Success criteria</div><h2 class="section-title">Six questions your platform must answer</h2></div><p class="section-head__aside">If a dashboard cannot answer one of these in under 30 seconds, the model or the report is not done.</p></div>' +
          '<div class="question-grid">' + questions + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Architecture</div><h2 class="section-title">Seven layers, no shortcuts</h2></div><p class="section-head__aside">You do not need a cloud account. Docker Compose is enough, and it makes the whole thing reproducible.</p></div>' +
          '<div class="arch">' + arch + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--line">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Data model</div><h2 class="section-title">The marts you are aiming for</h2></div><p class="section-head__aside">Start with fct_exams and dim_scanner. Add the rest when a question demands it.</p></div>' +
          '<div class="table-wrap"><table><thead><tr><th>Mart</th><th>Grain</th><th>Purpose</th></tr></thead><tbody>' + modelRows + "</tbody></table></div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Milestones</div><h2 class="section-title">How the capstone accumulates</h2></div><p class="section-head__aside">You are never building the capstone from scratch at the end. Each milestone is a previous week’s deliverable, integrated.</p></div>' +
          '<div class="milestones">' + milestones + "</div>" +
        "</div>" +
      "</section>" +

      (capWalk
        ? '<section class="section section--line" id="walkthrough">' +
            '<div class="container">' +
              '<div class="section-head reveal"><div><div class="eyebrow">Build walkthrough</div><h2 class="section-title">Seven phases, in order</h2></div><p class="section-head__aside">Every phase ends with a done-when test. Do not start the next phase until it passes.</p></div>' +
              '<div style="max-width:900px">' + walkthrough(capWalk.steps, capWalk.summary) + "</div>" +
            "</div>" +
          "</section>"
        : "") +

      '<section class="section section--line">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Assessment</div><h2 class="section-title">The 100-point rubric</h2></div><p class="section-head__aside">Score yourself honestly before you publish. Then ask someone else to score you.</p></div>' +
          '<div class="table-wrap"><table><thead><tr><th>Criterion</th><th>Weight</th><th>What portfolio-ready looks like</th></tr></thead><tbody>' + rubric + "</tbody></table></div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">What you ship</div><h2 class="section-title">Eight deliverables</h2></div><p class="section-head__aside"><span data-cap-progress>' + capDone + " / " + CAPSTONE.deliverables.length + "</span> complete. Everything here is public and linked from your README.</p></div>" +
          '<div style="max-width:820px">' + deliverables + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--line">' +
        '<div class="container outcomes">' +
          "<div class=\"reveal\"><div class=\"eyebrow\">Portfolio framing</div><h2 class=\"section-title\">Make the work legible</h2><p class=\"section-sub\">A reviewer spends about ninety seconds on your repository. Give them a reason to keep reading.</p></div>" +
          '<ul class="check-list reveal">' + portfolio + "</ul>" +
        "</div>" +
      "</section>" +

      '<section class="cta-band">' +
        '<div class="container"><h2>The platform is the portfolio.</h2><p>Start at Week 1. By Week 11 you are integrating, not starting over.</p><div class="hero__actions"><a class="btn btn--primary" href="#/week/1">Start Week 01 →</a><a class="btn btn--ghost" href="#/toolkit">Set up your lab</a></div></div>' +
      "</section>"
    );
  }

  /* ------------------------------------------------------------- toolkit */

  function toolkitView() {
    var steps = TOOLKIT.setup.map(function (s, i) {
      return (
        '<div class="setup-step reveal">' +
          '<div class="setup-step__num">' + String(i + 1).padStart(2, "0") + "</div>" +
          "<div><h3>" + esc(s.title) + "</h3><p>" + esc(s.detail) + "</p>" +
            '<div class="code-block"><pre>' + esc(s.code) + '</pre><button class="copy-btn" type="button" data-copy>Copy</button></div>' +
          "</div>" +
        "</div>"
      );
    }).join("");

    function glossaryGroup(items) {
      return items.map(function (t) {
        return '<div class="term"><dt>' + esc(t.term) + "</dt><dd>" + esc(t.def) + "</dd></div>";
      }).join("");
    }

    var resources = TOOLKIT.resources.map(function (group) {
      return (
        '<div class="resource-group reveal"><h3>' + esc(group.group) + "</h3>" +
          '<ul class="resource-list">' + externalList(group.links) + "</ul>" +
        "</div>"
      );
    }).join("");

    var faq = TOOLKIT.faq.map(function (item) {
      return "<details><summary>" + esc(item.q) + "</summary><p>" + esc(item.a) + "</p></details>";
    }).join("");

    return (
      '<section class="page-hero">' +
        '<div class="container page-hero__grid">' +
          "<div><div class=\"eyebrow\">Toolkit</div><h1>Set up once. Rebuild it from memory.</h1><p class=\"lede\">Everything runs locally and free. Install the core stack, generate the synthetic data, and start Postgres before Week 1. The goal is a lab you can rebuild on any machine.</p></div>" +
          '<div class="page-hero__aside"><strong>Prerequisites</strong>Curiosity, a computer with 8 GB RAM, and roughly 10 hours a week. No prior coding required.</div>' +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Setup</div><h2 class="section-title">Your lab, in seven steps</h2></div><p class="section-head__aside">Commands assume a Unix shell. On Windows, use WSL2 or Git Bash and adjust paths.</p></div>' +
          '<div class="setup-grid">' + steps + "</div>" +
          '<div class="note" style="margin-top:18px"><div class="note__label">The dataset</div><p>The generator writes <code>data/</code> with 18 months of synthetic exams, appointments, scanner logs, DICOM-style JSONL and paginated RIS API pages. It plants realistic problems — missing report times, duplicate exams, no-shows — so later weeks have something to fix. See <a href="starter/generate_mri_data.py">starter/generate_mri_data.py</a>.</p></div>' +
        "</div>" +
      "</section>" +

      '<section class="section section--line">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Repository</div><h2 class="section-title">One repo for the whole course</h2></div><p class="section-head__aside">Boring structure is a feature. A reviewer should know where to look without asking.</p></div>' +
          '<div class="two-col">' +
            '<pre class="tree">' + esc(TOOLKIT.repoTree) + "</pre>" +
            '<div><p style="color:var(--muted);font-size:0.92rem">Commit the code, the dbt project, the DAG and the docs. Keep generated data out of Git unless it is small enough to be reproducible; the generator is the source of truth.</p><p style="color:var(--muted);font-size:0.92rem;margin-top:12px">Never commit <code>.env</code>. Commit <code>.env.example</code> with the variable names and safe local defaults.</p><div class="note" style="margin-top:16px"><div class="note__label">Power BI on macOS</div><p>Power BI Desktop is Windows-only. Use a Windows VM for Week 10, or build the report in the Power BI Service. Do not skip the semantic-model work — it is the part interviewers probe.</p></div></div>' +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Vocabulary</div><h2 class="section-title">Speak both languages</h2></div><p class="section-head__aside">You will sit between radiologists and analysts. The vocabulary is part of the job.</p></div>' +
          '<div class="two-col">' +
            "<div><h3 style=\"font-family:var(--font-mono);font-size:0.64rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--dim);margin-bottom:10px\">MRI &amp; imaging operations</h3><dl class=\"glossary\">" + glossaryGroup(TOOLKIT.glossary.mri) + "</dl></div>" +
            "<div><h3 style=\"font-family:var(--font-mono);font-size:0.64rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--dim);margin-bottom:10px\">Data engineering</h3><dl class=\"glossary\">" + glossaryGroup(TOOLKIT.glossary.de) + "</dl></div>" +
          "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section section--line">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">Resources</div><h2 class="section-title">What to read when stuck</h2></div><p class="section-head__aside">Official docs first, then books, then people. Skipping straight to a video usually costs more time.</p></div>' +
          '<div class="resource-groups">' + resources + "</div>" +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="section-head reveal"><div><div class="eyebrow">FAQ</div><h2 class="section-title">Honest answers</h2></div></div>' +
          '<div class="faq">' + faq + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ------------------------------------------------------------ progress */

  function progressView() {
    var c = counts();
    var circumference = 402;
    var offset = circumference - (c.pct / 100) * circumference;
    var next = nextWeek();

    var rows = PROGRAM.weeks.map(function (w) {
      var pct = weekPct(w);
      var complete = isWeekComplete(w);
      return (
        '<a class="progress-row' + (complete ? " is-complete" : "") + '" href="#/week/' + w.n + '" data-progress-row="' + w.n + '">' +
          '<span class="progress-row__num">W' + String(w.n).padStart(2, "0") + "</span>" +
          "<span>" + esc(w.title) + "</span>" +
          '<span class="mini-track"><span data-progress-track="' + w.n + '" style="width:' + pct + '%"></span></span>' +
          '<span class="progress-row__pct" data-progress-pct="' + w.n + '">' + pct + "%</span>" +
        "</a>"
      );
    }).join("");

    var capDone = CAPSTONE.deliverables.filter(function (_, i) { return isDone("cap-" + i); }).length;

    return (
      '<section class="page-hero">' +
        '<div class="container page-hero__grid">' +
          "<div><div class=\"eyebrow\">Your progress</div><h1>Evidence, not a streak.</h1><p class=\"lede\">Every tick should correspond to something pushed to your repository. Progress is stored in this browser only — it is a private checklist, not a certification.</p></div>" +
          '<div class="page-hero__aside"><strong>Saved locally</strong>Clearing site data or switching browsers resets it. Your repo is the real record.</div>' +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="container">' +
          '<div class="progress-hero">' +
            '<div class="ring">' +
              '<svg viewBox="0 0 148 148" aria-hidden="true">' +
                '<circle class="ring__bg" cx="74" cy="74" r="64"></circle>' +
                '<circle class="ring__fg" cx="74" cy="74" r="64" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + offset + '" data-progress-ring></circle>' +
              "</svg>" +
              '<div class="ring__label"><span class="ring__pct" data-progress-pct-total>' + c.pct + '%</span><span class="ring__small">complete</span></div>' +
            "</div>" +
            "<div>" +
              "<h1>" + c.done + " of " + c.total + " steps complete</h1>" +
              "<p>You have completed <span data-progress-weeks>" + c.weeks + "</span> of " + PROGRAM.weeks.length + " weeks and " + capDone + " of " + CAPSTONE.deliverables.length + " capstone deliverables. The next useful thing is Week " + String(next.n).padStart(2, "0") + ".</p>" +
              '<div class="progress-hero__actions">' +
                '<a class="btn btn--primary" href="#/week/' + next.n + '">Continue Week ' + String(next.n).padStart(2, "0") + " →</a>" +
                '<a class="btn btn--ghost" href="#/capstone">Capstone checklist</a>' +
                '<button class="btn btn--ghost" type="button" data-reset>Reset progress</button>' +
              "</div>" +
            "</div>" +
          "</div>" +

          '<div class="progress-list">' + rows + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  /* ------------------------------------------------------------ notfound */

  function notFoundView() {
    return (
      '<section class="page-hero"><div class="container">' +
        '<div class="eyebrow">404 · off-protocol</div>' +
        "<h1>That slice does not exist.</h1>" +
        '<p class="lede">The scanner did not find this page. Head back to the curriculum and pick a week.</p>' +
        '<div class="hero__actions"><a class="btn btn--primary" href="#/curriculum">Open the curriculum →</a><a class="btn btn--ghost" href="#/">Overview</a></div>' +
      "</div></section>"
    );
  }

  /* --------------------------------------------------------- interactions */

  function refreshWeekUI(w) {
    var pct = weekPct(w);
    var complete = isWeekComplete(w);
    document.querySelectorAll('[data-week-progress="' + w.n + '"]').forEach(function (el) {
      el.style.width = pct + "%";
    });
    document.querySelectorAll('[data-week-progress-label="' + w.n + '"]').forEach(function (el) {
      el.textContent = pct + "%";
    });
    var status = document.querySelector('[data-week-status="' + w.n + '"]');
    if (status) status.textContent = weekIds(w).filter(isDone).length + " of 4 steps complete";
    var btn = document.querySelector('[data-week-toggle="' + w.n + '"]');
    if (btn) {
      btn.textContent = complete ? "Week complete — undo" : "Mark week complete";
      btn.setAttribute("aria-pressed", String(complete));
      btn.classList.toggle("btn--primary", !complete);
      btn.classList.toggle("btn--ghost", complete);
    }
  }

  function refreshCards() {
    PROGRAM.weeks.forEach(function (w) {
      var pct = weekPct(w);
      document.querySelectorAll('[data-card-track="' + w.n + '"]').forEach(function (el) {
        el.style.width = pct + "%";
      });
      document.querySelectorAll('[data-card-status="' + w.n + '"]').forEach(function (el) {
        el.textContent = pct + "%";
      });
    });
  }

  function refreshProgressPage() {
    var c = counts();
    var circumference = 402;
    var ring = document.querySelector("[data-progress-ring]");
    if (ring) ring.setAttribute("stroke-dashoffset", String(circumference - (c.pct / 100) * circumference));
    var total = document.querySelector("[data-progress-pct-total]");
    if (total) total.textContent = c.pct + "%";
    var weeks = document.querySelector("[data-progress-weeks]");
    if (weeks) weeks.textContent = String(c.weeks);
    var h1 = main.querySelector(".progress-hero h1");
    if (h1) h1.textContent = c.done + " of " + c.total + " steps complete";

    PROGRAM.weeks.forEach(function (w) {
      var pct = weekPct(w);
      var complete = isWeekComplete(w);
      document.querySelectorAll('[data-progress-track="' + w.n + '"]').forEach(function (el) {
        el.style.width = pct + "%";
      });
      document.querySelectorAll('[data-progress-pct="' + w.n + '"]').forEach(function (el) {
        el.textContent = pct + "%";
      });
      var row = document.querySelector('[data-progress-row="' + w.n + '"]');
      if (row) row.classList.toggle("is-complete", complete);
    });
  }

  function refreshCapstoneUI() {
    var el = document.querySelector("[data-cap-progress]");
    if (!el) return;
    var done = CAPSTONE.deliverables.filter(function (_, i) { return isDone("cap-" + i); }).length;
    el.textContent = done + " / " + CAPSTONE.deliverables.length;
  }

  function handleItemChange(input) {
    var id = input.getAttribute("data-item");
    if (!id) return;
    setDone(id, input.checked);
    var row = input.closest(".check-row");
    if (row) row.classList.toggle("is-done", input.checked);
    var lab = input.closest(".lab");
    if (lab) lab.classList.toggle("is-done", input.checked);

    var match = /^w(\d+)-/.exec(id);
    if (match) {
      var w = weekByN(Number(match[1]));
      if (w) {
        refreshWeekUI(w);
        if (document.querySelector(".week-grid")) refreshCards();
      }
    }
    if (id.indexOf("cap-") === 0) refreshCapstoneUI();
    if (document.querySelector(".progress-hero")) refreshProgressPage();
    refreshGlobal();
  }

  document.addEventListener("change", function (e) {
    var input = e.target.closest("input[data-item]");
    if (input) handleItemChange(input);
  });

  document.addEventListener("click", function (e) {
    var toggle = e.target.closest("[data-week-toggle]");
    if (toggle) {
      var w = weekByN(Number(toggle.getAttribute("data-week-toggle")));
      if (w) {
        var makeComplete = !isWeekComplete(w);
        weekIds(w).forEach(function (id) { setDone(id, makeComplete); });
        weekIds(w).forEach(function (id) {
          var input = document.querySelector('input[data-item="' + id + '"]');
          if (input) {
            input.checked = makeComplete;
            var row = input.closest(".check-row");
            if (row) row.classList.toggle("is-done", makeComplete);
            var lab = input.closest(".lab");
            if (lab) lab.classList.toggle("is-done", makeComplete);
          }
        });
        refreshWeekUI(w);
        refreshGlobal();
        announce("week", w.n);
      }
      return;
    }

    var jump = e.target.closest("[data-jump]");
    if (jump) {
      var target = document.getElementById(jump.getAttribute("data-jump"));
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    var copy = e.target.closest("[data-copy]");
    if (copy) {
      var pre = copy.parentElement.querySelector("pre");
      if (pre) {
        var text = pre.innerText;
        var done = function () {
          copy.textContent = "Copied";
          setTimeout(function () { copy.textContent = "Copy"; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { copy.textContent = "Select"; });
        } else {
          copy.textContent = "Select";
        }
      }
      return;
    }

    var reset = e.target.closest("[data-reset]");
    if (reset) {
      if (window.confirm("Reset all progress in this browser? Your repository is untouched.")) {
        state = { done: {} };
        saveState();
        render();
      }
      return;
    }

    var navLink = e.target.closest(".nav a");
    if (navLink) {
      document.body.classList.remove("nav-open");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  /* ------------------------------------------------------------- reveal */

  var observer = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  }

  function initReveal() {
    var nodes = main.querySelectorAll(".reveal");
    if (!observer) {
      nodes.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    nodes.forEach(function (n) {
      if (!n.classList.contains("is-visible")) observer.observe(n);
    });
  }

  /* --------------------------------------------------------------- boot */

  window.addEventListener("hashchange", render);
  window.addEventListener("storage", function (e) {
    if (e.key === STORE) {
      state = loadState();
      refreshGlobal();
      refreshCards();
      refreshProgressPage();
      refreshCapstoneUI();
    }
  });

  if (!location.hash) {
    history.replaceState(null, "", "#/");
  }
  render();
})();
