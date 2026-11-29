# -*- coding: utf-8 -*-
"""
Smart feedback: looks at the learner's code, the error (if any), and the
expected output, and explains in simple Hebrew what went wrong and where.
Pure functions, used by the server (the advice field of /api/run and /api/check).
"""
import difflib
import keyword
import re
import sys

BUILTINS = set("print input len range str int float bool list dict set tuple type open sorted sum min max abs round enumerate zip isinstance exit".split())


def _names_in(code):
    """All identifiers that are assigned/defined in the code (rough)."""
    names = set(re.findall(r"^\s*([A-Za-z_]\w*)\s*(?:,\s*[A-Za-z_]\w*\s*)*=(?!=)", code, re.M))
    for m in re.findall(r"^\s*([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)+)\s*=(?!=)", code, re.M):
        names.update(x.strip() for x in m.split(","))
    names.update(re.findall(r"\bdef\s+([A-Za-z_]\w*)", code))
    names.update(re.findall(r"\bclass\s+([A-Za-z_]\w*)", code))
    names.update(re.findall(r"\bfor\s+([A-Za-z_]\w*)", code))
    for m in re.findall(r"\bfor\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)+)\s+in\b", code):
        names.update(x.strip() for x in m.split(","))
    names.update(re.findall(r"\bimport\s+([A-Za-z_]\w*)", code))
    names.update(re.findall(r"\bas\s+([A-Za-z_]\w*)", code))
    for args in re.findall(r"\bdef\s+\w+\s*\(([^)]*)\)", code):
        names.update(a.split("=")[0].strip() for a in args.split(",") if a.strip())
    return {n for n in names if n and not keyword.iskeyword(n)}


def _error_parts(stderr):
    """Returns (error_type, message, line_number, line_text)."""
    lines = [l for l in stderr.strip().splitlines() if l.strip()]
    if not lines:
        return None, "", None, ""
    last = lines[-1].strip()
    m = re.match(r"^([A-Za-z_][\w.]*(?:Error|Exception|Interrupt|Exit)?)\s*:\s*(.*)$", last)
    etype, msg = (m.group(1), m.group(2)) if m else (last, "")
    if not m and re.match(r"^[A-Za-z_]\w*$", last):
        etype, msg = last, ""
    lineno, text = None, ""
    for i, l in enumerate(lines):
        mm = re.search(r'File "my_code\.py", line (\d+)', l)
        if mm:
            lineno = int(mm.group(1))
            if i + 1 < len(lines) and not lines[i + 1].strip().startswith(("File ", "^", "~")):
                text = lines[i + 1].strip()
    return etype, msg, lineno, text


KEYWORDS = ["if", "elif", "else", "for", "while", "def", "return", "print", "input", "range", "import", "int", "str", "len", "True", "False", "None", "and", "or", "not", "in"]
HEB = re.compile(r"[\u0590-\u05FF]")


def _outside_quotes(line):
    """The line with every quoted text replaced by "", so we only look at the code part."""
    return re.sub(r"(\"[^\"]*\"|'[^']*')", '""', line)


