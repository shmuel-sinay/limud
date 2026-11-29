// מוסיף את התרגולים (window.PRACTICE) לסוף השיעורים המתאימים.
// נוסף בסוף, כדי לא לשנות את מספרי הצעדים שכבר נשמרו בהתקדמות.
(function () {
  var P = window.PRACTICE || {};
  var M = window.MASHAL || {};
  var D = window.DEEPEN || {};
  var PB = window.PRACTICE_B || {};
  var PC = window.PRACTICE_C || {};
  var CB = window.CB_LINKS || {};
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
    });
  });
})();
