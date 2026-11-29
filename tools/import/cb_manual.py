# Exercises from the CodeBloom lessons that the automatic converter can't read (each lesson builds them differently).
# Text of the tasks is the course's; tests and solutions are written to match the course's own checks.
import json, os, re, subprocess, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cb")
import tempfile
SANDBOX = tempfile.mkdtemp(prefix="cb_run_")  # examples that write files (notes.txt) must not write into the repo


def W(tag, q, start, tests, solution, hint="", **kw):
    s = {"t": "write", "tag": tag, "q": q, "start": start, "tests": tests, "solution": solution, "hint": hint}
    s.update(kw)
    return s


def FREE(tag, q, start, solution, codeHas, hint="", **kw):
    s = {"t": "write", "tag": tag, "q": q, "start": start, "solution": solution, "hint": hint, "codeHas": codeHas}
    s.update(kw)
    return s


def P(tag, q, code, answer, why, alt=None, **kw):
    s = {"t": "predict", "tag": tag, "q": q, "code": code, "answer": answer, "why": why}
    if alt: s["alt"] = alt
    s.update(kw)
    return s


def MC(tag, q, opts, a, why, code=None):
    s = {"t": "mc", "q": ("<b>%s</b> · " % tag if tag else "") + q, "opts": opts, "a": a, "why": why}
    if code: s["code"] = code
    return s


def cond_tests(var, cases, line):
    return [{"setvar": "%s = %s" % (var, v), "label": "%s = %s" % (var, v), "expect": line if ok else ""} for v, ok in cases]


