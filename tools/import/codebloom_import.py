# Builds unit16.js from the public lesson summaries of the CodeBloom course (used with the owners' permission).
import html, json, re, sys, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cb")
ORDER = ["intro", "python-basics", "conditions", "for-while-loops", "short-for-loops", "lists", "dicts", "functions",
         "functions-escape-room", "strings", "modules", "modules-more", "errors", "files", "course-summary"]
BASE = "https://course.codebloom.co.il/courses/python-ai-era/"


def clean(x):
    x = re.sub(r"<[^>]+>", "", x)
    return html.unescape(re.sub(r"\s+", " ", x)).strip()


def esc(x):
    return x.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


lessons = []
for i, slug in enumerate(ORDER):
    s = open(os.path.join(D, slug + ".html"), encoding="utf-8").read()
    b = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>", "", s)
    h1 = re.search(r"<h1[^>]*>([\s\S]*?)</h1>", b)
    title = clean(h1.group(1)) if h1 else slug
    a = b.find("מה לומדים בשיעור"); z = b.find("נושאים קשורים")
    seg = b[a:z] if a >= 0 else ""
    qa_at = seg.find("שאלות ותשובות")
    learn_part, qa_part = (seg[:qa_at], seg[qa_at:]) if qa_at >= 0 else (seg, "")
    learn = re.findall(r"<h3[^>]*>([\s\S]*?)</h3>\s*<p[^>]*>([\s\S]*?)</p>", learn_part)
    qa = re.findall(r"<h3[^>]*>([\s\S]*?)</h3>\s*<p[^>]*>([\s\S]*?)</p>", qa_part)
    steps = []
    normal = [(clean(h), clean(p)) for h, p in learn if not clean(h).startswith("המלכודת")]
    traps = [(clean(h), clean(p)) for h, p in learn if clean(h).startswith("המלכודת")]
    if normal:
        steps.append({"t": "text", "h": "📖 מה לומדים בשיעור", "html": "".join("<p><b>%s</b><br>%s</p>" % (esc(h), esc(p)) for h, p in normal)})
    for h, p in traps:
        steps.append({"t": "warn", "html": "<p><b>⚠ %s</b><br>%s</p>" % (esc(h), esc(p))})
    if qa:
        steps.append({"t": "text", "h": "❓ שאלות ותשובות", "html": "".join("<p><b>ש: %s</b><br>ת: %s</p>" % (esc(clean(h)), esc(clean(p))) for h, p in qa)})
    steps.append({"t": "tip", "html": "📚 מקור: <b>%s</b>, מתוך \"קורס לימוד פייתון בעידן ה-AI\" של קורסים בעידן ה-AI (course.codebloom.co.il/courses/python-ai-era/%s). מופץ ברשות בעלי האתר, בחינם ובקוד פתוח. השיעור המלא והתרגילים האינטראקטיביים נמצאים באתר." % (esc(title), slug)})
    lessons.append({"id": "16.%d" % (i + 1), "title": title, "goal": "תקציר השיעור מהקורס של CodeBloom (קורסים בעידן ה-AI).", "steps": steps})
    print(slug, "->", title, "| learn", len(normal), "traps", len(traps), "qa", len(qa), file=sys.stderr)

unit = {"num": 16, "title": "הקורס של CodeBloom: \"פייתון בעידן ה-AI\" (תקצירים)", "lessons": lessons}
out = "// תוכן מתוך course.codebloom.co.il, מופץ ברשות בעלי האתר, בחינם ובקוד פתוח. נוצר אוטומטית על ידי סקריפט ייבוא.\nwindow.UNITS = window.UNITS || [];\nwindow.UNITS.push(" + json.dumps(unit, ensure_ascii=False, indent=1) + ");\n"
open(sys.argv[1], "w", encoding="utf-8").write(out)
