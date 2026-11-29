# -*- coding: utf-8 -*-
"""
Checks a write exercise against its test cases. One place for this logic,
used by the browser version (POST /api/check), the window version (desktop.py)
and the course self-check (selftest/check_lessons.py).

A test case can have:
  stdin            what the program gets as input (the input() prompt is not counted as output)
  expect           the exact output
  has / hasnot     text that must / must not appear in the output (instead of expect)
  call             a function call; its value is printed:  print(call)
  setvar           replaces the line "name = ..." in the code (to try other values)
  setup            code added after the learner's code (before the call)
  before           code added before the learner's code (e.g. delete a file)
  label, hidden    what to show in the table / hide the case until it passes
"""
import re

from server import run_user_code


def norm(s):
    return "\n".join(x.rstrip() for x in str(s).replace("\r", "").split("\n")).strip()


def loose(t):
    return "has" in t or "hasnot" in t


def build_source(code, t):
    src = code
    if t.get("setvar"):
        name = t["setvar"].split("=")[0].strip()
        src = re.sub(r"^%s\s*=.*$" % re.escape(name), lambda m: t["setvar"], src, count=1, flags=re.M)
    if t.get("setup"):
        src += "\n" + t["setup"]
    if t.get("before"):
        src = t["before"] + "\n" + src
    if t.get("call"):
        src += "\nprint(%s)" % t["call"]
    return src


def passes(t, res):
    out = res.get("stdout", "")
    if res.get("stderr"):
        return False
    if loose(t):
        ok = all(h in out for h in t.get("has", []))
    else:
        ok = norm(out) == norm(t.get("expect", ""))
    return ok and not any(h in out for h in t.get("hasnot", []))


def want_text(t):
    """What a test case expects, in words."""
    if not loose(t):
        return t.get("expect", "") or "(כלום, לא מודפס)"
    parts = []
    if t.get("has"):
        parts.append("צריך להופיע: " + ", ".join(t["has"]))
    if t.get("hasnot"):
        parts.append("לא צריך להופיע: " + ", ".join(t["hasnot"]))
    return " · ".join(parts)


def input_text(t):
    return t.get("label") or t.get("call") or t.get("setvar") or (t.get("stdin") or "(בלי קלט)")


def run_tests(code, tests, files=None, code_rules=None):
    """Runs every test case. Returns {"results": [...], "passed": n, "problems": [...], "advice": [...], "first_fail": i or None}."""
    from advice import explain_error, explain_output
    results, first_fail, adv = [], None, []
    for i, t in enumerate(tests):
        src = build_source(code, t)
        res = run_user_code(src, t.get("stdin", ""), True, files)
        ok = passes(t, res)
        got = res["stderr"].strip().splitlines()[-1] if res.get("stderr") else res.get("stdout", "")
        results.append({"ok": ok, "input": "(מוסתר)" if t.get("hidden") and ok else input_text(t), "want": want_text(t), "got": got})
        if not ok and first_fail is None:
            first_fail = i
            try:
                if res.get("stderr"):
                    adv = explain_error(src, res["stderr"])
                elif loose(t):
                    adv = [want_text(t)]
                else:
                    adv = explain_output(code, res.get("stdout", ""), t.get("expect", ""))
            except Exception:
                adv = []
    problems = [r["msg"] for r in (code_rules or []) if not re.search(r["re"], code, re.M)]
    return {"results": results, "passed": sum(r["ok"] for r in results), "problems": problems, "advice": adv, "first_fail": first_fail}
