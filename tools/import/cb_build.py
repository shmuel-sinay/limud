# Builds unit16.js: full CodeBloom lessons (converted) + the public Q&A summaries + solutions + credit.
# Content used with the site owners' permission (free distribution, open source).
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cb_convert import convert, ORDER, D, clean, esc
from cb_manual import MANUAL, AUTO

SOLUTIONS = {
    ("python-basics", "תרגיל 1 · print"): 'print("שלום עולם")\n',
    ("python-basics", "תרגיל 3 · input"): 'age = int(input("בת כמה את? "))\nprint(age + 1)\n',
    ("python-basics", "תרגיל 4 · מכונת העתיד"): 'year = 2026\nname = input("איך קוראים לך? ")\nborn = int(input("באיזו שנה נולדת? "))\ntarget = born + 30\nprint(f"{name}, תהיי בת 30 בשנת {target} — עוד {target - year} שנים!")\n',
    ("for-while-loops", "תרגיל 1 · for"): "total = 0\nfor i in range(10):\n    total = total + i\nprint(total)\n",
    ("for-while-loops", "תרגיל 2 · for"): "for i in range(5, 22, 4):\n    print(i)\n",
    ("for-while-loops", "תרגיל 3 · while"): "count = 1\nwhile count <= 16:\n    print(count)\n    count = count * 2\n",
    ("short-for-loops", "תרגיל 1 · ביטוי"): "result = [ i * 3 + 1 for i in range(5) ]\nprint(result)\n",
    ("short-for-loops", "תרגיל 2 · תנאי"): "result = [ i for i in range(10) if 3 <= i <= 6 ]\nprint(result)\n",
    ("short-for-loops", "תרגיל 3 · טווח"): "result = [ i * i for i in range(3, 7) ]\nprint(result)\n",
    ("short-for-loops", "תרגיל 4 · תרגום מלא"): "result = [ n for n in range(14, 21) if n % 2 == 0 ]\nprint(result)\n",
    ("short-for-loops", "תרגיל 5 · סעודת החג"): "tables = [ i + 2 for i in range(8) ]\nfull_tables = [ i for i in range(8) if tables[i] > 5 ]\nprint(tables)\nprint(full_tables)\n",
    ("lists", "תרגיל 1 · אינדקס"): 'fruits = ["תפוח", "בננה", "אגס"]\nprint(fruits[2])\n',
    ("lists", "תרגיל 2 · פרוסה"): "nums = [10, 20, 30, 40, 50, 60]\nprint(nums[2:5])\n",
    ("lists", "תרגיל 3 · שמות פעולות"): 'items = ["a", "b", "c"]\nitems.insert(0, "x")\nitems.remove("b")\nitems.append("d")\nprint(items)\n',
    ("dicts", "תרגיל 1 · קריאה לפי מפתח"): 'ages = {"דנה": 30, "רונית": 25, "מיכל": 41}\nprint(ages["רונית"])\n',
    ("dicts", "תרגיל 3 · ברירת מחדל"): 'ages = {"דנה": 30, "רונית": 25}\nprint(ages.get("שרה", 0))\n',
    ("dicts", "תרגיל 4 · מעבר על ערכים"): 'prices = {"עט": 5, "מחברת": 12, "מחק": 3}\ntotal = 0\nfor price in prices.values():\n    total = total + price\nprint(total)\n',
    ("strings", "תרגיל 1"): 'word = "python"\nprint(word.upper())\n',
}


def summary(slug):
    s = open(os.path.join(D, slug + ".html"), encoding="utf-8").read()
    b = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", "", s)
    h1 = re.search(r"<h1[^>]*>([\s\S]*?)</h1>", b)
    title = clean(h1.group(1)) if h1 else slug
    a = b.find("מה לומדים בשיעור"); z = b.find("נושאים קשורים")
    seg = b[a:z] if a >= 0 else ""
    qa_at = seg.find("שאלות ותשובות")
    qa = re.findall(r"<h3[^>]*>([\s\S]*?)</h3>\s*<p[^>]*>([\s\S]*?)</p>", seg[qa_at:]) if qa_at >= 0 else []
    return title, qa


lessons, missing = [], []
for i, slug in enumerate(ORDER):
    title, qa = summary(slug)
    steps, stats = convert(slug)
    for st in steps:
        if st["t"] == "write":
            key = (slug, st["tag"])
            st["solution"] = SOLUTIONS.get(key, "")
            if not st["solution"]:
                missing.append(key)
            if not st["q"]:
                st["q"] = "השלימו את הקוד (החליפו את ___) והריצו. הפלט הצפוי מופיע בטבלת הבדיקות."
            st["hint"] = st["hint"] or "החליפי את ___ במה שחסר, והריצי."
    # the starter of exercise 4 (two files) is in MANUAL now, with its names.py
    steps = [st for st in steps if not (st["t"] == "code" and "from names import" in st["code"])]
    if slug in AUTO:
        steps = steps + AUTO[slug]()
    steps += MANUAL.get(slug, [])
    if qa:
        steps.append({"t": "text", "h": "❓ שאלות ותשובות", "html": "".join("<p><b>ש: %s</b><br>ת: %s</p>" % (esc(clean(h)), esc(clean(p))) for h, p in qa)})
    steps.append({"t": "tip", "html": "📚 מקור: <b>%s</b>, מתוך \"קורס לימוד פייתון בעידן ה-AI\" של קורסים בעידן ה-AI (course.codebloom.co.il/courses/python-ai-era/%s). מופץ ברשות בעלי האתר, בחינם ובקוד פתוח. באתר יש גם הדגמות אינטראקטיביות שלא נכנסו לכאן." % (esc(title), slug)})
    lessons.append({"id": "16.%d" % (i + 1), "title": title, "goal": "שיעור מהקורס של CodeBloom (קורסים בעידן ה-AI).", "steps": steps})
    print(slug, stats, file=sys.stderr)

if missing:
    print("MISSING SOLUTIONS:", missing, file=sys.stderr)
unit = {"num": 16, "title": "[רשות] הקורס של CodeBloom: \"פייתון בעידן ה-AI\"", "lessons": lessons}
out = "// תוכן מתוך course.codebloom.co.il, מופץ ברשות בעלי האתר, בחינם ובקוד פתוח. נוצר אוטומטית (tools/import).\nwindow.UNITS = window.UNITS || [];\nwindow.UNITS.push(" + json.dumps(unit, ensure_ascii=False, indent=1) + ");\n"
open(sys.argv[1], "w", encoding="utf-8").write(out)