MANUAL = {
    "conditions": [
        W("תרגיל 1 · כתבו תנאי", "רכבת ההרים מתאימה מגובה 140 ס״מ ומעלה (140 כולל). כתבו את התנאי: החליפו את ___ והריצו. הבדיקה מנסה כמה גבהים.",
          'height = 150\nif ___:\n    print("אפשר לעלות!")\n',
          cond_tests("height", [(140, 1), (150, 1), (185, 1), (139, 0), (120, 0), (100, 0)], "אפשר לעלות!"),
          'height = 150\nif height >= 140:\n    print("אפשר לעלות!")\n', "החליפי את ___ בתנאי. שימי לב: גם 140 בדיוק צריך לעבור."),
        MC("תרגיל 2 · מה יודפס?", "בלי להריץ, מה תדפיס התוכנית?", ["A", "B", "A ו-B", "C"], 0, "7 גדול מ-5, אז נבחר A, ו-elif כבר לא נבדק.",
           'x = 7\nif x > 5:\n    print("A")\nelif x > 3:\n    print("B")\nelse:\n    print("C")'),
        W("תרגיל 3 · בין שני מספרים", "כתבו תנאי שנכון רק כש-num נמצא בין 10 ל-20, כולל שניהם. החליפו את ___ והריצו. הבדיקה מנסה כמה מספרים.",
          'num = 15\nif ___:\n    print("בטווח!")\n',
          cond_tests("num", [(10, 1), (15, 1), (20, 1), (9, 0), (21, 0), (0, 0), (100, 0)], "בטווח!"),
          'num = 15\nif 10 <= num <= 20:\n    print("בטווח!")\n', "אפשר num >= 10 and num <= 20, או 10 <= num <= 20."),
        W("תרגיל 4 · שומר הסיסמה", "כתבו תוכנית ששומרת סיסמה סודית במשתנה (השתמשו ב-python123), שואלת איזו סיסמה מקלידים, ומדפיסה <span class='c'>הדלת נפתחת</span> אם היא נכונה, ו-<span class='c'>הדלת נשארת נעולה</span> אם לא. בונוס: אם לא הקלידו כלום, הדפיסו <span class='c'>לא הקלדת כלום</span>.",
          "# כתבי כאן את התוכנית\n",
          [{"label": "סיסמה שגויה", "stdin": "לא-הסיסמה-123", "has": ["הדלת נשארת נעולה"], "hasnot": ["הדלת נפתחת"]},
           {"label": "הסיסמה הנכונה", "stdin": "python123", "has": ["הדלת נפתחת"]}],
          'secret = "python123"\nguess = input("סיסמה: ")\nif guess == "":\n    print("לא הקלדת כלום")\nelif guess == secret:\n    print("הדלת נפתחת")\nelse:\n    print("הדלת נשארת נעולה")\n'),
    ],
    "functions": [
        MC("חידה 1", "מה יודפס?", ["2", "3", "4"], 1, "f(1) מחזירה 2, ואז f(2) מחזירה 3.", "def f(x):\n    return x + 1\nprint(f(f(1)))"),
        MC("חידה 2", "מה יודפס?", ["8", "8 ואז None", "8 ואז 8"], 1, "f מדפיסה 8 אבל לא מחזירה כלום, ולכן y הוא None.", "def f(x):\n    print(x * 2)\ny = f(4)\nprint(y)"),
        MC("חידה 3", "מה יודפס?", ["9 8", "6 6", "9 6"], 0, "power(3) משתמשת בברירת המחדל 2: ‏3 בחזקת 2 = 9. ‏power(2, 3) = 8.", "def power(base, exp=2):\n    return base ** exp\nprint(power(3), power(2, 3))"),
        MC("חידה 4", "מה יודפס?", ["10", "5", "שגיאה"], 1, "x = 10 בתוך הפונקציה יוצר משתנה חדש שחי רק בתוכה. ה-x שבחוץ נשאר 5.", "x = 5\ndef change():\n    x = 10\nchange()\nprint(x)"),
        MC("חידה 5", "מה יודפס?", ["0", "2", "שגיאה"], 1, "מילון שמועבר לפונקציה הוא אותו מילון, ולכן השינוי נשאר. אחרי שתי קריאות: 2.", 'def add_point(player):\n    player["score"] += 1\np = {"score": 0}\nadd_point(p)\nadd_point(p)\nprint(p["score"])'),
        W("פאזל · ריבוע", "בנו פונקציה square שמחזירה את הריבוע של מספר, והדפיסו את הריבוע של 4.", "", [{"stdin": "", "expect": "16"}],
          "def square(n):\n    return n * n\n\nprint(square(4))\n"),
        W("אתגר 1 · זוגי או לא?", "כתבו פונקציה <span class='c'>is_even(n)</span> שמחזירה True אם המספר זוגי, ו-False אם לא.", "def is_even(n):\n    # כתבי כאן\n    pass\n",
          [{"call": "is_even(4)", "expect": "True"}, {"call": "is_even(7)", "expect": "False"}, {"call": "is_even(0)", "expect": "True"}, {"call": "is_even(-3)", "expect": "False"}],
          "def is_even(n):\n    return n % 2 == 0\n"),
        W("אתגר 2 · חנות עם הנחה", "כתבו <span class='c'>discount(price, percent=10)</span> שמחזירה את המחיר אחרי הנחה. אם לא שולחים אחוז, ההנחה היא 10%.", "def discount(price, percent=10):\n    # כתבי כאן\n    pass\n",
          [{"call": "discount(200)", "expect": "180.0"}, {"call": "discount(200, 25)", "expect": "150.0"}, {"call": "discount(100, 50)", "expect": "50.0"}, {"call": "discount(80, 0)", "expect": "80.0"}],
          "def discount(price, percent=10):\n    return price * (100 - percent) / 100\n"),
        W("אתגר 3 · מכה בגיבור", "הגיבור הוא מילון עם \"hp\". כתבו <span class='c'>hit(person, damage)</span> שמורידה חיים, אבל לא מתחת ל-0, ומחזירה את החיים שנשארו.", "def hit(person, damage):\n    # כתבי כאן\n    pass\n",
          [{"label": "hit(hero, 20)", "setup": 'hero = {"name": "Noa", "hp": 50}', "call": "hit(hero, 20)", "expect": "30"},
           {"label": "hit(hero, 20) ואז hit(hero, 70)", "setup": 'hero = {"name": "Noa", "hp": 50}\nhit(hero, 20)', "call": "hit(hero, 70)", "expect": "0"},
           {"call": 'hit({"hp": 10}, 3)', "expect": "7"}],
          'def hit(person, damage):\n    person["hp"] = max(0, person["hp"] - damage)\n    return person["hp"]\n'),
    ],
    "lists": [
        P("תרגיל 4 · עותק או הפניה", "בלי להריץ, מה יודפס?", "a = [1, 2, 3]\nb = a\nb.append(9)\nprint(len(a))", "4", "b = a לא מעתיק: זה אותו מדף עם שני שמות. ההוספה דרך b נראית גם ב-a."),
        FREE("תרגיל 5 · כתיבה חופשית · רשימת מטלות", "כתבי תוכנית עם רשימה של 3 מטלות. הוסיפי מטלה רביעית, הסירי את הראשונה, והדפיסי את הרשימה ממוינת ואת מספר המטלות.",
             "# רשימה של 3 מטלות, והמשך מכאן\n", 'tasks = ["לקנות חלב", "לשלם חשמל", "לגבות טלפון"]\ntasks.append("לסדר חדר")\ntasks.pop(0)\nprint(sorted(tasks))\nprint(len(tasks))\n',
             [{"re": "append|insert", "msg": "הוסיפי מטלה (append או insert)."}, {"re": "pop|remove|del", "msg": "הסירי את המטלה הראשונה (pop, remove או del)."}, {"re": "sort", "msg": "הדפיסי ממוין (sorted או sort)."}, {"re": "len\\(", "msg": "הדפיסי את מספר המטלות עם len."}]),
    ],
    "dicts": [
        P("תרגיל 2 · שינוי והוספה", "בלי להריץ, מה יודפס?", 'd = {"a": 1, "b": 2}\nd["b"] = 5\nd["c"] = 7\nprint(len(d), d["b"])', "3 5", "d[\"b\"] = 5 משנה ערך קיים, ו-d[\"c\"] = 7 מוסיף מפתח חדש. יש 3 מפתחות, והערך של b הוא 5."),
        FREE("תרגיל 5 · כתיבה חופשית · מתרגם האימוג׳ים", "כתבי מתרגם עם מילון של 5 מילים לפחות ומשפט משלך (רשימת מילים), שמדפיס כל מילה, או את האימוג׳י שלה אם היא במילון.",
             "# המילון והמשפט שלך\n", 'emoji = {"שמש": "☀️", "לב": "❤️", "ספר": "📚", "בית": "🏠", "עץ": "🌳"}\nsentence = ["אני", "אוהב", "ספר", "ליד", "עץ"]\nfor w in sentence:\n    print(emoji.get(w, w))\n',
             [{"re": "\\{", "msg": "צריך מילון."}, {"re": "for ", "msg": "עברי על המשפט בלולאה."}]),
        W("תרגיל 6 · אתגר · ספירת מילים", "כתבי פונקציה <span class='c'>count_words</span> שמקבלת רשימת מילים ומחזירה מילון: כל מילה היא מפתח, והערך הוא כמה פעמים היא הופיעה ברשימה.", "def count_words(words):\n    # כתבי כאן\n    pass\n",
          [{"call": 'count_words(["a", "b", "a"])', "expect": "{'a': 2, 'b': 1}"}, {"call": "count_words([])", "expect": "{}"}, {"call": 'count_words(["x", "x", "x"])', "expect": "{'x': 3}"}],
          "def count_words(words):\n    counts = {}\n    for w in words:\n        counts[w] = counts.get(w, 0) + 1\n    return counts\n"),
    ],
    "strings": [
        P("תרגיל 2", "מה יודפס? כתבי בדיוק כמו ש-Python מדפיסה.", 'print("a-b-c".split("-"))', "['a', 'b', 'c']", "split מחזירה רשימה של החלקים, ופייתון מדפיסה רשימה עם סוגריים מרובעים ומרכאות בודדות."),
        W("תרגיל 3 · כרטיס ביקור", "בקשי עם input שם מלא, והדפיסי אותו באותיות גדולות, את אורכו, ואת האות הראשונה שלו. השתמשי ב-f-string.", "# כרטיס ביקור: בקשי שם מלא עם input\n",
          [{"label": "yael levi", "stdin": "yael levi", "has": ["YAEL LEVI", "9", "y"]}, {"label": "dan", "stdin": "dan", "has": ["DAN", "3", "d"]}],
          'name = input("שם מלא: ")\nprint(f"{name.upper()} | אורך: {len(name)} | אות ראשונה: {name[0]}")\n', "name.upper(), len(name), name[0]"),
        W("תרגיל 4 · אתגר · בודקת פלינדרום", "בקשי מילה, והדפיסי <span class='c'>פלינדרום</span> אם היא נקראת אותו דבר משני הכיוונים, ואחרת <span class='c'>לא פלינדרום</span>. אותיות גדולות לא צריכות להפריע.", "# בודקת פלינדרום\n",
          [{"stdin": "level", "expect": "פלינדרום"}, {"stdin": "Level", "expect": "פלינדרום"}, {"stdin": "python", "expect": "לא פלינדרום"}],
          'word = input("מילה: ").lower()\nif word == word[::-1]:\n    print("פלינדרום")\nelse:\n    print("לא פלינדרום")\n', "word[::-1], ו-lower()"),
    ],
    "modules": [
        FREE("תרגיל 1", "השלימי את החסר: החליפי את שני ה-___ כך שהתוכנית תדפיס מספר אקראי בין 1 ל-10.", "___ random\nnumber = random.___(1, 10)\nprint(number)\n",
             "import random\nnumber = random.randint(1, 10)\nprint(number)\n", [{"re": "^import random", "msg": "צריך import random בהתחלה."}, {"re": "randint\\(1, ?10\\)", "msg": "השתמשי ב-random.randint(1, 10)."}]),
        P("תרגיל 2", "מה יודפס?", "from math import sqrt, pi\nprint(sqrt(16) + 1)", "5.0", "sqrt מחזירה מספר עשרוני (4.0), ולכן התוצאה 5.0."),
        FREE("תרגיל 3 · נחשי את המספר", "התוכנית בוחרת מספר בין 1 ל-20 עם randint, ואת מנחשת עד שתצליחי. אחרי כל ניחוש היא מדפיסה \"גבוה מדי\" או \"נמוך מדי\". (אפשר להכניס ניחושים בתיבת הקלט, שורה לכל ניחוש.)", "# randint בין 1 ל-20, ולולאת while\n",
             'import random\nsecret = random.randint(1, 20)\nwhile True:\n    guess = int(input("ניחוש: "))\n    if guess > secret:\n        print("גבוה מדי")\n    elif guess < secret:\n        print("נמוך מדי")\n    else:\n        print("צדקת!")\n        break\n',
             [{"re": "randint", "msg": "השתמשי ב-random.randint."}, {"re": "while", "msg": "צריך לולאת while."}, {"re": "int\\(\\s*input", "msg": "אל תשכחי int(input())."}], stdin="1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16\n17\n18\n19\n20"),
        W("תרגיל 4 · אתגר · מגרילת שמות", "יש שני קבצים: <span class='c'>names.py</span> ו-<span class='c'>main.py</span>. ב-names.py כתבי רשימה של 3 שמות לפחות. ב-main.py הגרילי באמצעות random.choice מי תנהל את השיעור הבא, והדפיסי. ההרצה היא תמיד של main.py.",
          "import random\nfrom names import names\n\n# הגרילי מי תנהל את השיעור הבא\n",
          [{"label": "מגרילת שמות (רצה בלי שגיאה)", "has": []}],
          'import random\nfrom names import names\n\nprint("השיעור הבא תנהל:", random.choice(names))\n',
          "קודם מלאי את הרשימה ב-names.py (אחרת random.choice תיכשל על רשימה ריקה). ב-main.py: random.choice(names).",
          files={"names.py": "# רשימת השמות של בנות הכיתה\nnames = []\n"}, solutionFiles={"names.py": '# רשימת השמות של בנות הכיתה\nnames = ["דנה", "רות", "מיכל", "נועה"]\n'}, main="main.py",
          codeHas=[{"re": "random\\.choice", "msg": "השתמשי ב-random.choice."}]),
    ],
    "modules-more": [
        {"t": "text", "h": "🖥 הטרמינל של השיעור, כאן בתוכנה", "html": "<p>באתר יש טרמינל אמיתי. בתוכנה יש pip של הקורס: הוא לא מוריד מהאינטרנט, אלא מתקין מתיקייה של חבילות שהגיעו עם התוכנה (pyfiglet ו-colorama). מה שהוא מדפיס דומה למה שיודפס בטרמינל אמיתי.</p><p>כאן כותבים שורת pip לבד בתא ומריצים, בדיוק כמו בטרמינל.</p>"},
        {"t": "code", "h": "קודם בלי התקנה", "code": 'import colorama\nprint("Hello, agent!")'},
        {"t": "code", "h": "שגיאת כתיב בשם החבילה", "code": "pip install colorma", "after": "<p>אין חבילה בשם colorma. שגיאת כתיב אחת, ו-pip לא מוצא כלום.</p>"},
        {"t": "code", "h": "ההתקנה הנכונה", "code": "pip install colorama"},
        {"t": "code", "h": "ועכשיו שוב", "code": 'import colorama\nprint("Hello, agent!")', "after": "<p>אחרי ההתקנה ה-import הצליח.</p>"},
        {"t": "code", "h": "מה מותקן?", "code": "pip list"},
        {"t": "code", "h": "שני קבצים: helpers.py ו-main.py", "code": 'import helpers\nprint("C")', "files": {"helpers.py": 'print("A")\nif __name__ == "__main__":\n    print("B")\n'},
         "after": "<p>אפשר לשנות את helpers.py ולהריץ שוב. שימי לב: B לא הודפס.</p>"},
        {"t": "code", "h": "סדר החיפוש: קובץ בשם של מודול קיים", "code": "import random\nprint(random.randint(1, 10))", "files": {"random.py": '# קובץ שלך שנקרא בטעות random.py\nprint("זה הקובץ שלי, לא המודול random!")\n'},
         "after": "<p>פייתון מחפשת קודם בתיקייה שלך. היא מצאה את random.py שלך, ולכן אין בו randint. לכן לא קוראים לקובץ בשם של מודול קיים. (מחקי את הקובץ, כלומר שני את השם שלו, ותראי שזה עובד.)</p>"},
        P("תרגיל 1", "השלימי את הפקודה שמתקינה את החבילה pyfiglet: <span class='c'>pip ___ pyfiglet</span>. (כתבי רק את המילה החסרה)", "pip ___ pyfiglet", "install", "pip install מתקינה חבילה. נסי את זה בתא הבא.", fill=True),
        {"t": "code", "code": "pip install pyfiglet"},
        P("תרגיל 2", "מה יודפס כשמריצים את main.py? כתבי את האותיות לפי הסדר, כל אחת בשורה.", 'import helpers\nprint("C")', "A\nC",
          "כשמייבאים את helpers, הקוד שלו רץ (A), אבל __name__ שלו הוא \"helpers\" ולא \"__main__\", ולכן B לא מודפס. אחר כך C.", alt=["AC", "A C"],
          files={"helpers.py": 'print("A")\nif __name__ == "__main__":\n    print("B")\n'}, main="main.py"),
        FREE("תרגיל 3 · חוקרת מודולים", "בחרי מודול מובנה שלא למדנו, כמו statistics, ‏calendar או textwrap. הריצי עליו dir(), קראי help() על שני כלים, והשתמשי בהם בתוכנית קצרה.",
             "import statistics\n\nprint(dir(statistics))\n",
             "import statistics\n\nprint(dir(statistics))\nhelp(statistics.mean)\nhelp(statistics.median)\nscores = [80, 95, 70, 88]\nprint(statistics.mean(scores), statistics.median(scores))\n",
             [{"re": "^import \\w+|^from \\w+ import", "msg": "ייבאי מודול."}, {"re": "dir\\(", "msg": "הריצי dir() על המודול."}, {"re": "help\\(", "msg": "קראי help() על כלי."}]),
        W("תרגיל 4 · אתגר · כתובת ענקית", "התקיני את pyfiglet (בתא שלמעלה), והדפיסי את שמך ככתובת ענקית עם pyfiglet.figlet_format(\"Dana\"). שימי את הקוד בקובץ נפרד banner.py, בפונקציה show(name), עם if __name__ == \"__main__\":, וייבאי אותו מ-main.py. הבדיקה מריצה את main.py.",
          "import banner\n\nbanner.show(\"Dana\")\n",
          [{"label": "main.py מדפיס כתובת", "has": ["|"]}],
          "import banner\n\nbanner.show(\"Dana\")\n",
          "ב-banner.py: import pyfiglet, ‏def show(name): print(pyfiglet.figlet_format(name)). ומתחת: if __name__ == \"__main__\": show(\"test\")",
          files={"banner.py": "import pyfiglet\n\n# כתבי כאן את הפונקציה show(name)\n"},
          solutionFiles={"banner.py": 'import pyfiglet\n\n\ndef show(name):\n    print(pyfiglet.figlet_format(name))\n\n\nif __name__ == "__main__":\n    show("test")\n'}, main="main.py"),
    ],
    "errors": [
        P("תרגיל 1", "השלימי את המילה החסרה כך שהתוכנית תתפוס שגיאה של מספר לא תקין. (כתבי רק את המילה)", 'try:\n    n = int(input())\n___ ValueError:\n    print("לא מספר")', "except", "try מנסה, ו-except תופס את סוג השגיאה שכתבנו.", fill=True, stdin="5"),
        P("תרגיל 2", "מה יודפס?", 'try:\n    print("a" + 1)\nexcept TypeError:\n    print("oops")', "oops", "\"a\" + 1 זו שגיאת TypeError, והיא נתפסת, ולכן מודפס oops."),
        W("תרגיל 3 · מחשבון בטוח", "בקשי שני מספרים וחלקי את הראשון בשני. אם הקלידו אותיות, הדפיסי \"זה לא מספר\". אם המחלק 0, הדפיסי \"אי אפשר לחלק ב-0\". בלי שהתוכנית תקרוס.", "# מחשבון בטוח\n",
          [{"label": "10 ו-2", "stdin": "10\n2", "has": ["5"]}, {"label": "אותיות", "stdin": "abc\n2", "has": ["זה לא מספר"]}, {"label": "חילוק ב-0", "stdin": "10\n0", "has": ["אי אפשר לחלק ב-0"]}],
          'try:\n    a = int(input())\n    b = int(input())\n    print(a / b)\nexcept ValueError:\n    print("זה לא מספר")\nexcept ZeroDivisionError:\n    print("אי אפשר לחלק ב-0")\n', "שני except, אחד לכל סוג שגיאה."),
        FREE("תרגיל 4 · אתגר · ניחוש בטוח", "התוכנית מגרילה מספר בין 1 ל-10, ושואלת ניחוש עד שצודקים. אם מקלידים אותיות, היא לא קורסת אלא מבקשת שוב. (בתיבת הקלט יש כבר אותיות ואחריהן כל המספרים.)", "# while True עם try\n",
             'import random\nsecret = random.randint(1, 10)\nwhile True:\n    try:\n        guess = int(input("ניחוש: "))\n    except ValueError:\n        print("זה לא מספר, נסי שוב")\n        continue\n    if guess == secret:\n        print("צדקת!")\n        break\n    print("לא, נסי שוב")\n',
             [{"re": "while True", "msg": "צריך while True."}, {"re": "except ValueError", "msg": "תפסי ValueError."}], stdin="abc\n1\n2\n3\n4\n5\n6\n7\n8\n9\n10"),
    ],
    "files": [
        P("תרגיל 1", "רוצים להוסיף שורה בסוף הקובץ בלי למחוק את מה שיש. השלימי את המצב (כתבי רק את האות).", 'with open("list.txt", "___") as f:\n    f.write("milk\\n")', "a", "\"a\" (append) מוסיף בסוף. \"w\" היה מוחק הכול.", fill=True),
        P("תרגיל 2", "כמה שורות יהיו בקובץ בסוף?", 'with open("a.txt", "w") as f:\n    f.write("one\\n")\nwith open("a.txt", "w") as f:\n    f.write("two\\n")', "1", "כל פתיחה ב-\"w\" מוחקת את הקובץ. נשאר רק two.", nocheck=True),
        W("תרגיל 3 · יומן קטן", "התוכנית שואלת \"מה קרה היום?\", ושומרת את התשובה בסוף הקובץ diary.txt (בלי למחוק ימים קודמים). אחר כך היא קוראת את כל הקובץ ומדפיסה אותו.", "# יומן קטן\n",
          [{"label": "יום ראשון", "before": 'import os\nif os.path.exists("diary.txt"): os.remove("diary.txt")', "stdin": "למדתי פייתון", "has": ["למדתי פייתון"]}, {"label": "יום שני", "stdin": "כתבתי יומן", "has": ["למדתי פייתון", "כתבתי יומן"]}],
          'today = input("מה קרה היום? ")\nwith open("diary.txt", "a", encoding="utf-8") as f:\n    f.write(today + "\\n")\nwith open("diary.txt", "r", encoding="utf-8") as f:\n    print(f.read())\n', "קודם \"a\" לכתיבה, ואחר כך \"r\" לקריאה, עם encoding=\"utf-8\"."),
        W("תרגיל 4 · אתגר · ניקוד שיא", "הקובץ best.txt שומר את הניקוד הכי גבוה. התוכנית מבקשת ניקוד, קוראת את השיא מהקובץ (אם אין קובץ, השיא הוא 0), ואם הניקוד החדש גבוה יותר, שומרת אותו ומדפיסה \"שיא חדש!\".", "# ניקוד שיא\n",
          [{"label": "אין עדיין קובץ, ניקוד 50", "before": 'import os\nif os.path.exists("best.txt"): os.remove("best.txt")', "stdin": "50", "has": ["שיא חדש!"]},
           {"label": "השיא 50, ניקוד 30", "stdin": "30", "hasnot": ["שיא חדש!"], "has": []},
           {"label": "השיא 50, ניקוד 80", "stdin": "80", "has": ["שיא חדש!"]}],
          'score = int(input("ניקוד: "))\ntry:\n    with open("best.txt") as f:\n        best = int(f.read())\nexcept FileNotFoundError:\n    best = 0\nif score > best:\n    with open("best.txt", "w") as f:\n        f.write(str(score))\n    print("שיא חדש!")\nelse:\n    print("השיא הוא", best)\n', "try עם except FileNotFoundError, ו-int()."),
    ],
}


