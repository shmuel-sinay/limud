window.UNITS = window.UNITS || [];
window.UNITS.push({
  num: 1,
  title: "פייתון: היסודות",
  lessons: [
    {
      id: "1.1", title: "print: הפקודה הראשונה, ומה עושות המרכאות",
      goal: "להריץ קוד ראשון ולהבין את ההבדל בין טקסט (בתוך מרכאות) לבין פקודה.",
      pre: [
        { t: "mc", q: "מה יופיע על המסך: <span class='c'>print(\"2+3\")</span>", opts: ["5", "2+3", "שגיאה", "\"2+3\""], a: 1, why: "" },
        { t: "mc", q: "מה יופיע על המסך: <span class='c'>print(2+3)</span>", opts: ["5", "2+3", "שגיאה", "23"], a: 0, why: "" }
      ],
      steps: [
        { t: "text", h: "המילה הראשונה: print", html: "<p><span class='c'>print</span> (פְּרִינְט = \"הדפס\") היא פקודה שמציגה על המסך את מה שבתוך הסוגריים.</p><p>הסוגריים העגולים אחרי print אומרים לפייתון: <b>\"הפעל את print עכשיו, והנה מה שאני מוסר לה\"</b>.</p>" },
        { t: "code", code: 'print("שלום עולם")', after: "<p>לחץ על כל חלק בקוד כדי לראות מה הוא. אחר כך לחץ ▶ הרץ.</p>" },
        { t: "text", h: "המרכאות: \"זה סתם טקסט\"", html: "<p>המרכאות <span class='c'>\"...\"</span> אומרות לפייתון: <b>מה שבפנים הוא טקסט, תעתיק אותו כמו שהוא ואל תנסה להבין אותו</b>. כמו פתק כתוב.</p><p>בלי מרכאות, פייתון מנסה להבין מה כתוב: לחשב, או לחפש שם של משהו שהוא מכיר.</p>" },
        { t: "code", code: 'print("2+3")\nprint(2+3)\nprint("adb reboot")', after: "<p>שים לב: השורה השלישית <b>לא מאתחלת שום מכשיר</b>! זה סתם טקסט שמודפס על המסך. כדי להריץ adb באמת צריך כלי מיוחד (subprocess), ועליו נלמד ביחידה 4.</p>" },
        { t: "predict", code: 'print("10*2")', answer: "10*2", why: "בתוך מרכאות זה טקסט, ולכן מודפס בדיוק כמו שהוא." },
        { t: "predict", code: "print(10*2)", answer: "20", why: "בלי מרכאות, פייתון מחשב: 10 כפול 2 = 20. (הכוכבית * היא כפל.)" },
        { t: "mc", q: "מה יקרה כשנריץ <span class='c'>print(שלום)</span>, בלי מרכאות?", opts: ["יודפס: שלום", "שגיאה: פייתון יחפש משהו בשם \"שלום\" ולא ימצא", "לא יודפס כלום", "יודפס: \"שלום\""], a: 1, why: "בלי מרכאות פייתון חושב ש\"שלום\" הוא שם של משהו (נלמד בשיעור 1.3 שזה נקרא משתנה). הוא לא מוצא כזה ונופל עם השגיאה <span class='c'>NameError</span>. זו אחת השגיאות הנפוצות בעולם." },
        { t: "write", q: "כתוב קוד שמדפיס בדיוק את השורה: <span class='c'>מכשיר מחובר</span>", start: "", expect: "מכשיר מחובר", hint: "print, סוגריים, ובתוכם מרכאות עם הטקסט.", solution: 'print("מכשיר מחובר")' },
        { t: "write", q: "כתוב קוד של שתי שורות: הראשונה מדפיסה <span class='c'>גודל:</span> והשנייה מדפיסה את התוצאה של 1024 כפול 4 (תן לפייתון לחשב).", start: "", expect: "גודל:\n4096", hint: "שתי שורות של print. בשנייה בלי מרכאות: 1024*4", solution: 'print("גודל:")\nprint(1024*4)' }
      ],
      summary: "<ul><li><span class='c'>print(...)</span> מציג על המסך.</li><li>בתוך מרכאות = טקסט שמועתק כמו שהוא. בלי מרכאות = פייתון מנסה להבין ולחשב.</li><li>טקסט כמו <span class='c'>\"adb reboot\"</span> לא מריץ כלום, הוא רק טקסט.</li></ul>"
    },
    {
      id: "1.2", title: "סוגי ערכים: טקסט, מספר, אמת ושקר",
      goal: "להבין למה \"5\" ו-5 זה לא אותו דבר, ואיך עוברים ביניהם.",
      pre: [
        { t: "mc", q: "מה התוצאה של <span class='c'>\"5\" + \"5\"</span>?", opts: ["10", "\"55\"", "שגיאה", "\"10\""], a: 1, why: "" },
        { t: "mc", q: "מה התוצאה של <span class='c'>\"5\" + 5</span>?", opts: ["10", "\"55\"", "שגיאה (TypeError)", "5"], a: 2, why: "" }
      ],
      steps: [
        { t: "text", h: "לכל ערך יש סוג", html: "<p>כל פיסת מידע בפייתון נקראת <b>ערך</b>, ולכל ערך יש <b>סוג</b> (type). שלושת הסוגים הראשונים:</p><table class='t'><tr><th>סוג</th><th>שם בפייתון</th><th>דוגמאות</th><th>מה אפשר לעשות</th></tr><tr><td>טקסט</td><td class='c'>str</td><td class='c'>\"boot\", \"5\", \"\"</td><td>להדביק, לחפש בתוכו, לחתוך</td></tr><tr><td>מספר שלם</td><td class='c'>int</td><td class='c'>5, 0, -3, 4096</td><td>לחשב</td></tr><tr><td>מספר עשרוני</td><td class='c'>float</td><td class='c'>3.5, 0.1</td><td>לחשב</td></tr><tr><td>אמת/שקר</td><td class='c'>bool</td><td class='c'>True, False</td><td>להחליט (בתנאים)</td></tr></table>" },
        { t: "text", h: "\"5\" לעומת 5", html: "<p><span class='c'>5</span> = <b>מספר</b>. אפשר לחבר, לכפול, להשוות.</p><p><span class='c'>\"5\"</span> = <b>טקסט</b> שבמקרה כתובה בו הספרה 5. בשביל פייתון זה ציור של הספרה, כמו המילה \"חמש\". אי אפשר לחשב איתו.</p><p>במבחן כתבת ש-5 \"אמור להיות פקודה או תוכן\". עכשיו אתה יודע: זה פשוט <b>מספר</b>.</p>" },
        { t: "code", code: 'print(5 + 5)\nprint("5" + "5")\nprint(type(5))\nprint(type("5"))', after: "<p>עם מספרים <span class='c'>+</span> מחבר. עם טקסטים <span class='c'>+</span> <b>מדביק</b>. <span class='c'>type</span> אומר מה הסוג: <span class='c'>int</span> = מספר שלם, <span class='c'>str</span> = טקסט.</p>" },
        { t: "predict", code: 'print("boot" + ".img")', answer: "boot.img", why: "הדבקה של שני טקסטים." },
        { t: "predict", code: 'print("12" + "34")', answer: "1234", why: "שני טקסטים, ולכן הדבקה ולא חיבור." },
        { t: "code", h: "ומה קורה אם מערבבים?", html: "<p>הרץ ותראה שגיאה. אל תיבהל, שגיאות הן חברות שלנו: הן אומרות בדיוק מה לא בסדר.</p>", code: 'print("גודל: " + 4096)', after: "<p>השורה האחרונה של השגיאה אומרת: <span class='c'>TypeError: can only concatenate str (not \"int\") to str</span>. בתרגום: <b>\"שגיאת סוג: אפשר להדביק לטקסט רק טקסט (לא מספר)\"</b>. פייתון לא מנחש אם רצית חיבור או הדבקה, אז הוא עוצר.</p>" },
        { t: "text", h: "המרה בין סוגים", html: "<ul><li><span class='c'>str(4096)</span> → <span class='c'>\"4096\"</span>: הופך מספר לטקסט.</li><li><span class='c'>int(\"4096\")</span> → <span class='c'>4096</span>: הופך טקסט למספר (רק אם יש בו ספרות).</li></ul><p>זה חשוב מאוד בעולם שלך: <b>כל מה שחוזר מ-adb, מקובץ או מהמקלדת הוא טקסט</b>. גם אם כתוב שם 85, זה <span class='c'>\"85\"</span>. כדי לחשב איתו צריך <span class='c'>int</span>.</p>" },
        { t: "code", code: 'print("גודל: " + str(4096))\nbattery = "85"\nprint(int(battery) + 10)', explain: { battery: "שם של פתק (משתנה). נלמד עליו בשיעור הבא. כאן הוא מחזיק את הטקסט \"85\", כאילו קיבלנו אותו מהמכשיר." } },
        { t: "mc", q: "קיבלת מהמכשיר את אחוז הסוללה, ושמרת אותו. בפועל נשמר הטקסט <span class='c'>\"15\"</span>. מה צריך כדי לבדוק אם הוא קטן מ-20?", opts: ["כלום, אפשר להשוות ישר", "להמיר אותו קודם למספר עם int(...)", "להמיר אותו לטקסט עם str(...)", "אי אפשר"], a: 1, why: "השוואה של טקסט למספר לא עובדת כמו שצריך (בפייתון זו אפילו שגיאה). קודם <span class='c'>int(\"15\")</span>, ואז משווים." },
        { t: "text", h: "True ו-False", html: "<p>הסוג הרביעי, <span class='c'>bool</span>, הוא הפשוט ביותר: יש לו רק שני ערכים, <span class='c'>True</span> (טְרוּ = אמת/כן) ו-<span class='c'>False</span> (פוֹלְס = שקר/לא). מקבלים אותם כששואלים שאלה:</p>" },
        { t: "code", code: 'print(5 > 3)\nprint(5 == 6)\nprint("dev" in "device")', after: "<p><span class='c'>==</span> שואל \"האם שווה?\" (זוכר מג'מיני? <span class='c'>=</span> אחד מכניס, <span class='c'>==</span> שואל). <span class='c'>in</span> שואל \"האם נמצא בתוך?\".</p>" },
        { t: "write", q: "כתוב שורה אחת שמדפיסה <span class='c'>גיבוי_boot.img</span>, על ידי הדבקה של שלושה טקסטים: <span class='c'>\"גיבוי_\"</span> ועוד <span class='c'>\"boot\"</span> ועוד <span class='c'>\".img\"</span>.", start: "print()", expect: "גיבוי_boot.img", codeHas: [{ re: "\\+", msg: "השתמש ב-+ כדי להדביק." }], hint: 'print("גיבוי_" + ... + ...)', solution: 'print("גיבוי_" + "boot" + ".img")' }
      ],
      summary: "<ul><li>str = טקסט, int = מספר שלם, float = עשרוני, bool = True/False.</li><li><span class='c'>+</span> עם מספרים מחבר, עם טקסטים מדביק, ועם ערבוב נותן שגיאה.</li><li>מה שמגיע מבחוץ (adb, קובץ, מקלדת) הוא טקסט. ממירים עם <span class='c'>int()</span> ו-<span class='c'>str()</span>.</li></ul>"
    },
    {
      id: "1.3", title: "משתנים: פתק עם שם",
      goal: "להבין מה זה משתנה, איך יוצרים, קוראים ומשנים אותו, ולמה צריך אותו בכלל.",
      pre: [
        { t: "predict", code: "x = 5\nx = x + 1\nprint(x)", answer: "6", why: "" },
        { t: "mc", q: "אחרי השורות <span class='c'>a = \"boot\"</span> ו-<span class='c'>a = \"super\"</span>, מה יש ב-a?", opts: ["\"boot\"", "\"super\"", "גם וגם", "שגיאה"], a: 1, why: "" }
      ],
      steps: [
        { t: "text", h: "משתנה הוא פתק, לא מכשיר", html: "<p>חשבת שמשתנה זה \"כמו מכשיר שבונים ונותנים לו שם\". זה לא ככה. <b>משתנה הוא פתק עם כותרת</b>. על הכותרת כתוב שם (למשל <span class='c'>part</span>), ובפתק כתוב ערך (למשל <span class='c'>\"boot\"</span>).</p><p>משתנה לא עושה כלום. הוא רק <b>זוכר</b>. אפשר לקרוא ממנו, ואפשר למחוק את מה שבו ולכתוב משהו אחר.</p>" },
        { t: "code", code: 'part = "boot"\nprint(part)\nprint("מגבה את " + part)', explain: { part: "שם הפתק. אנחנו בחרנו את השם הזה. אפשר היה גם x או my_partition." }, after: "<p>שורה 1: יוצרים פתק בשם <span class='c'>part</span> וכותבים בו <span class='c'>\"boot\"</span>.<br>שורה 2: <span class='c'>part</span> בלי מרכאות = <b>\"תסתכל מה כתוב בפתק part\"</b>. מודפס boot.<br>שורה 3: מדביקים טקסט ואת התוכן של הפתק.</p>" },
        { t: "mc", q: "מה ההבדל בין <span class='c'>print(part)</span> לבין <span class='c'>print(\"part\")</span>?", opts: ["אין הבדל", "בלי מרכאות: מדפיס את מה שכתוב בפתק (boot). עם מרכאות: מדפיס את המילה part עצמה", "עם מרכאות זו שגיאה", "בלי מרכאות זו שגיאה"], a: 1, why: "זה העיקרון הכי חשוב בשיעור: <b>בלי מרכאות = שם של פתק. עם מרכאות = טקסט</b>." },
        { t: "text", h: "קוראים את השורה מימין לשמאל", html: "<p>כשרואים <span class='c'>=</span>, פייתון עושה שני דברים, <b>בסדר הזה</b>:</p><ol><li>מחשב את כל מה שמימין ל-<span class='c'>=</span>.</li><li>כותב את התוצאה בפתק שמשמאל. אם יש בו כבר משהו, זה נמחק ומוחלף.</li></ol><p>ולכן <span class='c'>x = x + 1</span>, שנראה כמו משוואה בלתי אפשרית, הוא בעצם: \"תסתכל מה יש ב-x, תוסיף 1, ותכתוב את התוצאה בחזרה ב-x\". זו בדיוק השאלה ששאלת במבחן: הוא <b>עורך את הקיים</b>, לא בונה חדש.</p>" },
        { t: "code", code: "count = 0\nprint(count)\ncount = count + 1\nprint(count)\ncount = count + 1\nprint(count)", explain: { count: "פתק שסופר. בתחילה 0." } },
        { t: "predict", code: 'name = "Nokia"\nname = "Samsung"\nprint(name)', answer: "Samsung", why: "הכתיבה השנייה מחקה את Nokia וכתבה Samsung. פתק מחזיק ערך אחד בכל רגע." },
        { t: "predict", code: "size = 1024\ntotal = size * 4\nprint(total)", answer: "4096", why: "קודם מחשבים size * 4 = 4096, ואז כותבים את התוצאה בפתק חדש בשם total." },
        { t: "text", h: "למה צריך את זה בכלל?", html: "<p>כי <b>התוכנה לא יודעת מראש מה יהיה בפתק</b>. דוגמה: בכלי אמיתי, הדגם מגיע מהמכשיר (adb) בזמן ההרצה. התוכנה כותבת אותו בפתק, ומשם כל שאר הקוד קורא אותו:</p>" },
        { t: "code", code: 'model = input("איזה דגם מחובר? ")\nfilename = model + "_boot.img"\nprint("שומר גיבוי בשם: " + filename)\nprint("שומר גם: " + model + "_vbmeta.img")', stdin: "Nokia_215", after: "<p>נסה לשנות את הקלט לדגם אחר ולהריץ שוב. <b>אותו קוד</b> עובד לכל דגם, כי הדגם נשמר בפתק.</p>" },
        { t: "text", h: "חוקים לשמות", html: "<ul><li>אותיות באנגלית, ספרות וקו תחתון <span class='c'>_</span>. לא מתחילים בספרה. בלי רווחים.</li><li>אותיות גדולות וקטנות נחשבות שונות: <span class='c'>Model</span> ו-<span class='c'>model</span> הם שני פתקים שונים.</li><li>נהוג לכתוב שמות באותיות קטנות עם קו תחתון: <span class='c'>backup_dir</span>.</li><li>שם שכולו אותיות גדולות (<span class='c'>MDM_RECEIVER</span>) הוא מוסכמה שאומרת: \"קבוע, לא משנים אותו\". זה מה שראית בקוד של ג'מיני.</li></ul>" },
        { t: "mc", q: "בקוד יש <span class='c'>Part = \"boot\"</span> ואחר כך <span class='c'>print(part)</span>. מה יקרה?", opts: ["יודפס boot", "שגיאה NameError, כי part (באות קטנה) לא קיים", "יודפס part", "יודפס Part"], a: 1, why: "פייתון רגיש לאותיות גדולות וקטנות. זו טעות נפוצה מאוד." },
        { t: "write", q: "צור פתק בשם <span class='c'>part</span> עם הערך <span class='c'>\"vbmeta\"</span>. בשורה הבאה הדפס את <span class='c'>vbmeta.img</span> בעזרת הפתק (לא לכתוב vbmeta שוב!).", start: "", expect: "vbmeta.img", codeHas: [{ re: "part\\s*=", msg: "צריך ליצור פתק בשם part." }, { re: "print\\(\\s*part\\s*\\+", msg: "בתוך print, השתמש בפתק part והדבק לו \".img\"." }], hint: 'part = "vbmeta"\nואז print(part + ...)', solution: 'part = "vbmeta"\nprint(part + ".img")' }
      ],
      summary: "<ul><li>משתנה = פתק עם שם שזוכר ערך אחד.</li><li><span class='c'>=</span> קודם מחשב את הצד הימני, ואז כותב בפתק שמשמאל.</li><li>בלי מרכאות = שם של פתק. עם מרכאות = טקסט.</li><li>משתמשים בפתקים כי הערכים מגיעים בזמן ההרצה.</li></ul>"
    },
    {
      id: "1.4", title: "טקסט עם חורים (f-string) ופעולות על טקסט",
      goal: "לבנות טקסטים בקלות עם f-string, ולהכיר פעולות כמו strip, replace ו-split.",
      pre: [
        { t: "predict", code: 'p = "boot"\nprint(f"מגבה {p}")', answer: "מגבה boot", why: "" },
        { t: "predict", code: 'print("  device\\n".strip())', answer: "device", why: "" }
      ],
      steps: [
        { t: "text", h: "f-string: טקסט עם חורים", html: "<p>להדביק עם <span class='c'>+</span> מתיש, ואם יש מספר צריך גם <span class='c'>str()</span>. לכן יש דרך נוחה יותר: <b>f-string</b>. שמים את האות <span class='c'>f</span> לפני המרכאות, ובתוך הטקסט כותבים שמות של פתקים בתוך <span class='c'>{ }</span>. כל <span class='c'>{...}</span> מוחלף במה שכתוב בפתק.</p>" },
        { t: "code", code: 'model = "Nokia 215"\nsize = 4096\nprint(f"מכשיר: {model}, גודל: {size}")\nprint(f"קובץ: {model}_boot.img")', after: "<p>שים לב: עם f-string לא צריך <span class='c'>str()</span> למספרים. פייתון ממיר לבד.</p>" },
        { t: "mc", q: "מה יודפס בלי ה-f: <span class='c'>print(\"מכשיר: {model}\")</span>?", opts: ["מכשיר: Nokia 215", "מכשיר: {model}", "שגיאה", "מכשיר:"], a: 1, why: "בלי f, הסוגריים המסולסלים הם סתם תווים בטקסט. ה-f הוא מה שהופך אותם ל\"חורים\"." },
        { t: "text", h: "פעולות של טקסט", html: "<p>לטקסט יש \"פעולות\" מובנות. כותבים אותן עם <b>נקודה</b> אחרי הטקסט (הנקודה = \"של\"):</p><table class='t'><tr><th>פעולה</th><th>מה עושה</th><th>דוגמה</th></tr><tr><td class='c'>.strip()</td><td>מוריד רווחים וירידות שורה מהקצוות</td><td class='c'>\" device\\n\".strip() → \"device\"</td></tr><tr><td class='c'>.replace(a, b)</td><td>מחליף</td><td class='c'>\"boot.img\".replace(\".img\", \".bak\")</td></tr><tr><td class='c'>.split()</td><td>חותך לרשימה</td><td class='c'>\"a b\".split() → [\"a\", \"b\"]</td></tr><tr><td class='c'>.upper()</td><td>אותיות גדולות</td><td class='c'>\"boot\".upper() → \"BOOT\"</td></tr><tr><td class='c'>.endswith(x)</td><td>האם נגמר ב-x?</td><td class='c'>\"a.img\".endswith(\".img\") → True</td></tr></table>" },
        { t: "text", h: "למה strip כל כך חשוב", html: "<p>תוכנות כמו adb מחזירות תשובה עם <b>ירידת שורה בסוף</b> (בוינדוס זה התווים <span class='c'>\\r\\n</span>, תווים בלתי נראים). אם תבדוק <span class='c'>answer == \"device\"</span> בלי strip, תקבל False, כי בעצם כתוב שם <span class='c'>\"device\\r\\n\"</span>. זה באג קלאסי. זו הסיבה שבקוד של ג'מיני היה <span class='c'>.strip()</span>.</p>" },
        { t: "code", code: 'answer = "device\\r\\n"\nprint(answer == "device")\nprint(answer.strip() == "device")\nprint(len(answer), len(answer.strip()))', explain: { answer: "פתק שמדמה תשובה שחזרה מ-adb, עם ירידת שורה בסוף" }, after: "<p><span class='c'>\\n</span> ו-<span class='c'>\\r</span> הם דרך לכתוב בתוך טקסט תווים בלתי נראים (ירידת שורה). <span class='c'>len</span> מראה שבלי strip יש 8 תווים, ואחריו 6.</p>" },
        { t: "predict", code: 'name = "boot.img"\nprint(name.replace(".img", "_backup.img"))', answer: "boot_backup.img" },
        { t: "predict", code: 'line = "ro.product.model=Nokia215"\nparts = line.split("=")\nprint(parts[1])', answer: "Nokia215", why: "split(\"=\") חותך בכל מקום שיש =, ונותן רשימה <span class='c'>[\"ro.product.model\", \"Nokia215\"]</span>. ‏<span class='c'>[1]</span> = הפריט השני (מתחילים לספור מ-0!). ככה קוראים שורה מ-build.prop. על רשימות נלמד בשיעור 1.6." },
        { t: "write", q: "יש פתק <span class='c'>model = \"A13\"</span> ופתק <span class='c'>part = \"boot\"</span>. הדפס בעזרת f-string בדיוק: <span class='c'>A13_boot.img</span>", start: 'model = "A13"\npart = "boot"\n', expect: "A13_boot.img", codeHas: [{ re: "f[\"']", msg: "השתמש ב-f-string (f לפני המרכאות)." }], hint: 'print(f"{model}_{part}.img")', solution: 'model = "A13"\npart = "boot"\nprint(f"{model}_{part}.img")' }
      ],
      summary: "<ul><li><span class='c'>f\"...{x}...\"</span> = טקסט עם חורים שמתמלאים מהפתקים.</li><li><span class='c'>.strip()</span> חובה על פלט שמגיע מבחוץ.</li><li><span class='c'>.split()</span> חותך טקסט לחלקים, ו-<span class='c'>.replace()</span> מחליף.</li></ul>"
    },
    {
      id: "1.5", title: "תנאים: if, elif ו-else",
      goal: "לגרום לקוד להחליט, ולהבין מה זה הזחה (רווחים בתחילת שורה) ולמה היא קריטית.",
      pre: [
        { t: "predict", code: 'b = 15\nif b < 20:\n    print("חלשה")\nelse:\n    print("תקינה")', answer: "חלשה", why: "" },
        { t: "mc", q: "למה השורות אחרי <span class='c'>if ...:</span> מוזזות פנימה?", opts: ["רק בשביל היופי", "ההזחה אומרת לפייתון אילו שורות שייכות לתנאי. בלי הזחה זו שגיאה", "כדי שהקוד ירוץ מהר יותר", "אין לזה משמעות"], a: 1, why: "" }
      ],
      steps: [
        { t: "text", h: "קוד שמחליט", html: "<p>עד עכשיו כל שורה רצה תמיד. עם <span class='c'>if</span> (אִיף = \"אם\") אפשר להגיד: <b>הרץ את השורות האלה רק אם משהו נכון</b>.</p>" },
        { t: "code", code: 'battery = 15\nif battery < 20:\n    print("סוללה חלשה! לא צורבים.")\n    print("חבר למטען.")\nprint("סוף הבדיקה")', explain: { battery: "פתק עם אחוז הסוללה" } },
        { t: "text", h: "שלושת החלקים של if", html: "<ol><li><span class='c'>if</span>, ואחריו <b>שאלה</b> שהתשובה עליה True או False (<span class='c'>battery < 20</span>).</li><li><b>נקודתיים</b> <span class='c'>:</span> בסוף השורה, שאומרות \"מכאן מתחיל גוש\".</li><li><b>הזחה</b>: השורות ששייכות לתנאי מוזזות פנימה ב-4 רווחים. ככה פייתון יודע מה בתוך התנאי. השורה <span class='c'>print(\"סוף הבדיקה\")</span> לא מוזזת, ולכן היא <b>מחוץ</b> לתנאי ורצה תמיד.</li></ol><p>✎ נסה בקוד למעלה: לחץ \"שנה את הקוד\", כתוב battery = 50, והרץ. מה השתנה?</p>" },
        { t: "predict", code: 'battery = 80\nif battery < 20:\n    print("חלשה")\nprint("בודק מכשיר")', answer: "בודק מכשיר", why: "80 לא קטן מ-20, ולכן הגוש המוזז דולג. השורה האחרונה לא מוזזת, ולכן רצה בכל מקרה." },
        { t: "text", h: "else ו-elif", html: "<p><span class='c'>else</span> (אֶלְס = \"אחרת\"): מה לעשות אם התנאי <b>לא</b> נכון.<br><span class='c'>elif</span> (קיצור של else if = \"ואם לא, אז אם...\"): בדיקה נוספת.</p><p>פייתון בודק מלמעלה למטה, ומריץ <b>רק את הגוש הראשון</b> שהתנאי שלו נכון.</p>" },
        { t: "code", code: 'state = "fastboot"\nif state == "device":\n    print("מכשיר במצב רגיל (adb)")\nelif state == "fastboot":\n    print("מכשיר במצב fastboot")\nelse:\n    print("לא זוהה מכשיר")', explain: { state: "פתק עם מצב המכשיר" } },
        { t: "text", h: "סימני השוואה ושילוב תנאים", html: "<table class='t'><tr><td class='c'>==</td><td>שווה?</td><td class='c'>!=</td><td>שונה?</td></tr><tr><td class='c'>&lt;</td><td>קטן?</td><td class='c'>&gt;</td><td>גדול?</td></tr><tr><td class='c'>&lt;=</td><td>קטן או שווה?</td><td class='c'>&gt;=</td><td>גדול או שווה?</td></tr><tr><td class='c'>in</td><td>נמצא בתוך?</td><td class='c'>not in</td><td>לא נמצא בתוך?</td></tr></table><p><span class='c'>and</span> = \"וגם\" (שניהם חייבים להיות נכונים). <span class='c'>or</span> = \"או\" (מספיק אחד). <span class='c'>not</span> = הופך.</p>" },
        { t: "predict", code: 'code = 0\nout = "Success"\nif code == 0 and "Success" in out:\n    print("עבר")\nelse:\n    print("נכשל")', answer: "עבר", why: "גם code == 0 נכון וגם \"Success\" נמצא בתוך out. זה בדיוק השלב השלישי בקוד ה-MDM של ג'מיני." },
        { t: "mc", q: "בקוד צריבה כתוב <span class='c'>if code != 0 or \"device\" not in out:</span> ומתחת <span class='c'>sys.exit(1)</span>. מתי התוכנית תעצור?", opts: ["רק אם שני הדברים קורים", "אם הפקודה נכשלה (קוד לא 0), או אם המילה device לא הופיעה. מספיק אחד מהם", "אף פעם", "תמיד"], a: 1, why: "<span class='c'>or</span> = מספיק שאחד נכון. זו בדיקת בטיחות: אם יש ספק שהמכשיר מחובר, עוצרים." },
        { t: "code", h: "שגיאה נפוצה: שכחת הזחה או נקודתיים", html: "<p>הרץ ותראה מה קורה כששוכחים את ההזחה:</p>", code: 'battery = 10\nif battery < 20:\nprint("חלשה")' },
        { t: "write", q: "יש פתק <span class='c'>size</span>. כתוב תנאי: אם size גדול מ-1000, הדפס <span class='c'>גדול</span>. אחרת, הדפס <span class='c'>קטן</span>.", start: "size = 4096\n", expect: "גדול", codeHas: [{ re: "if\\s+size\\s*>", msg: "צריך תנאי if size > ..." }, { re: "else\\s*:", msg: "צריך else:" }], hint: 'if size > 1000:\n    print("גדול")\nelse:\n    ...', solution: 'size = 4096\nif size > 1000:\n    print("גדול")\nelse:\n    print("קטן")' }
      ],
      summary: "<ul><li><span class='c'>if שאלה:</span> ואחריו גוש מוזז שרץ רק אם התשובה True.</li><li><span class='c'>elif</span> = בדיקה נוספת, <span class='c'>else</span> = כל השאר.</li><li>הזחה (4 רווחים) קובעת מה בתוך התנאי. נקודתיים בסוף שורת ה-if.</li><li>and = וגם, or = או, not = הופך.</li></ul>"
    },
    {
      id: "1.6", title: "רשימות: הרבה ערכים בפתק אחד",
      goal: "ליצור רשימה, לשלוף ממנה לפי מספר מקום (שמתחיל מ-0!), להוסיף ולספור.",
      pre: [
        { t: "predict", code: 'p = ["boot", "vbmeta", "super"]\nprint(p[1])', answer: "vbmeta", why: "" },
        { t: "predict", code: 'cmd = ["adb"] + ["reboot"]\nprint(cmd)', answer: "['adb', 'reboot']", alt: ['["adb", "reboot"]'], why: "" }
      ],
      steps: [
        { t: "text", h: "רשימה = שורה של תאים", html: "<p>לפעמים צריך לזכור הרבה ערכים ביחד, למשל את כל המחיצות לגיבוי. בשביל זה יש <b>רשימה</b> (list). כותבים אותה עם <b>סוגריים מרובעים</b> <span class='c'>[ ]</span>, ופסיקים בין הפריטים:</p>" },
        { t: "code", code: 'parts = ["boot", "vbmeta", "super", "lk"]\nprint(parts)\nprint(len(parts))', explain: { parts: "פתק אחד שמחזיק רשימה של 4 טקסטים" }, after: "<p><span class='c'>len</span> = כמה פריטים יש ברשימה.</p>" },
        { t: "text", h: "שליפה לפי מקום: מתחילים מ-0!", html: "<p>לכל פריט יש <b>מספר מקום</b> (index). הכלל המבלבל: <b>מתחילים לספור מ-0</b>.</p><table class='t'><tr><th>מקום</th><td class='c'>0</td><td class='c'>1</td><td class='c'>2</td><td class='c'>3</td></tr><tr><th>פריט</th><td>boot</td><td>vbmeta</td><td>super</td><td>lk</td></tr></table><p>כדי לשלוף, כותבים את שם הרשימה ואחריו סוגריים מרובעים עם המספר: <span class='c'>parts[0]</span> = \"boot\". מספרים שליליים סופרים מהסוף: <span class='c'>parts[-1]</span> = הפריט האחרון.</p>" },
        { t: "code", code: 'parts = ["boot", "vbmeta", "super", "lk"]\nprint(parts[0])\nprint(parts[2])\nprint(parts[-1])' },
        { t: "predict", code: 'devs = ["A13", "Nokia215", "S22"]\nprint(devs[1])', answer: "Nokia215", why: "מקום 1 = הפריט <b>השני</b>, כי מתחילים מ-0." },
        { t: "mc", q: "מה יקרה עם <span class='c'>parts[4]</span>, כשיש ברשימה 4 פריטים?", opts: ["יחזור lk", "שגיאה IndexError: אין מקום 4. המקומות הם 0 עד 3", "יחזור None", "יחזור boot"], a: 1, why: "4 פריטים = מקומות 0, 1, 2, 3. זו שגיאה מאוד נפוצה, ויש לה שם: IndexError." },
        { t: "text", h: "שינוי רשימה", html: "<ul><li><span class='c'>parts.append(\"dtbo\")</span>: מוסיף פריט לסוף (אַפֶּנְד = \"הוסף בסוף\").</li><li><span class='c'>parts[0] = \"recovery\"</span>: מחליף את הפריט במקום 0.</li><li><span class='c'>\"boot\" in parts</span>: האם boot נמצא ברשימה? (True או False)</li><li><span class='c'>רשימה + רשימה</span>: מצמיד את השנייה לסוף הראשונה.</li></ul>" },
        { t: "code", code: 'parts = ["boot"]\nparts.append("vbmeta")\nparts.append("super")\nprint(parts)\nprint("super" in parts)\nprint("userdata" in parts)' },
        { t: "text", h: "ועכשיו אפשר להבין את השאלה מג'מיני", html: "<p>שאלת למה בקוד היה <span class='c'>[\"adb\"] + command_list</span>, ולמה מחלקים לשתי רשימות. ככה זה עובד:</p><p>פקודה בטרמינל היא שורה אחת, אבל כשמריצים אותה מתוך פייתון מוסרים אותה <b>כרשימה של מילים</b>, כל מילה בתא נפרד: <span class='c'>[\"adb\", \"reboot\", \"bootloader\"]</span>. ככה אין בלבול עם רווחים.</p><p>הפונקציה של ג'מיני תמיד מתחילה ב-<span class='c'>\"adb\"</span>, ולכן היא <b>מצמידה</b> את <span class='c'>[\"adb\"]</span> לתחילת מה שמסרו לה. במקום לכתוב adb בכל פעם, כותבים רק את ההמשך. <span class='c'>+</span> לבדו לא מריץ כלום, הוא רק בונה רשימה חדשה. ההרצה עצמה קורית בשורה אחרת (subprocess).</p>" },
        { t: "predict", code: 'base = ["fastboot", "flash"]\ncmd = base + ["boot", "boot.img"]\nprint(len(cmd))\nprint(cmd[2])', answer: "4\nboot", why: "ההצמדה יצרה רשימה של 4 פריטים: fastboot, flash, boot, boot.img. ובמקום 2 נמצא boot." },
        { t: "write", q: "צור רשימה בשם <span class='c'>parts</span> עם <span class='c'>\"boot\"</span> ו-<span class='c'>\"lk\"</span>. הוסף לה <span class='c'>\"vbmeta\"</span> עם append, ואז הדפס את מספר הפריטים (צריך לצאת 3).", start: "", expect: "3", codeHas: [{ re: "\\.append\\(", msg: "השתמש ב-append." }, { re: "len\\(", msg: "השתמש ב-len כדי לספור." }], hint: 'parts = ["boot", "lk"]\nparts.append(...)\nprint(len(parts))', solution: 'parts = ["boot", "lk"]\nparts.append("vbmeta")\nprint(len(parts))' }
      ],
      summary: "<ul><li>רשימה: <span class='c'>[א, ב, ג]</span>.</li><li>שליפה: <span class='c'>list[0]</span> הוא הראשון, <span class='c'>list[-1]</span> הוא האחרון.</li><li><span class='c'>append</span> מוסיף, <span class='c'>len</span> סופר, <span class='c'>in</span> בודק.</li><li>פקודות מריצים מקוד כרשימה של מילים.</li></ul>"
    },
    {
      id: "1.7", title: "לולאות: לחזור על פעולה",
      goal: "להשתמש ב-for כדי לעבור על כל פריט ברשימה, ולהכיר את range ו-while.",
      pre: [
        { t: "predict", code: 'for p in ["boot", "lk"]:\n    print("מגבה " + p)', answer: "מגבה boot\nמגבה lk", why: "" },
        { t: "predict", code: "for i in range(3):\n    print(i)", answer: "0\n1\n2", why: "" }
      ],
      steps: [
        { t: "text", h: "for: עבור כל אחד", html: "<p>יש לך רשימה של 10 מחיצות ואתה רוצה לגבות כל אחת. לא כותבים 10 שורות. כותבים <b>לולאה</b> (loop): \"עבור כל פריט ברשימה, תעשה את זה\".</p>" },
        { t: "code", code: 'parts = ["boot", "vbmeta", "super"]\nfor p in parts:\n    print("מגבה " + p)\nprint("סיימתי")', explain: { p: "פתק זמני. בכל סיבוב של הלולאה הוא מקבל את הפריט הבא ברשימה. אנחנו בחרנו את השם p (קיצור של partition)." } },
        { t: "text", h: "איך לקרוא את זה", html: "<p><span class='c'>for p in parts:</span> קוראים כך: \"<b>עבור</b> (for) כל פריט <b>בתוך</b> (in) parts, תקרא לו p, ותריץ את הגוש המוזז\".</p><p>מה קורה בפועל:</p><ol><li>סיבוב 1: p = \"boot\". רץ <span class='c'>print</span> ומדפיס \"מגבה boot\".</li><li>סיבוב 2: p = \"vbmeta\". מודפס \"מגבה vbmeta\".</li><li>סיבוב 3: p = \"super\". מודפס \"מגבה super\".</li><li>הרשימה נגמרה, אז ממשיכים לשורה הלא מוזזת: \"סיימתי\".</li></ol><p>זו בדיוק השאלה ב9 מהמבחן. עכשיו אתה יכול לענות עליה.</p>" },
        { t: "predict", code: 'for d in ["A13", "S22"]:\n    print(f"{d}_boot.img")', answer: "A13_boot.img\nS22_boot.img" },
        { t: "text", h: "range: לולאה של מספרים", html: "<p><span class='c'>range(5)</span> מייצר את המספרים 0, 1, 2, 3, 4. מתחיל מ-0, ו<b>לא כולל</b> את 5. משתמשים בזה כשרוצים לחזור על משהו מספר פעמים.</p>" },
        { t: "code", code: 'for i in range(3):\n    print(f"ניסיון חיבור מספר {i + 1}")' },
        { t: "text", h: "while: כל עוד", html: "<p><span class='c'>while</span> (וַוייל = \"כל עוד\") חוזר שוב ושוב <b>כל עוד התנאי נכון</b>. שימושי למשל ל\"חכה עד שהמכשיר יתחבר\". זהירות: אם התנאי תמיד נכון, הלולאה לא נגמרת לעולם. (בתוכנה הזו, קוד שרץ יותר מ-30 שניות נעצר אוטומטית.)</p>" },
        { t: "code", code: 'tries = 0\nwhile tries < 3:\n    tries = tries + 1\n    print(f"מחכה למכשיר... ({tries})")\nprint("מוותר")', explain: { tries: "פתק שסופר ניסיונות" } },
        { t: "mc", q: "מה הבעיה בקוד הזה?<br><span class='c'>x = 0</span><br><span class='c'>while x < 5:</span><br><span class='c'>&nbsp;&nbsp;&nbsp;&nbsp;print(x)</span>", opts: ["אין בעיה", "x אף פעם לא משתנה, ולכן התנאי תמיד נכון והלולאה לא תיגמר", "חסרות נקודתיים", "print לא עובד בלולאה"], a: 1, why: "חסר <span class='c'>x = x + 1</span> בתוך הלולאה. זו \"לולאה אינסופית\", באג קלאסי." },
        { t: "text", h: "לולאה + תנאי = כוח", html: "<p>אפשר לשים if בתוך for. שים לב להזחה הכפולה: הגוש של ה-if מוזז פעם נוספת.</p>" },
        { t: "code", code: 'files = ["boot.img", "notes.txt", "vbmeta.img", "log.txt"]\nfor f in files:\n    if f.endswith(".img"):\n        print("קובץ מחיצה: " + f)' },
        { t: "write", q: "יש רשימה <span class='c'>parts</span>. כתוב לולאה שמדפיסה לכל מחיצה שורה בצורה: <span class='c'>fastboot flash boot boot.img</span> (שם המחיצה, ואז שם המחיצה עם ‎.img).", start: 'parts = ["boot", "vbmeta"]\n', expect: "fastboot flash boot boot.img\nfastboot flash vbmeta vbmeta.img", codeHas: [{ re: "for\\s+\\w+\\s+in\\s+parts", msg: "צריך לולאת for על parts." }], hint: 'for p in parts:\n    print(f"fastboot flash {p} {p}.img")', solution: 'parts = ["boot", "vbmeta"]\nfor p in parts:\n    print(f"fastboot flash {p} {p}.img")' }
      ],
      summary: "<ul><li><span class='c'>for x in רשימה:</span> מריץ את הגוש פעם אחת לכל פריט.</li><li><span class='c'>range(n)</span> = המספרים 0 עד n-1.</li><li><span class='c'>while תנאי:</span> חוזר כל עוד התנאי נכון. לא לשכוח לשנות משהו בתוך הלולאה!</li></ul>"
    },
    {
      id: "1.8", title: "פונקציות: מכונות עם שם",
      goal: "להבין def, פרמטרים, return, ואת ההבדל בין return לבין print.",
      pre: [
        { t: "predict", code: 'def img(p):\n    return p + ".img"\n\nprint(img("boot"))', answer: "boot.img", why: "" },
        { t: "mc", q: "מה ההבדל בין return לבין print בתוך פונקציה?", opts: ["אין הבדל", "print רק מציג על המסך. return מוסר את הערך החוצה, למי שהפעיל את הפונקציה, כדי שיוכל לשמור או להשתמש בו", "return מדפיס בצבע", "print עוצר את הפונקציה"], a: 1, why: "" }
      ],
      steps: [
        { t: "text", h: "פונקציה = מכונה", html: "<p>כבר הכרת פונקציות מוכנות: <span class='c'>print</span>, <span class='c'>len</span>, <span class='c'>input</span>. כל אחת היא \"מכונה\": מכניסים לה משהו בסוגריים, והיא עושה פעולה או מחזירה תשובה.</p><p>עם <span class='c'>def</span> (קיצור של define = הגדר) בונים <b>מכונה משלך</b>. זה מה ש-<span class='c'>run_adb</span> היה בקוד של ג'מיני.</p>" },
        { t: "code", code: 'def backup_name(part):\n    return part + "_backup.img"\n\nprint(backup_name("boot"))\nprint(backup_name("vbmeta"))\nx = backup_name("lk")\nprint("נשמר בפתק: " + x)', explain: { backup_name: "השם שבחרנו למכונה", part: "<b>פרמטר</b>: פתק שנוצר בתוך המכונה, ומקבל את מה שמסרו לה בסוגריים. בפעם הראשונה הוא \"boot\", בשנייה \"vbmeta\"." } },
        { t: "text", h: "איך לקרוא את זה", html: "<ol><li><span class='c'>def backup_name(part):</span> = \"אני מגדיר מכונה בשם backup_name, שמקבלת דבר אחד, ובתוכה נקרא לו part\".</li><li>הגוש המוזז הוא <b>מה שהמכונה עושה</b>.</li><li><span class='c'>return</span> (\"החזר\") = המכונה מוסרת את התשובה החוצה ומסיימת.</li><li><b>חשוב:</b> ההגדרה עצמה (שורות 1–2) <b>לא מריצה כלום</b>. זה כמו לבנות מכונה ולהשאיר אותה כבויה. המכונה עובדת רק כשכותבים את השם שלה עם סוגריים: <span class='c'>backup_name(\"boot\")</span>.</li></ol>" },
        { t: "mc", q: "קובץ שכולו רק <span class='c'>def hello():</span> ומתחת <span class='c'>print(\"שלום\")</span> (מוזז). מה יופיע כשנריץ?", opts: ["שלום", "כלום! הגדרנו מכונה אבל אף פעם לא הפעלנו אותה", "שגיאה", "hello"], a: 1, why: "צריך להוסיף שורה <span class='c'>hello()</span> (לא מוזזת) כדי שזה ירוץ." },
        { t: "text", h: "return לעומת print", html: "<p><b>print</b> = מראה על המסך, וזהו. המידע לא נשמר בשום מקום.<br><b>return</b> = מוסר את הערך למי שקרא למכונה. אפשר לשמור אותו בפתק, להשוות אותו, או להעביר אותו הלאה.</p><p>דימוי: print = המכונה צועקת את התשובה בחדר. return = המכונה <b>נותנת לך פתק ביד</b> עם התשובה.</p>" },
        { t: "code", code: 'def shout(x):\n    print(x * 2)\n\ndef give(x):\n    return x * 2\n\na = shout(5)\nb = give(5)\nprint("a =", a)\nprint("b =", b)', after: "<p><span class='c'>shout</span> הדפיסה 10, אבל לא החזירה כלום, ולכן ב-a נכתב <span class='c'>None</span> (\"כלום\"). <span class='c'>give</span> לא הדפיסה, אבל החזירה 10 שנשמר ב-b.</p>" },
        { t: "text", h: "כמה פרמטרים, וכמה תשובות", html: "<p>מכונה יכולה לקבל כמה דברים (מפרידים בפסיק), וגם להחזיר כמה דברים ביחד. אז צריך לקלוט אותם בכמה פתקים. זה בדיוק מה ש-<span class='c'>run_adb</span> עשתה: החזירה 3 תשובות, ו-<span class='c'>stdout, stderr, code = run_adb(...)</span> קלט אותן ל-3 פתקים.</p>" },
        { t: "code", code: 'def check(code, out):\n    ok = code == 0 and "Success" in out\n    return ok, "בדיקה הסתיימה"\n\nresult, msg = check(0, "Success")\nprint(result)\nprint(msg)' },
        { t: "predict", code: 'def flash_cmd(part):\n    return ["fastboot", "flash", part, part + ".img"]\n\ncmd = flash_cmd("boot")\nprint(cmd[3])', answer: "boot.img", why: "המכונה החזירה רשימה של 4 פריטים, ובמקום 3 (הרביעי) נמצא \"boot.img\"." },
        { t: "write", q: "כתוב פונקציה בשם <span class='c'>img</span> שמקבלת שם של מחיצה ומחזירה (return) את השם עם <span class='c'>.img</span>. הקוד שמתחת כבר משתמש בה.", start: "def img(part):\n    \n\nprint(img(\"boot\"))\nprint(img(\"super\"))", expect: "boot.img\nsuper.img", codeHas: [{ re: "return", msg: "המכונה צריכה להחזיר עם return (לא להדפיס)." }], hint: "בשורה הריקה (מוזזת):  return part + \".img\"", solution: 'def img(part):\n    return part + ".img"\n\nprint(img("boot"))\nprint(img("super"))' }
      ],
      summary: "<ul><li><span class='c'>def שם(פרמטרים):</span> בונה מכונה. היא לא רצה עד שקוראים לה: <span class='c'>שם(...)</span>.</li><li>פרמטר = פתק בתוך המכונה שמקבל את מה שמסרו לה.</li><li><span class='c'>return</span> מוסר תשובה החוצה. <span class='c'>print</span> רק מציג.</li></ul>"
    },
    {
      id: "1.9", title: "מילונים: מפתח ← ערך",
      goal: "לשמור מידע בזוגות (כמו build.prop), לשלוף לפי שם ולעבור על כל הזוגות.",
      pre: [
        { t: "predict", code: 'info = {"model": "A13", "android": 12}\nprint(info["model"])', answer: "A13", why: "" },
        { t: "mc", q: "מה קורה ב-<span class='c'>info[\"cpu\"]</span>, אם אין מפתח כזה?", opts: ["מחזיר None", "שגיאה KeyError", "מחזיר \"\"", "יוצר מפתח חדש"], a: 1, why: "" }
      ],
      steps: [
        { t: "text", h: "כמו build.prop", html: "<p>אתה מכיר את build.prop: כל שורה היא <b>שם=ערך</b>, למשל <span class='c'>ro.product.model=A13</span>. בפייתון יש סוג בדיוק לזה: <b>מילון</b> (dict). כמו מילון אמיתי: מחפשים <b>מפתח</b> (מילה), ומקבלים <b>ערך</b> (פירוש).</p><p>כותבים עם <b>סוגריים מסולסלים</b> <span class='c'>{ }</span>, ובכל זוג נקודתיים בין המפתח לערך:</p>" },
        { t: "code", code: 'info = {\n    "model": "A13",\n    "brand": "samsung",\n    "android": 12\n}\nprint(info["model"])\nprint(info["android"] + 1)', explain: { info: "פתק שמחזיק מילון עם 3 זוגות" }, after: "<p>שולפים עם סוגריים מרובעים, אבל במקום מספר מקום כותבים את <b>שם המפתח</b>.</p>" },
        { t: "text", h: "הוספה, שינוי ובדיקה", html: "<ul><li><span class='c'>info[\"cpu\"] = \"MT6765\"</span>: מוסיף זוג חדש, או משנה ערך קיים.</li><li><span class='c'>\"cpu\" in info</span>: האם יש מפתח כזה?</li><li><span class='c'>info.get(\"x\", \"לא ידוע\")</span>: שולף, ואם אין מפתח כזה מחזיר \"לא ידוע\" במקום שגיאה.</li></ul>" },
        { t: "code", code: 'info = {"model": "A13"}\ninfo["cpu"] = "MT6765"\nprint(info)\nprint("cpu" in info)\nprint(info.get("ram", "לא ידוע"))' },
        { t: "text", h: "לעבור על כל הזוגות", html: "<p><span class='c'>.items()</span> נותן את כל הזוגות. בלולאה קולטים כל זוג לשני פתקים:</p>" },
        { t: "code", code: 'files = {"boot": "boot.img", "vbmeta": "vbmeta_disabled.img"}\nfor part, file in files.items():\n    print(f"fastboot flash {part} {file}")' },
        { t: "code", h: "דוגמה אמיתית: לקרוא build.prop למילון", html: "<p>כל מה שלמדת עד עכשיו ביחד: טקסט, split, strip, לולאה, תנאי ומילון. קרא לאט, ולחץ על מילים שלא ברורות.</p>", code: 'text = """ro.product.model=A13\nro.product.brand=samsung\n# הערה\nro.build.version.release=12"""\n\nprops = {}\nfor line in text.split("\\n"):\n    line = line.strip()\n    if line == "" or line.startswith("#"):\n        continue\n    key, value = line.split("=", 1)\n    props[key] = value\n\nprint(props["ro.product.model"])\nprint(len(props), "הגדרות")', explain: { text: "פתק עם טקסט של כמה שורות (שלוש מרכאות = טקסט שיכול להיות כמה שורות)", props: "מילון ריק בהתחלה. בכל סיבוב נוסיף לו זוג", line: "בכל סיבוב, שורה אחת מהטקסט", key: "החלק שלפני ה-=", value: "החלק שאחרי ה-=" } },
        { t: "predict", code: 'd = {"a": 1, "b": 2}\nd["a"] = 10\nprint(d["a"] + d["b"])', answer: "12" },
        { t: "write", q: "צור מילון בשם <span class='c'>dev</span> עם המפתח <span class='c'>\"model\"</span> והערך <span class='c'>\"Nokia215\"</span>, ואז הדפס את הערך בעזרת המפתח.", start: "", expect: "Nokia215", codeHas: [{ re: "\\{", msg: "צור מילון עם { }." }, { re: "dev\\[", msg: "שלוף עם dev[\"model\"]." }], hint: 'dev = {"model": "Nokia215"}\nprint(dev["model"])', solution: 'dev = {"model": "Nokia215"}\nprint(dev["model"])' }
      ],
      summary: "<ul><li>מילון: <span class='c'>{מפתח: ערך, ...}</span>.</li><li>שליפה: <span class='c'>d[\"key\"]</span>. בטוח יותר: <span class='c'>d.get(\"key\")</span>.</li><li><span class='c'>for k, v in d.items():</span> עובר על כל הזוגות.</li></ul>"
    },
    {
      id: "1.10", title: "import: ארגזי כלים מוכנים",
      goal: "להבין מה import עושה, ולהכיר כמה ארגזי כלים שתראה בכל קוד.",
      pre: [
        { t: "mc", q: "מה עושה <span class='c'>import os</span>?", opts: ["מתקין את מערכת ההפעלה", "טוען ארגז כלים מוכן בשם os, כדי שאפשר יהיה להשתמש בכלים שלו (os.something)", "מוחק קבצים", "מריץ פקודה"], a: 1, why: "" },
        { t: "mc", q: "ב-<span class='c'>time.sleep(2)</span>, מה הנקודה אומרת?", opts: ["סוף משפט", "\"של\": הכלי sleep של ארגז הכלים time", "מספר עשרוני", "שום דבר"], a: 1, why: "" }
      ],
      steps: [
        { t: "text", h: "לא ממציאים את הגלגל", html: "<p>פייתון מגיע עם מאות <b>ארגזי כלים</b> מוכנים (נקראים <b>מודולים</b>). כל ארגז מלא בפונקציות שמישהו כבר כתב. <span class='c'>import</span> (אִימְפּוֹרְט = \"ייבא\") פותח ארגז כדי שתוכל להשתמש בו.</p><p>אחרי ה-import, ניגשים לכלי עם <b>נקודה</b>: <span class='c'>ארגז.כלי</span>.</p>" },
        { t: "code", code: 'import time\nimport random\nimport os\n\nprint("מחכה שנייה...")\ntime.sleep(1)\nprint("מספר אקראי:", random.randint(1, 100))\nprint("התיקייה הנוכחית:", os.getcwd())' },
        { t: "text", h: "הארגזים שתראה הכי הרבה בכלים שלך", html: "<table class='t'><tr><th>ארגז</th><th>בשביל מה</th></tr><tr><td class='c'>os</td><td>קבצים, תיקיות, נתיבים (יחידה 3)</td></tr><tr><td class='c'>shutil</td><td>העתקה, העברה ומחיקה של קבצים ותיקיות</td></tr><tr><td class='c'>subprocess</td><td>הרצת תוכנות אחרות, כמו adb ו-fastboot (יחידה 4)</td></tr><tr><td class='c'>sys</td><td>שליטה בתוכנית עצמה (<span class='c'>sys.exit</span>)</td></tr><tr><td class='c'>time</td><td>המתנה ומדידת זמן</td></tr><tr><td class='c'>re</td><td>חיפוש תבניות בטקסט (regex)</td></tr><tr><td class='c'>struct</td><td>קריאת מספרים מתוך בייטים (למשל header של boot.img)</td></tr><tr><td class='c'>zipfile</td><td>פתיחת zip, ובפרט APK</td></tr></table>" },
        { t: "text", h: "צורות נוספות של import", html: "<ul><li><span class='c'>from os import path</span>: מתוך os תביא רק את path. אחר כך כותבים <span class='c'>path</span> בלי <span class='c'>os.</span> לפניו.</li><li><span class='c'>import subprocess as sp</span>: כינוי קצר. מעכשיו כותבים <span class='c'>sp.run</span>.</li></ul><p>יש גם ארגזים שלא מגיעים עם פייתון ומתקינים אותם (עם <span class='c'>pip</span>). למשל, mtkclient משתמש בארגז בשם <span class='c'>pyusb</span>. אם תראה שגיאה <span class='c'>ModuleNotFoundError</span>, זה אומר שחסר ארגז כזה.</p>" },
        { t: "code", code: 'import zipfile\nimport io\n\n# יוצרים APK מזויף קטן בזיכרון, רק כדי להראות שזה zip\nbuf = io.BytesIO()\nwith zipfile.ZipFile(buf, "w") as z:\n    z.writestr("AndroidManifest.xml", "...")\n    z.writestr("classes.dex", "...")\n    z.writestr("res/drawable/icon.png", "...")\n\nwith zipfile.ZipFile(buf) as z:\n    for name in z.namelist():\n        print(name)', explain: { zipfile: "ארגז כלים לקבצי zip (וגם APK, שהוא בעצם zip)", io: "ארגז כלים לקבצים \"מדומים\" בזיכרון", buf: "קובץ מדומה בזיכרון", namelist: { lit: "רשימת שמות", what: "מחזיר רשימה של כל הקבצים שבתוך ה-zip" }, writestr: { lit: "כתוב טקסט", what: "כותב קובץ לתוך ה-zip" }, ZipFile: "פותח קובץ zip" }, after: "<p>ביחידה 6 נפתח ככה APK אמיתי ונבין כל קובץ בו.</p>" },
        { t: "write", q: "ייבא את <span class='c'>random</span>, ובחר מחיצה אקראית מהרשימה עם <span class='c'>random.choice(parts)</span>. הדפס אותה. (כל הרצה עשויה לתת תוצאה אחרת.)", start: 'parts = ["boot", "vbmeta", "super"]\n', outHas: [{ re: "^(boot|vbmeta|super)\\s*$", msg: "צריך להדפיס אחת מהמחיצות." }], codeHas: [{ re: "import\\s+random", msg: "חסר import random." }, { re: "random\\.choice", msg: "השתמש ב-random.choice." }], hint: "import random בשורה הראשונה, ואז print(random.choice(parts))", solution: 'import random\nparts = ["boot", "vbmeta", "super"]\nprint(random.choice(parts))' }
      ],
      summary: "<ul><li><span class='c'>import X</span> פותח ארגז כלים, ו-<span class='c'>X.tool()</span> משתמש בכלי ממנו.</li><li>os, shutil, subprocess ו-sys הם הארגזים העיקריים לכלים שלך.</li><li><span class='c'>ModuleNotFoundError</span> = חסר ארגז שצריך להתקין.</li></ul>"
    },
    {
      id: "1.11", title: "קוראים קוד אמיתי: הסקריפט של ג'מיני",
      goal: "לקרוא לבד את כל סקריפט ה-MDM מהשיחה עם ג'מיני, ולהבין כל שורה.",
      steps: [
        { t: "text", h: "המבחן האמיתי", html: "<p>זה הקוד שג'מיני כתב לך, וחלקים ממנו לא הבנת. עכשיו יש לך את כל הכלים: import, פתקים, רשימות, פונקציה, return, תנאים, f-string. קרא אותו לאט. לחץ על כל מילה שלא ברורה. ואל תריץ אותו כאן: הוא מריץ adb באמת.</p>" },
        { t: "code", run: false, code: 'import subprocess\nimport sys\n\nMDM_RECEIVER = "com.example.mdm/.AdminReceiver"\n\ndef run_adb(command_list):\n    full_cmd = ["adb"] + command_list\n    result = subprocess.run(full_cmd, capture_output=True, text=True)\n    return result.stdout.strip(), result.stderr.strip(), result.returncode\n\nstdout, stderr, code = run_adb(["get-state"])\nif code != 0 or "device" not in stdout:\n    print("שגיאה: לא זוהה מכשיר")\n    sys.exit(1)\n\naccounts_out, _, _ = run_adb(["shell", "dumpsys", "account"])\nif "Account {" in accounts_out:\n    print("יש חשבונות במכשיר. הסר אותם קודם.")\n    sys.exit(1)\n\nout, err, code = run_adb(["shell", "dpm", "set-device-owner", MDM_RECEIVER])\nif code == 0 and "Success" in out:\n    print("הצלחה!")\nelse:\n    print(f"נכשל:\\n{out}\\n{err}")', explain: { MDM_RECEIVER: "פתק \"קבוע\" (אותיות גדולות = לא משנים) עם שם הרכיב של אפליקציית ה-MDM", run_adb: "מכונה שמריצה פקודת adb ומחזירה 3 תשובות", command_list: "פרמטר: רשימת המילים שאחרי adb", full_cmd: "פתק: הרשימה המלאה, adb ועוד ההמשך", result: "פתק שקולט את כל פרטי ההרצה (פלט, שגיאות, קוד יציאה)", capture_output: { lit: "לכוד פלט", what: "תשמור את מה שהפקודה הדפיסה, במקום שיופיע על המסך" }, text: { lit: "טקסט", what: "text=True: תחזיר את הפלט כטקסט ולא כבייטים" }, returncode: { lit: "קוד חזרה", what: "ה-exit code של הפקודה: 0 = הצלחה" }, stdout: "פתק: הפלט הרגיל שחזר", stderr: "פתק: הודעות השגיאה שחזרו", code: "פתק: קוד היציאה", accounts_out: "פתק: הפלט של dumpsys account", "_": { what: "<b>קו תחתון לבד</b> = \"פתק זבל\". הפונקציה מחזירה 3 דברים, ואנחנו צריכים רק את הראשון. את השאר זורקים לפתקים בשם _." }, out: "פתק: הפלט", err: "פתק: השגיאות", "exit": { what: "<span class='c'>sys.exit(1)</span> = עצור את כל התוכנית עכשיו, עם קוד יציאה 1 (שגיאה)" } } },
        { t: "mc", q: "שורה 11: <span class='c'>stdout, stderr, code = run_adb([\"get-state\"])</span>. מה קורה בה?", opts: ["מגדירים מכונה", "מפעילים את המכונה run_adb עם הרשימה [\"get-state\"], ושלוש התשובות שהיא מחזירה נכתבות בשלושה פתקים", "מדפיסים שלושה דברים", "מוחקים שלושה פתקים"], a: 1, why: "המכונה תריץ בפועל <span class='c'>adb get-state</span>." },
        { t: "mc", q: "שורה 7: <span class='c'>full_cmd = [\"adb\"] + command_list</span>. אם קראו למכונה עם <span class='c'>[\"shell\", \"dumpsys\", \"account\"]</span>, מה יהיה ב-full_cmd?", opts: ["[\"adb\"]", "[\"adb\", \"shell\", \"dumpsys\", \"account\"]", "\"adb shell dumpsys account\"", "שגיאה"], a: 1, why: "רשימה + רשימה = רשימה אחת מוצמדת. זה עונה על השאלה ששאלת את ג'מיני." },
        { t: "mc", q: "מה הסקריפט עושה אם יש חשבון גוגל במכשיר?", opts: ["מוחק את החשבון", "מדפיס הודעה ועוצר (sys.exit), לפני שמנסה לתת הרשאת MDM", "ממשיך כרגיל", "מאתחל את המכשיר"], a: 1, why: "זו בדיקת בטיחות: <span class='c'>dpm set-device-owner</span> ממילא ייכשל אם יש חשבונות, אז עדיף לעצור מראש עם הסבר ברור." },
        { t: "mc", q: "כתוב <span class='c'>accounts_out, _, _ = ...</span>. מה התפקיד של ה-<span class='c'>_</span>?", opts: ["שגיאת הקלדה", "פתקים \"לזריקה\": המכונה מחזירה 3 דברים, וצריך רק את הראשון", "מוחק את הפלט", "ממתין"], a: 1, why: "מוסכמה נפוצה מאוד. עכשיו תזהה אותה בכל קוד." },
        { t: "mc", q: "נניח שה-AI היה שוכח את ה-<span class='c'>.strip()</span> בשורה 9, ובודק <span class='c'>stdout == \"device\"</span> (עם == במקום in). מה היה קורה?", opts: ["כלום, זה אותו דבר", "הבדיקה הייתה נכשלת גם כשהמכשיר מחובר, כי הפלט האמיתי הוא \"device\\r\\n\"", "המכשיר היה נמחק", "שגיאה תחבירית"], a: 1, why: "זה באג שתוכל לזהות בעצמך עכשיו. ככה נראה \"לקרוא קוד של AI\"." }
      ],
      summary: "<p><b>קראת קוד אמיתי מההתחלה ועד הסוף.</b> זה בדיוק מה שהשתמשת בו עד היום בלי להבין. מעכשיו, כשה-AI כותב לך קוד, עבור עליו ככה: מה כל פתק מחזיק, מה כל מכונה מחזירה, ומה קורה אם משהו נכשל.</p>"
    }
  ]
});