def _syntax_hint(text, msg):
    """Specific explanations for syntax errors that beginners make (from real learner mistakes)."""
    line = text.strip()
    bare = re.sub(r"#.*$", "", _outside_quotes(line))  # code only: no quoted text, no comment
    first = re.match(r"([A-Za-z_]\w*)", line)
    word = first.group(1) if first else ""
    close = difflib.get_close_matches(word, KEYWORDS, n=1, cutoff=0.6) if word and word not in KEYWORDS else []
    # elef ww == 0:   -> a keyword typed wrong at the start of the line
    if close and close[0] in ("if", "elif", "else", "for", "while", "def", "return", "import") and re.match(r"[A-Za-z_]\w*\s+\S", line):
        guess = close[0]
        if guess in ("else", "elif"):
            guess = "elif" if re.match(r"[A-Za-z_]\w*\s+[^:\s]", line) else "else"  # a condition after it -> elif
        return ["❓ המילה %s לא מוכרת לפייתון. אולי התכוונת ל-%s?" % (word, guess),
                "💡 מילים כמו if, ‏elif, ‏else, ‏for ו-while צריכות להיות כתובות בדיוק, אות באות."]
    # else i == 2:   -> else never has a condition
    if re.match(r"else\b\s*[^:\s]", line):
        tips = ["❓ אחרי else לא כותבים תנאי. else אומר \"בכל שאר המקרים\", ולכן כותבים רק else:",
                "💡 אם רצית לבדוק עוד תנאי, כתוב elif במקום else, למשל: elif i == 2:"]
        if re.search(r"[^=!<>]=[^=]", bare.replace("else", "", 1)):
            tips.append("   ושים לב: כדי לשאול \"האם שווה\" כותבים == (פעמיים), ולא = (פעם אחת).")
        return tips
    # print(,x)  -> a comma before the first item
    if re.search(r"\(\s*,", bare):
        return ["❓ יש פסיק מיד אחרי הסוגר הפותח. פסיק בא רק בין שני דברים, ולא לפני הראשון.",
                "💡 מחק את הפסיק שבהתחלה: print(fu, \"שנים\")"]
    # input (הגיל שלך הוא)  -> Hebrew text without quotes
    if re.search(r"[\u0590-\u05FF]+\s+[\u0590-\u05FF]+", bare):  # two Hebrew words side by side, not in quotes
        return ["❓ יש כאן מילים בעברית בלי מרכאות. בלי מרכאות, פייתון חושבת שכל מילה היא שם של קופסה (משתנה), ולא מבינה מה הקשר ביניהן.",
                "💡 כל טקסט שרוצים להציג (בתוך print או input) צריך להיות בתוך מרכאות: input(\"הגיל שלך הוא: \")"]
    # imput "..."  /  print "..."  -> a command without brackets (and maybe a typo)
    m = re.match(r"(?:\w+\s*=\s*)?([A-Za-z_]\w*)\s+[\"']", line)
    if m:
        name = m.group(1)
        fix = difflib.get_close_matches(name, ["input", "print", "int", "len"], n=1, cutoff=0.6)
        tips = ["❓ אחרי %s חסרים סוגריים. כל פקודה מקבלת את מה שבתוכה בתוך סוגריים: input(\"...\")." % name]
        if fix and fix[0] != name:
            tips.append("💡 וגם הכתיב: הפקודה נקראת %s (ולא %s)." % (fix[0], name))
        return tips
    # "text"name  or  name"text"  -> two things side by side without a comma
    if "forgot a comma" in msg or re.search(r"[\"']\s*[A-Za-z_\u0590-\u05FF(]|\w\s*[\"']", bare.replace('""', '"x"')):
        if "forgot a comma" in msg:
            return ["❓ פייתון אומרת: \"Perhaps you forgot a comma?\" (אולי שכחת פסיק?). יש כאן שני דברים צמודים בלי פסיק ביניהם.",
                    "💡 כשמדפיסים כמה דברים, מפרידים ביניהם בפסיק: print(\"ממש כיף לגור ב:\", city)"]
    return None