def escape_room():
    doc = open(os.path.join(D, "doc_functions-escape-room.html"), encoding="utf-8").read()
    js = re.findall(r"<script[^>]*>([\s\S]*?)</script>", doc)[-1]
    raw = js[js.find("window.ER_DATA=") + len("window.ER_DATA="):]
    data, _ = json.JSONDecoder().raw_decode(raw)
    v = data["A"]
    steps = [{"t": "text", "h": "איך משחקים כאן", "html": "<p>בכל חדר יש קוד פייתון. המספר שהוא מדפיס הוא קוד הדלת. חשבו אותו בראש או על דף, <b>בלי להריץ</b>. אחרי ששת החדרים יש מנעולים של הכספת.</p>"}]
    total = 0
    for i, r in enumerate(v["rooms"]):
        q = "%s %s: %s" % (r.get("icon", ""), r["title"], r["story"])
        if r.get("typed"):
            q += " (המשתמשת מקלידה: %s)" % " ואז ".join(str(x) for x in r["typed"])
        steps.append(P("חדר %d · %s" % (i + 1, r["topic"]), q + " מה קוד הדלת?", r["code"], str(r["ans"]), "רמז שהיה עוזר: " + r["hints"][0], stdin="\n".join(str(x) for x in r.get("typed") or [])))
        total += r["ans"]
    for i, l in enumerate(v["locks"]):
        out = subprocess.run(cwd=SANDBOX, args=[sys.executable, "-I", "-c", l["code"]], capture_output=True, text=True).stdout.strip()
        extra = {} if out == str(l["ans"]) else {"nocheck": True}  # the lock asks about the output (e.g. a sum), not the output itself
        steps.append(P("מנעול %d · %s" % (i + 1, l["t"]), l["q"], l["code"], str(l["ans"]), "פתרת את המנעול!", **extra))
    return steps


