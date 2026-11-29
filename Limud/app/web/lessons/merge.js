// מוסיף את התרגולים (window.PRACTICE) לסוף השיעורים המתאימים.
// נוסף בסוף, כדי לא לשנות את מספרי הצעדים שכבר נשמרו בהתקדמות.
(function () {
  var P = window.PRACTICE || {};
  var M = window.MASHAL || {};
  (window.UNITS || []).forEach(function (u) {
    u.lessons.forEach(function (l) {
      if (M[l.id]) l.mashal = M[l.id];
      if (P[l.id] && !l._practiceMerged) {
        l.steps = l.steps.concat(P[l.id]);
        l._practiceMerged = true;
      }
    });
  });
})();