def explain_error(code, stderr, stdin=""):
    """Hebrew explanation for a Python error. Returns a list of lines."""
    if not stderr:
        return []
    if "יותר מ-" in stderr and "שניות" in stderr:
        return ["⏱ הקוד רץ יותר מדי זמן ונעצר. כמעט תמיד זו לולאה שלא נגמרת.",
                "בדוק: בלולאת while, האם הפתק שבתנאי באמת משתנה בתוך הלולאה (למשל i += 1)?",
                "ואם יש input בתוך לולאה: האם יש מספיק שורות בתיבת הקלט?"]
    etype, msg, lineno, text = _error_parts(stderr)
    code_lines = code.split("\n")
    if lineno and not text and 0 < lineno <= len(code_lines):
        text = code_lines[lineno - 1].strip()
    out = []
    where = ("בשורה %d" % lineno) if lineno else ""
    if where:
        out.append("📍 הבעיה %s:" % where)
        if text:
            out.append("      " + text)
    defined = _names_in(code)

    if etype == "NameError":
        m = re.search(r"name '(\w+)' is not defined", msg)
        name = m.group(1) if m else "?"
        out.append("❓ NameError: פייתון לא מכיר שם בשם '%s'." % name)
        close = difflib.get_close_matches(name, [d for d in (defined | BUILTINS) if d != name], n=1, cutoff=0.6)
        lower = [d for d in defined if d.lower() == name.lower() and d != name]
        assigned = [i + 1 for i, l in enumerate(code_lines) if re.match(r"\s*%s\s*(,[^=]*)?=(?!=)" % re.escape(name), l)]
        if lower:
            out.append("💡 יש לך פתק בשם '%s'. פייתון מבדיל בין אותיות גדולות לקטנות." % lower[0])
        elif assigned and lineno and assigned[0] > lineno:
            out.append("💡 הפתק '%s' נוצר רק בשורה %d, אבל השתמשת בו קודם, בשורה %d. הקוד רץ מלמעלה למטה." % (name, assigned[0], lineno))
        elif close:
            out.append("💡 אולי התכוונת ל-'%s'? בדוק את הכתיב." % close[0])
        elif re.search(r"[\u0590-\u05FF]", name) or name in ("boot", "lk", "super", "vbmeta", "device", "adb"):
            out.append("💡 אם זה אמור להיות טקסט, שכחת מרכאות: \"%s\"." % name)
        else:
            out.append("💡 צריך ליצור את הפתק לפני שמשתמשים בו (%s = ...), או לשים מרכאות אם זה טקסט." % name)
    elif etype == "SyntaxError" and re.search(r"^\s*(pip3?|python -m pip)\s", code, re.M):
        out.append("❓ pip היא לא פקודה של פייתון, אלא פקודה של חלון הפקודות (CMD).")
        out.append("💡 כאן בתוכנה: כתוב את שורת ה-pip לבד בתא, בלי קוד פייתון אחר, והרץ. אחר כך, בתא חדש, כתוב import.")
    elif etype == "SyntaxError" and text and _syntax_hint(text, msg):
        out.extend(_syntax_hint(text, msg))
    elif etype == "SyntaxError" or etype == "IndentationError" or etype == "TabError":
        low = msg.lower()
        if "expected ':'" in low:
            out.append("❓ חסרות נקודתיים ':' בסוף השורה.")
            out.append("💡 שורות שמתחילות ב-if, ‏elif, ‏else, ‏for, ‏while, ‏def, ‏class, ‏try חייבות להיגמר ב-':'.")
        elif "was never closed" in low:
            out.append("❓ נפתח סוגר שלא נסגר. לכל ( צריך ), לכל [ צריך ], ולכל { צריך }.")
            out.append("💡 פייתון מגלה את זה לפעמים רק בשורה שאחרי. בדוק גם את השורה שמעל.")
        elif "unterminated string" in low or "eol while scanning" in low:
            out.append("❓ מרכאות שנפתחו ולא נסגרו. לכל \" בהתחלה צריך \" בסוף, באותה שורה.")
        elif "unmatched" in low:
            out.append("❓ יש סוגר סוגר מיותר, בלי פותח מתאים.")
        elif "expected an indented block" in low:
            out.append("❓ אחרי שורה שנגמרת ב-':' צריך שורה מוזזת פנימה (4 רווחים).")
            out.append("💡 הוסף 4 רווחים בתחילת השורה שמתחת ל-if, ‏for או def.")
        elif "unexpected indent" in low:
            out.append("❓ יש רווחים מיותרים בתחילת השורה. שורה מוזזת מותרת רק בתוך גוש (אחרי ':').")
        elif "unindent does not match" in low or "inconsistent" in low:
            out.append("❓ ההזחה לא אחידה: באותו גוש, כל השורות צריכות להתחיל באותו מספר רווחים.")
        elif "invalid syntax" in low and text and re.search(r"\b(if|elif|while)\b[^=]*[^=!<>]=[^=]", text):
            out.append("❓ בתנאי כתבת '=' אחד. '=' מכניס ערך לפתק. כדי לשאול 'האם שווה' כותבים '=='.")
        elif "invalid syntax" in low and text and re.search(r"\bprint\s+[\"'\w]", text):
            out.append("❓ בפייתון 3, print צריך סוגריים: print(\"...\").")
        elif "invalid character" in low:
            out.append("❓ יש בקוד תו לא חוקי (למשל מרכאות עבריות ״ או מקף ארוך –). כתוב אותו מחדש במקלדת אנגלית.")
        elif "invalid decimal literal" in low or "invalid syntax" in low and text and re.search(r"\b\d+[A-Za-z_]", text):
            out.append("❓ שם של פתק לא יכול להתחיל בספרה. אם זה טקסט, שים מרכאות.")
        else:
            out.append("❓ שגיאת תחביר (%s): הקוד לא כתוב לפי חוקי פייתון. פייתון לא הריץ אף שורה." % msg)
            out.append("💡 בדוק בשורה המסומנת: נקודתיים בסוף if/for/def, סוגריים ומרכאות שנסגרו, ו-== בתנאים.")
    elif etype == "TypeError":
        if "can only concatenate str" in msg:
            out.append("❓ ניסית להדביק עם + טקסט ומספר (או רשימה) ביחד.")
            out.append("💡 הפוך את המספר לטקסט עם str(...), או השתמש ב-f-string: f\"... {x}\".")
        elif "unsupported operand type" in msg and "'str'" in msg and "'int'" in msg:
            out.append("❓ ניסית לחשב עם טקסט ומספר ביחד.")
            out.append("💡 אם רצית חשבון, הפוך את הטקסט למספר עם int(...). אם רצית הדבקה, הפוך את המספר לטקסט עם str(...).")
        elif re.search(r"not supported between instances of 'list' and '(int|float)'", msg):
            out.append("❓ השווית רשימה שלמה למספר. פייתון לא יודעת אם \"כל הרשימה\" גדולה מ-40.")
            loops = re.findall(r"for\s+(\w+)\s+in\s+(\w+)", code)
            used = [(v, l) for v, l in loops if text and re.search(r"\b%s\b" % re.escape(l), text)]
            if used:
                v, l = used[0]
                out.append("💡 בתוך הלולאה, הפריט הנוכחי נמצא ב-%s. כתוב %s במקום %s (שהוא כל הרשימה)." % (v, v, l))
            else:
                out.append("💡 בדוק פריט אחד: בתוך לולאה for item in my_list, השווה את item ולא את my_list.")
        elif "not supported between instances of 'str' and 'int'" in msg or "not supported between instances of 'int' and 'str'" in msg:
            out.append("❓ השווית טקסט למספר (למשל \"15\" < 20).")
            out.append("💡 המר קודם עם int(...). מה שמגיע מ-input, מקובץ או מ-adb הוא תמיד טקסט.")
        elif re.search(r"takes (\d+) positional arguments? but (\d+) (?:was|were) given", msg):
            a, b = re.search(r"takes (\d+) positional arguments? but (\d+)", msg).groups()
            out.append("❓ הפונקציה מוגדרת לקבל %s ערכים, אבל מסרת לה %s." % (a, b))
            out.append("💡 השווה בין הסוגריים ב-def לבין הסוגריים במקום שבו אתה קורא לה.")
        elif "missing" in msg and "required positional argument" in msg:
            out.append("❓ קראת לפונקציה בלי כל הערכים שהיא צריכה: %s" % msg)
        elif "'NoneType'" in msg:
            out.append("❓ ניסית לעבוד עם None (\"כלום\").")
            out.append("💡 הכי נפוץ: פונקציה בלי return מחזירה None. בדוק שיש return עם ערך.")
        elif "is not callable" in msg:
            out.append("❓ שמת סוגריים () אחרי משהו שהוא לא פונקציה.")
            out.append("💡 אולי קראת לפתק באותו שם של פונקציה (למשל list = ... ואז list(...)).")
        elif "is not subscriptable" in msg:
            out.append("❓ השתמשת ב-[ ] על משהו שאי אפשר לשלוף ממנו פריטים (למשל מספר).")
        elif "object is not iterable" in msg:
            out.append("❓ ניסית לעבור בלולאה על משהו שהוא לא רשימה (למשל מספר).")
            out.append("💡 למספרים משתמשים ב-range(n).")
        else:
            out.append("❓ TypeError: פעולה על סוג לא מתאים (%s)." % msg)
    elif etype == "ValueError":
        m = re.search(r"invalid literal for int\(\) with base 10: '(.*)'", msg)
        if m:
            out.append("❓ int() קיבל טקסט שהוא לא מספר שלם: '%s'." % m.group(1))
            if "%" in m.group(1):
                out.append("💡 יש בו %. הורד אותו קודם: .replace(\"%\", \"\").")
            elif m.group(1).strip() != m.group(1):
                out.append("💡 יש רווחים או ירידת שורה. נקה עם .strip().")
            elif m.group(1) == "":
                out.append("💡 הטקסט ריק: לחצו Enter בלי להקליד כלום (או שבתיבת הקלט אין מספיק שורות). int יודע להפוך למספר רק ספרות, ו\"כלום\" הוא לא מספר.")
                out.append("   אם הקלט יכול להיות ריק, שמור אותו כטקסט (בלי int) והשווה לטקסט: guess == \"8\".")
            elif re.search(r"[\u0590-\u05FFA-Za-z]", m.group(1)):
                out.append("💡 int יודע להפוך למספר רק ספרות (כמו \"2\"), ולא מילים (כמו \"%s\")." % m.group(1))
            else:
                out.append("💡 בדוק מה בדיוק יש בפתק. אפשר להדפיס אותו עם print(repr(x)).")
        elif "not enough values to unpack" in msg or "too many values to unpack" in msg:
            out.append("❓ ניסית לפרק לכמה פתקים (a, b = ...), אבל מספר החלקים לא מתאים.")
            out.append("💡 הכי נפוץ עם split: לשורה אין בדיוק את מספר החלקים שחשבת (או שהשורה ריקה). split(\"=\", 1) מגביל לשני חלקים.")
        else:
            out.append("❓ ValueError: הסוג נכון, אבל הערך לא מתאים (%s)." % msg)
    elif etype == "IndexError":
        out.append("❓ ביקשת מקום שלא קיים ברשימה (או בטקסט).")
        out.append("💡 ברשימה עם n פריטים המקומות הם 0 עד n-1. לאחרון אפשר להגיע עם [-1]. ואם הרשימה ריקה, אין בה אף מקום.")
    elif etype == "KeyError":
        out.append("❓ ביקשת מהמילון מפתח שאין בו: %s." % msg)
        out.append("💡 בדוק כתיב ואותיות גדולות/קטנות. אם המפתח אולי לא קיים, השתמש ב-.get(key, ברירת_מחדל).")
    elif etype == "AttributeError" and re.search(r"module '\w+' has no attribute", msg):
        mod, attr = re.search(r"module '(\w+)' has no attribute '(\w+)'", msg).groups()
        out.append("❓ במודול %s אין דבר בשם %s." % (mod, attr))
        if "consider renaming" in msg or "same name as the standard library" in msg:
            out.append("💡 יש בתיקייה קובץ שלך בשם %s.py, ופייתון ייבאה אותו במקום המודול האמיתי. שנה את שם הקובץ." % mod)
        else:
            out.append("💡 אם %s.py הוא קובץ שלך: בדוק שכתבת בו def %s (באותו כתיב בדיוק). אם זה מודול מובנה: בדוק את הכתיב, או כתוב dir(%s) כדי לראות מה יש בו." % (mod, attr, mod))
    elif etype == "AttributeError":
        m = re.search(r"'(\w+)' object has no attribute '(\w+)'", msg)
        if m:
            kind, attr = m.groups()
            names = {"str": "טקסט", "int": "מספר", "list": "רשימה", "dict": "מילון", "NoneType": "None (כלום)", "float": "מספר עשרוני", "bytes": "בייטים"}
            out.append("❓ לסוג %s אין פעולה בשם %s." % (names.get(kind, kind), attr))
            tips = {("str", "append"): "טקסט לא משתנה. כדי להוסיף: text = text + \"...\".",
                    ("list", "upper"): "upper שייך לטקסט, לא לרשימה. אולי התכוונת לפריט אחד: items[0].upper()?",
                    ("list", "split"): "split שייך לטקסט. אולי כבר פיצלת, ויש לך רשימה?",
                    ("list", "strip"): "strip שייך לטקסט. עבור על הרשימה ונקה כל פריט.",
                    ("int", "strip"): "strip שייך לטקסט. המספר כבר נקי.",
                    ("int", "append"): "append שייך לרשימה."}
            if (kind, attr) in tips:
                out.append("💡 " + tips[(kind, attr)])
            elif kind == "NoneType":
                out.append("💡 הפתק ריק (None). הכי נפוץ: פונקציה בלי return, או פעולה כמו list.sort() שמחזירה None.")
            else:
                close = difflib.get_close_matches(attr, ["append", "upper", "lower", "strip", "split", "replace", "startswith", "endswith", "join", "keys", "values", "items", "get", "read", "write", "find", "count"], n=1, cutoff=0.7)
                if close:
                    out.append("💡 אולי התכוונת ל-%s?" % close[0])
        else:
            out.append("❓ AttributeError: %s" % msg)
    elif etype == "FileNotFoundError":
        out.append("❓ הקובץ לא נמצא: %s" % msg)
        out.append("💡 הקוד רץ מתיקייה מסוימת, והנתיב היחסי מחפש בה. בדוק את השם (כולל סיומת), ושהקובץ נוצר לפני שקוראים אותו.")
    elif etype == "ZeroDivisionError":
        out.append("❓ חילוק באפס. בדוק שהמחלק לא 0, למשל כמות פריטים ברשימה ריקה.")
    elif etype in ("ModuleNotFoundError", "ImportError"):
        out.append("❓ חסר ארגז כלים (ספרייה): %s" % msg)
        m = re.search(r"No module named '([\w.]+)'", msg)
        mod = (m.group(1) if m else "").split(".")[0]
        if mod in ("pyfiglet", "colorama"):
            out.append("💡 זו חבילה חיצונית, וצריך להתקין אותה קודם. כתוב בתא נפרד: pip install %s, הרץ, ואז נסה שוב." % mod)
        elif mod and re.match(r"^[a-z_]\w*$", mod) and mod not in sys.stdlib_module_names:
            out.append("💡 אם זה קובץ שלך (%s.py), הוא צריך להיות באותה תיקייה. אם זו חבילה מהאינטרנט, בתוכנה יש רק pyfiglet ו-colorama (בלי אינטרנט)." % mod)
            out.append("   ובדוק כתיב: import os, ולא import OS.")
        else:
            out.append("💡 בדוק כתיב (import os, ולא import OS).")
    elif etype == "EOFError":
        out.append("❓ התוכנית ביקשה input, אבל לא נשאר קלט.")
        out.append("💡 בתיבת הקלט צריכה להיות שורה לכל input שהתוכנית מבקשת.")
    elif etype == "UnicodeDecodeError":
        out.append("❓ בעיית קידוד: ניסית לקרוא כטקסט קובץ שנשמר בקידוד אחר, או קובץ בינארי.")
        out.append("💡 לקובץ טקסט: encoding=\"utf-8\". לקובץ בינארי: \"rb\".")
    elif etype == "RecursionError":
        out.append("❓ פונקציה קוראת לעצמה בלי סוף.")
    elif etype:
        out.append("❓ %s: %s" % (etype, msg))
    return out


