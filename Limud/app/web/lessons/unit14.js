window.UNITS = window.UNITS || [];
(function () {
  // עוזר קטן: יוצר צעד write מקוצר
  function W(tag, q, start, expect, hint, solution, extra) {
    var s = { t: "write", tag: tag, q: q, start: start, expect: expect, hint: hint, solution: solution };
    if (extra) for (var k in extra) s[k] = extra[k];
    return s;
  }
  window.UNITS.push({
    num: 14,
    title: "חדר כושר: עשרות תרגילי קוד",
    lessons: [
      {
        id: "14.1", title: "כושר 1: משתנים וחשבון",
        goal: "להתאמן על פתקים, חשבון והמרות, עד שזה יוצא בלי לחשוב.",
        steps: [
          { t: "text", h: "איך עובדים בחדר הכושר", html: "<p>כאן אין הסברים חדשים, רק תרגילים. ★ = קל, ★★ = בינוני, ★★★ = אתגר. אם נתקעת, יש רמז. אחרי פתרון, נסה לכתוב אותו שוב בדרך אחרת.</p>" },
          W("1 · ★", "יש <span class='c'>a = 7</span> ו-<span class='c'>b = 3</span>. הדפס את הסכום, ההפרש והמכפלה, כל אחד בשורה.", "a = 7\nb = 3\n", "10\n4\n21", "print(a + b) וכן הלאה.", "a = 7\nb = 3\nprint(a + b)\nprint(a - b)\nprint(a * b)"),
          W("2 · ★", "הדפס כמה דקות יש ב-3 שעות.", "", "180", "print(3 * 60)", "print(3 * 60)"),
          W("3 · ★", "יש 17 קבצים, ובכל תיקייה נכנסים 5. הדפס כמה תיקיות מלאות יהיו (//) וכמה קבצים יישארו (%).", "files = 17\n", "3\n2", "print(files // 5)\nprint(files % 5)", "files = 17\nprint(files // 5)\nprint(files % 5)"),
          W("4 · ★", "יש <span class='c'>mb = 32</span>. הדפס כמה בייטים זה (מגהבייט = 1024 × 1024).", "mb = 32\n", "33554432", "print(mb * 1024 * 1024)", "mb = 32\nprint(mb * 1024 * 1024)"),
          W("5 · ★★", "קרא שני מספרים עם input (כל אחד בשורה), והדפס את הסכום שלהם. (קלט: 15 ו-27)", "", "42", "a = int(input())\nb = int(input())\nprint(a + b)", "a = int(input())\nb = int(input())\nprint(a + b)", { stdin: "15\n27" }),
          W("6 · ★★", "<span class='c'>price = 120</span>, הנחה של 15%. הדפס את המחיר אחרי ההנחה, כמספר שלם.", "price = 120\n", "102", "print(int(price * 85 / 100))", "price = 120\nprint(int(price * 85 / 100))"),
          W("7 · ★★", "<span class='c'>seconds = 3725</span>. הדפס כמה שעות, דקות ושניות זה, בפורמט <span class='c'>1:2:5</span>.", "seconds = 3725\n", "1:2:5", "h = seconds // 3600\nm = (seconds % 3600) // 60\ns = seconds % 60\nprint(f\"{h}:{m}:{s}\")", "seconds = 3725\nh = seconds // 3600\nm = (seconds % 3600) // 60\ns = seconds % 60\nprint(f\"{h}:{m}:{s}\")"),
          W("8 · ★★★", "החלף בין הערכים של <span class='c'>x</span> ו-<span class='c'>y</span> <b>בלי</b> פתק שלישי ובלי <span class='c'>x, y = y, x</span>. רמז: חשבון. הדפס <span class='c'>print(x, y)</span>.", "x = 5\ny = 9\n", "9 5", "x = x + y\ny = x - y\nx = x - y", "x = 5\ny = 9\nx = x + y\ny = x - y\nx = x - y\nprint(x, y)")
        ]
      },
      {
        id: "14.2", title: "כושר 2: טקסט",
        goal: "להתאמן על חיתוך, חיבור, חיפוש ושינוי טקסט.",
        steps: [
          W("1 · ★", "הדפס את האות הראשונה ואת האות האחרונה של <span class='c'>w = \"fastboot\"</span>, כל אחת בשורה.", 'w = "fastboot"\n', "f\nt", "print(w[0])\nprint(w[-1])", 'w = "fastboot"\nprint(w[0])\nprint(w[-1])'),
          W("2 · ★", "הדפס את 4 האותיות הראשונות של <span class='c'>w = \"fastboot\"</span>.", 'w = "fastboot"\n', "fast", "print(w[:4])", 'w = "fastboot"\nprint(w[:4])'),
          W("3 · ★", "הדפס את <span class='c'>name = \"boot\"</span> באותיות גדולות, ואחר כך את האורך שלו.", 'name = "boot"\n', "BOOT\n4", "print(name.upper())\nprint(len(name))", 'name = "boot"\nprint(name.upper())\nprint(len(name))'),
          W("4 · ★★", "בדוק אם <span class='c'>file = \"system.img\"</span> נגמר ב-.img. אם כן הדפס <span class='c'>תמונה</span>, אחרת <span class='c'>אחר</span>.", 'file = "system.img"\n', "תמונה", "if file.endswith(\".img\"): ...", 'file = "system.img"\nif file.endswith(".img"):\n    print("תמונה")\nelse:\n    print("אחר")'),
          W("5 · ★★", "ספור כמה פעמים מופיעה האות <span class='c'>o</span> ב-<span class='c'>\"bootloader\"</span>.", 's = "bootloader"\n', "3", "print(s.count(\"o\"))", 's = "bootloader"\nprint(s.count("o"))'),
          W("6 · ★★", "הדפס כל מילה במשפט בשורה נפרדת: <span class='c'>\"adb shell getprop\"</span>.", 's = "adb shell getprop"\n', "adb\nshell\ngetprop", "for w in s.split(): print(w)", 's = "adb shell getprop"\nfor w in s.split():\n    print(w)'),
          W("7 · ★★", "הפוך את הסדר של המילים במשפט <span class='c'>\"one two three\"</span> והדפס: <span class='c'>three two one</span>.", 's = "one two three"\n', "three two one", "print(\" \".join(s.split()[::-1]))", 's = "one two three"\nprint(" ".join(s.split()[::-1]))'),
          W("8 · ★★★", "הדפס את המילה הארוכה ביותר במשפט <span class='c'>\"flash the vbmeta partition now\"</span>.", 's = "flash the vbmeta partition now"\n', "partition", "best = \"\"\nfor w in s.split():\n    if len(w) > len(best): best = w", 's = "flash the vbmeta partition now"\nbest = ""\nfor w in s.split():\n    if len(w) > len(best):\n        best = w\nprint(best)'),
          W("9 · ★★★", "ספור כמה תנועות (a, e, i, o, u) יש במשפט <span class='c'>\"android device manager\"</span>.", 's = "android device manager"\n', "9", "c = 0\nfor ch in s:\n    if ch in \"aeiou\": c += 1", 's = "android device manager"\nc = 0\nfor ch in s:\n    if ch in "aeiou":\n        c += 1\nprint(c)')
        ]
      },
      {
        id: "14.3", title: "כושר 3: תנאים",
        goal: "להתאמן על if, ‏elif, ‏else, ‏and ו-or.",
        steps: [
          W("1 · ★", "<span class='c'>n = -4</span>. הדפס <span class='c'>חיובי</span>, ‏<span class='c'>שלילי</span> או <span class='c'>אפס</span>.", "n = -4\n", "שלילי", "if n > 0 ... elif n < 0 ... else ...", 'n = -4\nif n > 0:\n    print("חיובי")\nelif n < 0:\n    print("שלילי")\nelse:\n    print("אפס")'),
          W("2 · ★", "<span class='c'>a = 12</span>, ‏<span class='c'>b = 30</span>. הדפס את הגדול מביניהם, בלי max.", "a = 12\nb = 30\n", "30", "if a > b: print(a) else: print(b)", "a = 12\nb = 30\nif a > b:\n    print(a)\nelse:\n    print(b)"),
          W("3 · ★★", "<span class='c'>grade = 87</span>. 90 ומעלה: <span class='c'>מצוין</span>. 75 ומעלה: <span class='c'>טוב</span>. 55 ומעלה: <span class='c'>עובר</span>. אחרת: <span class='c'>נכשל</span>.", "grade = 87\n", "טוב", "שרשרת if/elif מהגבוה לנמוך.", 'grade = 87\nif grade >= 90:\n    print("מצוין")\nelif grade >= 75:\n    print("טוב")\nelif grade >= 55:\n    print("עובר")\nelse:\n    print("נכשל")'),
          W("4 · ★★", "<span class='c'>year = 2024</span>. שנה מעוברת לועזית: מתחלקת ב-4, אבל לא ב-100, אלא אם היא מתחלקת ב-400. הדפס True או False.", "year = 2024\n", "True", "print(year % 4 == 0 and (year % 100 != 0 or year % 400 == 0))", "year = 2024\nprint(year % 4 == 0 and (year % 100 != 0 or year % 400 == 0))"),
          W("5 · ★★", "<span class='c'>battery = 15</span>, ‏<span class='c'>charging = False</span>. אם הסוללה מתחת ל-20 <b>וגם</b> לא בטעינה, הדפס <span class='c'>חבר מטען</span>. אחרת <span class='c'>בסדר</span>.", "battery = 15\ncharging = False\n", "חבר מטען", "if battery < 20 and not charging:", 'battery = 15\ncharging = False\nif battery < 20 and not charging:\n    print("חבר מטען")\nelse:\n    print("בסדר")'),
          W("6 · ★★", "<span class='c'>state = \"fastboot\"</span>. אם המצב הוא device <b>או</b> recovery הדפס <span class='c'>adb</span>. אם fastboot הדפס <span class='c'>fastboot</span>. אחרת <span class='c'>לא ידוע</span>.", 'state = "fastboot"\n', "fastboot", 'if state == "device" or state == "recovery": ...', 'state = "fastboot"\nif state == "device" or state == "recovery":\n    print("adb")\nelif state == "fastboot":\n    print("fastboot")\nelse:\n    print("לא ידוע")'),
          W("7 · ★★★", "קרא שלושה מספרים (כל אחד בשורה) והדפס את הגדול מביניהם, בלי max. (קלט: 4, ‏19, ‏7)", "", "19", "a, b, c = int(input()), int(input()), int(input())\nbest = a\nif b > best: best = b\nif c > best: best = c", "a = int(input())\nb = int(input())\nc = int(input())\nbest = a\nif b > best:\n    best = b\nif c > best:\n    best = c\nprint(best)", { stdin: "4\n19\n7" }),
          W("8 · ★★★", "<span class='c'>a, b, c = 3, 4, 5</span>. בדוק אם אלה צלעות של משולש ישר-זווית: <span class='c'>a²+b² == c²</span>. הדפס <span class='c'>ישר-זווית</span> או <span class='c'>לא</span>.", "a, b, c = 3, 4, 5\n", "ישר-זווית", "if a**2 + b**2 == c**2:", 'a, b, c = 3, 4, 5\nif a ** 2 + b ** 2 == c ** 2:\n    print("ישר-זווית")\nelse:\n    print("לא")')
        ]
      },
      {
        id: "14.4", title: "כושר 4: לולאות",
        goal: "להתאמן על for, ‏while ו-range, עד שלולאה נכתבת לבד.",
        steps: [
          W("1 · ★", "הדפס את המספרים 1 עד 5, כל אחד בשורה.", "", "1\n2\n3\n4\n5", "for i in range(1, 6): print(i)", "for i in range(1, 6):\n    print(i)"),
          W("2 · ★", "הדפס את המספרים הזוגיים מ-2 עד 10.", "", "2\n4\n6\n8\n10", "range(2, 11, 2): המספר השלישי הוא גודל הצעד.", "for i in range(2, 11, 2):\n    print(i)"),
          W("3 · ★", "ספירה לאחור: הדפס 5 עד 1.", "", "5\n4\n3\n2\n1", "range(5, 0, -1)", "for i in range(5, 0, -1):\n    print(i)"),
          W("4 · ★★", "חשב והדפס את הסכום של כל המספרים מ-1 עד 100.", "", "5050", "total = 0\nfor i in range(1, 101): total += i", "total = 0\nfor i in range(1, 101):\n    total += i\nprint(total)"),
          W("5 · ★★", "הדפס את לוח הכפל של 7, מ-1 עד 5, בפורמט <span class='c'>7 x 1 = 7</span>.", "", "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35", 'for i in range(1, 6):\n    print(f"7 x {i} = {7 * i}")', 'for i in range(1, 6):\n    print(f"7 x {i} = {7 * i}")'),
          W("6 · ★★", "הדפס משולש של כוכביות בגובה 4 (בשורה 1 כוכבית אחת, בשורה 4 ארבע).", "", "*\n**\n***\n****", 'for i in range(1, 5):\n    print("*" * i)', 'for i in range(1, 5):\n    print("*" * i)'),
          W("7 · ★★", "עם <span class='c'>while</span>: התחל מ-<span class='c'>n = 1</span>, והכפל ב-2 כל עוד n קטן מ-100. הדפס כל ערך.", "n = 1\n", "1\n2\n4\n8\n16\n32\n64", "while n < 100:\n    print(n)\n    n *= 2", "n = 1\nwhile n < 100:\n    print(n)\n    n *= 2"),
          W("8 · ★★★", "חשב <b>עצרת</b> של 6 (1×2×3×4×5×6) והדפס.", "", "720", "result = 1\nfor i in range(1, 7): result *= i", "result = 1\nfor i in range(1, 7):\n    result *= i\nprint(result)"),
          W("9 · ★★★", "הדפס את כל המספרים מ-1 עד 20 שמתחלקים ב-3 <b>או</b> ב-5, בשורה אחת עם רווחים (רמז: <span class='c'>end=\" \"</span>, או רשימה ו-join).", "", "3 5 6 9 10 12 15 18 20", 'nums = [str(i) for i in range(1, 21) if i % 3 == 0 or i % 5 == 0]\nprint(" ".join(nums))', 'nums = []\nfor i in range(1, 21):\n    if i % 3 == 0 or i % 5 == 0:\n        nums.append(str(i))\nprint(" ".join(nums))'),
          W("10 · ★★★", "ספור כמה ספרות יש במספר <span class='c'>n = 48213</span>, <b>בלי</b> להפוך אותו לטקסט. רמז: מחלקים ב-10 (//) עד שמגיעים ל-0.", "n = 48213\n", "5", "count = 0\nwhile n > 0:\n    n //= 10\n    count += 1", "n = 48213\ncount = 0\nwhile n > 0:\n    n //= 10\n    count += 1\nprint(count)")
        ]
      },
      {
        id: "14.5", title: "כושר 5: רשימות",
        goal: "להתאמן על בנייה, שליפה, סינון ושינוי של רשימות.",
        steps: [
          W("1 · ★", "הדפס את הפריט השני ואת מספר הפריטים ברשימה.", 'devs = ["A13", "S22", "Nokia", "Pixel"]\n', "S22\n4", "print(devs[1])\nprint(len(devs))", 'devs = ["A13", "S22", "Nokia", "Pixel"]\nprint(devs[1])\nprint(len(devs))'),
          W("2 · ★", "הוסף לרשימה את \"dtbo\", ואחר כך הדפס אותה.", 'parts = ["boot", "lk"]\n', "['boot', 'lk', 'dtbo']", "parts.append(\"dtbo\")", 'parts = ["boot", "lk"]\nparts.append("dtbo")\nprint(parts)'),
          W("3 · ★★", "צור רשימה חדשה עם כל מספר כפול 2, והדפס אותה.", "nums = [1, 2, 3, 4]\n", "[2, 4, 6, 8]", "[n * 2 for n in nums]", "nums = [1, 2, 3, 4]\nprint([n * 2 for n in nums])"),
          W("4 · ★★", "הדפס רק את המספרים החיוביים, כרשימה.", "nums = [3, -1, 0, 7, -5, 2]\n", "[3, 7, 2]", "[n for n in nums if n > 0]", "nums = [3, -1, 0, 7, -5, 2]\nprint([n for n in nums if n > 0])"),
          W("5 · ★★", "הדפס את הממוצע של הציונים (מספר עשרוני).", "grades = [80, 90, 100, 70]\n", "85.0", "print(sum(grades) / len(grades))", "grades = [80, 90, 100, 70]\nprint(sum(grades) / len(grades))"),
          W("6 · ★★", "הסר כפילויות מהרשימה ושמור על הסדר המקורי. הדפס את התוצאה.", 'items = ["boot", "lk", "boot", "super", "lk"]\n', "['boot', 'lk', 'super']", "result = []\nfor x in items:\n    if x not in result: result.append(x)", 'items = ["boot", "lk", "boot", "super", "lk"]\nresult = []\nfor x in items:\n    if x not in result:\n        result.append(x)\nprint(result)'),
          W("7 · ★★★", "מצא את המקום (index) של המספר הגדול ברשימה, והדפס אותו.", "nums = [4, 11, 7, 2, 9]\n", "1", "print(nums.index(max(nums)))", "nums = [4, 11, 7, 2, 9]\nprint(nums.index(max(nums)))"),
          W("8 · ★★★", "<span class='c'>a</span> ו-<span class='c'>b</span> הן שתי רשימות. הדפס רשימה של הפריטים שנמצאים <b>בשתיהן</b>, לפי הסדר של a.", 'a = ["boot", "lk", "vbmeta", "super"]\nb = ["super", "boot", "dtbo"]\n', "['boot', 'super']", "[x for x in a if x in b]", 'a = ["boot", "lk", "vbmeta", "super"]\nb = ["super", "boot", "dtbo"]\nprint([x for x in a if x in b])'),
          W("9 · ★★★", "<span class='c'>matrix</span> היא רשימה של רשימות (טבלה). הדפס את הסכום של כל שורה, כל סכום בשורה.", "matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\n", "6\n15\n24", "for row in matrix:\n    print(sum(row))", "matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]\nfor row in matrix:\n    print(sum(row))")
        ]
      },
      {
        id: "14.6", title: "כושר 6: מילונים",
        goal: "להתאמן על בנייה, שליפה, עדכון וספירה עם מילונים.",
        steps: [
          W("1 · ★", "הדפס את המחיר של <span class='c'>\"כבל\"</span>.", 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\n', "20", 'print(prices["כבל"])', 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\nprint(prices["כבל"])'),
          W("2 · ★", "הוסף למילון את <span class='c'>\"אוזניות\"</span> במחיר 80, והדפס כמה פריטים יש עכשיו.", 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\n', "4", 'prices["אוזניות"] = 80\nprint(len(prices))', 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\nprices["אוזניות"] = 80\nprint(len(prices))'),
          W("3 · ★★", "הדפס את סך כל המחירים.", 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\n', "85", "print(sum(prices.values()))", 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\nprint(sum(prices.values()))'),
          W("4 · ★★", "העלה את כל המחירים ב-10, והדפס את המילון.", 'prices = {"מטען": 50, "כבל": 20}\n', "{'מטען': 60, 'כבל': 30}", "for k in prices:\n    prices[k] += 10", 'prices = {"מטען": 50, "כבל": 20}\nfor k in prices:\n    prices[k] += 10\nprint(prices)'),
          W("5 · ★★", "הדפס את שם הפריט הזול ביותר.", 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\n', "מגן", "print(min(prices, key=prices.get))  או לולאה.", 'prices = {"מטען": 50, "כבל": 20, "מגן": 15}\nbest = None\nfor name, p in prices.items():\n    if best is None or p < prices[best]:\n        best = name\nprint(best)'),
          W("6 · ★★", "ספור כמה פעמים מופיעה כל מילה במשפט, והדפס את המילון.", 's = "boot lk boot super boot"\n', "{'boot': 3, 'lk': 1, 'super': 1}", "counts = {}\nfor w in s.split():\n    counts[w] = counts.get(w, 0) + 1", 's = "boot lk boot super boot"\ncounts = {}\nfor w in s.split():\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)'),
          W("7 · ★★★", "הפוך את המילון: המפתחות יהיו ערכים והערכים מפתחות. הדפס.", 'codes = {"boot": 1, "lk": 2, "super": 3}\n', "{1: 'boot', 2: 'lk', 3: 'super'}", "{v: k for k, v in codes.items()}", 'codes = {"boot": 1, "lk": 2, "super": 3}\nrev = {}\nfor k, v in codes.items():\n    rev[v] = k\nprint(rev)'),
          W("8 · ★★★", "קבץ את המכשירים לפי יצרן: מילון שבו לכל יצרן יש רשימה של הדגמים שלו. הדפס.", 'devs = [("samsung", "A13"), ("nokia", "215"), ("samsung", "S22")]\n', "{'samsung': ['A13', 'S22'], 'nokia': ['215']}", "groups = {}\nfor brand, model in devs:\n    if brand not in groups: groups[brand] = []\n    groups[brand].append(model)", 'devs = [("samsung", "A13"), ("nokia", "215"), ("samsung", "S22")]\ngroups = {}\nfor brand, model in devs:\n    if brand not in groups:\n        groups[brand] = []\n    groups[brand].append(model)\nprint(groups)')
        ]
      },
      {
        id: "14.7", title: "כושר 7: פונקציות",
        goal: "להתאמן על כתיבת פונקציות שמקבלות, מחשבות ומחזירות.",
        steps: [
          W("1 · ★", "כתוב <span class='c'>square(n)</span> שמחזירה את n בריבוע.", "def square(n):\n    \n\nprint(square(5))\nprint(square(12))", "25\n144", "return n * n", "def square(n):\n    return n * n\n\nprint(square(5))\nprint(square(12))", { codeHas: [{ re: "return", msg: "צריך return." }] }),
          W("2 · ★", "כתוב <span class='c'>is_even(n)</span> שמחזירה True אם n זוגי.", "def is_even(n):\n    \n\nprint(is_even(4))\nprint(is_even(7))", "True\nFalse", "return n % 2 == 0", "def is_even(n):\n    return n % 2 == 0\n\nprint(is_even(4))\nprint(is_even(7))"),
          W("3 · ★★", "כתוב <span class='c'>greet(name, title=\"ר'\")</span> שמחזירה ברכה. ‏title הוא פרמטר עם ברירת מחדל.", "def greet(name, title=\"ר'\"):\n    \n\nprint(greet(\"משה\"))\nprint(greet(\"דוד\", \"הרב\"))", "שלום ר' משה\nשלום הרב דוד", 'return f"שלום {title} {name}"', "def greet(name, title=\"ר'\"):\n    return f\"שלום {title} {name}\"\n\nprint(greet(\"משה\"))\nprint(greet(\"דוד\", \"הרב\"))"),
          W("4 · ★★", "כתוב <span class='c'>count_char(text, ch)</span> שמחזירה כמה פעמים ch מופיע ב-text, <b>בלי</b> count (בלולאה).", "def count_char(text, ch):\n    \n\nprint(count_char(\"bootloader\", \"o\"))", "3", "c = 0\nfor x in text:\n    if x == ch: c += 1\nreturn c", "def count_char(text, ch):\n    c = 0\n    for x in text:\n        if x == ch:\n            c += 1\n    return c\n\nprint(count_char(\"bootloader\", \"o\"))", { codeHas: [{ re: "for ", msg: "בלולאה, בלי count." }] }),
          W("5 · ★★", "כתוב <span class='c'>min_max(nums)</span> שמחזירה <b>שני</b> ערכים: הקטן והגדול. הקוד שמתחת כבר קולט אותם.", "def min_max(nums):\n    \n\nlo, hi = min_max([4, 9, 1, 7])\nprint(lo, hi)", "1 9", "return min(nums), max(nums)", "def min_max(nums):\n    return min(nums), max(nums)\n\nlo, hi = min_max([4, 9, 1, 7])\nprint(lo, hi)"),
          W("6 · ★★★", "כתוב <span class='c'>is_prime(n)</span> שמחזירה True אם n ראשוני (מתחלק רק ב-1 ובעצמו). הדפס את כל הראשוניים עד 20, בשורה אחת.", "def is_prime(n):\n    \n\nprint(\" \".join(str(n) for n in range(2, 21) if is_prime(n)))", "2 3 5 7 11 13 17 19", "if n < 2: return False\nfor d in range(2, n):\n    if n % d == 0: return False\nreturn True", "def is_prime(n):\n    if n < 2:\n        return False\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True\n\nprint(\" \".join(str(n) for n in range(2, 21) if is_prime(n)))"),
          W("7 · ★★★", "כתוב <span class='c'>fizzbuzz(n)</span> שמחזירה: \"Fizz\" אם n מתחלק ב-3, ‏\"Buzz\" אם ב-5, ‏\"FizzBuzz\" אם בשניהם, ואחרת את n כטקסט. הדפס עבור 1 עד 15, בשורה אחת.", "def fizzbuzz(n):\n    \n\nprint(\" \".join(fizzbuzz(i) for i in range(1, 16)))", "1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz", "קודם בודקים את שניהם (n % 15 == 0), ורק אז כל אחד.", "def fizzbuzz(n):\n    if n % 15 == 0:\n        return \"FizzBuzz\"\n    if n % 3 == 0:\n        return \"Fizz\"\n    if n % 5 == 0:\n        return \"Buzz\"\n    return str(n)\n\nprint(\" \".join(fizzbuzz(i) for i in range(1, 16)))"),
          W("8 · ★★★", "כתוב <span class='c'>caesar(text, shift)</span> שמזיזה כל אות קטנה באנגלית ב-shift מקומות (z חוזרת ל-a). תווים אחרים נשארים כמו שהם.", "def caesar(text, shift):\n    \n\nprint(caesar(\"boot\", 1))\nprint(caesar(\"xyz\", 2))\nprint(caesar(\"a b!\", 1))", "cppu\nzab\nb c!", "לכל ch: אם 'a' <= ch <= 'z': chr((ord(ch) - ord('a') + shift) % 26 + ord('a'))", "def caesar(text, shift):\n    out = \"\"\n    for ch in text:\n        if \"a\" <= ch <= \"z\":\n            out += chr((ord(ch) - ord(\"a\") + shift) % 26 + ord(\"a\"))\n        else:\n            out += ch\n    return out\n\nprint(caesar(\"boot\", 1))\nprint(caesar(\"xyz\", 2))\nprint(caesar(\"a b!\", 1))")
        ]
      },
      {
        id: "14.8", title: "כושר 8: משימות מעורבות",
        goal: "משימות שמשלבות כמה נושאים יחד, כמו בתוכנה אמיתית.",
        steps: [
          { t: "text", h: "משימות גדולות יותר", html: "<p>כל משימה כאן משלבת כמה דברים: לולאות, תנאים, רשימות, מילונים ופונקציות. כתוב קודם את הצעדים כהערות, ורק אז קוד.</p>" },
          W("1 · ★★", "<b>קבלה:</b> לכל פריט יש מחיר וכמות. הדפס כל שורה בפורמט <span class='c'>מטען x2 = 100</span>, ובסוף <span class='c'>סה\"כ: 140</span>.", 'cart = [("מטען", 50, 2), ("כבל", 20, 2)]\n', "מטען x2 = 100\nכבל x2 = 40\nסה\"כ: 140", 'total = 0\nfor name, price, qty in cart:\n    line = price * qty\n    total += line\n    print(f"{name} x{qty} = {line}")\nprint(f"סה\\"כ: {total}")', 'cart = [("מטען", 50, 2), ("כבל", 20, 2)]\ntotal = 0\nfor name, price, qty in cart:\n    line = price * qty\n    total += line\n    print(f"{name} x{qty} = {line}")\nprint(f"סה\\"כ: {total}")'),
          W("2 · ★★", "<b>ציונים:</b> הדפס לכל תלמיד <span class='c'>שם: ממוצע</span> (מספר שלם, עם int).", 'grades = {"משה": [90, 80, 100], "דוד": [70, 75, 80]}\n', "משה: 90\nדוד: 75", 'for name, gs in grades.items():\n    print(f"{name}: {int(sum(gs) / len(gs))}")', 'grades = {"משה": [90, 80, 100], "דוד": [70, 75, 80]}\nfor name, gs in grades.items():\n    print(f"{name}: {int(sum(gs) / len(gs))}")'),
          W("3 · ★★★", "<b>מנהל משימות:</b> קרא פקודות עם input עד שמגיעה הפקודה <span class='c'>end</span>. ‏<span class='c'>add X</span> מוסיפה משימה. ‏<span class='c'>done X</span> מוחקת אותה. בסוף הדפס את המשימות שנשארו, כל אחת בשורה. (הקלט כבר בתיבה.)", "tasks = []\n", "גיבוי\nצריבה", 'while True:\n    cmd = input()\n    if cmd == "end": break\n    action, name = cmd.split(" ", 1)\n    if action == "add": tasks.append(name)\n    elif action == "done": tasks.remove(name)\nfor t in tasks: print(t)', 'tasks = []\nwhile True:\n    cmd = input()\n    if cmd == "end":\n        break\n    action, name = cmd.split(" ", 1)\n    if action == "add":\n        tasks.append(name)\n    elif action == "done":\n        tasks.remove(name)\nfor t in tasks:\n    print(t)', { stdin: "add גיבוי\nadd בדיקה\nadd צריבה\ndone בדיקה\nend" }),
          W("4 · ★★★", "<b>בודק build.prop:</b> בנה מילון מהטקסט (דלג על הערות ושורות ריקות). אם <span class='c'>ro.debuggable</span> הוא 1, הדפס <span class='c'>debuggable</span>. אם <span class='c'>ro.secure</span> הוא 0, הדפס <span class='c'>insecure</span>. אחרי הבדיקות, הדפס את מספר ההגדרות.", 'text = """# props\nro.secure=0\n\nro.debuggable=1\nro.product.model=X1"""\n', "debuggable\ninsecure\n3", 'props = {}\nfor line in text.splitlines():\n    line = line.strip()\n    if not line or line.startswith("#"): continue\n    k, v = line.split("=", 1)\n    props[k] = v\nif props.get("ro.debuggable") == "1": print("debuggable")\nif props.get("ro.secure") == "0": print("insecure")\nprint(len(props))', 'text = """# props\nro.secure=0\n\nro.debuggable=1\nro.product.model=X1"""\nprops = {}\nfor line in text.splitlines():\n    line = line.strip()\n    if not line or line.startswith("#"):\n        continue\n    k, v = line.split("=", 1)\n    props[k] = v\nif props.get("ro.debuggable") == "1":\n    print("debuggable")\nif props.get("ro.secure") == "0":\n    print("insecure")\nprint(len(props))'),
          W("5 · ★★★", "<b>מחולל סיסמה דטרמיניסטי:</b> מהמילה <span class='c'>w = \"yeshiva\"</span>: הפוך אותה, הפוך כל אות שנייה (במקומות זוגיים 0, 2, 4...) לאות גדולה, והוסף בסוף את האורך. הדפס.", 'w = "yeshiva"\n', "AvIhSeY7", 'r = w[::-1]\nout = ""\nfor i, ch in enumerate(r):\n    out += ch.upper() if i % 2 == 0 else ch\nprint(out + str(len(w)))', 'w = "yeshiva"\nr = w[::-1]\nout = ""\nfor i, ch in enumerate(r):\n    if i % 2 == 0:\n        out += ch.upper()\n    else:\n        out += ch\nprint(out + str(len(w)))'),
          W("6 · ★★★", "<b>מלאי:</b> יש מלאי התחלתי ורשימת מכירות. עדכן את המלאי לפי המכירות, והדפס כל פריט שנשאר ממנו פחות מ-3, בפורמט <span class='c'>להזמין: כבל (1)</span>, לפי סדר המילון.", 'stock = {"מטען": 10, "כבל": 4, "מגן": 6}\nsales = ["כבל", "מגן", "כבל", "כבל", "מגן", "מגן", "מגן", "מטען"]\n', "להזמין: כבל (1)\nלהזמין: מגן (2)", 'for item in sales:\n    stock[item] -= 1\nfor item, n in stock.items():\n    if n < 3:\n        print(f"להזמין: {item} ({n})")', 'stock = {"מטען": 10, "כבל": 4, "מגן": 6}\nsales = ["כבל", "מגן", "כבל", "כבל", "מגן", "מגן", "מגן", "מטען"]\nfor item in sales:\n    stock[item] -= 1\nfor item, n in stock.items():\n    if n < 3:\n        print(f"להזמין: {item} ({n})")'),
          { t: "tip", html: "💪 <b>סיימת את חדר הכושר!</b> חזור אליו מדי פעם, ונסה לפתור תרגילים שכבר פתרת בדרך אחרת: בלולאה במקום כלי מובנה, או בפונקציה במקום קוד ישיר. ככה הידיים זוכרות." }
        ]
      }
    ]
  });
})();
