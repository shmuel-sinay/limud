window.COURSE_MAP = [
  { num: 0, title: "איך מחשב עובד, ובאיזו שפה מדברים איתו", desc: "ביטים ובייטים, קידוד וג'יבריש, hex, מה זה להריץ, קימפול ומתורגמן (ואיך נוצר classes.dex), הטרמינל." },
  { num: 1, title: "פייתון: היסודות", desc: "print, טקסט מול מספר, משתנים, תנאים, רשימות, לולאות, פונקציות, מילונים, import. הכול עם דוגמאות מעולם המכשירים." },
  { num: 2, title: "שגיאות: איך קוראים Traceback ומתקנים לבד", desc: "קוראים שגיאה מלמטה למעלה, השגיאות הנפוצות, תרגול \"חבלה מכוונת\", ואיך לשאול את ה-AI נכון." },
  { num: 3, title: "קבצים, תיקיות ונתונים בינאריים", desc: "נתיבים, קריאה וכתיבה של קבצים, os ו-shutil, קריאת בייטים, חיפוש חתימות (כמו ANDROID!) בתוך boot.img." },
  { num: 4, title: "הרצת פקודות מתוך קוד: adb, fastboot וסקריפטים", desc: "subprocess, בדיקת הצלחה, סקריפטים של bat, PowerShell ו-shell, איך בונים כלי בטוח שלא צורב על ריק." },
  { num: 5, title: "git בלי AI", desc: "ריפו, commit, push ו-pull, ענפים, לראות מה השתנה ולחזור אחורה. להבין מה ה-AI עושה בגיטהאב שלך." },
  { num: 12, title: "סדנה: לכתוב סקריפטים לבד, מאפס", desc: "לפרק משימה לצעדים, חמש התבניות שחוזרות בכל קוד, טקסט, נתונים מורכבים, פונקציות משלך, וארבעה סקריפטים מלאים מתיאור במילים בלבד." },
  { num: 13, title: "חדר בריחה: שישה מנעולים", desc: "פרויקט מסכם: שבע חידות שבכל אחת כותבים קוד לבד כדי לפתוח מנעול. מסכם את כל הליבה." },
  { num: 14, title: "חדר כושר: עשרות תרגילי קוד", desc: "בנק תרגילים לפי נושאים: משתנים, טקסט, תנאים, לולאות, רשימות, מילונים, פונקציות ומשימות מעורבות. מקל (★) ועד אתגר (★★★)." },
  { num: 15, title: "אימון עם מקרי בדיקה", desc: "תרגילים שנבדקים מול כמה קלטים שונים (חלקם מוסתרים), עם טבלת תוצאות. בכל שיעור: הסבר מפורט, \"המלכודת\" ושאלות ותשובות." },
  { num: 8, title: "בניית תוכנות למחשב", desc: "מבנה פרויקט, חלוקה לקבצים, כלי שורת פקודה, ובהמשך ממשק גרפי ואריזה ל-‎.exe." },
  { num: 10, title: "לנהל את ה-AI כמו מנהל פרויקט", desc: "איך לאפיין משימה, לבדוק קוד שה-AI כתב (צ'ק-ליסט), לשאול \"למה עשית ככה\", ומתי לא לסמוך עליו." },
  { num: 6, title: "[העשרה] איך בנויה אפליקציית אנדרואיד", desc: "בתוך APK: AndroidManifest, ‏resources.arsc, ‏res, ‏dex ו-smali, חתימה. למה ב-MT Manager יש כל סוג קובץ ומאיפה הוא בא." },
  { num: 7, title: "[העשרה] איך בנויה מערכת אנדרואיד", desc: "שרשרת האתחול (preloader, ‏lk, ‏boot), מה יש ב-boot.img (kernel ו-ramdisk), init, ‏super ומחיצות דינמיות, sparse, ‏vbmeta ו-AVB, ‏SELinux, ‏build.prop, ‏Magisk." },
  { num: 9, title: "[העשרה] בניית אפליקציית אנדרואיד", desc: "קריאת Kotlin ו-Java, מבנה פרויקט Gradle, Activity, הרשאות. איך לנהל את ה-AI כשהוא בונה לך אפליקציה." },
  { num: 11, title: "[העשרה] מכשירי Unisoc ונוקיה (FDL)", desc: "מה זה FDL, איך צריבה במעבדי Unisoc שונה מ-MediaTek, ומבנה הקושחה." },
  { num: 16, title: "[רשות] הקורס של CodeBloom: \"פייתון בעידן ה-AI\"", desc: "אותם נושאים של הליבה בהסבר אחר, עם עוד תרגילים. לא צריך לעבור אותו מההתחלה: בכל שיעור בליבה שיש לו שיעור מקביל כאן, הוא מופיע בתחתית הדף בתור \"הסבר נוסף\". מתוך course.codebloom.co.il, מופץ ברשות בעלי האתר, בחינם ובקוד פתוח." }
];

// תוכנית של 7 שבועות: בערך 2 שיעורים ביום, 6 ימים בשבוע (חצי שעה עד שעה וחצי ביום).
// lessons: מזהי השיעורים לפי הסדר. "N.*" = כל היחידה, "1.1-1.3" = טווח בתוך יחידה.
window.WEEK_PLAN = [
  { week: 1, title: "איך מחשב עובד, והצעדים הראשונים בפייתון", lessons: ["0.*", "1.1-1.3"] },
  { week: 2, title: "יסודות פייתון: טקסט, תנאים, רשימות, לולאות, פונקציות", lessons: ["1.4-1.11"] },
  { week: 3, title: "שגיאות וקבצים", lessons: ["2.*", "3.*"] },
  { week: 4, title: "לכתוב לבד: סדנה וחדר בריחה", lessons: ["12.*", "13.*"] },
  { week: 5, title: "מקרי בדיקה, והרצת adb מתוך קוד", lessons: ["15.*", "4.*"] },
  { week: 6, title: "git, בניית תוכנות וניהול ה-AI", lessons: ["5.*", "8.*", "10.*"] },
  { week: 7, title: "חדר כושר וחזרה על טעויות (ואז: העשרה)", lessons: ["14.*"] }
];
window.DAILY_GOAL = 2;

window.CORE_UNITS = [0, 1, 2, 3, 4, 5, 12, 13, 8, 10];

// (runs after merge.js, because map.js comes after it in index.html)
(function () {
  // the plan's "N.*" and "1.1-1.3" patterns -> lesson ids (d.ids), for both versions
  var order = [];
  (window.UNITS || []).forEach(function (u) { u.lessons.forEach(function (l) { order.push([u.num, l.id]); }); });
  (window.WEEK_PLAN || []).forEach(function (d) {
    if (d.ids || !d.lessons) return;
    d.ids = [];
    d.lessons.forEach(function (pat) {
      var m = /^(\d+)\.\*$/.exec(pat), r = /^([\d.]+\w*)-([\d.]+\w*)$/.exec(pat);
      order.forEach(function (o) {
        var id = o[1];
        if (m ? o[0] === parseInt(m[1], 10) : r ? inRange(id, r[1], r[2]) : id === pat) d.ids.push(id);
      });
    });
  });
  function inRange(id, a, b) {
    var u = id.split(".")[0];
    if (u !== a.split(".")[0]) return false;
    var n = function (x) { return parseInt(x.split(".")[1], 10); };
    return n(id) >= n(a) && n(id) <= n(b);
  }
})();
