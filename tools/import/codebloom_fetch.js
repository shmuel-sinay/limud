// Saves the lesson document (iframe srcdoc) of each public lesson page, no login.
const { chromium } = require('playwright');
const fs = require('fs');
const ORDER = ["intro", "python-basics", "conditions", "for-while-loops", "short-for-loops", "lists", "dicts", "functions",
  "functions-escape-room", "strings", "modules", "modules-more", "errors", "files", "course-summary"];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  for (const slug of ORDER) {
    await p.goto('https://course.codebloom.co.il/courses/python-ai-era/' + slug, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(1500);
    const docs = await p.evaluate(() => [...document.querySelectorAll('iframe')].map(i => i.srcdoc || '').filter(Boolean));
    const big = docs.sort((a, c) => c.length - a.length)[0] || '';
    fs.writeFileSync(__dirname + '/cb/doc_' + slug + '.html', big);
    let text = '';
    for (const f of p.frames()) { if (f === p.mainFrame()) continue; try { const t = await f.evaluate(() => document.body ? document.body.innerText : ''); if (t.length > text.length) text = t; } catch (e) {} }
    fs.writeFileSync(__dirname + '/cb/doc_' + slug + '.txt', text);
    console.log(slug, big.length, text.length);
    await p.waitForTimeout(700);
  }
  await b.close();
})();
