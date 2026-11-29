/* Limud – main app (runs offline, no libraries) */
(function () {
  "use strict";
  const UNITS = window.UNITS || [];
  const MAP = window.COURSE_MAP || [];
  const GL = window.GLOSSARY || {};
  const $ = (s, el) => (el || document).querySelector(s);
  const main = $("#main"), side = $("#side"), pop = $("#pop");

  // ---------- state ----------
  let P = { lessons: {}, review: [], playground: "", last: null, fs: 17 };
  let server = false;
  let saveTimer = null;

  function lessonState(id) {
    if (!P.lessons[id]) P.lessons[id] = { done: false, ans: {}, pre: null };
    const st = P.lessons[id];
    // old saves keyed answers by the step's position: move them to the question's permanent id
    if (st.ans && Object.keys(st.ans).some(k => /^\d+$/.test(k))) {
      const f = findLesson(id);
      if (f) Object.keys(st.ans).forEach(k => { const s = f.l.steps[Number(k)]; if (/^\d+$/.test(k) && s && s.qid) { st.ans[s.qid] = st.ans[k]; delete st.ans[k]; } });
    }
    return st;
  }
  // the review list too: {l, k} where k was a position, now the question id
  function migrateReview() {
    (P.review || []).forEach(r => { if (/^\d+$/.test(String(r.k))) { const f = findLesson(r.l); const s = f && f.l.steps[Number(r.k)]; if (s && s.qid) r.k = s.qid; } });
  }
  function stepByKey(l, k) { return l.steps.find(s => s.qid === k) || (/^\d+$/.test(String(k)) ? l.steps[Number(k)] : null); }
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const data = JSON.stringify(P);
      try { localStorage.setItem("limud", data); } catch (e) {}
      if (server) fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: data }).catch(() => {});
    }, 250);
  }
  async function load() {
    let local = null;
    try { local = JSON.parse(localStorage.getItem("limud") || "null"); } catch (e) {}
    try {
      const r = await fetch("/api/ping");
      if (r.ok) { server = true; const j = await r.json(); setStatus(true, "פייתון " + j.python + " מחובר"); }
    } catch (e) { server = false; }
    if (!server) setStatus(false, "מצב קריאה בלבד (הפעל דרך START.bat)");
    if (server) {
      try { const r = await fetch("/api/progress"); const j = await r.json(); if (j && j.lessons) local = j; } catch (e) {}
    }
    if (local && local.lessons) P = Object.assign(P, local);
    migrateReview();
    applyFont();
  }
  function setStatus(on, txt) {
    const s = $("#status"); s.className = "status " + (on ? "on" : "off"); $(".txt", s).textContent = txt;
  }
  function applyFont() { document.documentElement.style.setProperty("--fs", (P.fs || 17) + "px"); }

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function allLessons() { const a = []; UNITS.forEach(u => u.lessons.forEach(l => a.push({ u, l }))); return a; }
  function findLesson(id) { return allLessons().find(x => x.l.id === id); }
  function norm(s) { return String(s).replace(/\r/g, "").split("\n").map(x => x.replace(/\s+$/, "")).join("\n").trim(); }

  async function runCode(code, stdin, expect, quiet, files) {
    if (!server) return { stdout: "", stderr: "אין חיבור לפייתון. כדי להריץ קוד, פתח את התוכנה דרך הקובץ START.bat", code: -2 };
    try {
      const r = await fetch("/api/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, stdin: stdin || "", expect: expect === undefined ? null : expect, quiet_input: !!quiet, files: files || null }) });
      return await r.json();
    } catch (e) { return { stdout: "", stderr: "החיבור לתוכנה נותק. האם חלון START.bat עדיין פתוח?", code: -2 }; }
  }
  function renderOut(box, res) {
    box.hidden = false;
    let h = '<span class="lab">פלט (מה שהתוכנית הדפיסה):</span>';
    const lines = s => s.replace(/\n$/, "").split("\n").map(x => '<span class="line">' + (esc(x) || "&nbsp;") + "</span>").join("");
    if (res.stdout) h += lines(res.stdout);
    if (res.stderr) h += '<span class="err">' + lines(res.stderr) + "</span>";
    if (!res.stdout && !res.stderr) h += '<span class="meta">(התוכנית רצה ולא הדפיסה כלום)</span>';
    if (res.advice && res.advice.length) h += '<span class="line" style="color:#ffd866;direction:rtl;text-align:right;font-family:var(--font);margin-top:8px">🧠 מה קרה כאן:</span>' + res.advice.map(a => '<span class="line" style="color:#ffd866;direction:rtl;text-align:right;font-family:var(--font)">' + esc(a) + '</span>').join("");
    if (res.code !== undefined && res.code >= 0) h += '<span class="meta line">קוד יציאה (exit code): ' + res.code + (res.code === 0 ? " = הצלחה" : " = הייתה שגיאה") + "</span>";
    box.innerHTML = h;
  }

  // ---------- tokenizer / clickable code ----------
  const KW = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
  const BI = new Set("print input len range str int float bool list dict set tuple type open sorted sum min max abs round enumerate zip isinstance exit".split(" "));
  function tokenize(src) {
    const re = /(#[^\n]*)|([rRbBfF]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(==|!=|<=|>=|\+=|-=|\*=|\/\/|\*\*|->|[-+*\/%=<>()\[\]{}:,.;@])|(\s+)|([^\s])/g;
    const out = []; let m;
    while ((m = re.exec(src))) {
      if (m[1]) out.push({ t: "c", v: m[1] });
      else if (m[2]) out.push({ t: "s", v: m[2] });
      else if (m[3]) out.push({ t: "n", v: m[3] });
      else if (m[4]) out.push({ t: KW.has(m[4]) ? "k" : BI.has(m[4]) ? "b" : "id", v: m[4] });
      else if (m[5]) out.push({ t: "o", v: m[5] });
      else if (m[6]) out.push({ t: "ws", v: m[6] });
      else out.push({ t: "x", v: m[7] });
    }
    // mark identifiers followed by "(" as function calls, and after "." as attributes
    for (let i = 0; i < out.length; i++) {
      if (out[i].t === "id") {
        let j = i + 1; while (out[j] && out[j].t === "ws") j++;
        if (out[j] && out[j].v === "(") out[i].call = true;
        let k = i - 1; if (out[k] && out[k].v === ".") out[i].attr = true;
      }
    }
    return out;
  }
  function codeView(src, explain) {
    const pre = el("div", "code");
    tokenize(src).forEach(tk => {
      if (tk.t === "ws") { pre.appendChild(document.createTextNode(tk.v)); return; }
      const s = el("span", "tk " + (tk.t === "id" ? (tk.call ? "f" : "") : tk.t));
      s.textContent = tk.v;
      s.addEventListener("click", ev => { ev.stopPropagation(); showTokenInfo(s, tk, explain || {}); });
      pre.appendChild(s);
    });
    return pre;
  }
  function linesView(src, notes) {
    const wrap = el("div");
    const pre = el("div", "code");
    const note = el("div", "linenote"); note.hidden = true;
    src.split("\n").forEach((line, i) => {
      const s = el("span", "ln"); s.textContent = line || " ";
      const n = notes && (notes[i + 1] || notes[String(i + 1)]);
      if (n) s.addEventListener("click", () => {
        pre.querySelectorAll(".ln.sel").forEach(x => x.classList.remove("sel"));
        s.classList.add("sel"); note.hidden = false; note.innerHTML = "<b>שורה " + (i + 1) + ":</b> " + n;
      }); else s.style.cursor = "default";
      pre.appendChild(s);
    });
    wrap.appendChild(pre); wrap.appendChild(note);
    return wrap;
  }
  function glossEntryFor(tk, explain) {
    const v = tk.v;
    if (explain[v]) return typeof explain[v] === "string" ? { what: explain[v] } : explain[v];
    if (tk.t === "s") {
      if (/^[fF]/.test(v)) return GL["__fstring"];
      if (/^[bB]/.test(v)) return GL["__bytes"];
      return GL["__string"];
    }
    if (tk.t === "n") return GL["__number"];
    if (tk.t === "c") return GL["__comment"];
    if (GL[v]) return GL[v];
    if (tk.attr && GL["." + v]) return GL["." + v];
    if (tk.t === "id") return tk.call ? GL["__userfunc"] : GL["__name"];
    return null;
  }
  function showTokenInfo(span, tk, explain) {
    document.querySelectorAll(".tk.sel").forEach(x => x.classList.remove("sel"));
    span.classList.add("sel");
    const g = glossEntryFor(tk, explain);
    let h = '<button class="x" aria-label="סגור">×</button><div class="w">' + esc(tk.v.length > 40 ? tk.v.slice(0, 40) + "…" : tk.v) + "</div>";
    if (!g) h += "<div>אין עדיין הסבר לסימן הזה.</div>";
    else {
      if (g.say) h += '<div class="say">מבטאים: ' + esc(g.say) + "</div>";
      if (g.lit) h += '<div class="lit">תרגום מילולי: <b>' + esc(g.lit) + "</b></div>";
      if (g.what) h += "<div>" + g.what + "</div>";
      if (g.ex) h += '<div class="ex">' + esc(g.ex) + "</div>";
    }
    pop.innerHTML = h; pop.hidden = false;
    const r = span.getBoundingClientRect();
    const w = Math.min(380, window.innerWidth - 24);
    let left = r.left + window.scrollX; if (left + w > window.innerWidth - 12) left = window.innerWidth - w - 12; if (left < 12) left = 12;
    pop.style.left = left + "px"; pop.style.top = (r.bottom + window.scrollY + 6) + "px"; pop.style.width = w + "px";
    $(".x", pop).onclick = hidePop;
  }
  function hidePop() { pop.hidden = true; document.querySelectorAll(".tk.sel").forEach(x => x.classList.remove("sel")); }
  document.addEventListener("click", e => { if (!pop.contains(e.target)) hidePop(); });

  // Extra files that sit next to the main code (step.files = {"helpers.py": "..."}), so it can import them.
  // Editable when the step can run; get() returns the current text of each file.
  function filesBox(step, editable) {
    const box = el("div", ""), eds = {};
    const names = Object.keys(step.files || {});
    if (!names.length) return { el: box, get: () => null };
    box.appendChild(el("div", "small", "📁 בתיקייה יש " + (names.length + 1) + " קבצים. הקוד הראשי נמצא למטה, ואלה הקבצים שלידו:"));
    names.forEach(n => {
      box.appendChild(el("div", "fname", "📄 " + esc(n)));
      if (editable) { const e = editor(step.files[n]); eds[n] = e; box.appendChild(e); }
      else box.appendChild(codeView(step.files[n]));
    });
    box.appendChild(el("div", "fname", "📄 " + esc(step.main || "main.py") + " (הקוד הראשי)"));
    return { el: box, eds, get: () => { const o = {}; names.forEach(n => o[n] = eds[n] ? eds[n].value : step.files[n]); return o; } };
  }
  function editor(value, rows) {
    const t = el("textarea", "ed"); t.value = value || ""; t.spellcheck = false; t.rows = rows || Math.max(4, (value || "").split("\n").length + 1);
    t.setAttribute("dir", "ltr"); t.setAttribute("autocomplete", "off"); t.setAttribute("autocapitalize", "off");
    t.addEventListener("keydown", e => {
      if (e.key === "Tab") { e.preventDefault(); insert(t, "    "); }
      else if (e.key === "Enter") {
        e.preventDefault();
        const before = t.value.slice(0, t.selectionStart); const line = before.split("\n").pop();
        let ind = (line.match(/^\s*/) || [""])[0]; if (/:\s*$/.test(line)) ind += "    ";
        insert(t, "\n" + ind);
      }
    });
    return t;
  }
  function insert(t, s) { const a = t.selectionStart, b = t.selectionEnd; t.value = t.value.slice(0, a) + s + t.value.slice(b); t.selectionStart = t.selectionEnd = a + s.length; t.dispatchEvent(new Event("input")); }

  // ---------- sidebar ----------
  function points() {
    let n = 0;
    Object.keys(P.lessons || {}).forEach(id => { const st = P.lessons[id]; n += Object.keys(st.ans || {}).filter(k => st.ans[k]).length * 10 + (st.done ? 20 : 0); });
    return n;
  }
  let openUnit = null;
  function renderSide(curId) {
    const reviewN = (P.review || []).length;
    const pts = points();
    let h = '<div style="padding:6px 16px 10px;font-weight:700;color:var(--accent)">⭐ ' + pts + ' נקודות · רמה ' + (Math.floor(pts / 200) + 1) + '</div>';
    h += '<a href="#/map" class="' + (curId === "map" ? "cur" : "") + '"><span class="mark">🗺</span>מפת הקורס והתוכנית</a>';
    h += '<a href="#/review" class="' + (curId === "review" ? "cur" : "") + '"><span class="mark">↺</span>חזרה על טעויות' + (reviewN ? '<span class="badge">' + reviewN + "</span>" : "") + "</a>";
    h += '<a href="#/play" class="' + (curId === "play" ? "cur" : "") + '"><span class="mark">⌨</span>מגרש משחקים (קוד חופשי)</a>';
    h += '<a href="#/glossary" class="' + (curId === "glossary" ? "cur" : "") + '"><span class="mark">א</span>מילון מונחים</a>';
    h += '<a href="#/settings" class="' + (curId === "settings" ? "cur" : "") + '"><span class="mark">⚙</span>הגדרות והתקנת פייתון</a>';
    // only one unit is open: the current lesson's, or else the one with the next lesson to learn
    const curUnit = UNITS.find(u => u.lessons.some(l => l.id === curId));
    if (curUnit) openUnit = curUnit.num;
    if (openUnit === null) { const nx = UNITS.find(u => u.lessons.some(l => !lessonState(l.id).done)); openUnit = nx ? nx.num : UNITS[0].num; }
    UNITS.forEach(u => {
      const done = u.lessons.filter(l => lessonState(l.id).done).length;
      const open = u.num === openUnit;
      h += '<div class="unit"><div class="unit-title" data-unit="' + u.num + '">' + (open ? "▾ " : "◂ ") + "יחידה " + u.num + ": " + esc(u.title) + "<small>" + done + "/" + u.lessons.length + "</small></div>";
      if (open) u.lessons.forEach(l => {
        const st = lessonState(l.id);
        h += '<a href="#/l/' + l.id + '" class="' + (st.done ? "done " : "") + (curId === l.id ? "cur" : "") + '"><span class="mark">' + (st.done ? "✓" : "○") + "</span>" + esc(l.title) + "</a>";
      });
      h += "</div>";
    });
    side.innerHTML = h;
    side.querySelectorAll(".unit-title").forEach(t => t.onclick = () => {
      const n = Number(t.dataset.unit);
      openUnit = openUnit === n ? -1 : n;
      renderSide(curId);
    });
  }

  // ---------- quiz widgets ----------
  function addReview(lid, key) {
    P.review = P.review || [];
    if (!P.review.some(r => r.l === lid && r.k === key)) P.review.push({ l: lid, k: key });
  }
  function removeReview(lid, key) { P.review = (P.review || []).filter(r => !(r.l === lid && r.k === key)); }

  function mcWidget(step, opts) {
    // opts: {answered, onDone(correct), tag}
    const c = el("div", "card");
    c.appendChild(el("div", "quiz-tag" + (opts.tagClass ? " " + opts.tagClass : ""), opts.tag || "שאלה"));
    c.appendChild(el("div", "q", step.q));
    if (step.code) c.appendChild(codeView(step.code, step.explain));
    const box = el("div", "opts"); c.appendChild(box);
    const fb = el("div", "fb"); fb.hidden = true;
    // shuffled every time, so the place of the right answer gives nothing away (buttons[i] stays option i)
    const order = step.opts.map((_, i) => i);
    if (!step.noShuffle) for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
    const buttons = step.opts.map((o, i) => {
      const b = el("button", "opt", o);
      b.onclick = () => {
        const ok = i === step.a;
        b.classList.add(ok ? "good" : "bad");
        fb.hidden = false; fb.className = "fb " + (ok ? "good" : "bad");
        if (ok) {
          buttons.forEach(x => x.disabled = true);
          fb.innerHTML = "✓ נכון! " + (step.why || "");
        } else {
          b.disabled = true;
          const specific = step.wrong && step.wrong[i];
          fb.innerHTML = "✗ לא בדיוק. " + (specific || "נסה שוב.");
        }
        opts.onDone && opts.onDone(ok, i);
      };
      return b;
    });
    order.forEach(i => box.appendChild(buttons[i]));
    if (opts.answered) { buttons[step.a].classList.add("good"); buttons.forEach(x => x.disabled = true); fb.hidden = false; fb.className = "fb good"; fb.innerHTML = "✓ " + (step.why || "נענה."); }
    c.appendChild(fb);
    return c;
  }

  function predictWidget(step, opts) {
    const c = el("div", "card");
    c.appendChild(el("div", "quiz-tag", opts.tag || "מה יופיע על המסך?"));
    c.appendChild(el("div", "q", step.q || "קרא את הקוד וכתוב בדיוק מה יופיע על המסך כשנריץ אותו:"));
    c.appendChild(filesBox(step, false).el);
    c.appendChild(codeView(step.code, step.explain));
    const multi = String(step.answer).includes("\n");
    const inp = multi ? el("textarea", "ans") : el("input", "ans");
    inp.setAttribute("dir", "auto"); inp.placeholder = multi ? "כל שורה של פלט בשורה נפרדת" : "הפלט שיופיע";
    c.appendChild(inp);
    const row = el("div", "row"); const chk = el("button", "btn pri", "בדוק"); const reveal = el("button", "btn", "הראה תשובה"); reveal.hidden = true;
    row.appendChild(chk); row.appendChild(reveal); c.appendChild(row);
    const fb = el("div", "fb"); fb.hidden = true; c.appendChild(fb);
    let tries = 0;
    const done = (ok) => { inp.disabled = true; chk.disabled = true; reveal.hidden = true; opts.onDone && opts.onDone(ok); };
    chk.onclick = () => {
      const ok = norm(inp.value) === norm(step.answer) || (step.alt || []).some(a => norm(inp.value) === norm(a));
      tries++; fb.hidden = false;
      if (ok) { fb.className = "fb good"; fb.innerHTML = "✓ מדויק! " + (step.why || ""); done(true); }
      else {
        fb.className = "fb bad"; fb.innerHTML = "✗ לא בדיוק. " + (tries >= 1 ? "שים לב לכל תו, לרווחים ולשורות. " : "") + (step.hint ? "<br>רמז: " + step.hint : "");
        if (tries >= 2) reveal.hidden = false;
        opts.onWrong && opts.onWrong();
      }
    };
    reveal.onclick = () => {
      fb.className = "fb bad"; fb.innerHTML = "התשובה:<div class='out'>" + esc(step.answer) + "</div>" + (step.why || "") + "<br><small>השאלה נכנסה לתור החזרה.</small>";
      inp.value = step.answer; done(false);
    };
    if (opts.answered) { inp.value = step.answer; fb.hidden = false; fb.className = "fb good"; fb.innerHTML = "✓ " + (step.why || ""); inp.disabled = true; chk.disabled = true; }
    return c;
  }

  // ---------- 👣 step by step: runs the code line by line and shows the boxes after every line ----------
  function describeStep(st, prev, lineText) {
    const parts = [];
    const pv = prev && prev.func === st.func ? prev.vars : {};
    const loop = /^\s*for\s+(\w+)\s+in\b/.exec(lineText || "");
    if (loop) {
      const n = loop[1];
      if (st.vars[n] && (!(n in pv) || pv[n][0] !== st.vars[n][0])) {
        parts.push("הלולאה לקחה את הפריט הבא בתור ושמה אותו בקופסה " + n + ": עכשיו יש בה " + st.vars[n][0] + (n in pv ? " (במקום " + pv[n][0] + ". היא לא מחברת, רק מחליפה)" : ""));
        parts.push("עכשיו ירוצו השורות המוזזות שמתחת ל-for, ואז נחזור לכאן");
        return parts;
      }
      if (prev) { parts.push("נגמרו הפריטים בתור, ולכן הלולאה נגמרה. ממשיכים לשורה שאחרי הלולאה"); return parts; }
    }
    if (/^\s*while\b/.test(lineText || "")) parts.push("בדיקת התנאי של while: אם הוא נכון, נכנסים שוב ללולאה. אם לא, יוצאים ממנה");
    if (/^\s*(if|elif)\b/.test(lineText || "")) parts.push("בדיקת התנאי. בצעד הבא תראה לאן הקוד הלך: לשורות המוזזות (התנאי נכון) או הלאה (לא נכון)");
    Object.keys(st.vars).forEach(n => {
      const [v, kind] = st.vars[n];
      if (kind === "פונקציה") { if (!(n in pv)) parts.push("נלמדה פונקציה חדשה בשם " + n + " (היא עוד לא רצה, רק נשמרה)"); return; }
      if (!(n in pv)) parts.push("נוצרה קופסה בשם " + n + ", ובתוכה " + v);
      else if (pv[n][0] !== v) parts.push("בקופסה " + n + " היה " + pv[n][0] + ", ועכשיו יש " + v);
    });
    const before = prev ? prev.out : "";
    if (st.out.length > before.length) parts.push("על המסך נוסף: " + st.out.slice(before.length).replace(/\n$/, "").replace(/\n/g, " ⏎ "));
    if (st.ret !== undefined) parts.push("הפונקציה " + st.func + " החזירה: " + st.ret);
    if (!parts.length) parts.push("שום קופסה לא השתנתה בשורה הזו");
    return parts;
  }
  function traceView(getCode, getStdin) {
    const box = el("div", "trace"); box.hidden = true;
    let data = null, k = 0, code = "";
    function draw() {
      if (!data) return;
      if (!data.steps.length) { box.innerHTML = "<div class='fb bad'>" + esc(data.error || "אין צעדים להראות") + "</div>"; return; }
      const st = data.steps[k], prev = k ? data.steps[k - 1] : null;
      const lines = code.split("\n").map((t, i) => "<div class='tl" + (i + 1 === st.line ? " cur" : "") + "'><span class='ln'>" + (i + 1) + "</span>" + (i + 1 === st.line ? "▶ " : "  ") + esc(t || " ") + "</div>").join("");
      const pv = prev && prev.func === st.func ? prev.vars : {};
      const rows = Object.keys(st.vars).map(n => {
        const [v, kind] = st.vars[n];
        const tag = !(n in pv) ? " <span class='new'>חדש</span>" : (pv[n][0] !== v ? " <span class='chg'>השתנה</span>" : "");
        return "<tr><td class='c'>" + esc(n) + tag + "</td><td class='c' style='white-space:pre-wrap;word-break:break-word'>" + esc(v) + "</td><td>" + esc(kind) + "</td></tr>";
      }).join("");
      const last = k === data.steps.length - 1;
      box.innerHTML = "<div class='trace-head'>👣 צעד " + (k + 1) + " מתוך " + data.steps.length + " · שורה " + st.line + (st.func !== "<module>" ? " (בתוך הפונקציה " + esc(st.func) + ")" : "") + "</div>" +
        "<div class='trace-code'>" + lines + "</div>" +
        "<div class='trace-what'><b>מה קרה בשורה הזו:</b><ul>" + describeStep(st, prev, code.split("\n")[st.line - 1]).map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></div>" +
        "<b>🗃 הקופסאות (משתנים) עכשיו" + (st.func !== "<module>" ? " בתוך הפונקציה" : "") + ":</b>" +
        (rows ? "<table class='t'><tr><th>שם</th><th>מה בפנים</th><th>סוג</th></tr>" + rows + "</table>" : "<p class='small'>עוד אין קופסאות.</p>") +
        "<b>🖥 מה על המסך עד עכשיו:</b><div class='out' style='margin-top:4px'>" + (esc(st.out) || "<span class='small'>(עוד כלום)</span>") + "</div>" +
        (last && data.error ? "<div class='fb bad'>❌ כאן התוכנית נעצרה בשגיאה: " + esc(data.error) + "</div>" : "") +
        (last && !data.error ? "<div class='small'>✓ זה הצעד האחרון: התוכנית הסתיימה." + (data.truncated ? " (הראינו רק את הצעדים הראשונים)" : "") + "</div>" : "");
      const row = el("div", "row");
      const b1 = el("button", "btn", "⏮ הקודם"), b2 = el("button", "btn pri", "הבא ⏭"), b3 = el("button", "btn", "✕ סגור");
      b1.disabled = k === 0; b2.disabled = last;
      b1.onclick = () => { k--; draw(); }; b2.onclick = () => { k++; draw(); }; b3.onclick = () => { box.hidden = true; };
      row.append(b1, b2, b3); box.appendChild(row);
    }
    async function start() {
      if (!server) { box.hidden = false; box.innerHTML = "<div class='fb bad'>צעד אחר צעד עובד רק כשהתוכנה פתוחה דרך START.bat.</div>"; return; }
      code = getCode(); box.hidden = false; box.textContent = "מכין צעדים…";
      try { data = await (await fetch("/api/trace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, stdin: getStdin ? getStdin() : "" }) })).json(); }
      catch (e) { data = { steps: [], error: "החיבור לתוכנה נותק." }; }
      k = 0; draw();
    }
    const btn = el("button", "btn", "👣 צעד אחר צעד");
    btn.title = "מריץ את הקוד שורה אחרי שורה, ומראה מה יש בכל קופסה אחרי כל שורה";
    btn.onclick = start;
    return { box, btn };
  }

  function codeStepWidget(step) {
    const c = el("div", "card");
    if (step.h) c.appendChild(el("h3", "", step.h));
    if (step.html) c.appendChild(el("div", "", step.html));
    if (step.lang === "lines") {
      c.appendChild(el("div", "hint-click", "👆 לחץ על כל שורה כדי לראות מה היא אומרת"));
      c.appendChild(linesView(step.code, step.notes));
      if (step.after) c.appendChild(el("div", "", step.after));
      return c;
    }
    if (step.lang === "text") {
      const pre = el("div", "code"); pre.textContent = step.code; c.appendChild(pre);
      if (step.after) c.appendChild(el("div", "", step.after));
      return c;
    }
    c.appendChild(el("div", "hint-click", "👆 לחץ על כל מילה או סימן בקוד כדי לראות מה הוא אומר"));
    const fbox = filesBox(step, step.run !== false); c.appendChild(fbox.el);
    let view = codeView(step.code, step.explain); c.appendChild(view);
    const ed = editor(step.code); ed.hidden = true; c.appendChild(ed);
    let stdinBox = null;
    if (step.stdin !== undefined) {
      c.appendChild(el("div", "small", "מה שתקליד במקלדת לתוכנית (קלט):"));
      stdinBox = el("textarea", "stdin"); stdinBox.value = step.stdin; c.appendChild(stdinBox);
    }
    const out = el("div", "out"); out.hidden = true;
    if (step.run !== false) {
      const row = el("div", "row");
      const run = el("button", "btn pri run", "הרץ");
      const edit = el("button", "btn", "✎ שנה את הקוד ונסה");
      const reset = el("button", "btn", "↺ החזר למקור"); reset.hidden = true;
      run.onclick = async () => { run.disabled = true; out.hidden = false; out.textContent = "מריץ…"; renderOut(out, await runCode(ed.hidden ? step.code : ed.value, stdinBox ? stdinBox.value : "", undefined, false, fbox.get())); run.disabled = false; };
      edit.onclick = () => { ed.hidden = false; view.hidden = true; edit.hidden = true; reset.hidden = false; ed.focus(); };
      reset.onclick = () => { ed.value = step.code; ed.hidden = true; view.hidden = false; edit.hidden = false; reset.hidden = true; };
      const tr = traceView(() => ed.hidden ? step.code : ed.value, () => stdinBox ? stdinBox.value : "");
      row.appendChild(run); row.appendChild(edit); row.appendChild(reset); row.appendChild(tr.btn); c.appendChild(row);
      c.appendChild(tr.box);
    }
    c.appendChild(out);
    if (step.after) c.appendChild(el("div", "", step.after));
    return c;
  }

  // What a test case expects, in words (exact output, or text that must / must not appear)
function wantText(t) {
  if (!t.has && !t.hasnot) return t.expect === "" ? "(כלום, לא מודפס)" : t.expect;
  const parts = [];
  if (t.has && t.has.length) parts.push("צריך להופיע: " + t.has.join(", "));
  if (t.hasnot && t.hasnot.length) parts.push("לא צריך להופיע: " + t.hasnot.join(", "));
  return parts.join(" · ");
}
function writeWidget(step, opts) {
    const c = el("div", "card");
    c.appendChild(el("div", "quiz-tag w", opts.tag || "תרגיל כתיבה"));
    c.appendChild(el("div", "q", step.q));
    if (step.tests) {
      const shown = step.tests.filter(t => !t.hidden);
      let th = "<b>🧪 מקרי בדיקה</b> (הקוד שלך ייבדק מול " + step.tests.length + " בדיקות" + (shown.length < step.tests.length ? ", חלקן מוסתרות" : "") + "):<table class='t'><tr><th>#</th><th>" + (step.tests[0].call ? "קריאה" : "קלט") + "</th><th>הפלט הצפוי</th></tr>";
      shown.forEach((t, i) => { th += "<tr><td>" + (i + 1) + "</td><td class='c' style='white-space:pre-wrap;word-break:break-word'>" + esc(t.label || t.call || t.setvar || (t.stdin || "(בלי קלט)")) + "</td><td class='c' style='white-space:pre-wrap;word-break:break-word'>" + esc(wantText(t)) + "</td></tr>"; });
      c.appendChild(el("div", "", th + "</table>"));
    }
    const fbox = filesBox(step, true); c.appendChild(fbox.el);
    const ed = editor(step.start || "", step.rows); c.appendChild(ed);
    let stdinBox = null;
    if (step.stdin !== undefined && !step.tests) { c.appendChild(el("div", "small", "קלט שיישלח לתוכנית:")); stdinBox = el("textarea", "stdin"); stdinBox.value = step.stdin; c.appendChild(stdinBox); }
    const row = el("div", "row");
    const run = el("button", "btn pri run", "הרץ ובדוק");
    const hint = el("button", "btn", "💡 רמז");
    const sol = el("button", "btn", "הראה פתרון"); sol.hidden = true;
    const manual = el("button", "btn", "סמן שעשיתי"); manual.hidden = server;
    const tr = traceView(() => ed.value, () => stdinBox ? stdinBox.value : (step.tests && step.tests[0] && step.tests[0].stdin) || step.stdin || "");
    row.append(run, hint, sol, manual, tr.btn); c.appendChild(row); c.appendChild(tr.box);
    const out = el("div", "out"); out.hidden = true; c.appendChild(out);
    const fb = el("div", "fb"); fb.hidden = true; c.appendChild(fb);
    let fails = 0;
    const finish = (ok) => { opts.onDone && opts.onDone(ok); };
    run.onclick = async () => {
      if (!server) { fb.hidden = false; fb.className = "fb bad"; fb.textContent = "כדי לבדוק אוטומטית צריך לפתוח את התוכנה דרך START.bat. אפשר לראות פתרון ולסמן ידנית."; sol.hidden = false; return; }
      if (step.tests) {
        run.disabled = true; out.hidden = false; out.textContent = "מריץ את הבדיקות…";
        let r;
        try {
          r = await (await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: ed.value, tests: step.tests, files: fbox.get(), codeHas: step.codeHas || [] }) })).json();
        } catch (e) { run.disabled = false; fb.hidden = false; fb.className = "fb bad"; fb.textContent = "החיבור לתוכנה נותק. האם חלון START.bat עדיין פתוח?"; return; }
        const cell = x => "<td class='c' style='white-space:pre-wrap;word-break:break-word'>" + esc(x) + "</td>";
        const rows = r.results.map((x, i) => "<tr><td>" + (x.ok ? "✓" : "✗") + " " + (i + 1) + "</td>" + cell(x.input) + cell(x.want) + cell(x.got) + "</tr>").join("");
        const passed = r.passed, problems = r.problems;
        run.disabled = false;
        out.hidden = false;
        out.innerHTML = "<span class='lab'>תוצאות הבדיקות: " + passed + " מתוך " + step.tests.length + " עברו</span>";
        fb.hidden = false;
        let table = "<table class='t' style='direction:rtl'><tr><th>בדיקה</th><th>" + (step.tests[0].call ? "קריאה" : "קלט") + "</th><th>ציפינו</th><th>יצא</th></tr>" + rows + "</table>";
        if (passed === step.tests.length && !problems.length) { fb.className = "fb good"; fb.innerHTML = "✓ כל הבדיקות עברו! " + (step.why || "") + table; finish(true); }
        else {
          fails++; fb.className = "fb bad";
          let adv = "";
          if (r.first_fail !== null && r.advice && r.advice.length) adv = "<br><b>🧠 בבדיקה " + (r.first_fail + 1) + ":</b><br>" + r.advice.map(esc).join("<br>");
          fb.innerHTML = "✗ " + (passed < step.tests.length ? "עברו " + passed + " מתוך " + step.tests.length + " בדיקות." : "") + (problems.length ? "<br>" + problems.join("<br>") : "") + adv + table;
          if (fails >= 2) sol.hidden = false;
        }
        return;
      }
      run.disabled = true; out.hidden = false; out.textContent = "מריץ…";
      const res = await runCode(ed.value, stdinBox ? stdinBox.value : (step.stdin || ""), step.expect, false, fbox.get());
      renderOut(out, res); run.disabled = false;
      const problems = [];
      if (step.expect !== undefined && norm(res.stdout) !== norm(step.expect)) problems.push("הפלט עוד לא בדיוק מה שביקשנו.");
      (step.codeHas || []).forEach(rule => { if (!new RegExp(rule.re, "m").test(ed.value)) problems.push(rule.msg); });
      (step.outHas || []).forEach(rule => { if (!new RegExp(rule.re, "m").test(res.stdout)) problems.push(rule.msg); });
      if (res.stderr && !step.allowError) problems.unshift("התוכנית נעצרה עם שגיאה. קרא את השורה האחרונה של השגיאה.");
      fb.hidden = false;
      if (!problems.length) { fb.className = "fb good"; fb.innerHTML = "✓ מצוין! עובד. " + (step.why || ""); finish(true); }
      else { fails++; fb.className = "fb bad"; fb.innerHTML = "✗ " + problems.join("<br>") + (step.expect !== undefined ? "<br><small>הפלט שצריך לצאת:</small><div class='out'>" + esc(step.expect) + "</div>" : ""); if (fails >= 2) sol.hidden = false; }
    };
    hint.onclick = () => { fb.hidden = false; fb.className = "fb"; fb.style.background = "#fff8d6"; fb.innerHTML = "💡 " + (step.hint || "קרא שוב את ההסבר שמעל."); };
    sol.onclick = () => { ed.value = step.solution || ""; Object.entries(step.solutionFiles || {}).forEach(([n, v]) => { if (fbox.eds && fbox.eds[n]) fbox.eds[n].value = v; }); fb.hidden = false; fb.className = "fb"; fb.style.background = "#fff8d6"; fb.innerHTML = "זה פתרון אפשרי. הרץ אותו, ואחר כך נסה לכתוב אותו שוב בעצמך בלי להסתכל."; manual.hidden = false; };
    manual.onclick = () => finish(true);
    if (opts.answered) { ed.value = step.solution || ed.value; fb.hidden = false; fb.className = "fb good"; fb.innerHTML = "✓ בוצע."; }
    return c;
  }

  const QUIZ = new Set(["mc", "predict", "write"]);

  // ---------- lesson view ----------
  function renderLesson(id) {
    const f = findLesson(id); if (!f) return renderMap();
    const { u, l } = f; const st = lessonState(id);
    P.last = id; save(); renderSide(id);
    main.innerHTML = "";
    main.appendChild(el("div", "small", "יחידה " + u.num + " · " + esc(u.title)));
    main.appendChild(el("h1", "", esc(l.title)));
    if (l.goal) main.appendChild(el("p", "sub", "🎯 " + l.goal));
    if (l.mashal) {
      const m = el("div", "card", "<h3>💡 משל</h3><p>" + l.mashal[0] + "</p><p><b>והנמשל:</b> " + l.mashal[1] + "</p>");
      m.style.background = "#fff8e6"; m.style.borderColor = "#f0dca8";
      main.appendChild(m);
    }
    const bar = el("div", "bar", "<i></i>"); main.appendChild(bar);
    const body = el("div"); main.appendChild(body);

    // pre-check (skip test)
    if (l.pre && l.pre.length && st.pre === null && !st.done) {
      const card = el("div", "card tip");
      card.innerHTML = "<h3>בדיקה מקדימה (2 שאלות)</h3><p>אם תענה נכון על שתיהן בניסיון הראשון, תוכל לדלג על השיעור. אם לא, זה סימן שהשיעור בשבילך.</p>";
      body.appendChild(card);
      let results = [], finished = [];
      l.pre.forEach((q, i) => {
        let first = true;
        const opts = {
          tag: "בדיקה " + (i + 1),
          onWrong: () => { if (first) { results[i] = false; first = false; } },
          onDone: ok => {
            if (first) { results[i] = ok; first = false; }
            finished[i] = true;
            if (finished.filter(Boolean).length === l.pre.length) {
              const all = results.every(Boolean);
              const end = el("div", "card " + (all ? "done-card" : "tip"));
              if (all) {
                end.innerHTML = "<h3>יפה! עברת את הבדיקה.</h3><p>אתה יכול לדלג, או ללמוד בכל זאת כדי לחזק.</p>";
                const r = el("div", "row"); r.style.justifyContent = "center";
                const skip = el("button", "btn pri", "דלג לשיעור הבא"); const learn = el("button", "btn", "אלמד בכל זאת");
                skip.onclick = () => { st.pre = "pass"; st.done = true; st.skipped = true; save(); goNext(id); };
                learn.onclick = () => { st.pre = "pass"; save(); renderLesson(id); };
                r.append(skip, learn); end.appendChild(r);
              } else {
                end.innerHTML = "<h3>מצוין, עכשיו אנחנו יודעים מה ללמוד.</h3>";
                const b = el("button", "btn pri", "התחל את השיעור"); b.onclick = () => { st.pre = "fail"; save(); renderLesson(id); }; end.appendChild(b);
              }
              body.appendChild(end); end.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          }
        };
        body.appendChild(q.t === "predict" ? predictWidget(q, opts) : mcWidget(q, opts));
      });
      return;
    }

    mountSteps(body, id, l.steps, st, bar, () => {
      const end = el("div", "card done-card");
      end.innerHTML = "<h3>🎉 סיימת את השיעור!</h3>" + (l.summary ? "<div style='text-align:start'>" + l.summary + "</div>" : "");
      const r = el("div", "row"); r.style.justifyContent = "center";
      const nxt = el("button", "btn pri", "לשיעור הבא ←");
      nxt.onclick = () => { st.done = true; save(); goNext(id); };
      r.appendChild(nxt); end.appendChild(r);
      if (!st.done) { st.done = true; save(); renderSide(id); }
      return end;
    });
    // the same topic explained differently (CodeBloom, unit 16): optional, folded, never blocks the lesson
    (l.extra || []).forEach(xid => {
      const f2 = findLesson(xid); if (!f2) return;
      const xl = f2.l, xst = lessonState(xid);
      const box = el("div", "card extra");
      const head = el("button", "btn extra-head", "📚 רוצה הסבר נוסף? אותו נושא בקורס של CodeBloom: " + esc(xl.title) + (xst.done ? " ✓" : "") + " ▾");
      const inner = el("div"); inner.hidden = true;
      head.onclick = () => {
        inner.hidden = !inner.hidden;
        if (!inner.hidden && !inner.childNodes.length) {
          inner.appendChild(el("div", "small", "זה לא חובה, והשיעור שלך כבר נחשב גם בלי זה. התשובות כאן נשמרות בשיעור " + xid + "."));
          const xbody = el("div"); inner.appendChild(xbody);
          mountSteps(xbody, xid, xl.steps, xst, null, () => {
            if (!xst.done) { xst.done = true; save(); renderSide(id); }
            return el("div", "card done-card", "<h3>סיימת גם את ההסבר הנוסף 👏</h3>");
          });
        }
      };
      box.append(head, inner); main.appendChild(box);
    });
    window.scrollTo(0, 0);
  }

  // Shows a lesson's steps one after another: each question must be answered before the next steps appear.
  // onEnd() returns the card shown after the last step.
  function mountSteps(body, id, steps, st, bar, onEnd) {
    const quizIdx = steps.map((s, i) => QUIZ.has(s.t) ? i : -1).filter(i => i >= 0);
    const keyOf = i => steps[i].qid || String(i);
    function updateBar() {
      if (!bar) return;
      const answered = quizIdx.filter(i => st.ans[keyOf(i)]).length;
      $("i", bar).style.width = (quizIdx.length ? Math.round(100 * answered / quizIdx.length) : 100) + "%";
    }
    function renderUpTo() {
      body.innerHTML = "";
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        body.appendChild(stepWidget(s, i));
        if (QUIZ.has(s.t) && !st.ans[keyOf(i)]) { updateBar(); return; }
      }
      updateBar();
      body.appendChild(onEnd());
    }
    function stepWidget(s, i) {
      const key = keyOf(i);
      if (s.t === "text") { const c = el("div", "card"); if (s.h) c.appendChild(el("h3", "", s.h)); c.appendChild(el("div", "", s.html)); return c; }
      if (s.t === "tip") return el("div", "card tip", s.html);
      if (s.t === "warn") return el("div", "card warnbox", s.html);
      if (s.t === "code") return codeStepWidget(s);
      const onDone = (ok) => {
        if (!ok) addReview(id, key);
        if (ok || s.t !== "mc") {
          if (!st.ans[key]) { st.ans[key] = true; save(); setTimeout(() => { const y = window.scrollY; renderUpTo(); window.scrollTo(0, y); }, ok ? 700 : 1200); }
        }
        if (!ok && s.t === "mc") save();
      };
      if (s.t === "mc") return mcWidget(s, { answered: !!st.ans[key], onDone });
      if (s.t === "predict") return predictWidget(s, { answered: !!st.ans[key], onDone, onWrong: () => { addReview(id, key); save(); } });
      if (s.t === "write") return writeWidget(s, { answered: !!st.ans[key], onDone, tag: s.tag ? "תרגיל כתיבה · " + s.tag : undefined });
      return el("div", "card", "?");
    }
    renderUpTo();
  }

  function goNext(id) {
    const a = allLessons(); const i = a.findIndex(x => x.l.id === id);
    if (i >= 0 && i + 1 < a.length) location.hash = "#/l/" + a[i + 1].l.id; else location.hash = "#/map";
  }

  // ---------- other pages ----------
  function renderMap() {
    renderSide("map");
    const all = allLessons(); const doneN = all.filter(x => lessonState(x.l.id).done).length;
    let h = "<h1>מפת הקורס</h1><p class='sub'>המטרה: להבין מה קורה במחשב, בקוד ובמכשיר, כך שתוכל לקרוא קוד, לנהל את ה-AI ולתקן לבד כשצריך.</p>";
    h += "<div class='bar'><i style='width:" + Math.round(100 * doneN / Math.max(1, all.length)) + "%'></i></div>";
    h += "<p>הושלמו <b>" + doneN + "</b> מתוך <b>" + all.length + "</b> שיעורים זמינים.</p>";
    const next = all.find(x => !lessonState(x.l.id).done);
    if (next) h += "<div class='card tip'><h3>להמשיך מאיפה שעצרת</h3><p>" + esc(next.l.title) + "</p><a class='btn pri' href='#/l/" + next.l.id + "' style='text-decoration:none;display:inline-block'>המשך ←</a></div>";
    const core = (window.CORE_UNITS || []);
    const coreLessons = UNITS.filter(u => core.includes(u.num)).flatMap(u => u.lessons);
    const coreDone = coreLessons.filter(l => lessonState(l.id).done).length;
    if (coreLessons.length && coreDone === coreLessons.length) {
      const d = new Date();
      h += "<div class='card' style='text-align:center;border:3px double #b8962e;background:#fffaf0;padding:28px'>" +
        "<div style='font-size:15px;color:#8a6d1d'>🏅 תעודת סיום</div>" +
        "<h1 style='margin:10px 0'>" + esc(P.name || "הלומד") + "</h1>" +
        "<p style='font-size:18px'>סיים בהצלחה את כל " + coreLessons.length + " שיעורי הליבה בקורס <b>תכנות מאפס</b>,<br>כולל סדנת כתיבת סקריפטים לבד וחדר הבריחה.</p>" +
        "<p class='small'>" + d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear() + " · " + points() + " נקודות</p></div>";
    } else if (coreLessons.length) {
      h += "<div class='card'><h3>🏅 בדרך לתעודה</h3><p>" + coreDone + " מתוך " + coreLessons.length + " שיעורי ליבה הושלמו. כשתסיים את כולם, תופיע כאן תעודת סיום עם השם שלך" + (P.name ? "" : " (את השם מכניסים בהגדרות)") + ".</p></div>";
    }
    if (window.WEEK_PLAN) {
      const byId = {}; UNITS.forEach(u => u.lessons.forEach(l => byId[l.id] = l));
      const planned = window.WEEK_PLAN.flatMap(d => d.ids || []);
      const today = planned.filter(x => byId[x] && !lessonState(x).done).slice(0, window.DAILY_GOAL || 2);
      if (today.length) {
        h += "<div class='card tip'><h3>🎯 היעד להיום: " + today.length + " שיעורים</h3><ul>" + today.map(x => "<li><a href='#/l/" + x + "'>" + x + " · " + esc(byId[x].title) + "</a></li>").join("") + "</ul><p class='small'>זה מספיק להיום. עדיף מעט כל יום מאשר הרבה פעם בשבוע.</p></div>";
      }
      h += "<h2>התוכנית: 7 שבועות</h2><div class='card'><table class='t'><tr><th>שבוע</th><th>נושא</th><th>התקדמות</th></tr>";
      window.WEEK_PLAN.forEach(d => {
        const ls = (d.ids || []).filter(x => byId[x]);
        const dn = ls.filter(x => lessonState(x).done).length;
        h += "<tr><td>" + d.week + "</td><td>" + esc(d.title) + " <span class='small'>(" + ls.length + " שיעורים)</span></td><td>" + (dn === ls.length && ls.length ? "✓ " : "") + dn + "/" + ls.length + "</td></tr>";
      });
      h += "</table><p class='small'>בערך " + (window.DAILY_GOAL || 2) + " שיעורים ביום, 6 ימים בשבוע. אם אין זמן, עדיף פחות ולא לדלג: כל יחידה נשענת על הקודמות. אחרי התוכנית: יחידות ההעשרה (אנדרואיד) והקורס של CodeBloom.</p></div>";
    }
    h += "<h2>היחידות</h2>";
    MAP.forEach(m => {
      const u = UNITS.find(x => x.num === m.num);
      h += "<div class='card map-unit" + (u ? "" : " locked") + "'><div class='num'>" + m.num + "</div><div><h3>" + esc(m.title) + (u ? "" : " <span class='small'>(בהכנה)</span>") + "</h3><p>" + m.desc + "</p>" +
        (u ? "<p class='small'>" + u.lessons.length + " שיעורים · " + u.lessons.filter(l => lessonState(l.id).done).length + " הושלמו</p>" : "") + "</div></div>";
    });
    h += "<h2>איך עובדים עם התוכנה</h2><div class='card'><ul>" +
      "<li><b>לחץ על כל מילה בקוד</b>: תקבל איך מבטאים אותה, תרגום מילולי ומה היא עושה.</li>" +
      "<li><b>▶ הרץ</b>: הקוד רץ באמת, בפייתון שנמצא בתוך התוכנה.</li>" +
      "<li><b>✎ שנה ונסה</b>: הדרך הכי טובה ללמוד היא לשנות משהו ולראות מה קורה. אי אפשר לקלקל כלום.</li>" +
      "<li>אי אפשר להתקדם לפני שעונים נכון. שאלה שטעית בה נכנסת ל<b>חזרה על טעויות</b>.</li>" +
      "<li>ההתקדמות נשמרת אוטומטית.</li></ul></div>";
    main.innerHTML = h; window.scrollTo(0, 0);
  }

  function renderReview() {
    renderSide("review");
    main.innerHTML = "<h1>חזרה על טעויות</h1><p class='sub'>כאן מופיעות שאלות שטעית בהן. כשתענה נכון, השאלה יוצאת מהרשימה.</p>";
    const list = (P.review || []).slice();
    if (!list.length) { main.appendChild(el("div", "card done-card", "<h3>אין כרגע מה לחזור עליו 👍</h3>")); return; }
    list.forEach(r => {
      const f = findLesson(r.l); if (!f) return;
      const s = stepByKey(f.l, r.k); if (!s) return;
      main.appendChild(el("div", "small", "משיעור: " + esc(f.l.title)));
      const onDone = ok => { if (ok) { removeReview(r.l, r.k); save(); renderSide("review"); } };
      if (s.t === "mc") main.appendChild(mcWidget(s, { onDone, tag: "חזרה" }));
      else if (s.t === "predict") main.appendChild(predictWidget(s, { onDone, tag: "חזרה" }));
      else if (s.t === "write") main.appendChild(writeWidget(s, { onDone, tag: "חזרה" }));
    });
  }

  function renderPlay() {
    renderSide("play");
    main.innerHTML = "<h1>מגרש משחקים</h1><p class='sub'>כאן כותבים כל קוד שרוצים ומריצים אותו. אי אפשר לקלקל כלום, אז תתנסה.</p>";
    const c = el("div", "card");
    const ed = editor(P.playground || '# כתוב כאן קוד ולחץ "הרץ"\nprint("שלום")\n', 14);
    ed.addEventListener("input", () => { P.playground = ed.value; save(); });
    c.appendChild(ed);
    c.appendChild(el("div", "small", "קלט (אם התוכנית משתמשת ב-input, כל שורה כאן היא תשובה אחת):"));
    const sin = el("textarea", "stdin"); c.appendChild(sin);
    const row = el("div", "row"); const run = el("button", "btn pri run", "הרץ"); row.appendChild(run);
    const tr = traceView(() => ed.value, () => sin.value); row.appendChild(tr.btn); c.appendChild(row); c.appendChild(tr.box);
    const out = el("div", "out"); out.hidden = true; c.appendChild(out);
    run.onclick = async () => { run.disabled = true; out.hidden = false; out.textContent = "מריץ…"; renderOut(out, await runCode(ed.value, sin.value)); run.disabled = false; };
    main.appendChild(c);
    main.appendChild(el("div", "card tip", "💡 טיפ: הוסף <span class='c'>print(...)</span> באמצע הקוד כדי לראות מה יש בתוך פתק (משתנה) בכל רגע. מתכנתים אמיתיים עושים את זה כל הזמן."));
  }

  function renderGlossary() {
    renderSide("glossary");
    main.innerHTML = "<h1>מילון מונחים</h1><p class='sub'>כל מילה שמופיעה בקורס, עם הגייה ותרגום מילולי.</p>";
    const s = el("input", "search"); s.placeholder = "חפש (בעברית או באנגלית)…"; main.appendChild(s);
    const list = el("div"); main.appendChild(list);
    const keys = Object.keys(GL).filter(k => !k.startsWith("__")).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    const draw = () => {
      const q = s.value.trim().toLowerCase();
      list.innerHTML = keys.filter(k => { const g = GL[k]; return !q || k.toLowerCase().includes(q) || (g.lit || "").includes(q) || (g.what || "").toLowerCase().includes(q) || (g.say || "").includes(q); })
        .map(k => { const g = GL[k]; return "<div class='gl-item'><span class='w'>" + esc(k) + "</span>" + (g.say ? " <span class='small'>(" + esc(g.say) + ")</span>" : "") + (g.lit ? " = <b>" + esc(g.lit) + "</b>" : "") + "<div>" + (g.what || "") + "</div></div>"; }).join("");
    };
    s.oninput = draw; draw();
  }

  function renderSettings() {
    renderSide("settings");
    main.innerHTML = "<h1>הגדרות</h1>";
    const c1 = el("div", "card");
    c1.innerHTML = "<h3>התקנת פייתון במחשב (אופליין)</h3><p>התוכנה כבר כוללת פייתון ולא צריך להתקין כלום כדי ללמוד בה. הכפתור הזה מעתיק את הפייתון למחשב ומוסיף אותו ל-PATH, כדי שתוכל לכתוב <span class='c'>python</span> בכל חלון CMD ולהריץ גם קבצים משלך מחוץ לתוכנה.</p>";
    const b = el("button", "btn pri", "התקן פייתון במחשב"); const o = el("div", "out"); o.hidden = true;
    b.onclick = async () => {
      if (!server) { o.hidden = false; o.textContent = "צריך לפתוח את התוכנה דרך START.bat"; return; }
      b.disabled = true; o.hidden = false; o.textContent = "מתקין…";
      try { const r = await fetch("/api/install-python", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); const j = await r.json(); o.textContent = j.msg; } catch (e) { o.textContent = "שגיאה: " + e; }
      b.disabled = false;
    };
    c1.append(b, o); main.appendChild(c1);
    const cn = el("div", "card"); cn.innerHTML = "<h3>השם שלך (לתעודה)</h3>";
    const nameIn = el("input", "search"); nameIn.value = P.name || ""; nameIn.placeholder = "השם שיופיע על התעודה";
    nameIn.oninput = () => { P.name = nameIn.value; save(); };
    cn.appendChild(nameIn); main.appendChild(cn);
    const c2 = el("div", "card"); c2.innerHTML = "<h3>גודל טקסט</h3>";
    const r = el("div", "row");
    [15, 17, 19, 21].forEach(n => { const x = el("button", "btn" + ((P.fs || 17) === n ? " pri" : ""), n === 15 ? "קטן" : n === 17 ? "רגיל" : n === 19 ? "גדול" : "גדול מאוד"); x.onclick = () => { P.fs = n; applyFont(); save(); renderSettings(); }; r.appendChild(x); });
    c2.appendChild(r); main.appendChild(c2);
    const c3 = el("div", "card warnbox"); c3.innerHTML = "<h3>איפוס התקדמות</h3><p>מוחק את כל ההתקדמות ומתחיל מהתחלה.</p>";
    const rb = el("button", "btn", "אפס הכול"); rb.onclick = () => { if (confirm("למחוק את כל ההתקדמות?")) { P = { lessons: {}, review: [], playground: "", last: null, fs: P.fs }; save(); renderMap(); } };
    c3.appendChild(rb); main.appendChild(c3);
  }

  // ---------- router ----------
  function route() {
    hidePop(); side.classList.remove("open");
    const h = location.hash || "";
    let m;
    if ((m = h.match(/^#\/l\/(.+)$/))) return renderLesson(decodeURIComponent(m[1]));
    if (h === "#/review") return renderReview();
    if (h === "#/play") return renderPlay();
    if (h === "#/glossary") return renderGlossary();
    if (h === "#/settings") return renderSettings();
    return renderMap();
  }
  $("#menuBtn").onclick = () => side.classList.toggle("open");
  window.addEventListener("hashchange", route);
  load().then(() => {
    if (!location.hash && P.last) location.hash = "#/l/" + P.last; else route();
  });
})();
