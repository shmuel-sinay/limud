# -*- coding: utf-8 -*-
"""
Limud - local learning app server.
Runs fully offline: serves the web UI from ./web and runs Python code
for exercises using the bundled Python (the same python.exe that runs this file).
Only listens on 127.0.0.1 (this computer only).
"""
import json
import os
import re
import socket
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

APP_DIR = os.path.dirname(os.path.abspath(__file__))
if APP_DIR not in sys.path:
    sys.path.insert(0, APP_DIR)
WEB_DIR = os.path.join(APP_DIR, "web")
DATA_DIR = os.path.join(APP_DIR, "data")
PROGRESS_FILE = os.path.join(DATA_DIR, "progress.json")
PYTHON_EXE = sys.executable
PYTHON_DIR = os.path.dirname(PYTHON_EXE)
RUN_TIMEOUT = 30  # seconds

os.makedirs(DATA_DIR, exist_ok=True)
_progress_lock = threading.Lock()


RUNNER = """import builtins, sys
_real_input = builtins.input
def _quiet_input(prompt=""):
    return _real_input()
builtins.input = _quiet_input
_src = open(sys.argv[1], encoding="utf-8").read()
exec(compile(_src, "my_code.py", "exec"), {"__name__": "__main__"})
"""


def run_user_code(code, stdin_text="", quiet_input=False):
    """Write the code to a temp file and run it with the bundled Python.
    quiet_input=True: input() does not print its prompt (used by test cases,
    so only the program's real output is compared)."""
    work = os.path.join(DATA_DIR, "run")
    os.makedirs(work, exist_ok=True)
    path = os.path.join(work, "my_code.py")
    with open(path, "w", encoding="utf-8") as f:
        f.write(code)
    runner = os.path.join(work, "_runner.py")
    if quiet_input:
        with open(runner, "w", encoding="utf-8") as f:
            f.write(RUNNER)
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONUTF8"] = "1"
    env.pop("PYTHONPATH", None)
    env.pop("PYTHONHOME", None)
    # No special creation flags: the child shares the START.bat console, so
    # programs it starts (adb, fastboot) don't pop up extra windows.
    flags = 0
    start = time.time()
    try:
        p = subprocess.run(
            [PYTHON_EXE, "-X", "utf8", runner, path] if quiet_input else [PYTHON_EXE, "-X", "utf8", path],
            input=stdin_text,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=RUN_TIMEOUT,
            cwd=work,
            env=env,
            creationflags=flags,
        )
        out, err, rc = p.stdout, p.stderr, p.returncode
    except subprocess.TimeoutExpired as e:
        out = e.stdout or ""
        if isinstance(out, bytes):
            out = out.decode("utf-8", "replace")
        err = "הקוד רץ יותר מ-%d שניות ונעצר (אולי לולאה שלא נגמרת?)" % RUN_TIMEOUT
        rc = -1
    # Show the file as "my_code.py" in tracebacks instead of the long temp path
    err = err.replace(path, "my_code.py")
    if quiet_input:  # hide the runner's own frame from the traceback
        err = re.sub(r'  File "[^"]*_runner\.py", line \d+, in <module>\n(?:    .*\n)?(?:    [ ~^]+\n)?', "", err)
    return {"stdout": out, "stderr": err, "code": rc, "ms": int((time.time() - start) * 1000)}


def install_python_for_user():
    """Copy the bundled Python to %LOCALAPPDATA% and add it to the user PATH (Windows)."""
    if os.name != "nt":
        return {"ok": False, "msg": "ההתקנה אפשרית רק בוינדוס."}
    import shutil
    import winreg
    import ctypes

    target = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "LimudPython")
    if os.path.normcase(os.path.abspath(target)) != os.path.normcase(PYTHON_DIR):
        if os.path.exists(target):
            shutil.rmtree(target, ignore_errors=True)
        shutil.copytree(PYTHON_DIR, target)
    key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_ALL_ACCESS)
    try:
        try:
            current, kind = winreg.QueryValueEx(key, "Path")
        except FileNotFoundError:
            current, kind = "", winreg.REG_EXPAND_SZ
        parts = [p for p in current.split(";") if p]
        if not any(os.path.normcase(p) == os.path.normcase(target) for p in parts):
            parts.append(target)
            winreg.SetValueEx(key, "Path", 0, kind, ";".join(parts))
    finally:
        winreg.CloseKey(key)
    # Tell Windows the environment changed (new CMD windows will see it)
    try:
        HWND_BROADCAST, WM_SETTINGCHANGE, SMTO_ABORTIFHUNG = 0xFFFF, 0x1A, 0x2
        res = ctypes.c_ulong()
        ctypes.windll.user32.SendMessageTimeoutW(
            HWND_BROADCAST, WM_SETTINGCHANGE, 0, "Environment", SMTO_ABORTIFHUNG, 5000, ctypes.byref(res))
    except Exception:
        pass
    return {"ok": True, "msg": "פייתון הותקן בתיקייה: %s\nפתח חלון CMD חדש וכתוב: python --version" % target}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=WEB_DIR, **kw)

    def log_message(self, fmt, *args):
        pass  # keep the console quiet

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, obj, status=200):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _body(self):
        n = int(self.headers.get("Content-Length", 0) or 0)
        raw = self.rfile.read(n) if n else b"{}"
        return json.loads(raw.decode("utf-8") or "{}")

    def do_GET(self):
        if self.path.startswith("/api/progress"):
            with _progress_lock:
                if os.path.exists(PROGRESS_FILE):
                    with open(PROGRESS_FILE, encoding="utf-8") as f:
                        return self._json(json.load(f))
            return self._json({})
        if self.path.startswith("/api/ping"):
            return self._json({"ok": True, "python": sys.version.split()[0], "os": os.name})
        return super().do_GET()

    def do_POST(self):
        # Only accept requests coming from our own page
        host = self.headers.get("Host", "")
        if not host.startswith("127.0.0.1") and not host.startswith("localhost"):
            return self._json({"error": "forbidden"}, 403)
        try:
            body = self._body()
        except Exception:
            return self._json({"error": "bad json"}, 400)
        if self.path == "/api/run":
            code = body.get("code", "")
            res = run_user_code(code, body.get("stdin", ""), bool(body.get("quiet_input")))
            try:
                from advice import explain_error, explain_output
                adv = explain_error(code, res.get("stderr", ""))
                if not res.get("stderr") and body.get("expect") is not None:
                    adv = explain_output(code, res.get("stdout", ""), body["expect"])
                res["advice"] = adv
            except Exception:
                res["advice"] = []
            return self._json(res)
        if self.path == "/api/progress":
            with _progress_lock:
                tmp = PROGRESS_FILE + ".tmp"
                with open(tmp, "w", encoding="utf-8") as f:
                    json.dump(body, f, ensure_ascii=False, indent=1)
                os.replace(tmp, PROGRESS_FILE)
            return self._json({"ok": True})
        if self.path == "/api/install-python":
            try:
                return self._json(install_python_for_user())
            except Exception as e:
                return self._json({"ok": False, "msg": "ההתקנה נכשלה: %s" % e})
        return self._json({"error": "not found"}, 404)


def free_port(preferred=8765):
    for port in [preferred] + list(range(8766, 8800)):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    return 0


def main():
    port = free_port()
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    url = "http://127.0.0.1:%d/" % server.server_address[1]
    print("=" * 50)
    print(" Limud is running:  " + url)
    print(" Keep this window open while learning.")
    print(" Close this window to stop.")
    print("=" * 50)
    if "--no-browser" not in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
