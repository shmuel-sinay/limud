// מוסיף את התרגולים (window.PRACTICE) לסוף השיעורים המתאימים.
// נוסף בסוף, כדי לא לשנות את מספרי הצעדים שכבר נשמרו בהתקדמות.
(function () {
  var P = window.PRACTICE || {};
  (window.UNITS || []).forEach(function (u) {
    u.lessons.forEach(function (l) {
      if (P[l.id] && !l._practiceMerged) {
        l.steps = l.steps.concat(P[l.id]);
        l._practiceMerged = true;
      }
    });
  });
})();