def _canon(s):
    return "\n".join(x.rstrip() for x in str(s).replace("\r", "").split("\n")).strip()


def explain_output(code, actual, expected):
    """Hebrew explanation of why the output differs from what was expected."""
    a, e = _canon(actual), _canon(expected)
    if a == e:
        return []
    out = []
    al, el = a.split("\n") if a else [], e.split("\n")
    if not a:
        out.append("❓ התוכנית לא הדפיסה כלום.")
        defs = re.findall(r"\bdef\s+(\w+)", code)
        uncalled = [d for d in defs if not re.search(r"(?<!def )\b%s\s*\(" % re.escape(d), code.split("def " + d, 1)[-1].split("\n", 1)[-1])]
        if uncalled:
            out.append("💡 הגדרת את הפונקציה %s, אבל לא קראת לה. הוסף בסוף שורה לא מוזזת: %s(...)" % (uncalled[0], uncalled[0]))
        elif "print" not in code:
            out.append("💡 אין בקוד print. כדי שמשהו יופיע על המסך, צריך print(...).")
        elif re.search(r"return", code) and not re.search(r"print\s*\(", code.split("return")[-1]):
            out.append("💡 return מחזיר ערך, אבל לא מדפיס. צריך print(הפונקציה(...)).")
        else:
            out.append("💡 אולי ה-print נמצא בתוך תנאי שלא התקיים, או בתוך לולאה שלא רצה אף פעם?")
        return out
    if al and al[-1].strip() == "None" and e.strip() != "None" and "def " in code:
        out.append("❓ בסוף הודפס None: הפונקציה לא החזירה ערך.")
        out.append("💡 כנראה כתבת print בתוך הפונקציה במקום return. הבדיקה קוראת לפונקציה ומדפיסה את מה שהיא מחזירה, ולכן צריך return.")
        return out
    if a.replace(" ", "") == e.replace(" ", ""):
        out.append("❓ כמעט! ההבדל הוא רק ברווחים.")
        out.append("💡 שים לב: פסיק בתוך print מוסיף רווח לבד. ובתוך מרכאות, כל רווח נספר.")
        return out
    if a.lower() == e.lower():
        out.append("❓ כמעט! ההבדל הוא רק באותיות גדולות/קטנות.")
        return out
    # almost the same text: point at the words that differ (e.g. "נשארה" instead of "נשארת")
    if len(al) == len(el):
        diffs = []
        for x, y in zip(al, el):
            if x == y:
                continue
            xw, yw = x.split(), y.split()
            if len(xw) == len(yw) and difflib.SequenceMatcher(None, x, y).ratio() > 0.8:
                diffs += [(p, q) for p, q in zip(xw, yw) if p != q]
            else:
                diffs = None
                break
        if diffs and len(diffs) <= 2:
            out.append("❓ כמעט! הכול נכון חוץ מ%s: ציפינו ל-%s, ויצא %s." % (
                "מילה אחת" if len(diffs) == 1 else "שתי מילים",
                " ו-".join("\"%s\"" % q for p, q in diffs), " ו-".join("\"%s\"" % p for p, q in diffs)))
            out.append("💡 הבדיקה משווה את הפלט אות אחרי אות, ולכן גם אות אחת שונה נחשבת טעות. העתק את הנוסח המדויק מהשאלה.")
            return out
    if a.replace("'", '"') == e.replace("'", '"'):
        out.append("❓ כמעט! ההבדל הוא בסוג המרכאות.")
        return out
    for i in range(min(len(al), len(el))):
        if al[i] != el[i]:
            x, y = al[i].strip(), el[i].strip()
            out.append("❓ שורה %d של הפלט: ציפינו ל-  %s  ויצא  %s" % (i + 1, y, x))
            if re.fullmatch(r"-?\d+\.0", x) and x[:-2] == y:
                out.append("💡 החילוק / תמיד נותן מספר עשרוני (32.0). לתוצאה שלמה משתמשים ב-// או ב-int(...).")
            elif re.fullmatch(r"-?\d+", x) and re.fullmatch(r"-?\d+", y):
                out.append("💡 החישוב יצא שונה. עבור על הקוד ידנית, או הוסף print באמצע כדי לראות מה יש בפתקים.")
            elif any(n in x and n not in y and re.search(r"[\"']%s[\"']" % re.escape(n), code) for n in _names_in(code)):
                n = next(n for n in _names_in(code) if n in x and n not in y and re.search(r"[\"']%s[\"']" % re.escape(n), code))
                out.append("💡 בפלט מופיעה המילה '%s' עצמה. בקוד היא בתוך מרכאות, ולכן היא טקסט ולא הפתק. בלי מרכאות מקבלים את מה שבתוך הפתק." % n)
            elif x in _names_in(code):
                out.append("💡 הודפס השם של הפתק (%s) ולא מה שיש בו. כנראה שמת אותו בתוך מרכאות. בלי מרכאות מקבלים את התוכן." % x)
            elif x.startswith("[") and not y.startswith("["):
                out.append("💡 הודפסה רשימה שלמה. אולי רצית פריט אחד ([0]), או להדפיס כל פריט בלולאה?")
            elif y.startswith("[") and not x.startswith("["):
                out.append("💡 ציפינו לרשימה שלמה. אולי הדפסת כל פריט לבד, במקום את הרשימה?")
            elif "{" in x and "}" in x and "f\"" not in code and "f'" not in code:
                out.append("💡 רואים { } בפלט. שכחת את ה-f לפני המרכאות?")
            elif y in x:
                out.append("💡 מה שרצינו נמצא בתוך מה שהודפס, אבל יש תוספת.")
            elif x in y:
                out.append("💡 חסר חלק במה שהודפס.")
            break
    else:
        if len(al) > len(el):
            out.append("❓ הודפסו %d שורות, וציפינו ל-%d. השורות הראשונות נכונות, ויש עוד שורות מיותרות." % (len(al), len(el)))
            out.append("💡 אולי יש print מיותר, או print בתוך לולאה שצריך להיות אחריה (בלי הזחה)?")
        elif len(al) < len(el):
            out.append("❓ הודפסו רק %d שורות מתוך %d. השורות שהודפסו נכונות, אבל חסר המשך." % (len(al), len(el)))
            out.append("💡 אולי הלולאה עצרה מוקדם (break?), או שחסר print?")
    if len(al) != len(el) and len(out) <= 2 and not any("שורות" in o for o in out):
        out.append("ℹ מספר השורות: הודפסו %d, ציפינו ל-%d." % (len(al), len(el)))
    return out


