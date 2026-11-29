window.UNITS = window.UNITS || [];
window.UNITS.push({
  num: 5,
  title: "git בלי AI",
  lessons: [
    {
      id: "5.1", title: "מה זה git: תמונות של הפרויקט",
      goal: "להבין repo, ‏commit ו-hash, ואת ההבדל בין git לבין GitHub.",
      pre: [
        { t: "mc", q: "מה זה commit?", opts: ["העלאה לאינטרנט", "תמונת מצב שמורה של כל הקבצים בפרויקט ברגע מסוים, עם הודעה שמתארת מה השתנה", "מחיקת קבצים", "ענף"], a: 1, why: "" },
        { t: "mc", q: "מה ההבדל בין git ל-GitHub?", opts: ["אין הבדל", "git היא תוכנה שרצה אצלך במחשב ושומרת היסטוריה. GitHub הוא אתר שמחזיק עותק של ה-repo ברשת", "GitHub הוא גרסה חדשה של git", "git רק ללינוקס"], a: 1, why: "" }
      ],
      steps: [
        { t: "text", h: "הבעיה ש-git פותר", html: "<p>בלי git, פרויקטים נראים כך: <span class='c'>tool_v1.py</span>, <span class='c'>tool_v2_final.py</span>, <span class='c'>tool_v2_final_REAL.py</span>... ואחרי שה-AI שבר משהו, אין דרך לדעת מה בדיוק השתנה ולחזור אחורה.</p><p><b>git</b> שומר <b>היסטוריה</b> של הפרויקט: כל פעם שאתה (או ה-AI) מגיע למצב טוב, שומרים \"תמונה\" של כל הקבצים. אפשר לראות מה השתנה בין שתי תמונות, ואפשר לחזור לכל תמונה.</p>" },
        { t: "text", h: "המילים", html: "<table class='t'><tr><th>מילה</th><th>הגייה</th><th>פירוש</th></tr><tr><td class='c'>repository (repo)</td><td>רֶפּוֹזִיטוֹרִי = מחסן</td><td>תיקיית הפרויקט + כל ההיסטוריה שלה (שמורה בתיקייה נסתרת בשם <span class='c'>.git</span>)</td></tr><tr><td class='c'>commit</td><td>קוֹמִיט = להתחייב</td><td>תמונת מצב שמורה + הודעה + מי ומתי</td></tr><tr><td class='c'>hash</td><td>הָאשׁ</td><td>\"טביעת אצבע\" של commit: מספר ארוך כמו <span class='c'>9ede928...</span> שמזהה אותו</td></tr><tr><td class='c'>branch</td><td>בְּרַאנְץ' = ענף</td><td>קו היסטוריה נפרד (שיעור 5.3)</td></tr><tr><td class='c'>remote</td><td>רִימוֹט = מרוחק</td><td>עותק של ה-repo במקום אחר, בדרך כלל GitHub</td></tr><tr><td class='c'>push / pull</td><td>פּוּשׁ = דחוף, פּוּל = משוך</td><td>לשלוח commits ל-GitHub / להביא משם</td></tr><tr><td class='c'>clone</td><td>קְלוֹן = שכפל</td><td>להוריד repo שלם מ-GitHub בפעם הראשונה</td></tr></table>" },
        { t: "text", h: "hash: טביעת אצבע", html: "<p>git מחשב לכל תוכן <b>hash</b>: פונקציה מתמטית שהופכת כל קובץ, בכל גודל, למספר קבוע באורך 40 ספרות hex. שינוי של בייט אחד = hash אחר לגמרי. ככה git יודע בדיוק מה השתנה, ושאף אחד לא שינה את ההיסטוריה.</p>" },
        { t: "code", code: 'import hashlib\nprint(hashlib.sha1(b"print(\'hello\')").hexdigest())\nprint(hashlib.sha1(b"print(\'hellO\')").hexdigest())', explain: { hashlib: "ארגז כלים לחישוב hash", sha1: { lit: "Secure Hash Algorithm 1", what: "סוג ה-hash ש-git משתמש בו" }, hexdigest: { lit: "תקציר ב-hex", what: "מחזיר את ה-hash כטקסט של ספרות hex" } }, after: "<p>אות אחת השתנתה, וה-hash שונה לגמרי. (אותו רעיון בדיוק משמש לבדיקת קבצי קושחה: מחשבים hash ומשווים למה שהיצרן פרסם.)</p>" },
        { t: "text", h: "שלושת המקומות", html: "<p>ב-git יש 3 \"מקומות\" לכל קובץ:</p><ol><li><b>תיקיית העבודה</b> (working directory): הקבצים כמו שהם עכשיו בדיסק, כולל שינויים שעוד לא נשמרו בהיסטוריה.</li><li><b>אזור ההכנה</b> (staging area): \"מה ייכנס לתמונה הבאה\". מכניסים אליו עם <span class='c'>git add</span>.</li><li><b>ההיסטוריה</b>: ה-commits. נכנסים אליה עם <span class='c'>git commit</span>.</li></ol><p>דימוי: תיקיית העבודה = השולחן. staging = מה שהנחת בתוך הקופסה. commit = סוגרים את הקופסה, כותבים עליה תווית ומניחים על המדף.</p>" },
        { t: "mc", q: "שינית שני קבצים, אבל הרצת <span class='c'>git add</span> רק על אחד, ואז commit. מה נכנס ל-commit?", opts: ["שני הקבצים", "רק הקובץ שעשית לו add. השני נשאר שינוי בתיקיית העבודה", "כלום", "כל הפרויקט נמחק"], a: 1, why: "זה מאפשר לעשות commit מסודר: רק את מה ששייך לשינוי אחד." }
      ],
      summary: "<ul><li>repo = פרויקט + היסטוריה. commit = תמונה + הודעה. hash = טביעת אצבע.</li><li>עבודה → <span class='c'>add</span> → הכנה → <span class='c'>commit</span> → היסטוריה.</li><li>git אצלך במחשב, GitHub ברשת.</li></ul>"
    },
    {
      id: "5.2", title: "הפקודות הבסיסיות",
      goal: "לקרוא ולהבין status, ‏add, ‏commit, ‏log, ‏diff, ‏push ו-pull.",
      pre: [
        { t: "mc", q: "מה מראה <span class='c'>git status</span>?", opts: ["את ההיסטוריה", "אילו קבצים השתנו, מה נמצא ב-staging, ובאיזה ענף אתה", "את הקוד", "את GitHub"], a: 1, why: "" },
        { t: "mc", q: "מה מראה <span class='c'>git diff</span>?", opts: ["את רשימת הקבצים", "את השורות שהשתנו בדיוק: מה נמחק (-) ומה נוסף (+)", "את ה-hash", "שגיאות"], a: 1, why: "" }
      ],
      steps: [
        { t: "code", lang: "lines", h: "יום עבודה רגיל", code: 'git clone https://github.com/me/tool.git\ncd tool\ngit status\ngit diff\ngit add flash.py\ngit commit -m "Stop flashing when device check fails"\ngit log --oneline\ngit push\ngit pull', notes: { 1: "<b>clone</b>: מוריד את כל ה-repo מ-GitHub (פעם אחת). נוצרת תיקייה בשם tool.", 2: "נכנסים לתיקייה.", 3: "<b>status</b>: \"מה המצב?\". מראה קבצים שהשתנו (modified), קבצים חדשים שעוד לא במעקב (untracked), ומה מוכן ל-commit. <b>הפקודה הכי חשובה</b>, להריץ כל הזמן.", 4: "<b>diff</b>: מה בדיוק השתנה, שורה אחרי שורה, מאז ה-commit האחרון.", 5: "<b>add</b>: מכניס את flash.py לקופסה (staging). ‏<span class='c'>git add .</span> = הכול. זהירות: גם קבצים שלא רצית!", 6: "<b>commit</b>: סוגר את הקופסה. ‏<span class='c'>-m</span> = message, ההודעה. הודעה טובה אומרת <b>מה ולמה</b>.", 7: "<b>log</b>: ההיסטוריה. ‏<span class='c'>--oneline</span> = שורה אחת לכל commit (hash קצר + הודעה).", 8: "<b>push</b>: שולח את ה-commits החדשים ל-GitHub.", 9: "<b>pull</b>: מביא commits חדשים מ-GitHub, למשל כאלה שה-AI דחף בסשן בענן." } },
        { t: "code", lang: "lines", h: "איך קוראים diff", code: '--- a/flash.py\n+++ b/flash.py\n@@ -12,7 +12,9 @@ def flash_all():\n     for part, file in FILES.items():\n         ok, out, err = run(["fastboot", "flash", part, file])\n-        print("done", part)\n+        if not ok:\n+            fail(f"flash {part} failed: {err}")\n+        print("✓", part)', notes: { 1: "הגרסה הישנה של הקובץ (a).", 2: "הגרסה החדשה (b).", 3: "<b>hunk header</b>: \"מדובר בשורות 12 והלאה, בתוך הפונקציה flash_all\".", 4: "שורה עם רווח בהתחלה = לא השתנתה (הקשר).", 6: "<b>מינוס אדום</b> = השורה הזו נמחקה.", 7: "<b>פלוס ירוק</b> = נוספה. כאן ה-AI הוסיף בדיקה שעוצרת אם הצריבה נכשלה.", 9: "גם השורה הזו חדשה. הוחלף ה-print." }, after: "<p>זו המיומנות הכי חשובה מול AI: <b>לקרוא את ה-diff לפני שמאשרים</b>. ב-Claude Code, כשהוא מציג שינוי, זה בדיוק הפורמט.</p>" },
        { t: "mc", q: "ב-diff אתה רואה <span class='c'>- if not ok: fail(...)</span>, עם מינוס. מה ה-AI עשה?", opts: ["הוסיף בדיקה", "<b>מחק</b> בדיקת בטיחות. זה הזמן לשאול: למה מחקת את זה?", "שינה צבע", "כלום"], a: 1, why: "ככה תופסים AI ש\"מתקן\" שגיאה על ידי מחיקת הבדיקה שגילתה אותה." },
        { t: "text", h: "קבצים שלא שומרים: .gitignore", html: "<p>יש קבצים שלא רוצים בהיסטוריה: קבצי img ענקיים, סיסמאות, קבצים זמניים. כותבים אותם בקובץ בשם <span class='c'>.gitignore</span>, ו-git מתעלם מהם:</p><div class='code'>*.img\n__pycache__/\nlogs/\nsecret.txt</div><p><b>⚠ סיסמה או מפתח שנכנסו פעם ל-commit ונדחפו ל-GitHub, נשארים בהיסטוריה</b> גם אם מוחקים אותם אחר כך. מחליפים את הסיסמה.</p>" },
        { t: "mc", q: "איזו הודעת commit הכי טובה?", opts: ["\"update\"", "\"fix\"", "\"Check device model before flashing to avoid wrong firmware\"", "\"asdf\""], a: 2, why: "בעוד חודש, כשמשהו יישבר, תקרא את ה-log ותבין מיד מה כל שינוי עשה. גם ה-AI קורא את ההודעות האלה." }
      ],
      summary: "<ul><li>status (מה המצב), diff (מה השתנה), add, commit -m, log, push, pull.</li><li>diff: ‏- נמחק, + נוסף. קוראים לפני שמאשרים.</li><li>.gitignore לקבצים גדולים וסודות.</li></ul>"
    },
    {
      id: "5.3", title: "ענפים, מיזוג וחזרה אחורה",
      goal: "להבין branch, ‏merge ו-pull request, ואיך מבטלים שינוי שה-AI עשה.",
      pre: [
        { t: "mc", q: "למה ה-AI עובד בענף כמו <span class='c'>claude/xyz</span> ולא ישר ב-main?", opts: ["סתם", "כדי שהשינויים שלו יהיו בצד, ותוכל לבדוק אותם לפני שהם נכנסים לקו הראשי (main) דרך merge או pull request", "כי אסור לו", "כי main נמחק"], a: 1, why: "" },
        { t: "mc", q: "מה עושה <span class='c'>git revert abc123</span>?", opts: ["מוחק את ההיסטוריה", "יוצר commit חדש שמבטל את השינויים של commit abc123, בלי למחוק אותו מההיסטוריה", "מוריד מ-GitHub", "יוצר ענף"], a: 1, why: "" }
      ],
      steps: [
        { t: "text", h: "ענף = קו היסטוריה נפרד", html: "<p><b>main</b> (או master) הוא הקו הראשי, הגרסה \"הרשמית\" שעובדת. כשמתחילים משהו חדש או מסוכן, פותחים <b>ענף</b>: העתק של ההיסטוריה שאפשר להמשיך בו בלי לגעת ב-main.</p><div class='code'>main:     A ── B ── C\n                    \\\nclaude/x:            D ── E</div><p>כשהעבודה בענף טובה, <b>ממזגים</b> (merge) אותה בחזרה ל-main. ב-GitHub עושים את זה דרך <b>Pull Request</b> (PR): בקשה למזג, עם דף שמראה את כל ה-diff, ואפשרות להגיב ולאשר.</p><p>זה מה שקרה עם התוכנה הזו: היא נמצאת בענף <span class='c'>claude/wonderful-allen-663hpm</span>, ולכן הייתה צריכה קישור מיוחד להורדה. ה-main עוד ריק.</p>" },
        { t: "code", lang: "lines", h: "הפקודות", code: 'git branch\ngit switch -c try-new-flash\ngit switch main\ngit merge try-new-flash\ngit restore flash.py\ngit revert 9ede928\ngit checkout 9ede928 -- flash.py', notes: { 1: "מציג את הענפים. הנוכחי מסומן ב-*.", 2: "<span class='c'>switch -c</span> = צור ענף חדש ועבור אליו. (בהדרכות ישנות: <span class='c'>checkout -b</span>.)", 3: "חזרה ל-main.", 4: "מיזוג: מכניס את ה-commits של try-new-flash לתוך הענף הנוכחי (main).", 5: "<b>ביטול שינויים שלא נשמרו</b>: מחזיר את flash.py למצב של ה-commit האחרון. ⚠ השינויים הלא שמורים נמחקים!", 6: "<b>ביטול commit שכבר נשמר</b>: יוצר commit חדש שעושה את ההפך. בטוח, כי ההיסטוריה לא נמחקת.", 7: "מביא <b>רק קובץ אחד</b> מ-commit ישן. שימושי כשה-AI שבר קובץ אחד שעבד קודם." } },
        { t: "warn", html: "<b>⚠ פקודות מסוכנות:</b> <span class='c'>git reset --hard</span> (מוחק שינויים), <span class='c'>git push --force</span> (דורס את ההיסטוריה ב-GitHub), <span class='c'>git clean -fd</span> (מוחק קבצים שלא במעקב). אם ה-AI מציע אחת מהן, תשאל אותו בדיוק מה יימחק, ואם אפשר במקום זה revert או ענף." },
        { t: "text", h: "קונפליקט", html: "<p>אם שני ענפים שינו <b>את אותה שורה</b>, git לא יודע מה לבחור. זה נקרא <b>conflict</b>, והוא מסמן את זה בקובץ ככה:</p><div class='code'>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD\n    timeout = 30\n=======\n    timeout = 300\n&gt;&gt;&gt;&gt;&gt;&gt;&gt; try-new-flash</div><p>מעל ה-<span class='c'>=======</span> הגרסה שלך, מתחתיו הגרסה מהענף השני. מוחקים את הסימנים, משאירים את מה שנכון, ועושים add ו-commit. זה נראה מפחיד, אבל זה רק טקסט.</p>" },
        { t: "mc", q: "ה-AI שינה 5 קבצים, ועכשיו הכלי לא עובד. עוד לא עשית commit. מה הדרך הבטוחה?", opts: ["למחוק את הפרויקט", "<span class='c'>git diff</span> כדי לראות מה השתנה. אחר כך <span class='c'>git restore</span> על מה שצריך לבטל, או לבקש מה-AI לתקן לפי ה-diff", "git push --force", "להתקין git מחדש"], a: 1, why: "" },
        { t: "mc", q: "בקונפליקט, מה זה החלק שבין <span class='c'>=======</span> לבין <span class='c'>&gt;&gt;&gt;&gt;&gt;&gt;&gt; try-new-flash</span>?", opts: ["הגרסה מהענף הנוכחי", "הגרסה מהענף try-new-flash", "הערה", "שגיאה"], a: 1, why: "" }
      ],
      summary: "<ul><li>ענף = קו נפרד. merge או PR מכניסים אותו ל-main.</li><li>restore = ביטול שינוי לא שמור. revert = ביטול commit בבטחה.</li><li>reset --hard, ‏push --force ו-clean = לשאול לפני.</li></ul>"
    }
  ]
});
