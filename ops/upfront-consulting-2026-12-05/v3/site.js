/* Upfront Consulting v3 tools: Ops Scorecard, cost-of-chaos calculator, hire comparison, pricing tabs,
   instant website check (Apps Script on Google's servers) and the plan builder (leads go to the HQ Requests inbox). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return "$" + Math.round(Math.max(0, n) || 0).toLocaleString("en-US"); };
  var store = {
    get: function (k) { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var DESK_URL = "https://script.google.com/macros/s/AKfycbzzppxECuM6-EGcZVLMPa7601CICE4dshR4F4slq8HOcVV4qT3fYVw0skt3Kam0BSum/exec";
  var FS = "https://firestore.googleapis.com/v1/projects/upfront-command-center/databases/(default)/documents/inbound?key=AIzaSyCl_J85xYkELVHr0KJcobbBRrFt8VRql5Q";
  var CAL = "/#contact";

  /* the offers each tool can recommend (prices and links match the pricing section) */
  var OFFERS = {
    audit: { name: "Lead Response Audit", price: "$99", why: "We contact your business the way a new customer would, time every reply and send the 3 fixes that matter most within 48 hours.", href: "https://buy.stripe.com/dRmcN65L53FycD02iy97G0l", cta: "Pay $99 securely online" },
    checkup: { name: "Operations Checkup", price: "$750", why: "A 2-hour working session, a written report of the gaps and quick wins, and a prioritized 90-day roadmap. The fee is credited toward any project booked within 30 days.", href: "https://buy.stripe.com/dRmfZiehB2BufPc8GW97G00", cta: "Pay $750 securely online" },
    leadkit: { name: "Never Miss a Lead Kit", price: "$27", why: "10 call scripts, 15 follow-up texts and emails, a one-page lead process and a response-time tracker. Instant download.", href: "https://payhip.com/b/2qxQO", cta: "Get the kit" },
    ar: { name: "Past-Due Invoice Follow-Up", price: "$500", why: "A clean follow-up plan and ready-to-send messages for your past-due invoices, in your own name, over 2 weeks.", href: "/invoice-follow-up/#start", cta: "Order the sprint" },
    sop: { name: "SOP Template Pack", price: "$39", why: "A master SOP template, ready-made samples, and checklist and training formats so you can write things down once.", href: "https://payhip.com/b/a6cyQ", cta: "Get the pack" },
    dash: { name: "Owner Dashboard", price: "$750 + $99/mo", why: "One page that shows your leads, jobs, cash and to-dos. Cancel the monthly anytime and keep what you have.", href: "/dashboards/#start", cta: "Order a dashboard" },
    mkt: { name: "Marketing Setup", price: "$750", why: "Your marketing and lead follow-up basics set up once, in your own accounts.", href: "https://buy.stripe.com/aFa8wQ2yT5NGdH47CS97G0n", cta: "Pay $750 securely online" },
    social: { name: "Managed Marketing: Social", price: "$1,000/mo", why: "Social media on 2 platforms, posted only after you approve the monthly calendar, with replies and a monthly report.", href: "https://buy.stripe.com/7sYaEY6P9dg88mKbT897G0d", cta: "Sign up securely online" },
    partner: { name: "Fractional Operations Partner", price: "from $2,000/mo", why: "Monthly planning, system upkeep, team training as you hire and a direct line to Tiffany and Reco. Cancel with 30 days' notice.", href: "https://buy.stripe.com/dRmfZi4H13FyeL84qG97G02", cta: "Sign up securely online" }
  };
  function external(h) { return /^https?:/.test(h); }
  function offerHtml(o, primary) {
    return '<a class="btn ' + (primary ? "btn-amber" : "btn-line") + '" href="' + o.href + '"' + (external(o.href) ? ' target="_blank" rel="noopener"' : "") + ">" + o.cta + "</a>";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- Ops Scorecard ---------- */
  var AREAS = [
    { k: "leads", name: "Leads", fix: "audit", alt: "leadkit", line: "New inquiries wait too long for a reply. Customers usually go with whoever answers first." },
    { k: "follow", name: "Follow-up", fix: "leadkit", alt: "checkup", line: "Leads and quotes slip when follow-up depends on someone remembering." },
    { k: "handoff", name: "Handoffs", fix: "checkup", alt: "partner", line: "Details get lost between the sale and the work, so customers repeat themselves." },
    { k: "cash", name: "Cash", fix: "ar", alt: "dash", line: "Invoices go out late or past-due ones don't get chased on a schedule." },
    { k: "process", name: "Process", fix: "sop", alt: "checkup", line: "Too much lives in people's heads, so quality depends on who's working today." },
    { k: "tools", name: "Tools", fix: "dash", alt: "checkup", line: "Your tools don't share information, and you can't see the week's numbers in one place." }
  ];
  var QS = [
    [0, "Every call, form and message gets a reply within 5 minutes during business hours."],
    [0, "After hours, new customers get a reply that tells them what happens next."],
    [1, "Every lead is tracked in one place until it's won or lost."],
    [1, "Quotes and proposals get a follow-up within 2 days, without anyone having to remember."],
    [2, "When a sale closes, the people doing the work get every detail without re-asking the customer."],
    [2, "Each step from first call to final payment has a clear owner."],
    [3, "Invoices go out the same day the work is done."],
    [3, "Past-due invoices get reminders on a set schedule."],
    [4, "Your key tasks are written down well enough for a new hire to follow."],
    [4, "The business runs normally for a week if the owner is away."],
    [5, "Your tools share information, so nobody types the same thing twice."],
    [5, "You can see this week's leads, jobs and cash on one screen."]
  ];
  var LEVELS = [
    [40, "Leaking", "Several leaks are costing you customers and cash every week. The good news: the first fixes are usually quick and cheap."],
    [60, "Taking on water", "The basics are there, but a few gaps are letting customers and money slip. Fix the two weakest areas first."],
    [80, "Steady", "You're running a tight ship in most places. A couple of targeted fixes will make it hold as you grow."],
    [101, "Shipshape", "Strong systems across the board. The next step is keeping them strong as you add people and work."]
  ];
  var sc = { i: 0, a: [] };
  function scShow() {
    var q = QS[sc.i];
    $("scArea").textContent = AREAS[q[0]].name; $("scCount").textContent = (sc.i + 1) + " of " + QS.length;
    $("scBar").style.width = (sc.i / QS.length * 100) + "%";
    $("scQ").textContent = q[1];
    $("scBack").hidden = sc.i === 0;
  }
  function scScores(a) {
    var areas = AREAS.map(function (_, k) { var s = 0; QS.forEach(function (q, i) { if (q[0] === k) s += a[i]; }); return Math.round(s / 6 * 100); });
    var total = Math.round(a.reduce(function (x, y) { return x + y; }, 0) / (QS.length * 3) * 100);
    return { total: total, areas: areas };
  }
  function scFinish() {
    var r = scScores(sc.a); store.set("upOps", { total: r.total, areas: r.areas, at: Date.now() });
    $("scQuiz").hidden = true; $("scResult").hidden = false; $("scEmpty").hidden = true; $("scMap").hidden = false;
    var lv = LEVELS.filter(function (l) { return r.total < l[0]; })[0];
    $("scLevel").textContent = lv[1]; $("scNote").textContent = lv[2];
    $("scScore").textContent = r.total;
    $("scRing").style.strokeDashoffset = String(326.7 * (1 - r.total / 100));
    radar(r.areas);
    $("scBars").innerHTML = AREAS.map(function (A, k) {
      var v = r.areas[k], cls = v < 50 ? "low" : v < 75 ? "mid" : "";
      return '<div class="bar ' + cls + '"><span>' + A.name + '</span><div class="t"><i style="width:' + v + '%"></i></div><b>' + v + "</b></div>";
    }).join("");
    var weakest = AREAS.map(function (A, k) { return { A: A, v: r.areas[k] }; }).sort(function (x, y) { return x.v - y.v; }).slice(0, 2);
    $("scFixes").innerHTML = weakest.map(function (w) {
      var o = OFFERS[w.A.fix];
      return '<div class="fix"><h4>' + w.A.name + " · " + w.v + '/100</h4><p>' + w.A.line + " <b>Start with: " + o.name + " (" + o.price + ").</b> " + o.why + '</p><div class="row">' + offerHtml(o, true) + '<a class="btn btn-line" href="#start">Get a recommendation</a></div></div>';
    }).join("");
    planScoreNote();
  }
  function radar(vals) {
    var svg = $("scRadar"), R = 100, n = vals.length, pt = function (i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [Math.cos(a) * R * v, Math.sin(a) * R * v]; };
    var rings = [.25, .5, .75, 1].map(function (f) { return '<polygon points="' + vals.map(function (_, i) { return pt(i, f).join(","); }).join(" ") + '" fill="none" stroke="var(--line)"/>'; }).join("");
    var spokes = vals.map(function (_, i) { var p = pt(i, 1); return '<line x1="0" y1="0" x2="' + p[0] + '" y2="' + p[1] + '" stroke="var(--line)"/>'; }).join("");
    var poly = '<polygon points="' + vals.map(function (v, i) { return pt(i, Math.max(.04, v / 100)).join(","); }).join(" ") + '" fill="rgba(44,197,189,.28)" stroke="#2CC5BD" stroke-width="2.5" stroke-linejoin="round"/>';
    var labels = AREAS.map(function (A, i) { var p = pt(i, 1.22); return '<text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle">' + A.name + " " + vals[i] + "</text>"; }).join("");
    svg.innerHTML = rings + spokes + poly + labels;
  }
  if ($("scOpts")) {
    $("scOpts").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      sc.a[sc.i] = +b.dataset.v; sc.i++;
      if (sc.i < QS.length) scShow(); else { $("scBar").style.width = "100%"; scFinish(); }
    });
    $("scBack").addEventListener("click", function () { if (sc.i > 0) { sc.i--; scShow(); } });
    $("scAgain").addEventListener("click", function () { sc = { i: 0, a: [] }; $("scQuiz").hidden = false; $("scResult").hidden = true; $("scEmpty").hidden = false; $("scMap").hidden = true; $("scRing").style.strokeDashoffset = "326.7"; scShow(); });
    document.addEventListener("keydown", function (e) {
      if ($("scQuiz").hidden || !/^[1-4]$/.test(e.key) || /input|textarea|select/i.test((document.activeElement || {}).tagName || "")) return;
      var r = $("scorecard").getBoundingClientRect(); if (r.top > innerHeight * .6 || r.bottom < innerHeight * .3) return;
      var b = $("scOpts").querySelectorAll("button")[+e.key - 1]; if (b) b.click();
    });
    scShow();
  }

  /* ---------- cost-of-chaos calculator ---------- */
  var C = ["cMissed", "cRate", "cJob", "cHours", "cRateHr", "cAR"];
  function calc() {
    var v = {}; C.forEach(function (id) { v[id] = Math.max(0, parseFloat($(id).value) || 0); });
    $("oMissed").textContent = v.cMissed; $("oRate").textContent = v.cRate + "%"; $("oHours").textContent = v.cHours + " hrs";
    var lost = v.cMissed * 52 * (v.cRate / 100) * v.cJob, time = v.cHours * 52 * v.cRateHr, total = lost + time, month = total / 12;
    $("cTotal").textContent = money(total); $("cMonth").textContent = money(month);
    $("cLostSales").textContent = money(lost); $("cLostTime").textContent = money(time); $("cARout").textContent = money(v.cAR);
    var max = Math.max(lost, time, 1); $("bLost").style.width = (lost / max * 100) + "%"; $("bTime").style.width = (time / max * 100) + "%";
    var co = $("cCallout");
    if (month >= 750) co.innerHTML = "The <b>$750</b> Operations Checkup costs about <b>" + Math.max(1, Math.round(750 / month * 100)) + "%</b> of one month of these leaks.";
    else if (month > 0) co.innerHTML = "At these numbers, start small: the <b>$99</b> Lead Response Audit or the <b>$27</b> Never Miss a Lead Kit.";
    else co.textContent = "Move the sliders to see your estimate.";
    store.set("upCalc", { total: Math.round(total), lost: Math.round(lost), time: Math.round(time), ar: Math.round(v.cAR), touched: true });
  }
  if ($("cTotal")) {
    C.forEach(function (id) { $(id).addEventListener("input", calc); });
    calc(); store.set("upCalc", null);
  }

  /* ---------- hire comparison ---------- */
  function sal() {
    var s = parseFloat($("sSal").value) || 0, load = +$("sLoad").value;
    $("oLoad").textContent = load + "%";
    if (!s) { $("sOut").innerHTML = "Type a salary to compare it with <b>$24,000</b> a year."; return; }
    var hire = s * (1 + load / 100), diff = hire - 24000;
    $("sOut").innerHTML = "Hiring: <b>" + money(hire) + "</b> a year<br>Upfront Fractional Partner: <b>$24,000</b> a year<br>" +
      (diff > 0 ? "Difference: <b style=\"color:var(--good)\">" + money(diff) + "</b> a year" : "At this salary a hire costs less in cash. The difference is two founders' experience and no recruiting.");
  }
  if ($("sSal")) { $("sSal").addEventListener("input", sal); $("sLoad").addEventListener("input", sal); sal(); }

  /* ---------- pricing tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  function pick(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; $(x.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { pick(t); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); pick(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true); }
    });
  });

  /* ---------- instant website check ---------- */
  var STEPS = ["Opening your homepage", "Checking it on a phone screen", "Looking for tap-to-call and a contact form", "Checking booking, hours and email", "Checking what Google sees", "Grading"];
  var GCOL = { A: "#1A7A4C", B: "#0A7F7E", C: "#C98A00", D: "#D2691E", F: "#B8402A" };
  if ($("wcForm")) $("wcForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var url = $("wcUrl").value.trim(), m = $("wcMsg"), out = $("wcOut"), btn = this.querySelector("button");
    if (url.length < 4 || !/\./.test(url)) { m.className = "msg err"; m.textContent = "Enter your website, like yourbusiness.com."; return; }
    m.className = "msg"; m.textContent = ""; btn.disabled = true; out.hidden = false;
    $("wcGrade").innerHTML = '<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#DCE3E6" stroke-width="10"/></svg><b>…</b></div><p>Checking ' + esc(url) + "</p>";
    $("wcDetail").innerHTML = '<ul class="steps-live">' + STEPS.map(function (s, i) { return '<li id="ws' + i + '"><i></i>' + s + "</li>"; }).join("") + "</ul>";
    var k = 0, tick = setInterval(function () { var li = $("ws" + k); if (li) { li.className = "done"; li.querySelector("i").textContent = "✓"; } k = Math.min(k + 1, STEPS.length - 1); var nx = $("ws" + k); if (nx && nx.className !== "done") nx.className = "on"; }, 1100);
    $("ws0").className = "on";
    fetch(DESK_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "scan", url: url.slice(0, 300) }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        clearInterval(tick);
        if (r.error) { out.hidden = true; m.className = "msg err"; m.textContent = r.error; return; }
        store.set("upScan", { site: r.site, score: r.score, grade: r.grade });
        var col = GCOL[r.grade] || "#FFB627", off = 326.7 * (1 - r.score / 100);
        $("wcGrade").innerHTML = '<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#DCE3E6" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="' + col + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="' + off + '" id="wcArc"/></svg><b style="color:' + col + '">' + esc(r.grade) + "</b></div>" +
          "<h3>" + esc(r.site) + "</h3><p>" + r.score + "/100 for turning visitors into calls and requests</p>";
        var fixes = r.fixes || r.topFixes || [];
        $("wcDetail").innerHTML = '<ul class="checks">' + (r.checks || []).map(function (c) { return '<li><span class="' + (c.ok ? "ok" : "no") + '" aria-hidden="true">' + (c.ok ? "✓" : "✗") + "</span><span>" + esc(c.label) + (c.ok ? "" : ' <span class="sr-only">(needs work)</span>') + "</span></li>"; }).join("") + "</ul>" +
          (fixes.length ? "<h4>Your top fixes</h4><ol>" + fixes.slice(0, 3).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ol>" + (fixes.length > 3 ? '<p class="fine">+' + (fixes.length - 3) + " more in the full audit.</p>" : "") : "<h4>Great work. Your site covers the basics.</h4>") +
          '<p style="margin:16px 0 12px;color:var(--ink-2)">Your website is one door. The <b>$99 Lead Response Audit</b> also tests your email, Facebook, Google listing and phone the way a real customer would, and times every reply.</p>' +
          '<div class="cta-row"><a class="btn btn-amber" href="https://buy.stripe.com/dRmcN65L53FycD02iy97G0l">Get the full audit: $99</a><a class="btn btn-line" href="#start">Get a recommendation</a></div>';
      })
      .catch(function () { clearInterval(tick); out.hidden = true; m.className = "msg err"; m.textContent = "The check didn't go through. Please try again in a minute."; })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- plan builder ---------- */
  var plan = {};
  document.querySelectorAll("#planForm .opts").forEach(function (g) {
    g.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      g.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      plan[g.dataset.q] = b.dataset.v; b.blur(); recommend(false);
    });
  });
  function choose() {
    var big = plan.size === "10-49" || plan.size === "50+", solo = plan.size === "1";
    var p = plan.pain, main, second;
    if (p === "leads") { main = "audit"; second = big ? "checkup" : "leadkit"; }
    else if (p === "follow") { main = solo ? "leadkit" : "checkup"; second = solo ? "audit" : "leadkit"; }
    else if (p === "cash") { main = "ar"; second = "dash"; }
    else if (p === "process") { main = solo ? "sop" : "checkup"; second = solo ? "checkup" : "sop"; }
    else if (p === "tools") { main = big ? "checkup" : "dash"; second = big ? "partner" : "checkup"; }
    else if (p === "marketing") { main = big && plan.when === "now" ? "social" : "mkt"; second = "audit"; }
    if (plan.size === "50+" && main !== "partner") second = "partner";
    return { main: OFFERS[main], second: OFFERS[second] };
  }
  function planScoreNote() {
    var n = $("planScoreNote"), s = store.get("upOps"); if (!n || !s) return;
    n.hidden = false; n.textContent = "We'll include your Ops Score (" + s.total + "/100) with your plan.";
  }
  function summary(rec) {
    var lines = ["Plan builder on the homepage", "Biggest cost: " + (plan.pain || "-"), "Team size: " + (plan.size || "-"), "Timeline: " + (plan.when || "-"), "Recommended: " + rec.main.name + " (" + rec.main.price + ")"];
    var s = store.get("upOps"); if (s) lines.push("Ops Score: " + s.total + "/100 (" + AREAS.map(function (A, k) { return A.name + " " + s.areas[k]; }).join(", ") + ")");
    var c = store.get("upCalc"); if (c && c.touched) lines.push("Cost-of-chaos estimate: " + money(c.total) + "/yr (" + money(c.lost) + " lost sales, " + money(c.time) + " owner time), " + money(c.ar) + " past due");
    var w = store.get("upScan"); if (w) lines.push("Website check: " + w.site + " " + w.grade + " (" + w.score + "/100)");
    return lines.join("\n");
  }
  function recommend(final) {
    var out = $("planOut");
    if (!plan.pain || !plan.size || !plan.when) {
      if (final) { var m = $("planMsg"); m.className = "msg err"; m.textContent = "Pick an answer for each of the first three questions."; }
      return null;
    }
    $("planMsg").textContent = "";
    var rec = choose(), explore = plan.when === "exploring";
    out.innerHTML = '<div class="rec"><p class="pill">Your first step</p><h3>' + rec.main.name + '</h3><p class="price">' + rec.main.price + '</p><p style="margin:0;color:var(--ink-soft)">' + rec.main.why + "</p>" +
      '<div class="cta-row">' + (explore ? '<a class="btn btn-amber" href="' + CAL + '">Request a free 20-min call</a>' + offerHtml(rec.main, false)
        : offerHtml(rec.main, true) + '<a class="btn btn-line" href="' + CAL + '">Request a free call first</a>') + "</div>" +
      (rec.second && rec.second !== rec.main ? '<p class="fine">Also worth a look: <a href="' + rec.second.href + '"' + (external(rec.second.href) ? ' target="_blank" rel="noopener"' : "") + ">" + rec.second.name + " (" + rec.second.price + ")</a></p>" : "") +
      (plan.size === "50+" ? '<p class="fine">With a team this size, we\'ll also talk about a Fractional Operations Partner on the call.</p>' : "") + "</div>";
    return rec;
  }
  if ($("planForm")) $("planForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var rec = recommend(true); if (!rec) return;
    var f = new FormData(this), m = $("planMsg"), name = String(f.get("name") || "").trim(), email = String(f.get("email") || "").trim();
    if (f.get("website")) return;
    if (!name && !email) { m.className = "msg"; m.textContent = "Here's your plan. Add your name and email any time if you'd like us to follow up."; if (innerWidth < 900) $("planOut").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { m.className = "msg err"; m.textContent = "Please add your name and a valid email, or leave both blank."; return; }
    var flds = { brand: "Upfront Consulting", site: "home-plan", name: name.slice(0, 120), email: email.slice(0, 200), interest: ("Plan: " + rec.main.name).slice(0, 120), message: summary(rec).slice(0, 3000), createdAt: new Date().toISOString(), status: "new" };
    ["business", "phone"].forEach(function (k) { var v = String(f.get(k) || "").trim(); if (v) flds[k] = v.slice(0, k === "phone" ? 40 : 200); });
    var body = { fields: {} }; Object.keys(flds).forEach(function (k) { body.fields[k] = { stringValue: flds[k] }; });
    var btn = $("planGo"); btn.disabled = true; m.className = "msg"; m.textContent = "Sending…";
    fetch(FS, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw 0; m.className = "msg"; m.textContent = "Thanks, " + name.split(" ")[0] + "! Your plan is on its way. Reco or Tiffany will reply by email within one business day."; })
      .catch(function () { m.className = "msg err"; m.innerHTML = 'That didn\'t send. Please email <a href="mailto:upfrontconsultingwithtr@gmail.com">upfrontconsultingwithtr@gmail.com</a>.'; })
      .then(function () { btn.disabled = false; });
  });
  planScoreNote();
})();
