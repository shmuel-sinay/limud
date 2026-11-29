# -*- coding: utf-8 -*-
"""
Opens every lesson of the window version (desktop.py), with every step shown, and reports crashes.
It does not touch the saved progress (saving is switched off while it runs).

  python Limud/app/selftest/smoke_desktop.py      (on the learner's PC: CHECK.bat)
On Linux without a screen: xvfb-run -a python3 Limud/app/selftest/smoke_desktop.py
Exit code 0 = no lesson crashed.
"""
import os
import sys
import traceback

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk  # noqa: E402
import desktop  # noqa: E402


def main():
    root = tk.Tk()
    root.geometry("1200x800")
    errors = []
    root.report_callback_exception = lambda *exc: errors.append("".join(traceback.format_exception(*exc)))
    app = desktop.App(root)
    app.save = lambda: None  # never write progress.json
    pages = [app.show_map, getattr(app, "show_glossary", None), getattr(app, "show_settings", None)]
    for page in pages:
        if page:
            try:
                page(); root.update()
            except Exception:
                errors.append(traceback.format_exc())
    lessons = [l for _, l in app.all_lessons()]
    for n, l in enumerate(lessons, 1):
        st = app.st(l["id"])
        saved = dict(st)
        st["pre"] = "fail"
        st["ans"] = {(x.get("qid") or str(i)): True for i, x in enumerate(l["steps"])}  # show every step
        try:
            app.show_lesson(l["id"])
            root.update()
        except Exception:
            errors.append("lesson %s:\n%s" % (l["id"], traceback.format_exc()))
        st.clear(); st.update(saved)
        print("\r%d/%d %s   " % (n, len(lessons), l["id"]), end="", flush=True)
    root.destroy()
    print()
    for e in errors:
        print(e)
    print("lessons: %d, crashes: %d" % (len(lessons), len(errors)))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