def explain_predict(answer, expected):
    """Feedback for 'what will be printed' questions."""
    a, e = _canon(answer), _canon(expected)
    if a == e:
        return []
    if not a:
        return ["כתוב מה לדעתך יופיע על המסך."]
    if a.strip("\"'") == e:
        return ["❓ כמעט! print לא מדפיס את המרכאות עצמן, רק את מה שבתוכן."]
    if a.replace(" ", "") == e.replace(" ", ""):
        return ["❓ כמעט! ההבדל רק ברווחים. פסיק בתוך print מוסיף רווח אחד."]
    if a.lower() == e.lower():
        return ["❓ כמעט! שים לב לאותיות גדולות/קטנות."]
    al, el = a.split("\n"), e.split("\n")
    if len(al) != len(el):
        return ["❓ מספר השורות לא מתאים: כתבת %d, וצריך %d. כל print מדפיס שורה משלו (ובלולאה, שורה בכל סיבוב)." % (len(al), len(el))]
    for i, (x, y) in enumerate(zip(al, el)):
        if x.strip() != y.strip():
            if re.fullmatch(r"-?\d+(\.\d+)?", y.strip()) and not re.fullmatch(r"-?\d+(\.\d+)?", x.strip()):
                return ["❓ בשורה %d צריך לצאת מספר. בלי מרכאות, פייתון מחשב את התוצאה." % (i + 1)]
            if re.fullmatch(r"-?\d+(\.\d+)?", x.strip()) and not re.fullmatch(r"-?\d+(\.\d+)?", y.strip()):
                return ["❓ בשורה %d לא יוצא מספר. אם יש מרכאות, זה טקסט, והוא מודפס כמו שהוא (או מודבק)." % (i + 1)]
            return ["❓ שורה %d לא מדויקת. נסה לעבור על הקוד שורה אחרי שורה, ולכתוב בצד מה יש בכל פתק." % (i + 1)]
    return []
