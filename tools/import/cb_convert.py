# Converts the full CodeBloom lessons (public lesson documents, used with the owners' permission)
# into Limud lesson steps: headings + text, runnable code, write exercises with test cases, predict questions.
import html, json, os, re, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cb")
STDLIB = {"math", "random", "time", "datetime", "os", "sys", "json", "re", "string", "statistics", "collections", "itertools", "pathlib", "csv"}
ORDER = ["intro", "python-basics", "conditions", "for-while-loops", "short-for-loops", "lists", "dicts", "functions",
         "functions-escape-room", "strings", "modules", "modules-more", "errors", "files", "course-summary"]


def js_str(lit):
    q = lit[0]
    body = lit[1:-1]
    try:
        return json.loads('"' + body.replace('\\' + q, q).replace('"', '\\"').replace('\\\\"', '\\"') + '"') if q == "'" else json.loads(lit)
    except Exception:
        return body.encode("utf-8").decode("unicode_escape").encode("latin-1", "ignore").decode("utf-8", "ignore")


STR = r"(?:'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\")"


def balanced(s, i, open_ch="[", close_ch="]"):
    depth = 0
    in_str = None
    for j in range(i, len(s)):
        c = s[j]
        if in_str:
            if c == "\\":
                continue
            if c == in_str and s[j - 1] != "\\":
                in_str = None
            continue
        if c in "'\"":
            in_str = c
        elif c == open_ch:
            depth += 1
        elif c == close_ch:
            depth -= 1
            if depth == 0:
                return s[i:j + 1]
    return None


def js_to_py(lit):
    """Very small JS-literal -> Python converter for the tests arrays."""
    out, i = [], 0
    while i < len(lit):
        c = lit[i]
        if c in "'\"":
            m = re.match(STR, lit[i:])
            out.append(json.dumps(js_str(m.group(0)), ensure_ascii=False)); i += len(m.group(0)); continue
        m = re.match(r"([A-Za-z_]\w*)\s*:", lit[i:])
        if m and (not out or out[-1].rstrip()[-1:] in "{,"):
            out.append('"%s":' % m.group(1)); i += len(m.group(0)); continue
        m = re.match(r"true|false|null", lit[i:])
        if m:
            out.append({"true": "true", "false": "false", "null": "null"}[m.group(0)]); i += len(m.group(0)); continue
        out.append(c); i += 1
    txt = "".join(out)
    txt = re.sub(r",\s*([\]}])", r"\1", txt)
    return json.loads(txt)


def editors(js):
    res = {}
    for m in re.finditer(r"pyEditor\(\{", js):
        body = balanced(js, m.end() - 1, "{", "}")
        if not body:
            continue
        el = re.search(r"\bel:\s*(" + STR + ")", body)
        if not el:
            continue
        cfg = {"code": "", "hint": "", "tests": None}
        c = re.search(r"\bcode:\s*(" + STR + ")", body)
        if c: cfg["code"] = js_str(c.group(1))
        h = re.search(r"\bhint:\s*(" + STR + ")", body)
        if h: cfg["hint"] = js_str(h.group(1))
        t = re.search(r"\btests:\s*\[", body)
        if t:
            arr = balanced(body, t.end() - 1)
            try:
                cfg["tests"] = js_to_py(arr)
            except Exception as e:
                cfg["tests_error"] = str(e)
        res[js_str(el.group(1))] = cfg
    return res


def predict_answers(js):
    res = {}
    for m in re.finditer(r'\$\("(ex\d+)-check"\)', js):
        seg = js[m.end():m.end() + 1500]
        a = re.search(r'v\s*===\s*(' + STR + r')\)\s*\{\s*fb\([^,]+,\s*true,\s*(' + STR + ')', seg)
        if a:
            res[m.group(1)] = (js_str(a.group(1)), js_str(a.group(2)))
    return res


def clean(x):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", x))).strip()


def esc(x):
    return x.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


TOK = re.compile(r'<h1[^>]*>([\s\S]*?)</h1>|<h2[^>]*>([\s\S]*?)</h2>|<h3[^>]*>([\s\S]*?)</h3>|<p( class="[^"]*")?[^>]*>([\s\S]*?)</p>'
                 r'|<div id="([\w-]+-ed)"[^>]*>|<div class="exercise-code">([\s\S]*?)</div>|<div class="exercise-num">([\s\S]*?)</div>'
                 r'|<input[^>]*id="(ex\d+)-in"')


