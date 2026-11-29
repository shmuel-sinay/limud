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
    s.opts = s.opts.slice(); s.opts[s.a] = head;
    if (s.why && !/[.!?)]$/.test(rest)) rest += ".";
    s.why = head + ": " + rest + (s.why ? " " + s.why : "");
    s._trimmed = true;
  }
  (window.UNITS || []).forEach(function (u) {
    u.lessons.forEach(function (l) {
      (l.pre || []).forEach(trimGiveaway);
      l.steps.forEach(trimGiveaway);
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
    });
  });
})();
