// Exports the lessons (written as JS for the browser version) to course.json
// for the self-check (Limud/app/selftest/check_lessons.py). Run after every lesson change:
//   node tools/export_lessons.js
const fs = require("fs");
const path = require("path");
const web = path.join(__dirname, "..", "Limud", "app", "web");
global.window = {};
const html = fs.readFileSync(path.join(web, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(s => s !== "app.js");
for (const s of scripts) eval(fs.readFileSync(path.join(web, s), "utf8"));
const out = { units: window.UNITS, map: window.COURSE_MAP, week: window.WEEK_PLAN, core: window.CORE_UNITS, daily: window.DAILY_GOAL, glossary: window.GLOSSARY };
fs.writeFileSync(path.join(web, "..", "course.json"), JSON.stringify(out));
console.log("units:", out.units.length, "lessons:", out.units.reduce((n, u) => n + u.lessons.length, 0));
