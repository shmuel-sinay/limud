# -*- coding: utf-8 -*-
"""
An offline "pip" for the course.
There is no internet on the learner's computer, so `pip install` can't download anything.
Instead it installs from the wheel files (.whl) that come with the app, in app/packages/.
A wheel is just a zip file: installing a pure-Python wheel means unpacking it into a
folder that Python searches when you `import` (here: data/site-packages).
The output looks like the real pip, so the learner sees what the real one would print.
"""
import email.parser
import glob
import os
import re
import shutil
import zipfile

APP_DIR = os.path.dirname(os.path.abspath(__file__))
PACKAGES_DIR = os.path.join(APP_DIR, "packages")
SITE_DIR = os.path.join(APP_DIR, "data", "site-packages")


def _norm(name):
    return re.sub(r"[-_.]+", "-", name).lower()


def _wheels():
    """{normalized name: (wheel path, project name, version)}"""
    res = {}
    for p in sorted(glob.glob(os.path.join(PACKAGES_DIR, "*.whl"))):
        name, version = os.path.basename(p).split("-")[:2]
        res[_norm(name)] = (p, name, version)
    return res


def _installed():
    """{normalized name: (dist-info folder, name, version)}"""
    res = {}
    for d in glob.glob(os.path.join(SITE_DIR, "*.dist-info")):
        name, version = os.path.basename(d)[:-len(".dist-info")].rsplit("-", 1)
        res[_norm(name)] = (d, name, version)
    return res


def is_pip_command(code):
    lines = [ln.strip() for ln in code.splitlines() if ln.strip() and not ln.strip().startswith("#")]
    return bool(lines) and all(re.match(r"^(pip3?|python3? -m pip|py -m pip)\s", ln) for ln in lines)


def _install(args, out):
    names = [a for a in args if not a.startswith("-")]
    if not names:
        out.append("ERROR: You must give at least one requirement to install (see \"pip help install\")")
        return 1
    wheels, done = _wheels(), []
    for raw in names:
        req = re.split(r"[=<>!~\[]", raw)[0]
        key = _norm(req)
        inst = _installed()
        if key in inst:
            out.append("Requirement already satisfied: %s in %s (%s)" % (req, "site-packages", inst[key][2]))
            continue
        if key not in wheels:
            out.append("ERROR: Could not find a version that satisfies the requirement %s (from versions: none)" % req)
            out.append("ERROR: No matching distribution found for %s" % req)
            out.append("")
            out.append("💡 (הסבר של הקורס) אין במחשב הזה אינטרנט, ולכן pip לא יכול להוריד חבילות.")
            out.append("   בתוכנה יש רק חבילות שהגיעו איתה: " + ", ".join(w[1] for w in wheels.values()))
            return 1
        path, name, version = wheels[key]
        out.append("Collecting %s" % name)
        out.append("  Using cached %s" % os.path.basename(path))
        out.append("Installing collected packages: %s" % name)
        os.makedirs(SITE_DIR, exist_ok=True)
        with zipfile.ZipFile(path) as z:
            z.extractall(SITE_DIR)
        done.append("%s-%s" % (name, version))
    if done:
        out.append("Successfully installed " + " ".join(done))
    return 0


def _uninstall(args, out):
    names = [a for a in args if not a.startswith("-")]
    inst = _installed()
    for req in names:
        key = _norm(req)
        if key not in inst:
            out.append("WARNING: Skipping %s as it is not installed." % req)
            continue
        dist, name, version = inst[key]
        out.append("Found existing installation: %s %s" % (name, version))
        out.append("Uninstalling %s-%s:" % (name, version))
        record = os.path.join(dist, "RECORD")
        tops = set()
        if os.path.exists(record):
            for line in open(record, encoding="utf-8"):
                top = line.split(",")[0].split("/")[0]
                if top:
                    tops.add(top)
        for top in tops:
            p = os.path.join(SITE_DIR, top)
            if os.path.isdir(p):
                shutil.rmtree(p, ignore_errors=True)
            elif os.path.exists(p):
                os.remove(p)
        shutil.rmtree(dist, ignore_errors=True)
        out.append("  Successfully uninstalled %s-%s" % (name, version))
    return 0


def _list(out):
    inst = sorted(_installed().values(), key=lambda x: x[1].lower())
    out.append("Package    Version")
    out.append("---------- -------")
    for _, name, version in inst:
        out.append("%-10s %s" % (name, version))
    if not inst:
        out.append("(עוד לא הותקנה אף חבילה. נסה: pip install pyfiglet)")
    return 0


def _show(args, out):
    inst = _installed()
    for req in [a for a in args if not a.startswith("-")]:
        key = _norm(req)
        if key not in inst:
            out.append("WARNING: Package(s) not found: %s" % req)
            return 1
        meta = email.parser.Parser().parse(open(os.path.join(inst[key][0], "METADATA"), encoding="utf-8"), headersonly=True)
        for field in ("Name", "Version", "Summary", "Home-page", "Author", "License"):
            out.append("%s: %s" % (field, meta.get(field, "")))
        out.append("Location: site-packages")
    return 0


def run(code):
    """Run each pip line. Returns (stdout, stderr, returncode) like a real process."""
    out, rc = [], 0
    for line in code.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = re.sub(r"^(python3? -m pip|py -m pip|pip3?)\s+", "", line).split()
        cmd, args = (parts[0], parts[1:]) if parts else ("", [])
        if cmd == "install":
            rc = _install(args, out) or rc
        elif cmd == "uninstall":
            rc = _uninstall(args, out) or rc
        elif cmd in ("list", "freeze"):
            rc = _list(out) or rc
        elif cmd == "show":
            rc = _show(args, out) or rc
        elif cmd in ("--version", "-V"):
            out.append("pip (גרסת הקורס, בלי אינטרנט). מתקינה מתוך התיקייה app/packages")
        else:
            out.append("ERROR: unknown command \"%s\"" % cmd)
            out.append("💡 (הסבר של הקורס) הפקודות שעובדות כאן: pip install, pip uninstall, pip list, pip show")
            rc = 1
    return "\n".join(out) + "\n", "", rc
