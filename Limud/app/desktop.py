# -*- coding: utf-8 -*-
"""
Limud - desktop version (tkinter). No browser and no internet needed.
Reads the lessons from course.json (exported from the web version with
tools/export_lessons.js) and runs code with the bundled Python.
Progress is shared with the browser version (data/progress.json).
"""
import json
import os
import re
import sys
import queue
import random
import threading
import tkinter as tk
from html.parser import HTMLParser
from tkinter import messagebox
from tkinter import font as tkfont

APP_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, APP_DIR)
from server import run_user_code, install_python_for_user, PROGRESS_FILE  # noqa: E402
from advice import explain_error, explain_output, explain_predict  # noqa: E402
from checker import run_tests as check_tests, want_text  # noqa: E402

with open(os.path.join(APP_DIR, "course.json"), encoding="utf-8") as _f:
    COURSE = json.load(_f)
UNITS = COURSE["units"]
GL = COURSE["glossary"]

# ---------------------------------------------------------------- colors
BG = "#f6f4ef"; PANEL = "#ffffff"; INK = "#1f2328"; MUTED = "#646a73"; LINE = "#e3dfd6"
ACCENT = "#2f6f5e"; ACCENT_SOFT = "#e3f0ec"; WARN_SOFT = "#fbeee4"
GOOD = "#1f7a43"; GOOD_SOFT = "#e6f4ea"; BAD = "#b42318"; BAD_SOFT = "#fdecea"
CODE_BG = "#1e2229"; CODE_INK = "#e6e6e6"; OUT_BG = "#0f1115"; NOTE_BG = "#fff8d6"
TOKEN_COLORS = {"k": "#ff9e64", "s": "#9ece6a", "n": "#e0af68", "c": "#7f8796", "b": "#7dcfff", "o": "#c0caf5", "f": "#bb9af7", "id": CODE_INK, "x": CODE_INK}
QUIZ = {"mc", "predict", "write"}


# ---------------------------------------------------------------- html -> blocks