# Sentences that only make sense on the site (interactive widgets, downloading a results file).
SITE_ONLY = re.compile(r"מוריד|הורידו|ההורדה|סמנו את הטקסט|לחצו|לחצי|תלחצי|הזיזו|הזיזי|גררו|גררי|המתגים|הכפתורים|על הכפתור|לחיצה על|כרטיס|"
                       r"\"צעד הבא\"|״צעד״|בחרו תנאי|בחרו סוג|בחרי מודול|עברו בין שני המצבים|תחשפו|באתר")


def site_free(t):
    """Drops site-only sentences. Returns "" if the paragraph is a flattened interactive widget."""
    if len(re.findall(r"print\(|\w+ = [\[{\"\d]", t)) >= 2:
        return ""  # code text of a widget, flattened into one line: not readable as prose
    parts = re.split(r"(?<=[.!?])\s+", t)
    return " ".join(x for x in parts if not SITE_ONLY.search(x)).strip()


def convert(slug):
    doc = open(os.path.join(D, "doc_%s.html" % slug), encoding="utf-8").read()
    js = "\n".join(re.findall(r"<script[^>]*>([\s\S]*?)</script>", doc))
    body = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>|<footer[\s\S]*?</footer>", "", doc)
    eds, preds = editors(js), predict_answers(js)
    steps, cur, ex_title, ex_task, last_code = [], None, None, None, None
    stats = {"text": 0, "code": 0, "write": 0, "predict": 0}

    def flush():
        nonlocal cur
        if cur and cur["h"] and not cur["parts"] and cur.get("dropped"):
            cur["parts"].append("<p>(באתר יש כאן הדגמה אינטראקטיבית.)</p>")  # keeps the step, so saved answers don't shift
        if cur and cur["parts"]:
            steps.append({"t": "text", "h": cur["h"], "html": "".join(cur["parts"])}) if cur["h"] else steps.append({"t": "text", "html": "".join(cur["parts"])})
            stats["text"] += 1
        cur = None

    for m in TOK.finditer(body):
        h1, h2, h3, pcls, p, ed, excode, exnum, exin = m.groups()
        if h1 or h2 or h3:
            flush(); cur = {"h": clean(h1 or h2 or h3), "parts": []}
        elif p is not None:
            t = clean(p)
            if not t:
                continue
            if pcls and "exercise-task" in pcls:
                ex_task = t; continue
            if pcls and "exercise-note" in pcls:
                continue
            t = site_free(t)
            if not t:
                if cur is not None:
                    cur["dropped"] = True
                continue
            if cur is None:
                cur = {"h": None, "parts": []}
            cur["parts"].append("<p>%s</p>" % esc(t))
        elif exnum:
            flush(); ex_title = clean(exnum); ex_task = None
        elif excode:
            last_code = html.unescape(re.sub(r"<[^>]+>", "", excode)).strip("\n")
        elif exin:
            if exin in preds and last_code:
                ans, why = preds[exin]
                steps.append({"t": "predict", "q": esc(ex_task or "מה יודפס?"), "code": last_code, "answer": ans, "why": esc(why)})
                stats["predict"] += 1
            last_code = None; ex_title = None; ex_task = None
        elif ed:
            cfg = eds.get(ed)
            if not cfg:
                continue
            code = cfg["code"]
            tests = cfg.get("tests")
            if ex_title and tests:
                flush()
                conv = []
                for t in tests:
                    tt = {"stdin": "\n".join(t.get("inputs") or [])}
                    if "out" in t: tt["expect"] = t["out"]
                    if "has" in t: tt["has"] = t["has"]
                    if "label" in t: tt["label"] = t["label"]
                    conv.append(tt)
                steps.append({"t": "write", "tag": ex_title, "q": esc(ex_task or ""), "start": code, "tests": conv, "hint": esc(cfg.get("hint") or ""), "solution": ""})
                stats["write"] += 1
                ex_title = ex_task = None
            elif code.strip() and not code.strip().startswith("# כתבי") and "___" not in code:
                flush()
                st = {"t": "code", "code": code.rstrip("\n")}
                if "input(" in code:
                    # one sample answer per input(): a number where int() wraps it, otherwise a name
                    answers = ["5" if re.search(r"(int|float)\(\s*input", line) else "דנה" for line in code.splitlines() for _ in re.findall(r"input\(", line)]
                    st["stdin"] = "\n".join(answers)
                mods = re.findall(r"^\s*(?:import|from)\s+(\w+)", code, re.M)
                if any(m not in STDLIB for m in mods):
                    st["run"] = False
                steps.append(st)
                stats["code"] += 1
    flush()
    return steps, stats


if __name__ == "__main__":
    for slug in (sys.argv[1:] or ORDER):
        steps, stats = convert(slug)
        print(slug, stats, file=sys.stderr)
        if len(sys.argv) > 1:
            print(json.dumps(steps, ensure_ascii=False, indent=1))
