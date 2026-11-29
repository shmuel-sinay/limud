// מוסיף את התרגולים (window.PRACTICE) לסוף השיעורים המתאימים.
// נוסף בסוף, כדי לא לשנות את מספרי הצעדים שכבר נשמרו בהתקדמות.
(function () {
  var P = window.PRACTICE || {};
  var M = window.MASHAL || {};
  var D = window.DEEPEN || {};
  var PB = window.PRACTICE_B || {};
  var PC = window.PRACTICE_C || {};
  var CB = window.CB_LINKS || {};
  // A right answer that carries its own explanation ("X, because...") is much longer than the others,
  // and that gives it away. Keep only the answer in the option, and show the explanation after answering.
  var CUT = /(\.\s|!\s|,\s*כי\s|\sכי\s|,\s*ולכן\s|,\s*אבל\s|\s—\s|\s-\s|\s\(|:\s|,\s)/;
  function plainLen(x) { return String(x).replace(/<[^>]+>/g, "").length; }
  // hand-written options (lessons/mcfix.js) for questions whose right answer gave itself away
  var FIX = window.MC_FIX || {};
  function plainQ(x) { return String(x || "").replace(/<[^>]+>/g, "").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&").trim(); }
  function applyFix(lid, s) {
    if (s.t !== "mc" || s._fixed || !FIX[lid]) return;
    var q = plainQ(s.q), table = FIX[lid];
    for (var key in table) {
      if (q.indexOf(key) === 0 && table[key].length === s.opts.length) {
        var oldRight = s.opts[s.a], fixed = table[key];
        if (plainQ(oldRight) !== fixed[s.a]) s.why = plainQ(oldRight) + (s.why ? ". " + s.why : "");  // the full answer becomes the explanation
        s.opts = fixed.slice(); s.keepLong = true; s._fixed = true;
        return;
      }
    }
  }
  function trimGiveaway(s) {
    if (s.t !== "mc" || s.keepLong || s._trimmed || !s.opts || s.opts.length < 2) return;
    var right = s.opts[s.a], other = 0;
    s.opts.forEach(function (o, i) { if (i !== s.a) other = Math.max(other, plainLen(o)); });
    if (plainLen(right) <= 1.6 * other) return;
    var m = CUT.exec(right);
    if (!m || m.index < 1 || /<[^>]*$/.test(right.slice(0, m.index))) return;  // never cut inside an html tag
    var head = right.slice(0, m.index).trim(), rest = right.slice(m.index).replace(/^[.,:!\s—-]+/, "").trim();
    if (!rest) return;
    if ((head.match(/\(/g) || []).length !== (head.match(/\)/g) || []).length) return;  // don't cut a bracket in half
    if ((head.match(/\[/g) || []).length !== (head.match(/\]/g) || []).length) return;
    if ((plainQ(head).match(/["״]/g) || []).length % 2) return;  // nor a quotation
    if (/<span class='c'>[^<]*$/.test(head) || /class="c">[^<]*$/.test(head)) return;  // nor a piece of code
    s.opts = s.opts.slice(); s.opts[s.a] = head;
    if (s.why && !/[.!?)]$/.test(rest)) rest += ".";
    s.why = head + ": " + rest + (s.why ? " " + s.why : "");
    s._trimmed = true;
  }
  // A permanent id for every question (from its content), so saved answers don't depend on the step's position.
  function fnv(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function giveIds(l) {
    var seen = {};
    l.steps.forEach(function (s) {
      if (s.qid || ["mc", "predict", "write"].indexOf(s.t) < 0) return;
      var base = "q" + fnv([s.t, s.tag || "", s.q || "", s.code || "", s.start || "", s.answer || "", (s.opts || []).join("|")].join("\u0001"));
      var id = base, n = 2;
      while (seen[id]) id = base + "_" + n++;
      seen[id] = true; s.qid = id;
    });
  }
  (window.UNITS || []).forEach(function (u) {
    u.lessons.forEach(function (l) {
      if (M[l.id]) l.mashal = M[l.id];
      if (CB[l.id]) l.extra = CB[l.id];
      if (P[l.id] && !l._practiceMerged) {
        l.steps = l.steps.concat(P[l.id]);
        l._practiceMerged = true;
      }
      if (D[l.id] && !l._deepenMerged) {
        l.steps = l.steps.concat(D[l.id]);
        l._deepenMerged = true;
      }
      if (PB[l.id] && !l._practiceBMerged) {
        l.steps = l.steps.concat(PB[l.id]);
        l._practiceBMerged = true;
      }
      if (PC[l.id] && !l._practiceCMerged) {
        l.steps = l.steps.concat(PC[l.id]);
        l._practiceCMerged = true;
      }
      (l.pre || []).concat(l.steps).forEach(function (s) { applyFix(l.id, s); });
      (l.pre || []).forEach(trimGiveaway);
      l.steps.forEach(trimGiveaway);
      giveIds(l);
    });
  });
})();