class _H2B(HTMLParser):
    """Turns the lesson HTML into simple blocks: (kind, text). Inline styling is
    dropped on purpose: in Tk, mixing styles inside a Hebrew line breaks the
    right-to-left word order on screen."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks, self.buf, self.kind = [], "", "p"
        self.lists, self.row, self.cell, self.in_code = [], None, None, False

    def flush(self, kind=None):
        text = self.buf
        if self.in_code:
            for line in text.strip("\n").split("\n"):
                self.blocks.append(("code", line))
        else:
            text = re.sub(r"\s+", " ", text).strip()
            if text:
                self.blocks.append((kind or self.kind, text))
        self.buf = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("p", "h3", "h2"):
            self.flush(); self.kind = "h" if tag != "p" else "p"
        elif tag == "br":
            self.flush()
        elif tag in ("ul", "ol"):
            self.flush(); self.lists.append([tag, 0])
        elif tag == "li":
            self.flush()
            if self.lists:
                self.lists[-1][1] += 1
                self.buf = ("• " if self.lists[-1][0] == "ul" else "%d. " % self.lists[-1][1])
        elif tag == "tr":
            self.flush(); self.row = []
        elif tag in ("td", "th"):
            self.cell = ""
        elif tag == "div" and "code" in (a.get("class") or ""):
            self.flush(); self.in_code = True

    def handle_endtag(self, tag):
        if tag in ("p", "h3", "h2", "li"):
            self.flush(); self.kind = "p"
        elif tag in ("td", "th") and self.row is not None:
            self.row.append(re.sub(r"\s+", " ", self.cell or "").strip()); self.cell = None
        elif tag == "tr" and self.row is not None:
            self.blocks.append(("row", "  │  ".join(self.row))); self.row = None
        elif tag in ("ul", "ol"):
            self.flush()
            if self.lists:
                self.lists.pop()
        elif tag == "div" and self.in_code:
            self.flush(); self.in_code = False

    def handle_data(self, data):
        if self.cell is not None:
            self.cell += data
        else:
            self.buf += data


def html_blocks(s):
    p = _H2B(); p.feed(s or ""); p.flush(); return p.blocks


def plain(s):
    return " ".join(t for _, t in html_blocks(s))


def norm(s):
    return "\n".join(x.rstrip() for x in str(s).replace("\r", "").split("\n")).strip()


_HEB = re.compile(r"[\u0590-\u05FF]")
_LTR_RUN = re.compile(r"[A-Za-z0-9_\\/.\-+*=<>!%&|^~#@$'\"()\[\]{}:;,?`]+(?:[ \t]+[A-Za-z0-9_\\/.\-+*=<>!%&|^~#@$'\"()\[\]{}:;,?`]+)*")


def bidi(text):
    """In lines that mix Hebrew with code/English, wrap each code run in
    LEFT-TO-RIGHT EMBEDDING ... POP marks, so Windows keeps it in order
    (otherwise e.g. print("x") inside a Hebrew sentence comes out scrambled)."""
    if not text or not _HEB.search(text):
        return text
    out = []
    for line in text.split("\n"):
        first = re.search(r"[A-Za-z\u0590-\u05FF]", line)
        if first and not _HEB.match(first.group(0)):
            line = "\u202a" + line + "\u202c"  # a code line: keep the whole line left-to-right
        elif _HEB.search(line):
            line = _LTR_RUN.sub(lambda m: m.group(0) if not re.search(r"[A-Za-z0-9]", m.group(0)) else "\u202a" + m.group(0) + "\u202c", line)
        out.append(line)
    return "\n".join(out)


# ---------------------------------------------------------------- tokenizer (same as web)
KW = set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split())
BI = set("print input len range str int float bool list dict set tuple type open sorted sum min max abs round enumerate zip isinstance exit".split())
TOK_RE = re.compile(r"""(#[^\n]*)|([rRbBfF]{0,2}(?:\"\"\"[\s\S]*?\"\"\"|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(==|!=|<=|>=|\+=|-=|\*=|//|\*\*|->|[-+*/%=<>()\[\]{}:,.;@])|(\s+)|(\S)""")


def tokenize(src):
    out = []
    for m in TOK_RE.finditer(src):
        c, s, n, i, o, w, x = m.groups()
        if c: out.append(["c", c])
        elif s: out.append(["s", s])
        elif n: out.append(["n", n])
        elif i: out.append(["k" if i in KW else "b" if i in BI else "id", i])
        elif o: out.append(["o", o])
        elif w: out.append(["ws", w])
        else: out.append(["x", x])
    for idx, t in enumerate(out):
        if t[0] == "id":
            j = idx + 1
            while j < len(out) and out[j][0] == "ws": j += 1
            t.append(j < len(out) and out[j][1] == "(")
            t.append(idx > 0 and out[idx - 1][1] == ".")
    return out


def gloss_for(tok, explain):
    kind, v = tok[0], tok[1]
    if v in explain:
        e = explain[v]; return {"what": e} if isinstance(e, str) else e
    if kind == "s":
        return GL.get("__fstring" if v[:1] in "fF" else "__bytes" if v[:1] in "bB" else "__string")
    if kind == "n": return GL.get("__number")
    if kind == "c": return GL.get("__comment")
    if v in GL: return GL[v]
    if kind == "id" and len(tok) > 3 and tok[3] and "." + v in GL: return GL["." + v]
    if kind == "id": return GL["__userfunc"] if tok[2] else GL["__name"]
    return None


# ---------------------------------------------------------------- app
class App:
    def __init__(self, root):
        self.root = root
        self.results = queue.Queue()
        self.P = {"lessons": {}, "review": [], "playground": "", "last": None, "fs": 17}
        self.load()
        self.fs = max(10, int(round((self.P.get("fs") or 17) * 0.72)))
        root.title("לימוד – תכנות מאפס")
        root.configure(bg=BG)
        self.f_body = ("Segoe UI", self.fs); self.f_bold = ("Segoe UI", self.fs, "bold")
        self.f_h1 = ("Segoe UI", self.fs + 8, "bold"); self.f_h = ("Segoe UI", self.fs + 2, "bold")
        self.f_small = ("Segoe UI", self.fs - 2); self.f_code = ("Consolas", self.fs)

        # sidebar (right)
        side = tk.Frame(root, bg=PANEL, width=300); side.pack(side="right", fill="y")
        sb = tk.Scrollbar(side); sb.pack(side="left", fill="y")
        self.nav = tk.Text(side, font=self.f_body, bg=PANEL, fg=INK, bd=0, highlightthickness=0, wrap="word",
                           width=32, padx=10, pady=8, cursor="arrow", yscrollcommand=sb.set)
        self.nav.pack(side="right", fill="y", expand=True); sb.config(command=self.nav.yview)
        self.nav.tag_configure("item", justify="right", spacing1=3, spacing3=3, rmargin=4)
        self.nav.tag_configure("top", justify="right", spacing1=4, spacing3=4, font=self.f_body)
        self.nav.tag_configure("head", justify="right", spacing1=12, spacing3=4, font=self.f_bold, foreground=ACCENT)
        self.nav.tag_configure("done", foreground=GOOD)
        self.nav.tag_configure("cur", background=ACCENT_SOFT, foreground=ACCENT)
        self.nav.tag_configure("small", justify="right", font=self.f_small, foreground=MUTED, spacing3=6)
        self.open_unit = None
        # info panel (bottom) for word / line explanations
        info_wrap = tk.Frame(root, bg=NOTE_BG, highlightbackground=LINE, highlightthickness=1)
        info_wrap.pack(side="bottom", fill="x")
        isb = tk.Scrollbar(info_wrap); isb.pack(side="left", fill="y")
        self.info = tk.Text(info_wrap, height=6, font=self.f_body, bg=NOTE_BG, fg=INK, wrap="word", bd=0, padx=12, pady=8, yscrollcommand=isb.set)
        self.info.pack(side="left", fill="x", expand=True); isb.config(command=self.info.yview)
        self.info.tag_configure("r", justify="right"); self.info.tag_configure("w", justify="left", font=("Consolas", self.fs + 1, "bold"))
        self.set_info("👆 לחץ על מילה בקוד, או על שורה מוסברת, וההסבר יופיע כאן.")
        # scrollable main area
        wrap = tk.Frame(root, bg=BG); wrap.pack(side="left", fill="both", expand=True)
        self.canvas = tk.Canvas(wrap, bg=BG, highlightthickness=0)
        vs = tk.Scrollbar(wrap, command=self.canvas.yview); vs.pack(side="left", fill="y")
        self.canvas.pack(side="left", fill="both", expand=True); self.canvas.configure(yscrollcommand=vs.set)
        self.body = tk.Frame(self.canvas, bg=BG)
        self.win = self.canvas.create_window(0, 0, window=self.body, anchor="nw")
        self.body.bind("<Configure>", lambda e: self.canvas.configure(scrollregion=self.canvas.bbox("all")))
        self.canvas.bind("<Configure>", lambda e: self.canvas.itemconfig(self.win, width=e.width))
        root.bind_all("<MouseWheel>", self.on_wheel)
        root.bind_all("<Button-4>", lambda e: self.canvas.yview_scroll(-3, "units"))
        root.bind_all("<Button-5>", lambda e: self.canvas.yview_scroll(3, "units"))
        self.poll_results()
        last = self.P.get("last")
        if last and self.find(last): self.show_lesson(last)
        else: self.show_map()

    # ---------- persistence
    def load(self):
        try:
            with open(PROGRESS_FILE, encoding="utf-8") as f:
                d = json.load(f)
            if isinstance(d, dict) and "lessons" in d: self.P.update(d)
        except Exception:
            pass
        # the review list: {l, k} where k was a position, now the question id
        for r in self.P.get("review") or []:
            if str(r.get("k", "")).isdigit():
                f = self.find(r["l"])
                if f and int(r["k"]) < len(f[1]["steps"]) and f[1]["steps"][int(r["k"])].get("qid"):
                    r["k"] = f[1]["steps"][int(r["k"])]["qid"]

    def save(self):
        try:
            tmp = PROGRESS_FILE + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(self.P, f, ensure_ascii=False, indent=1)
            os.replace(tmp, PROGRESS_FILE)
        except Exception as e:
            print("save failed:", e)

    def st(self, lid):
        L = self.P.setdefault("lessons", {})
        if lid not in L: L[lid] = {"done": False, "ans": {}, "pre": None}
        st = L[lid]
        ans = st.setdefault("ans", {})
        # old saves keyed answers by the step's position: move them to the question's permanent id
        if any(k.isdigit() for k in ans):
            f = self.find(lid)
            if f:
                steps = f[1]["steps"]
                for k in [k for k in ans if k.isdigit()]:
                    if int(k) < len(steps) and steps[int(k)].get("qid"):
                        ans[steps[int(k)]["qid"]] = ans.pop(k)
        return st

    @staticmethod
    def step_by_key(lesson, k):
        k = str(k)
        for s in lesson["steps"]:
            if s.get("qid") == k:
                return s
        if k.isdigit() and int(k) < len(lesson["steps"]):
            return lesson["steps"][int(k)]
        return None

    def find(self, lid):
        for u in UNITS:
            for l in u["lessons"]:
                if l["id"] == lid: return u, l
        return None

    def all_lessons(self):
        return [(u, l) for u in UNITS for l in u["lessons"]]

    # ---------- generic widgets
    def on_wheel(self, e):
        w = e.widget
        if str(w) in (str(self.info), str(self.nav)): return
        self.canvas.yview_scroll(int(-e.delta / 120) * 3, "units")

    def clear(self):
        for c in self.body.winfo_children(): c.destroy()
        self.canvas.yview_moveto(0)

    def card(self, bg=PANEL, parent=None):
        f = tk.Frame(parent or self.body, bg=bg, highlightbackground=LINE, highlightthickness=1, padx=14, pady=10)
        f.pack(fill="x", padx=24, pady=7)
        return f

    def fit(self, t):
        def _fit(_=None):
            try:
                r = t.count("1.0", "end", "update", "ypixels")
                px = r[0] if isinstance(r, tuple) else r
                ls = tkfont.Font(root=t, font=t.cget("font")).metrics("linespace") or 16
                n = max(1, -(-int(px or 0) // ls))
                if int(t.cget("height")) != n: t.configure(height=n)
            except tk.TclError:
                pass
        last_w = [0]

        def _on_conf(e):
            if e.width != last_w[0]:
                last_w[0] = e.width; t.after_idle(_fit)
        t.bind("<Configure>", _on_conf, add="+")
        for ms in (30, 150, 500, 1200):
            t.after(ms, _fit)

    def rich(self, parent, html, bg=PANEL):
        """Paragraphs as Labels: a Label always sizes itself to its text,
        so nothing gets cut, whatever the font size or screen scaling."""
        box = tk.Frame(parent, bg=bg); box.pack(fill="x")
        labels = []
        for kind, text in html_blocks(html):
            if kind == "code":
                lb = tk.Label(box, text=text or " ", font=self.f_code, bg="#efece5", fg=INK, justify="left", anchor="w", padx=8)
                lb.pack(fill="x")
                continue
            font = self.f_h if kind == "h" else self.f_body
            lb = tk.Label(box, text=bidi(text), font=font, bg="#f3f1ea" if kind == "row" else bg, fg=INK, justify="right", anchor="e", wraplength=700, padx=4)
            lb.pack(fill="x", pady=(6 if kind == "h" else 2, 2))
            labels.append(lb)

        def rewrap(e):
            w = max(200, e.width - 16)
            for lb in labels:
                if int(lb.cget("wraplength")) != w: lb.configure(wraplength=w)
        box.bind("<Configure>", rewrap)
        return box

    def label(self, parent, text, font=None, fg=INK, bg=PANEL):
        lb = tk.Label(parent, text=bidi(text), font=font or self.f_body, fg=fg, bg=bg, justify="right", anchor="e", wraplength=800)
        _orig = lb.configure

        def _conf(*a, **kw):
            if "text" in kw: kw["text"] = bidi(kw["text"])
            return _orig(*a, **kw)
        lb.configure = lb.config = _conf
        lb.pack(fill="x")
        lb.bind("<Configure>", lambda e: lb.configure(wraplength=max(200, e.width - 10)))
        return lb

    def button(self, parent, text, cmd, primary=False):
        b = tk.Button(parent, text=text, command=cmd, font=self.f_body, bg=ACCENT if primary else PANEL,
                      fg="white" if primary else INK, activebackground=ACCENT_SOFT, relief="groove", padx=10, pady=2, cursor="hand2")
        b.pack(side="right", padx=4, pady=4)
        return b

    def row(self, parent, bg=PANEL):
        r = tk.Frame(parent, bg=bg); r.pack(fill="x"); return r

    def set_info(self, text, word=None):
        self.info.configure(state="normal"); self.info.delete("1.0", "end")
        if word: self.info.insert("end", word + "\n", "w")
        self.info.insert("end", bidi(text), "r"); self.info.configure(state="disabled")

    def show_gloss(self, tok, explain):
        g = gloss_for(tok, explain or {})
        if not g: return self.set_info("אין עדיין הסבר לסימן הזה.", tok[1])
        parts = []
        if g.get("say"): parts.append("מבטאים: " + g["say"])
        if g.get("lit"): parts.append("תרגום מילולי: " + g["lit"])
        if g.get("what"): parts.append(plain(g["what"]))
        if g.get("ex"): parts.append("דוגמה:\n" + g["ex"])
        self.set_info("\n".join(parts), tok[1][:60])

    def _fixed_text(self, parent, src, bg):
        """A Text whose height is exactly its number of lines (no wrapping,
        so no measuring). Long lines get a horizontal scrollbar."""
        wrap = tk.Frame(parent, bg=bg); wrap.pack(fill="x", pady=4)
        n = src.count("\n") + 1
        t = tk.Text(wrap, font=self.f_code, bg=bg, fg=CODE_INK, wrap="none", bd=0, padx=10, pady=8, height=n, cursor="arrow", insertbackground="white")
        t.pack(fill="x")
        if max((len(l) for l in src.split("\n")), default=0) > 78:
            xs = tk.Scrollbar(wrap, orient="horizontal", command=t.xview); xs.pack(fill="x")
            t.configure(xscrollcommand=xs.set)
        return t

    def code_view(self, parent, src, explain=None):
        t = self._fixed_text(parent, src, CODE_BG)
        for k, col in TOKEN_COLORS.items(): t.tag_configure("c_" + k, foreground=col)
        t.tag_configure("sel_tok", background="#5a5320")
        for i, tok in enumerate(tokenize(src)):
            if tok[0] == "ws":
                t.insert("end", tok[1]); continue
            tag = "t%d" % i
            color = "c_f" if tok[0] == "id" and tok[2] else "c_" + tok[0]
            t.insert("end", tok[1], (color, tag))
            t.tag_bind(tag, "<Button-1>", lambda e, tk_=tok, tg=tag: (t.tag_remove("sel_tok", "1.0", "end"), t.tag_add("sel_tok", tg + ".first", tg + ".last"), self.show_gloss(tk_, explain)))
            t.tag_bind(tag, "<Enter>", lambda e: t.configure(cursor="hand2"))
            t.tag_bind(tag, "<Leave>", lambda e: t.configure(cursor="arrow"))
        t.configure(state="disabled")
        return t

    def lines_view(self, parent, src, notes):
        t = self._fixed_text(parent, src, CODE_BG)
        t.tag_configure("sel_ln", background="#5a5320")
        for i, line in enumerate(src.split("\n")):
            n = (notes or {}).get(str(i + 1))
            tag = "l%d" % i
            t.insert("end", (line or " ") + ("\n" if i < src.count("\n") else ""), (tag,))
            if n:
                t.tag_bind(tag, "<Button-1>", lambda e, tg=tag, nn=n, k=i: (t.tag_remove("sel_ln", "1.0", "end"), t.tag_add("sel_ln", tg + ".first", tg + ".last"), self.set_info(plain(nn), "שורה %d" % (k + 1))))
                t.tag_bind(tag, "<Enter>", lambda e: t.configure(cursor="hand2"))
                t.tag_bind(tag, "<Leave>", lambda e: t.configure(cursor="arrow"))
        t.configure(state="disabled")
        return t

    def editor(self, parent, value, rows=None):
        t = tk.Text(parent, font=self.f_code, bg=CODE_BG, fg=CODE_INK, insertbackground="white", wrap="none", undo=True,
                    bd=0, padx=10, pady=8, height=rows or max(4, value.count("\n") + 2))
        t.insert("1.0", value)

        def on_tab(e):
            t.insert("insert", "    "); return "break"

        def on_enter(e):
            line = t.get("insert linestart", "insert")
            ind = re.match(r"\s*", line).group(0)
            if line.rstrip().endswith(":"): ind += "    "
            t.insert("insert", "\n" + ind); t.see("insert"); return "break"
        t.bind("<Tab>", on_tab); t.bind("<Return>", on_enter)
        t.pack(fill="x", pady=4)
        return t

    def output_box(self, parent):
        """Output area: program output (LTR, fixed height = lines) + a separate
        Hebrew explanation label. Hidden until the first run."""
        wrap = tk.Frame(parent, bg=PANEL)
        t = tk.Text(wrap, font=self.f_code, bg=OUT_BG, fg="#e8e8e8", wrap="none", bd=0, padx=10, pady=8, height=1)
        t.tag_configure("err", foreground="#ff8a80"); t.tag_configure("meta", foreground="#8b93a1")
        t.pack(fill="x")
        xs = tk.Scrollbar(wrap, orient="horizontal", command=t.xview); t.configure(xscrollcommand=xs.set)
        adv = tk.Label(wrap, text="", font=self.f_body, bg="#fff3c4", fg=INK, justify="right", anchor="e", padx=10, pady=6, wraplength=700)
        adv.bind("<Configure>", lambda e: adv.configure(wraplength=max(200, e.width - 24)))
        t.wrap_frame, t.xs, t.adv = wrap, xs, adv
        return t

    def show_output(self, box, res, src=None):
        box.configure(state="normal"); box.delete("1.0", "end")
        if res.get("stdout"): box.insert("end", res["stdout"].rstrip("\n") + "\n")
        if res.get("stderr"): box.insert("end", res["stderr"].rstrip("\n") + "\n", "err")
        if not res.get("stdout") and not res.get("stderr"): box.insert("end", "(התוכנית רצה ולא הדפיסה כלום)\n", "meta")
        code = res.get("code", 0)
        if code is not None and code >= 0:
            box.insert("end", "exit code: %d %s" % (code, "= הצלחה" if code == 0 else "= הייתה שגיאה"), "meta")
        text = box.get("1.0", "end-1c")
        box.configure(height=min(30, text.count("\n") + 1), state="disabled")
        if max((len(l) for l in text.split("\n")), default=0) > 78:
            box.xs.pack(fill="x", after=box)
        else:
            box.xs.pack_forget()
        lines = explain_error(src, res["stderr"]) if (src is not None and res.get("stderr")) else []
        if lines:
            box.adv.configure(text=bidi("🧠 מה קרה כאן:\n" + "\n".join(lines))); box.adv.pack(fill="x", pady=(4, 0))
        else:
            box.adv.pack_forget()
        if not box.wrap_frame.winfo_ismapped(): box.wrap_frame.pack(fill="x", pady=4)

    def files_box(self, c, s, editable):
        """Extra files next to the main code (s["files"]), so it can import them.
        Returns a function that gives their current text."""
        files = s.get("files") or {}
        if not files:
            return lambda: None
        self.label(c, "📁 בתיקייה יש %d קבצים. הקוד הראשי נמצא למטה, ואלה הקבצים שלידו:" % (len(files) + 1), self.f_small, MUTED)
        eds = {}
        for name, text in files.items():
            self.label(c, "📄 " + name, self.f_bold, ACCENT)
            if editable:
                eds[name] = self.editor(c, text)
            else:
                self.code_view(c, text, None)
        self.label(c, "📄 %s (הקוד הראשי)" % s.get("main", "main.py"), self.f_bold, ACCENT)
        def get():
            return {n: (eds[n].get("1.0", "end-1c") if n in eds else t) for n, t in files.items()}
        get.eds = eds  # so "show solution" can fill them too
        return get

    def run_async(self, code, stdin, done, quiet=False, files=None):
        """Runs code in a background thread; the result is handed back to the
        UI thread through a queue (Tk must only be touched from the UI thread)."""
        def work():
            try:
                res = run_user_code(code, stdin or "", quiet, files)
            except Exception as e:
                res = {"stdout": "", "stderr": "שגיאה פנימית בהרצה: %s" % e, "code": -1}
            self.results.put((done, res))
        threading.Thread(target=work, daemon=True).start()

    def poll_results(self):
        try:
            while True:
                done, res = self.results.get_nowait()
                try:
                    done(res)
                except Exception as e:
                    print("callback failed:", e)
        except queue.Empty:
            pass
        self.root.after(80, self.poll_results)

    # ---------- sidebar
    def points(self):
        n = 0
        for st in (self.P.get("lessons") or {}).values():
            n += sum(1 for v in (st.get("ans") or {}).values() if v) * 10 + (20 if st.get("done") else 0)
        return n

    def refresh_nav(self, cur=None):
        nav = self.nav
        if isinstance(cur, tuple):
            f = self.find(cur[1])
            if f: self.open_unit = f[0]["num"]
        nav.configure(state="normal"); nav.delete("1.0", "end")
        counter = [0]
        cur_index = [None]

        def add(text, action, tags=("item",)):
            counter[0] += 1
            tg = "n%d" % counter[0]
            all_tags = list(tags) + [tg]
            if action is not None and action == cur:
                all_tags.append("cur"); cur_index[0] = nav.index("end-1c")
            nav.insert("end", bidi(text) + "\n", tuple(all_tags))
            if action is not None:
                nav.tag_bind(tg, "<Button-1>", lambda e, a=action: self.nav_go(a))
                nav.tag_bind(tg, "<Enter>", lambda e: nav.configure(cursor="hand2"))
                nav.tag_bind(tg, "<Leave>", lambda e: nav.configure(cursor="arrow"))
        pts = self.points()
        add("⭐ %d נקודות · רמה %d" % (pts, pts // 200 + 1), None, ("head",))
        n_review = len(self.P.get("review") or [])
        add("🗺 מפת הקורס והתוכנית", "map", ("top",))
        add("↺ חזרה על טעויות" + (" (%d)" % n_review if n_review else ""), "review", ("top",))
        add("⌨ מגרש משחקים", "play", ("top",))
        add("א מילון מונחים", "glossary", ("top",))
        add("⚙ הגדרות", "settings", ("top",))
        for u in UNITS:
            done = sum(1 for l in u["lessons"] if self.st(l["id"])["done"])
            is_open = u["num"] == self.open_unit
            add(("▾ " if is_open else "◂ ") + "יחידה %d: %s" % (u["num"], u["title"]), ("u", u["num"]), ("head",))
            add("%d מתוך %d שיעורים" % (done, len(u["lessons"])), None, ("small",))
            if is_open:
                for l in u["lessons"]:
                    d = self.st(l["id"])["done"]
                    add(("✓ " if d else "○ ") + l["title"], ("l", l["id"]), ("item", "done") if d else ("item",))
        nav.configure(state="disabled")
        if cur_index[0]: nav.see(cur_index[0])

    def nav_go(self, a):
        if a == "map": self.show_map()
        elif a == "review": self.show_review()
        elif a == "play": self.show_play()
        elif a == "glossary": self.show_glossary()
        elif a == "settings": self.show_settings()
        elif a[0] == "u":
            self.open_unit = None if self.open_unit == a[1] else a[1]
            y = self.nav.yview()[0]; self.refresh_nav(None); self.nav.yview_moveto(y)
        elif a[0] == "l": self.show_lesson(a[1])

    # ---------- quiz widgets
    def mc_widget(self, parent, s, answered, on_done, tag="שאלה"):
        c = self.card(parent=parent)
        self.label(c, tag, self.f_small, ACCENT)
        self.rich(c, s["q"])
        if s.get("code"): self.code_view(c, s["code"], s.get("explain"))
        fb = self.label(c, "", self.f_body)
        buttons = []

        def pick(i):
            ok = i == s["a"]
            b = buttons[i]
            if ok:
                b.configure(bg=GOOD_SOFT)
                for x in buttons: x.configure(state="disabled")
                fb.configure(text="✓ נכון! " + plain(s.get("why", "")), fg=GOOD)
            else:
                b.configure(bg=BAD_SOFT, state="disabled")
                w = (s.get("wrong") or {}).get(str(i)) if isinstance(s.get("wrong"), dict) else None
                fb.configure(text="✗ לא בדיוק. " + (plain(w) if w else "נסה שוב."), fg=BAD)
            on_done(ok)
        # shuffled every time, so the place of the right answer gives nothing away (buttons[i] stays option i)
        order = list(range(len(s["opts"])))
        if not s.get("noShuffle"):
            random.shuffle(order)
        buttons = [None] * len(order)
        for i in order:
            o = s["opts"][i]
            b = tk.Button(c, text=bidi(plain(o)), font=self.f_body, bg=PANEL, fg=INK, anchor="e", justify="right", relief="groove",
                          padx=10, pady=4, cursor="hand2", command=lambda k=i: pick(k), wraplength=760)
            b.pack(fill="x", pady=2, before=fb)
            b.bind("<Configure>", lambda e, bb=b: bb.configure(wraplength=max(200, e.width - 30)))
            buttons[i] = b
        if answered:
            buttons[s["a"]].configure(bg=GOOD_SOFT)
            for x in buttons: x.configure(state="disabled")
            fb.configure(text="✓ " + plain(s.get("why", "") or "נענה."), fg=GOOD)
        return c

    def predict_widget(self, parent, s, answered, on_done, on_wrong, tag="מה יופיע על המסך?"):
        c = self.card(parent=parent)
        self.label(c, tag, self.f_small, ACCENT)
        self.rich(c, s.get("q") or "קרא את הקוד וכתוב בדיוק מה יופיע על המסך כשנריץ אותו:")
        self.files_box(c, s, False)
        self.code_view(c, s["code"], s.get("explain"))
        ans = tk.Text(c, font=self.f_code, height=max(1, str(s["answer"]).count("\n") + 1), bd=1, relief="solid", padx=6, pady=4)
        ans.pack(fill="x", pady=4)
        r = self.row(c)
        fb = self.label(c, "")
        tries = [0]

        def check():
            val = ans.get("1.0", "end")
            ok = norm(val) == norm(s["answer"]) or any(norm(val) == norm(a) for a in s.get("alt", []))
            tries[0] += 1
            if ok:
                fb.configure(text="✓ מדויק! " + plain(s.get("why", "")), fg=GOOD); bc.configure(state="disabled"); on_done(True)
            else:
                tips = explain_predict(val, s["answer"])
                fb.configure(text="✗ " + (" ".join(tips) if tips else "לא בדיוק. שים לב לכל תו, לרווחים ולשורות.") + (" רמז: " + plain(s["hint"]) if s.get("hint") else ""), fg=BAD)
                on_wrong()
                if tries[0] >= 2: br.pack(side="right", padx=4)

        def reveal():
            ans.delete("1.0", "end"); ans.insert("1.0", s["answer"])
            fb.configure(text="התשובה מופיעה בתיבה. " + plain(s.get("why", "")) + " (השאלה נכנסה לחזרה)", fg=BAD)
            bc.configure(state="disabled"); br.pack_forget(); on_done(False)
        bc = self.button(r, "בדוק", check, True)
        br = tk.Button(r, text="הראה תשובה", command=reveal, font=self.f_body, relief="groove")
        if answered:
            ans.insert("1.0", s["answer"]); bc.configure(state="disabled"); fb.configure(text="✓ " + plain(s.get("why", "")), fg=GOOD)
        return c

    def write_widget(self, parent, s, answered, on_done, tag="תרגיל כתיבה"):
        c = self.card(parent=parent)
        self.label(c, tag, self.f_small, "#b4541a")
        self.rich(c, s["q"])
        tests = s.get("tests")
        if tests:
            shown = [t for t in tests if not t.get("hidden")]
            col = "קריאה" if tests[0].get("call") else "קלט"
            self.label(c, "🧪 מקרי בדיקה: הקוד שלך ייבדק מול %d בדיקות%s" % (len(tests), ", חלקן מוסתרות" if len(shown) < len(tests) else ""), self.f_bold)
            lines = []
            for i, t in enumerate(shown):
                inp = t.get("label") or t.get("call") or t.get("setvar") or (t.get("stdin") or "(בלי קלט)").replace("\n", " | ")
                lines.append("%d)  %s:  %s      ←  ציפינו:  %s" % (i + 1, col, inp, want_text(t).replace("\n", " | ")))
            tv = self._fixed_text(c, "\n".join(lines), "#f3f1ea"); tv.configure(fg=INK); tv.insert("1.0", "\n".join(lines)); tv.configure(state="disabled")
        get_files = self.files_box(c, s, True)
        ed = self.editor(c, s.get("start", ""), s.get("rows"))
        sin = None
        if "stdin" in s and not tests:
            self.label(c, "קלט שיישלח לתוכנית:", self.f_small, MUTED)
            sin = tk.Text(c, font=self.f_code, height=max(1, s["stdin"].count("\n") + 1), bd=1, relief="solid"); sin.insert("1.0", s["stdin"]); sin.pack(fill="x")
        r = self.row(c)
        out = self.output_box(c)
        fb = self.label(c, "")
        fails = [0]

        def done(res):
            brun.configure(state="normal")
            code = ed.get("1.0", "end-1c")
            self.show_output(out, res, code)
            problems = []
            if "expect" in s and norm(res.get("stdout", "")) != norm(s["expect"]) and not res.get("stderr"):
                problems.extend(explain_output(code, res.get("stdout", ""), s["expect"]) or ["הפלט עוד לא בדיוק מה שביקשנו."])
                problems.append("הפלט שצריך לצאת:\n" + s["expect"])
            for rule in s.get("codeHas", []):
                if not re.search(rule["re"], code, re.M): problems.append(plain(rule["msg"]))
            for rule in s.get("outHas", []):
                if not re.search(rule["re"], res.get("stdout", ""), re.M): problems.append(plain(rule["msg"]))
            if res.get("stderr") and not s.get("allowError"):
                problems.insert(0, "התוכנית נעצרה עם שגיאה. ההסבר מופיע בצהוב, מתחת לפלט.")
            if not problems:
                fb.configure(text="✓ מצוין! עובד. " + plain(s.get("why", "")), fg=GOOD); on_done(True)
            else:
                fails[0] += 1
                fb.configure(text="✗ " + "\n".join(problems), fg=BAD)
                if fails[0] >= 2: bsol.pack(side="right", padx=4)

        def run_tests():
            code = ed.get("1.0", "end-1c")
            files = get_files()

            def work():
                try:
                    r = check_tests(code, tests, files, s.get("codeHas", []))
                except Exception as e:
                    r = {"results": [], "passed": 0, "problems": ["שגיאה פנימית בבדיקה: %s" % e], "advice": [], "first_fail": None}
                self.results.put((lambda res: finish_tests(res), r))
            threading.Thread(target=work, daemon=True).start()

        def finish_tests(r):
            brun.configure(state="normal")
            report = ["%s בדיקה %d: %s  ←  ציפינו: %s  |  יצא: %s" % ("✓" if x["ok"] else "✗", i + 1, x["input"].replace("\n", " | "), x["want"].replace("\n", " | "), x["got"].strip().replace("\n", " | "))
                      for i, x in enumerate(r["results"])]
            box = "\n".join(report)
            out.configure(state="normal"); out.delete("1.0", "end"); out.insert("end", box)
            out.configure(height=min(30, box.count("\n") + 1), state="disabled")
            out.adv.pack_forget()
            if not out.wrap_frame.winfo_ismapped(): out.wrap_frame.pack(fill="x", pady=4)
            passed, problems = r["passed"], [plain(p) for p in r["problems"]]
            if passed == len(tests) and not problems:
                fb.configure(text="✓ כל %d הבדיקות עברו! %s" % (len(tests), plain(s.get("why", ""))), fg=GOOD); on_done(True)
            else:
                fails[0] += 1
                msg = ["עברו %d מתוך %d בדיקות." % (passed, len(tests))] if passed < len(tests) else []
                msg += problems
                if r["first_fail"] is not None and r["advice"]:
                    msg.append("🧠 בבדיקה %d:\n" % (r["first_fail"] + 1) + "\n".join(r["advice"]))
                fb.configure(text="✗ " + "\n".join(msg), fg=BAD)
                if fails[0] >= 2: bsol.pack(side="right", padx=4)

        def run():
            brun.configure(state="disabled")
            if tests:
                return run_tests()
            self.run_async(ed.get("1.0", "end-1c"), sin.get("1.0", "end-1c") if sin else s.get("stdin", ""), done, False, get_files())

        def show_solution():
            ed.delete("1.0", "end"); ed.insert("1.0", s.get("solution", ""))
            for n, text in (s.get("solutionFiles") or {}).items():
                if n in getattr(get_files, "eds", {}):
                    get_files.eds[n].delete("1.0", "end"); get_files.eds[n].insert("1.0", text)
            fb.configure(text="זה פתרון אפשרי. הרץ אותו, ואחר כך נסה לכתוב שוב בעצמך בלי להסתכל.", fg=INK)
        brun = self.button(r, "▶ הרץ ובדוק", run, True)
        self.button(r, "💡 רמז", lambda: fb.configure(text="💡 " + plain(s.get("hint", "קרא שוב את ההסבר.")), fg=INK))
        bsol = tk.Button(r, text="הראה פתרון", command=show_solution, font=self.f_body, relief="groove")
        if answered:
            ed.delete("1.0", "end"); ed.insert("1.0", s.get("solution", "")); fb.configure(text="✓ בוצע.", fg=GOOD)
        return c

    def code_widget(self, parent, s):
        c = self.card(parent=parent)
        if s.get("h"): self.label(c, s["h"], self.f_h)
        if s.get("html"): self.rich(c, s["html"])
        if s.get("lang") == "lines":
            self.label(c, "👆 לחץ על כל שורה כדי לראות מה היא אומרת (בתחתית החלון)", self.f_small, MUTED)
            self.lines_view(c, s["code"], s.get("notes"))
        elif s.get("lang") == "text":
            self.lines_view(c, s["code"], {})
        else:
            self.label(c, "👆 לחץ על כל מילה בקוד כדי לראות מה היא אומרת (בתחתית החלון)", self.f_small, MUTED)
            get_files = self.files_box(c, s, s.get("run", True))
            view = self.code_view(c, s["code"], s.get("explain"))
            ed = None
            sin = None
            if "stdin" in s:
                self.label(c, "מה שתקליד במקלדת לתוכנית (קלט):", self.f_small, MUTED)
                sin = tk.Text(c, font=self.f_code, height=max(1, s["stdin"].count("\n") + 1), bd=1, relief="solid"); sin.insert("1.0", s["stdin"]); sin.pack(fill="x")
            if s.get("run", True):
                r = self.row(c)
                out = self.output_box(c)
                state = {"ed": None}

                def run():
                    brun.configure(state="disabled")
                    code = state["ed"].get("1.0", "end-1c") if state["ed"] else s["code"]
                    self.run_async(code, sin.get("1.0", "end-1c") if sin else "", lambda res, c=code: (brun.configure(state="normal"), self.show_output(out, res, c)), False, get_files())

                def edit():
                    if state["ed"] is None:
                        state["ed"] = self.editor(c, s["code"]); state["ed"].pack_forget()
                    view.master.pack_forget(); state["ed"].pack(fill="x", pady=4, before=r); state["ed"].focus_set()
                brun = self.button(r, "▶ הרץ", run, True)
                self.button(r, "✎ שנה את הקוד ונסה", edit)
        if s.get("after"): self.rich(c, s["after"])
        return c

    # ---------- lesson
    def add_review(self, lid, key):
        R = self.P.setdefault("review", [])
        if not any(x["l"] == lid and x["k"] == key for x in R): R.append({"l": lid, "k": key})

    def show_lesson(self, lid):
        f = self.find(lid)
        if not f: return self.show_map()
        u, l = f
        st = self.st(lid)
        self.P["last"] = lid; self.save()
        self.refresh_nav(("l", lid)); self.clear()
        head = tk.Frame(self.body, bg=BG, padx=24, pady=10); head.pack(fill="x")
        self.label(head, "יחידה %d · %s" % (u["num"], u["title"]), self.f_small, MUTED, BG)
        self.label(head, l["title"], self.f_h1, INK, BG)
        if l.get("goal"): self.label(head, "🎯 " + plain(l["goal"]), self.f_body, MUTED, BG)
        if l.get("mashal"):
            mc = self.card("#fff8e6")
            self.label(mc, "💡 משל", self.f_h, bg="#fff8e6")
            self.label(mc, plain(l["mashal"][0]), bg="#fff8e6")
            self.label(mc, "והנמשל: " + plain(l["mashal"][1]), self.f_bold, bg="#fff8e6")
        steps_frame = tk.Frame(self.body, bg=BG); steps_frame.pack(fill="x")

        if l.get("pre") and st.get("pre") is None and not st["done"]:
            c = self.card(ACCENT_SOFT, steps_frame)
            self.label(c, "בדיקה מקדימה (2 שאלות)", self.f_h, bg=ACCENT_SOFT)
            self.label(c, "אם תענה נכון על שתיהן בניסיון הראשון, תוכל לדלג על השיעור.", bg=ACCENT_SOFT)
            results = {}

            def pre_done(i, ok):
                if i not in results: results[i] = ok
                if ok and len(results) == len(l["pre"]) and all(i2 in results for i2 in range(len(l["pre"]))):
                    end = self.card(GOOD_SOFT, steps_frame); r = self.row(end, GOOD_SOFT)
                    if all(results.values()):
                        self.label(end, "יפה! עברת את הבדיקה. אפשר לדלג, או ללמוד בכל זאת.", self.f_h, bg=GOOD_SOFT)
                        self.button(r, "דלג לשיעור הבא", lambda: (st.update(pre="pass", done=True, skipped=True), self.save(), self.go_next(lid)), True)
                        self.button(r, "אלמד בכל זאת", lambda: (st.update(pre="pass"), self.save(), self.show_lesson(lid)))
                    else:
                        self.label(end, "מצוין, עכשיו אנחנו יודעים מה ללמוד.", self.f_h, bg=GOOD_SOFT)
                        self.button(r, "התחל את השיעור", lambda: (st.update(pre="fail"), self.save(), self.show_lesson(lid)), True)
            for i, q in enumerate(l["pre"]):
                if q["t"] == "predict":
                    self.predict_widget(steps_frame, q, False, lambda ok, k=i: pre_done(k, ok), lambda k=i: results.setdefault(k, False), "בדיקה %d" % (i + 1))
                else:
                    self.mc_widget(steps_frame, q, False, lambda ok, k=i: pre_done(k, ok), "בדיקה %d" % (i + 1))
            return

        def lesson_end(frame):
            end = self.card(GOOD_SOFT, frame)
            self.label(end, "🎉 סיימת את השיעור!", self.f_h, bg=GOOD_SOFT)
            if l.get("summary"): self.rich(end, l["summary"], GOOD_SOFT)
            r = self.row(end, GOOD_SOFT)
            self.button(r, "לשיעור הבא ←", lambda: self.go_next(lid), True)
            if not st["done"]:
                st["done"] = True; self.save(); self.refresh_nav(("l", lid))
        self.mount_steps(steps_frame, lid, l["steps"], st, lesson_end)

        # the same topic explained differently (CodeBloom, unit 16): optional, folded, never blocks the lesson
        for xid in l.get("extra", []):
            f2 = self.find(xid)
            if not f2: continue
            xl, xst = f2[1], self.st(xid)
            box = self.card("#f4f8f6")
            head = tk.Frame(box, bg="#f4f8f6"); head.pack(fill="x")
            inner = tk.Frame(box, bg="#f4f8f6")
            shown = [False]

            def toggle(inner=inner, shown=shown, xid=xid, xl=xl, xst=xst):
                if shown[0]:
                    inner.pack_forget(); shown[0] = False; return
                inner.pack(fill="x"); shown[0] = True
                if not inner.winfo_children():
                    self.label(inner, "זה לא חובה, והשיעור שלך כבר נחשב גם בלי זה. התשובות כאן נשמרות בשיעור %s." % xid, self.f_small, MUTED, "#f4f8f6")
                    xframe = tk.Frame(inner, bg="#f4f8f6"); xframe.pack(fill="x")

                    def x_end(frame, xst=xst):
                        c = self.card(GOOD_SOFT, frame)
                        self.label(c, "סיימת גם את ההסבר הנוסף 👏", self.f_h, bg=GOOD_SOFT)
                        if not xst["done"]:
                            xst["done"] = True; self.save(); self.refresh_nav(("l", lid))
                    self.mount_steps(xframe, xid, xl["steps"], xst, x_end)
            self.button(head, "📚 רוצה הסבר נוסף? אותו נושא בקורס של CodeBloom: %s%s ▾" % (xl["title"], " ✓" if xst["done"] else ""), toggle)

    def mount_steps(self, steps_frame, lid, steps, st, on_end):
        """Shows the steps one after another: each question must be answered before the next steps appear.
        on_end(frame) draws what comes after the last step."""
        def render():
            for ch in steps_frame.winfo_children(): ch.destroy()
            for i, s in enumerate(steps):
                key = s.get("qid") or str(i)
                if s["t"] in ("text", "tip", "warn"):
                    c = self.card({"tip": ACCENT_SOFT, "warn": WARN_SOFT}.get(s["t"], PANEL), steps_frame)
                    if s.get("h"): self.label(c, s["h"], self.f_h, bg=c["bg"])
                    self.rich(c, s["html"], c["bg"])
                elif s["t"] == "code":
                    self.code_widget(steps_frame, s)
                else:
                    answered = bool(st["ans"].get(key))

                    def on_done(ok, k=key, t=s["t"]):
                        if not ok: self.add_review(lid, k)
                        if ok or t != "mc":
                            if not st["ans"].get(k):
                                st["ans"][k] = True; self.save()
                                y = self.canvas.yview()[0]
                                self.root.after(900 if ok else 1400, lambda: (render(), self.root.after(80, lambda: self.canvas.yview_moveto(y))))
                        else:
                            self.save()
                    if s["t"] == "mc": self.mc_widget(steps_frame, s, answered, on_done)
                    elif s["t"] == "predict": self.predict_widget(steps_frame, s, answered, on_done, lambda k=key: (self.add_review(lid, k), self.save()))
                    else: self.write_widget(steps_frame, s, answered, on_done, ("תרגיל כתיבה · " + s["tag"]) if s.get("tag") else "תרגיל כתיבה")
                    if not answered: return
            on_end(steps_frame)
        render()

    def go_next(self, lid):
        a = self.all_lessons()
        for i, (u, l) in enumerate(a):
            if l["id"] == lid and i + 1 < len(a): return self.show_lesson(a[i + 1][1]["id"])
        self.show_map()

    # ---------- other pages
    def page_title(self, title, sub=None):
        head = tk.Frame(self.body, bg=BG, padx=24, pady=10); head.pack(fill="x")
        self.label(head, title, self.f_h1, INK, BG)
        if sub: self.label(head, sub, self.f_body, MUTED, BG)

    def show_map(self):
        self.refresh_nav("map"); self.clear()
        al = self.all_lessons(); dn = sum(1 for _, l in al if self.st(l["id"])["done"])
        self.page_title("מפת הקורס", "המטרה: להבין מה קורה במחשב ובקוד, ולכתוב סקריפטים לבד. הושלמו %d מתוך %d שיעורים." % (dn, len(al)))
        nxt = next((l for _, l in al if not self.st(l["id"])["done"]), None)
        if nxt:
            c = self.card(ACCENT_SOFT); self.label(c, "להמשיך מאיפה שעצרת: " + nxt["title"], self.f_h, bg=ACCENT_SOFT)
            self.button(self.row(c, ACCENT_SOFT), "המשך ←", lambda: self.show_lesson(nxt["id"]), True)
        core = COURSE.get("core") or []
        core_ls = [l for u in UNITS if u["num"] in core for l in u["lessons"]]
        core_dn = sum(1 for l in core_ls if self.st(l["id"])["done"])
        if core_ls and core_dn == len(core_ls):
            import datetime
            gold = "#fffaf0"
            cert = tk.Frame(self.body, bg=gold, highlightbackground="#b8962e", highlightthickness=3, padx=20, pady=18)
            cert.pack(fill="x", padx=24, pady=10)
            tk.Label(cert, text="🏅 תעודת סיום", font=self.f_body, fg="#8a6d1d", bg=gold).pack()
            tk.Label(cert, text=self.P.get("name") or "הלומד", font=("Segoe UI", self.fs + 14, "bold"), fg=INK, bg=gold).pack(pady=6)
            tk.Label(cert, text=bidi("סיים בהצלחה את כל %d שיעורי הליבה בקורס \"תכנות מאפס\",\nכולל סדנת כתיבת סקריפטים לבד וחדר הבריחה." % len(core_ls)), font=self.f_body, bg=gold, justify="center").pack()
            tk.Label(cert, text="%s · %d נקודות" % (datetime.date.today().strftime("%d/%m/%Y"), self.points()), font=self.f_small, fg=MUTED, bg=gold).pack(pady=(6, 0))
        elif core_ls:
            c = self.card(); self.label(c, "🏅 בדרך לתעודה", self.f_h)
            self.label(c, "%d מתוך %d שיעורי ליבה הושלמו. כשתסיים את כולם, תופיע כאן תעודת סיום עם השם שלך%s." % (core_dn, len(core_ls), "" if self.P.get("name") else " (את השם מכניסים בהגדרות)"))
        if COURSE.get("week"):
            by_id = {l["id"]: l for u in UNITS for l in u["lessons"]}
            planned = [x for d in COURSE["week"] for x in d.get("ids", []) if x in by_id]
            today = [x for x in planned if not self.st(x)["done"]][:COURSE.get("daily", 2)]
            if today:
                c = self.card(ACCENT_SOFT); self.label(c, "🎯 היעד להיום: %d שיעורים" % len(today), self.f_h, bg=ACCENT_SOFT)
                r = tk.Frame(c, bg=ACCENT_SOFT); r.pack(fill="x")
                for x in today:
                    self.button(r, "%s · %s" % (x, by_id[x]["title"]), lambda x=x: self.show_lesson(x))
                self.label(c, "זה מספיק להיום. עדיף מעט כל יום מאשר הרבה פעם בשבוע.", self.f_small, MUTED, ACCENT_SOFT)
            c = self.card(); self.label(c, "התוכנית: 7 שבועות (בערך 2 שיעורים ביום, 6 ימים בשבוע)", self.f_h)
            for d in COURSE["week"]:
                ls = [x for x in d.get("ids", []) if x in by_id]
                k = sum(1 for x in ls if self.st(x)["done"])
                self.label(c, "שבוע %d: %s  —  %d/%d %s" % (d["week"], d["title"], k, len(ls), "✓" if ls and k == len(ls) else ""))
            self.label(c, "אחרי התוכנית: יחידות ההעשרה (אנדרואיד) והקורס של CodeBloom.", self.f_small, MUTED)
        for m in COURSE.get("map", []):
            c = self.card(); self.label(c, "%d. %s" % (m["num"], m["title"]), self.f_h); self.label(c, plain(m["desc"]), fg=MUTED)
        c = self.card(); self.label(c, "איך עובדים", self.f_h)
        self.rich(c, "<ul><li>לחץ על מילה בקוד: ההסבר (הגייה, תרגום, מה זה עושה) מופיע בפס הצהוב בתחתית.</li><li>▶ הרץ: הקוד רץ באמת, בפייתון שבתוך התוכנה.</li><li>✎ שנה ונסה: הדרך הכי טובה ללמוד. אי אפשר לקלקל כלום.</li><li>אי אפשר להתקדם בלי לענות נכון. טעות נכנסת לחזרה על טעויות.</li></ul>")

    def show_review(self):
        self.refresh_nav("review"); self.clear()
        self.page_title("חזרה על טעויות", "שאלות שטעית בהן. תשובה נכונה מוציאה אותן מהרשימה.")
        items = list(self.P.get("review") or [])
        if not items:
            self.label(self.card(GOOD_SOFT), "אין כרגע מה לחזור עליו 👍", self.f_h, bg=GOOD_SOFT); return
        for it in items:
            f = self.find(it["l"])
            if not f: continue
            s = self.step_by_key(f[1], it["k"])
            if s is None: continue

            def ok_cb(ok, it=it):
                if ok:
                    self.P["review"] = [x for x in self.P.get("review", []) if not (x["l"] == it["l"] and x["k"] == it["k"])]
                    self.save(); self.refresh_nav("review")
            if s["t"] == "mc": self.mc_widget(self.body, s, False, ok_cb, "חזרה · " + f[1]["title"])
            elif s["t"] == "predict": self.predict_widget(self.body, s, False, ok_cb, lambda: None, "חזרה · " + f[1]["title"])
            elif s["t"] == "write": self.write_widget(self.body, s, False, ok_cb, "חזרה · " + f[1]["title"])

    def show_play(self):
        self.refresh_nav("play"); self.clear()
        self.page_title("מגרש משחקים", "כותבים כל קוד שרוצים ומריצים. אי אפשר לקלקל כלום.")
        c = self.card()
        ed = self.editor(c, self.P.get("playground") or '# כתוב כאן קוד ולחץ "הרץ"\nprint("שלום")\n', 16)
        self.label(c, "קלט (אם התוכנית משתמשת ב-input, כל שורה היא תשובה אחת):", self.f_small, MUTED)
        sin = tk.Text(c, font=self.f_code, height=2, bd=1, relief="solid"); sin.pack(fill="x")
        r = self.row(c); out = self.output_box(c)

        def run():
            self.P["playground"] = ed.get("1.0", "end-1c"); self.save()
            b.configure(state="disabled")
            self.run_async(self.P["playground"], sin.get("1.0", "end-1c"), lambda res: (b.configure(state="normal"), self.show_output(out, res, self.P["playground"])))
        b = self.button(r, "▶ הרץ", run, True)

    def show_glossary(self):
        self.refresh_nav("glossary"); self.clear()
        self.page_title("מילון מונחים", "כל מילה בקורס, עם הגייה ותרגום מילולי.")
        c = self.card()
        q = tk.Entry(c, font=self.f_body, justify="right"); q.pack(fill="x", pady=4)
        box = tk.Text(c, font=self.f_body, wrap="word", height=30, bd=0)
        box.tag_configure("r", justify="right"); box.tag_configure("w", justify="right", font=self.f_bold, foreground=ACCENT)
        box.pack(fill="both", expand=True)
        keys = sorted([k for k in GL if not k.startswith("__")], key=str.lower)

        def draw(_=None):
            s = q.get().strip().lower()
            box.configure(state="normal"); box.delete("1.0", "end")
            for k in keys:
                g = GL[k]
                text = " ".join(x for x in [g.get("say", ""), g.get("lit", ""), plain(g.get("what", ""))] if x)
                if s and s not in k.lower() and s not in text.lower(): continue
                box.insert("end", k + "\n", "w")
                if g.get("say"): box.insert("end", "מבטאים: " + g["say"] + "\n", "r")
                if g.get("lit"): box.insert("end", "תרגום: " + g["lit"] + "\n", "r")
                if g.get("what"): box.insert("end", plain(g["what"]) + "\n\n", "r")
            box.configure(state="disabled")
        q.bind("<KeyRelease>", draw); draw()

    def show_settings(self):
        self.refresh_nav("settings"); self.clear()
        self.page_title("הגדרות")
        c = self.card(); self.label(c, "התקנת פייתון במחשב (אופליין)", self.f_h)
        self.label(c, "התוכנה כבר כוללת פייתון. הכפתור מעתיק אותו למחשב ומוסיף ל-PATH, כדי שתוכל לכתוב python בכל חלון CMD ולהריץ קבצים משלך.")
        res = self.label(c, "", fg=MUTED)

        def inst():
            try: r = install_python_for_user()
            except Exception as e: r = {"msg": "ההתקנה נכשלה: %s" % e}
            res.configure(text=r.get("msg", ""))
        self.button(self.row(c), "התקן פייתון במחשב", inst, True)
        c = self.card(); self.label(c, "השם שלך (לתעודה)", self.f_h)
        name_in = tk.Entry(c, font=self.f_body, justify="right"); name_in.insert(0, self.P.get("name", "")); name_in.pack(fill="x", pady=4)
        name_in.bind("<KeyRelease>", lambda e: (self.P.update(name=name_in.get()), self.save()))
        c = self.card(); self.label(c, "גודל טקסט (ייכנס לתוקף בפתיחה הבאה)", self.f_h); r = self.row(c)
        for n, name in [(15, "קטן"), (17, "רגיל"), (19, "גדול"), (21, "גדול מאוד")]:
            self.button(r, name + (" ✓" if self.P.get("fs", 17) == n else ""), lambda n=n: (self.P.update(fs=n), self.save(), self.show_settings()))
        c = self.card(WARN_SOFT); self.label(c, "איפוס התקדמות", self.f_h, bg=WARN_SOFT)

        def reset():
            if messagebox.askyesno("איפוס", "למחוק את כל ההתקדמות?"):
                self.P = {"lessons": {}, "review": [], "playground": "", "last": None, "fs": self.P.get("fs", 17)}
                self.save(); self.show_map()
        self.button(self.row(c, WARN_SOFT), "אפס הכול", reset)


def main():
    # Sharp text on Windows screens with scaling (125%/150%): tell Windows we
    # handle DPI ourselves, otherwise it stretches the window and blurs it.
    if os.name == "nt":
        try:
            import ctypes
            try:
                ctypes.windll.shcore.SetProcessDpiAwareness(1)
            except Exception:
                ctypes.windll.user32.SetProcessDPIAware()
        except Exception:
            pass
    root = tk.Tk()
    try:
        sw, sh = root.winfo_screenwidth(), root.winfo_screenheight()
        root.geometry("%dx%d+%d+%d" % (int(sw * 0.9), int(sh * 0.85), int(sw * 0.05), int(sh * 0.04)))
    except tk.TclError:
        pass
    App(root)
    root.mainloop()


if __name__ == "__main__":
    main()
