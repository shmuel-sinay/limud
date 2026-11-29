# -*- coding: utf-8 -*-
"""
Checks every answer in the course by really running it:
  - predict: the code's output must equal the answer (or one of "alt")
  - write:   the solution must pass all its test cases / expected output / code rules
  - code:    examples must run (an error is only reported, some examples show errors on purpose)

Reads Limud/app/course.json, so run `node tools/export_lessons.js` first after changing lessons.
Runs the code with the same function the app uses (server.run_user_code), no server needed.

  python Limud/app/selftest/check_lessons.py      (on the learner's PC: CHECK.bat)
  python Limud/app/selftest/check_lessons.py 16.3 8.1   (only these lessons)
Exit code 0 = everything passed.
"""
import json
import os
import re
import sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, APP)
from server import run_user_code  # noqa: E402
from checker import build_source, passes, want_text, norm  # noqa: E402
import limud_pip  # noqa: E402
import tempfile  # noqa: E402

# the pip exercises install packages: do it in a temporary folder, not in the learner's own site-packages
limud_pip.SITE_DIR = tempfile.mkdtemp(prefix="limud_check_site_")


def main():
    only = set(sys.argv[1:])
    course = json.load(open(os.path.join(APP, "course.json"), encoding="utf-8"))
    checked = bad = 0
    code_errors = []

    def fail(where, msg):
        nonlocal bad
        bad += 1
        print("FAIL", where, msg)

    for unit in course["units"]:
        for lesson in unit["lessons"]:
            if only and lesson["id"] not in only:
                continue
            items = [("pre%d" % i, s) for i, s in enumerate(lesson.get("pre", []))] + list(enumerate(lesson["steps"]))
            for i, s in items:
                where = "%s step %s" % (lesson["id"], i)
                t = s["t"]
                if t == "write" and s.get("tests"):
                    files = s.get("solutionFiles") or s.get("files")
                    for ti, tc in enumerate(s["tests"]):
                        checked += 1
                        r = run_user_code(build_source(s["solution"], tc), tc.get("stdin", ""), True, files)
                        if not passes(tc, r):
                            fail(where, "test %d: got %r expected %r %s" % (ti, r["stdout"], want_text(tc), r["stderr"][-200:]))
                    for rule in s.get("codeHas", []):
                        if not re.search(rule["re"], s["solution"], re.M):
                            fail(where, "solution breaks its own rule " + rule["re"])
                    continue
                if t == "predict":
                    if s.get("nocheck"):
                        continue
                    code, expect = s["code"], s["answer"]
                    if s.get("fill"):
                        code, expect = code.replace("___", s["answer"], 1), None
                    files = s.get("files")
                elif t == "write" and s.get("solution"):
                    code, expect, files = s["solution"], s.get("expect"), s.get("solutionFiles") or s.get("files")
                elif t == "code" and s.get("run", True) and not s.get("lang"):
                    r = run_user_code(s["code"], s.get("stdin", ""), False, s.get("files"))
                    if r["stderr"]:
                        code_errors.append("%s: %s" % (where, r["stderr"].strip().splitlines()[-1]))
                    continue
                else:
                    continue
                checked += 1
                r = run_user_code(code, s.get("stdin", ""), False, files)
                out = r["stdout"]
                ok = expect is None or norm(out) == norm(expect) or any(norm(a) == norm(out) for a in s.get("alt", []))
                for rule in s.get("codeHas", []):
                    if not re.search(rule["re"], code, re.M):
                        ok = False
                        print("  rule", rule["re"])
                for rule in s.get("outHas", []):
                    if not re.search(rule["re"], out, re.M):
                        ok = False
                        print("  output rule", rule["re"])
                if not ok or (r["stderr"] and not s.get("allowError")):
                    fail(where, "got %r expected %r %s" % (out, expect, r["stderr"][-200:]))

    if code_errors:
        print("\nExamples that end with an error (fine if it's on purpose):")
        for e in code_errors:
            print("  ", e)
    print("\nchecked %d, failed %d" % (checked, bad))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
