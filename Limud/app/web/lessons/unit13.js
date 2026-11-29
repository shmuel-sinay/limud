window.UNITS = window.UNITS || [];
window.UNITS.push({
  num: 13,
  title: "חדר בריחה: שישה מנעולים",
  lessons: [
    {
      id: "13.1", title: "חדר הבריחה: לצאת מהמחסן",
      goal: "להשתמש בכל מה שלמדת, בלי שלד ובלי הסבר, כדי לפתוח שישה מנעולים.",
      steps: [
        { t: "text", h: "🔒 נסגרת במחסן", html: "<p>נכנסת למחסן הטלפונים של החנות כדי להביא מכשיר, והדלת נטרקה מאחוריך. על הדלת יש <b>שישה מנעולים</b>. ליד כל מנעול יש מחשב קטן עם רמז.</p><p>כל מנעול נפתח רק כשהקוד שלך מדפיס בדיוק את התשובה הנכונה. אין שלד ואין הסבר, רק מה שכבר למדת. אם נתקעת, יש רמז. ואם ממש נתקעת, יש פתרון, אבל נסה קודם לבד!</p>" },
        { t: "write", tag: "מנעול 1: מנעול ספרות", q: "על המנעול כתוב: <b>\"הקוד הוא הסכום של כל המספרים על המדף\"</b>. על המדף מונחת הרשימה <span class='c'>shelf = [3, 1, 4, 1, 5]</span>. הדפס את הקוד.", start: "shelf = [3, 1, 4, 1, 5]\n", expect: "14", hint: "לולאה שמחברת הכול לפתק total, או sum(shelf).", solution: "shelf = [3, 1, 4, 1, 5]\ntotal = 0\nfor n in shelf:\n    total += n\nprint(total)" },
        { t: "write", tag: "מנעול 2: פתק הפוך", q: "על הקיר מודבק פתק: <span class='c'>note = \"חתפמה\"</span>. מתחתיו כתוב: <b>\"קרא אותי מהסוף להתחלה\"</b>. הדפס את המילה האמיתית.", start: 'note = "חתפמה"\n', expect: "המפתח", hint: "חיתוך הפוך: note[::-1]", solution: 'note = "חתפמה"\nprint(note[::-1])' },
        { t: "write", tag: "מנעול 3: המגירה הנכונה", q: "בארון יש מגירות, וכל אחת מכילה חפץ אחד. מצא באיזו מגירה נמצא החפץ <span class='c'>\"מפתח\"</span>, והדפס את <b>שם המגירה</b>.", start: 'drawers = {"עליונה": "עט", "אמצעית": "סוללה", "תחתונה": "מפתח", "צדדית": "כבל"}\n', expect: "תחתונה", hint: 'for name, item in drawers.items():\n    if item == "מפתח": print(name)', solution: 'drawers = {"עליונה": "עט", "אמצעית": "סוללה", "תחתונה": "מפתח", "צדדית": "כבל"}\nfor name, item in drawers.items():\n    if item == "מפתח":\n        print(name)' },
        { t: "write", tag: "מנעול 4: הספירה שנתקעה", q: "המנעול צריך ספירה לאחור: 3, ‏2, ‏1, ואז <span class='c'>פתוח</span>. מישהו כתב את הקוד, אבל הוא לא נגמר אף פעם. הרץ, הבן למה, ותקן.", start: 'i = 3\nwhile i > 0:\n    print(i)\nprint("פתוח")', expect: "3\n2\n1\nפתוח", hint: "הפתק i לא משתנה בתוך הלולאה, ולכן התנאי תמיד נכון. הוסף i -= 1 בתוך הלולאה.", solution: 'i = 3\nwhile i > 0:\n    print(i)\n    i -= 1\nprint("פתוח")' },
        { t: "write", tag: "מנעול 5: סיסמה בתוך קובץ", q: "בתוך קובץ בינארי מוסתרת סיסמה. אחרי הבייטים <span class='c'>b\"PASS:\"</span> באות 4 ספרות. מצא אותן והדפס רק אותן (כטקסט רגיל, לא כ-bytes).", start: 'data = bytes(50) + b"PASS:7341" + bytes(20)\n', expect: "7341", hint: 'pos = data.find(b"PASS:")\nואז data[pos + 5 : pos + 9].decode()', solution: 'data = bytes(50) + b"PASS:7341" + bytes(20)\npos = data.find(b"PASS:")\nprint(data[pos + 5:pos + 9].decode())' },
        { t: "write", tag: "מנעול 6: הצופן של המתג", q: "המנעול האחרון מציג מילה מוצפנת: <span class='c'>secret = \"cppu\"</span>. ברמז כתוב: <b>\"כל אות הוזזה אות אחת קדימה\"</b>. כלומר, במקום כל אות כתובה האות שאחריה (a הפכה ל-b). פענח והדפס את המילה. (רמז לרמז: ord ו-chr מהשיעור הראשון.)", start: 'secret = "cppu"\n', expect: "boot", hint: 'result = ""\nfor ch in secret:\n    result += chr(ord(ch) - 1)\nprint(result)', solution: 'secret = "cppu"\nresult = ""\nfor ch in secret:\n    result += chr(ord(ch) - 1)\nprint(result)' },
        { t: "write", tag: "היציאה", q: "הדלת נפתחת רק עם קוד אחד אחרון: חבר את התשובה של מנעול 1 (14) ואת התשובה של מנעול 5 (\"7341\"), עם מקף ביניהן, בעזרת f-string. הדפס: <span class='c'>14-7341</span>", start: 'lock1 = 14\nlock5 = "7341"\n', expect: "14-7341", codeHas: [{ re: "f[\"']", msg: "השתמש ב-f-string." }], hint: 'print(f"{lock1}-{lock5}")', solution: 'lock1 = 14\nlock5 = "7341"\nprint(f"{lock1}-{lock5}")' },
        { t: "tip", html: "🚪 <b>יצאת!</b> השתמשת בלולאות, חיתוך, מילונים, תיקון של לולאה אינסופית, חיפוש בבייטים, ord ו-chr, ו-f-string. כל זה בלי שלד ובלי הסבר. זה בדיוק מה שמתכנת עושה." }
      ],
      summary: "<p>פתחת שישה מנעולים בכוחות עצמך. תחזור לחדר הזה בעוד שבוע, ונסה לפתור הכול שוב בלי רמזים.</p>"
    }
  ]
});
