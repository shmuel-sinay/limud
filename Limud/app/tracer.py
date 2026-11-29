# -*- coding: utf-8 -*-
"""
Runs the learner's code one line at a time and records, after every line,
what is in each variable ("box") and what has been printed so far.
Used by the "👣 step by step" button. Run as a separate process:

    python tracer.py my_code.py site_dir < stdin

Prints one line of JSON at the end: {"steps": [...], "error": "...", "truncated": bool}
Each step: {"line": n, "func": "<module>" or the function's name, "vars": {name: [value, kind]},
            "out": everything printed until now}
"""
import builtins
import io
import json
import os
import sys
import traceback
import types

MAX_STEPS = 400
MAX_REPR = 70
KINDS = {"int": "מספר", "float": "מספר עשרוני", "str": "טקסט", "bool": "אמת/שקר", "list": "רשימה",
         "dict": "מילון", "tuple": "זוג/רצף", "set": "קבוצה", "NoneType": "כלום (None)", "bytes": "בייטים",
         "range": "טווח"}


def show(v):
    if isinstance(v, types.FunctionType):
        return "פונקציה %s()" % v.__name__, "פונקציה"
    if isinstance(v, range):
        r = "range(%d, %d)" % (v.start, v.stop) if v.step == 1 else "range(%d, %d, %d)" % (v.start, v.stop, v.step)
        return r, "טווח"
    try:
        r = repr(v)
    except Exception:
        r = "?"
    if len(r) > MAX_REPR:
        r = r[:MAX_REPR - 1] + "…"
    return r, KINDS.get(type(v).__name__, type(v).__name__)


def boxes(frame):
    out = {}
    for name, v in frame.f_locals.items():
        if name.startswith("__") or isinstance(v, (types.ModuleType, type)):
            continue
        out[name] = list(show(v))
    return out


def main():
    path, site = sys.argv[1], sys.argv[2]
    sys.path[:0] = [os.path.dirname(os.path.abspath(path)), site]
    src = open(path, encoding="utf-8").read()
    code = compile(src, "my_code.py", "exec")
    real_out = sys.stdout
    buf = io.StringIO()
    sys.stdout = buf
    real_input = builtins.input

    def echo_input(prompt=""):
        buf.write(str(prompt))
        ans = sys.stdin.readline()
        if not ans:
            raise EOFError("EOF when reading a line")
        ans = ans.rstrip("\n")
        buf.write(ans + "\n")  # like a terminal: what was typed appears on the screen
        return ans
    builtins.input = echo_input

    steps = []
    pending = {}  # frame -> the line it is in the middle of (recorded when that line finishes)
    state = {"truncated": False}

    class Stop(Exception):
        pass

    def flush(frame, ret=None):
        ln = pending.pop(frame, None)
        if ln is None:
            return
        step = {"line": ln, "func": frame.f_code.co_name, "vars": boxes(frame), "out": buf.getvalue()}
        if ret is not None:
            step["ret"] = show(ret[0])[0]
        steps.append(step)
        if len(steps) >= MAX_STEPS:
            state["truncated"] = True
            raise Stop()

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "my_code.py":
            return None
        if event == "line":  # comes BEFORE the line runs: the previous line of this frame has finished
            flush(frame)
            pending[frame] = frame.f_lineno
        elif event == "return":
            flush(frame, (arg,) if frame.f_code.co_name != "<module>" else None)
        return tracer

    error = ""
    g = {"__name__": "__main__", "__file__": path}
    sys.settrace(tracer)
    try:
        exec(code, g)
    except Stop:
        pass
    except BaseException:
        error = "".join(traceback.format_exception_only(*sys.exc_info()[:2])).strip()
    finally:
        sys.settrace(None)
    if not state["truncated"]:
        for f, ln in list(pending.items()):  # the line that was running when the program ended (or failed)
            steps.append({"line": ln, "func": f.f_code.co_name, "vars": boxes_from(g) if f.f_code.co_name == "<module>" else boxes(f), "out": buf.getvalue()})
    builtins.input = real_input
    sys.stdout = real_out
    print(json.dumps({"steps": steps, "error": error, "truncated": state["truncated"], "out": buf.getvalue()}, ensure_ascii=False))


def boxes_from(g):
    class F:
        f_locals = g
    return boxes(F)


if __name__ == "__main__":
    main()