def course_summary():
    doc = open(os.path.join(D, "doc_course-summary.html"), encoding="utf-8").read()
    js = re.findall(r"<script[^>]*>([\s\S]*?)</script>", doc)[-1]
    raw = js[js.find("window.SX_DATA=") + len("window.SX_DATA="):]
    data, _ = json.JSONDecoder().raw_decode(raw)
    steps = []
    for n, t in enumerate(data, 1):
        steps.append({"t": "text", "h": "%s נושא %d · %s" % (t.get("ic", ""), n, t["t"]), "html": "<p><b>%s</b></p><ul>%s</ul>" % (t.get("sub", ""), re.sub(r"</?code>", "", t.get("sum", "")))})
        if t.get("ex"):
            st = {"t": "code", "code": t["ex"], **({"stdin": "16"} if "input(" in t["ex"] else {})}
            if subprocess.run(cwd=SANDBOX, args=[sys.executable, "-I", "-c", t["ex"]], input=st.get("stdin", ""), capture_output=True, text=True).returncode:
                st["run"] = False  # a fragment (uses variables defined elsewhere)
            steps.append(st)
        for k in t["tasks"]:
            tag = "%s · משימה" % t["t"]
            if k["k"] == "mc":
                steps.append(MC(tag, k["q"], k["opts"], k["ans"], k.get("why", ""), k.get("code")))
            elif k["k"] == "bug":
                steps.append({**MC(tag, k["q"], ["שורה %d:  %s" % (i + 1, ln) for i, ln in enumerate(k["lines"])], k["ans"], k.get("why", ""), "\n".join(k["lines"])), "noShuffle": True})
            elif k["k"] == "fill":
                steps.append(P(tag, k["q"] + " (כתבי רק את מה שחסר במקום ___)", k["code"], k["acc"][0], k.get("why", ""), alt=k["acc"][1:] or None, fill=True, stdin="16"))
            elif k["k"] == "order":
                correct = "\n".join(k["lines"])
                shuffled = "\n".join(k["lines"][::-1]) + "\n"
                stdin = "2" if "input(" in correct else ""
                out = subprocess.run(cwd=SANDBOX, args=[sys.executable, "-I", "-c", correct], input=stdin, capture_output=True, text=True).stdout
                steps.append({"t": "write", "tag": tag + " · סידור שורות", "q": k["q"] + " השורות כתובות בעורך בסדר הפוך. סדרי אותן (שימי לב להזחה).", "start": shuffled,
                              "tests": [{"stdin": stdin, "expect": out.strip(), "label": "קלט: " + stdin if stdin else "הפלט"}], "solution": correct + "\n", "hint": k.get("hint", "")})
            else:
                print("unknown kind", k["k"], file=sys.stderr)
    return steps


AUTO = {"functions-escape-room": escape_room, "course-summary": course_summary}
