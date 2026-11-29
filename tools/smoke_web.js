// Opens every lesson of the browser version with every step shown, and reports page errors.
// For development (needs Node and Playwright). Start the server first:
//   python3 Limud/app/server.py --no-browser      then:   node tools/smoke_web.js [http://127.0.0.1:8765]
// The saved progress is backed up before and put back after.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const base = process.argv[2] || 'http://127.0.0.1:8765';
const course = require(path.join(__dirname, '..', 'Limud', 'app', 'course.json'));

(async () => {
  const backup = await (await fetch(base + '/api/progress')).text();
  const put = body => fetch(base + '/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  const lessons = {};
  const all = [];
  for (const u of course.units) for (const l of u.lessons) {
    const ans = {}; l.steps.forEach((s, i) => ans[s.qid || i] = true);
    lessons[l.id] = { ans, pre: 'fail' };
    all.push(l.id);
  }
  let errors = [];
  try {
    await put(JSON.stringify({ lessons }));
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
    let cur = '';
    p.on('pageerror', e => errors.push(cur + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(cur + ': ' + m.text()); });
    for (const id of all) {
      cur = id;
      await p.goto(base + '/#/l/' + id);
      await p.waitForTimeout(150);
      const cards = await p.$$eval('.card', x => x.length);
      if (cards < 2) errors.push(id + ': page looks empty');
      // open the optional "more explanation" sections too
      for (const h of await p.$$('.extra-head')) { await h.click(); await p.waitForTimeout(100); }
    }
    for (const page of ['map', 'review', 'play', 'glossary', 'settings']) { cur = page; await p.goto(base + '/#/' + page); await p.waitForTimeout(150); }
    await b.close();
  } finally {
    await put(backup || '{}');
  }
  errors.forEach(e => console.log(e));
  console.log('lessons: ' + all.length + ', errors: ' + errors.length);
  process.exit(errors.length ? 1 : 0);
})();
