// MBS Torani Magiah for Word (a project of Machon Bnei Sara): reads the document, lists each mark, and fixes it in place.
(() => {
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UI = {
    title: ['MBS Torani Magiah', 'מגיה תורני MBS'], tagline: ['A project of Machon Bnei Sara', 'פרויקט של מכון בני שרה'], maker: ['MBS Torani Magiah is part of the MBS suite. A project of Machon Bnei Sara.', 'מגיה תורני הוא חלק מחבילת MBS. פרויקט של מכון בני שרה.'], aboutH: ['About', 'אודות'],
    switchTo: ['עברית', 'English'],
    settings: ['Settings', 'הגדרות'],
    introH: ['Proofread this document', 'הגהה למסמך הזה'],
    introP: ['Checks every word against the Torah library, plus final letters, gershayim, punctuation and consistent spelling. Nothing changes until you choose a fix.', 'בודק כל מילה מול הספרות התורנית, וגם אותיות סופיות, גרשיים, פיסוק ואחידות בכתיב. שום דבר לא משתנה עד שבוחרים תיקון.'],
    check: ['Check document', 'בדיקת המסמך'],
    checking: ['Checking…', 'בודק…'],
    waitWords: ['Loading word list…', 'טוען את רשימת המילים…'],
    recheck: ['Check again', 'לבדוק שוב'],
    mark: ['mark', 'הערה'], marks: ['marks', 'הערות'], clean: ['marks. Clean', 'הערות. נקי'],
    all: ['All', 'הכל'], error: ['Errors', 'שגיאות'], style: ['Style', 'סגנון'], check_: ['To check', 'לבדיקה'], note: ['Abbreviations', 'ראשי תיבות'],
    kError: ['Error', 'שגיאה'], kStyle: ['Style', 'סגנון'], kCheck: ['To check', 'לבדיקה'], kNote: ['Abbreviation', 'ראשי תיבות'],
    of: ['of', 'מתוך'], prev: ['Previous', 'הקודם'], next: ['Next', 'הבא'],
    fix: ['Fix', 'לתקן'], skip: ['Skip', 'לדלג'], ignore: ['Ignore always', 'להתעלם תמיד'], add: ['Add to my dictionary', 'להוסיף למילון שלי'],
    noAuto: ['No automatic fix. Correct it in the document.', 'אין תיקון אוטומטי. אפשר לתקן במסמך עצמו.'],
    why: ['Why?', 'למה?'], replaceWith: ['Replace with the full spelling:', 'להחליף בכתיב המלא:'], keepAbbr: ['Keep the abbreviation', 'להשאיר את ראשי התיבות'],
    fixKind: [n => `Fix all ${n} like this`, n => `לתקן את כל ה־${n} מהסוג הזה`],
    fixAll: [n => `Fix all errors and style (${n})`, n => `לתקן את כל השגיאות והסגנון (${n})`],
    allMarks: [n => `All marks (${n})`, n => `כל ההערות (${n})`],
    cleanH: ['No mistakes found', 'לא נמצאו טעויות'], cleanP: ['The document passed every check. It is still worth one careful read.', 'המסמך עבר את כל הבדיקות. כדאי בכל זאת לקרוא אותו פעם אחת.'],
    noneH: ['Nothing here', 'אין כאן הערות'], noneP: ['No marks of this kind.', 'אין הערות מהסוג הזה.'], showAll: ['Show all marks', 'להראות את כל ההערות'],
    fixed: [n => `${n} fixed. Word's Undo (Ctrl+Z) reverses it.`, n => `${n} תוקנו. אפשר לבטל ב־Ctrl+Z של Word.`],
    lost: ['That spot changed in the document, so I checked again.', 'המקום הזה השתנה במסמך, אז בדקתי שוב.'],
    noWord: ['Open this pane from Word to proofread a document.', 'פתחו את החלונית מתוך Word כדי להגיה מסמך.'],
    added: [w => `Added ${w} to your dictionary.`, w => `״${w}״ נוספה למילון שלך.`],
    ignored: ['This mark will not show again.', 'ההערה הזו לא תופיע יותר.'],
    lexReady: [n => `Checking against ${n} words from the Torah library`, n => `בודק מול ${n} מילים מהספרות התורנית`],
    lexFail: ['The word list did not load, so only the writing rules run. Reopen the pane to try again.', 'רשימת המילים לא נטענה, ולכן רק כללי הכתיבה פועלים. פתחו את החלונית מחדש כדי לנסות שוב.'],
    setH: ['Settings', 'הגדרות'], done: ['Done', 'סיום'],
    lLang: ['Interface language', 'שפת הממשק'],
    lGm: ['Abbreviations (ראשי תיבות) are written with', 'בראשי תיבות כותבים'],
    gm: [['״ Hebrew gershayim (recommended)', '" straight quote', '” curly quote'], ['״ גרשיים עבריים (מומלץ)', '" מירכאות ישרות', '” מירכאות מעוגלות']],
    lGr: ['Shortened words are written with', 'בקיצור מילה כותבים'],
    gr: [['׳ Hebrew geresh (recommended)', "' straight apostrophe", '’ curly apostrophe'], ['׳ גרש עברי (מומלץ)', "' גרש ישר", '’ גרש מעוגל']],
    lQs: ['Quotations are written', 'ציטוטים כותבים'],
    qs: [['As written (only catch unclosed quotes)', 'Straight: "like this"', 'Curly: “like this”', 'Low-high: „like this”'], ['כפי שנכתבו (רק לבדוק שנסגרו)', 'ישרות: "כך"', 'מעוגלות: “כך”', 'תחתון-עליון: „כך”']],
    lName: ['Names of Hashem', 'שמות ה׳'],
    name: [['Leave as written', 'Write ה׳, אלקים and G-d'], ['להשאיר כפי שנכתבו', 'לכתוב ה׳, אלקים ו־G-d']],
    lSound: ['English spelling of Hebrew words', 'כתיב באנגלית של מילים עבריות'],
    sound: [['Match what the document uses most', 'Ashkenazi: Shabbos, mitzvos', 'Modern: Shabbat, mitzvot'], ['לפי מה שמופיע יותר במסמך', 'אשכנזי: Shabbos, mitzvos', 'מודרני: Shabbat, mitzvot']],
    lNotes: ['Offer full spellings for abbreviations', 'להציע כתיב מלא לראשי תיבות'],
    lUnknown: ['Mark words not found in the Torah library', 'לסמן מילים שלא נמצאו בספרות התורנית'],
    lTeach: ['Teach mode: show a short lesson with each mark', 'מצב לימוד: להראות שיעור קצר עם כל הערה'], lModern: ['Point out modern words in Torani writing', 'לסמן מילים מודרניות בכתיבה תורנית'], lLong: ['Mark very long sentences', 'לסמן משפטים ארוכים מאוד'], lQuotes: ['Check quotes from Tanach and Mishnah against the source', 'לבדוק ציטוטים מהתנ״ך ומהמשנה מול המקור'], lQsrc: ['Suggest the source when a quote has none', 'להציע מקור לציטוט שאין לו'], lGender: ['Check masculine and feminine numbers (שני/שתי, שלשה/שלש)', 'לבדוק מספרים בזכר ובנקבה (שני/שתי, שלשה/שלש)'], either: ['It could be either one:', 'ייתכן כל אחד מהם:'], similar: ['Similar words:', 'מילים דומות:'], endDoc: ['You reached the end of the document. Back to the first mark.', 'הגעתם לסוף המסמך. חוזרים להערה הראשונה.'], startDoc: ['This was the first mark. Going to the last one.', 'זו הייתה ההערה הראשונה. עוברים לאחרונה.'], allDone: ['No more marks after this point. Back to the first one.', 'אין עוד הערות מכאן והלאה. חוזרים להערה הראשונה.'], srcShow: ['Source text', 'נוסח המקור'],
    lesson: ['Lesson', 'שיעור'], score: ['Score', 'ציון'], roughScore: ['The text is short, so the score is rough.', 'הטקסט קצר, ולכן הציון משוער.'],
    styleIs: [(m, p) => `Style: mostly ${m}. ${p}`, (m, p) => `סגנון: בעיקר ${m}. ${p}`], styleNone: ['Style: not enough Hebrew sentences to tell.', 'סגנון: אין מספיק משפטים בעברית כדי לקבוע.'],
    prof: ['My writing', 'הכתיבה שלי'], profH: ['My writing profile', 'פרופיל הכתיבה שלי'], profEmpty: ['Proofread a few documents and your profile will show here: your most common mistakes, whether each is improving, and one thing to practise.', 'הגיהו כמה מסמכים והפרופיל שלכם יופיע כאן: הטעויות הנפוצות שלכם, אם כל אחת משתפרת, ודבר אחד לתרגל.'],
    profSum: [(w, d, n) => `${w} words in ${d} document${d === 1 ? '' : 's'}, over ${n} day${n === 1 ? '' : 's'}.`, (w, d, n) => `${w} מילים ב־${d} מסמכים, במשך ${n} ימים.`], profTop: ['Your most common marks, per 1,000 words:', 'ההערות הנפוצות אצלכם, לכל 1,000 מילים:'],
    better: ['improving', 'משתפר'], worse: ['more often lately', 'יותר לאחרונה'], same: ['steady', 'יציב'], practise: [n => `One thing to practise: ${n}.`, n => `דבר אחד לתרגל: ${n}.`],
    learnedH: ['Your steady style:', 'הסגנון הקבוע שלכם:'], useIt: ['Use as my setting', 'לקבוע כהגדרה שלי'], setDone: ['Setting changed.', 'ההגדרה שונתה.'],
    profLocal: ['Your profile stays on this computer.', 'הפרופיל נשמר במחשב הזה בלבד.'], profClear: ['Clear my profile', 'למחוק את הפרופיל'], profCleared: ['Profile cleared.', 'הפרופיל נמחק.'], back: ['Back', 'חזרה'],
    myWords: ['My dictionary:', 'המילון שלי:'], clear: ['Clear', 'לנקות'], ignoredN: [n => `${n} hidden marks`, n => `${n} הערות מוסתרות`], showAgain: ['Show again', 'להראות שוב'],
    credit: ['The word check compares each word with about 454,000 words counted in Tanach, Mishnah, Talmud, halachah, midrash and more, from Sefaria’s free library. Style of language is judged from Sefaria’s texts and the OpenSubtitles Hebrew word counts by Hermit Dave (CC BY-SA 4.0). Quotes are checked against the Tanach text Miqra according to the Masorah (CC BY-SA) and the Vilna 1913 Mishnah (public domain), both from Sefaria.', 'בדיקת המילים משווה כל מילה לכ־454,000 מילים שנספרו בתנ״ך, במשנה, בתלמוד, בהלכה, במדרש ועוד, מהספרייה הפתוחה של ספריא. הסגנון נקבע לפי הטקסטים של ספריא ולפי ספירת המילים העבריות של OpenSubtitles מאת Hermit Dave (CC BY-SA 4.0). הציטוטים נבדקים מול נוסח התנ״ך של ׳מקרא על פי המסורה׳ (CC BY-SA) ומול המשנה בדפוס וילנא תרע״ג (נחלת הכלל), שניהם מספריא.']
  };
  const VALS = { gm: ['״', '"', '”'], gr: ['׳', "'", '’'], qs: ['keep', 'straight', 'curly', 'low'], name: ['keep', 'short'], sound: ['', 'a', 'b'] };
  const KEY = 'toraniEditor:';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } };
  const store = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} };
  let opts = Object.assign({ lang: '', gm: '״', gr: '׳', qs: 'keep', name: 'keep', sound: '', notes: true, unknown: true, teach: false, modern: true, long: true, quotes: true, quoteSrc: true, gender: true }, load('opts', {}));
  let profile = load('profile', null), lastStyle = null;
  let ignore = load('ignore', []), mine = load('words', []);
  let paras = [], starts = [], text = '', items = [], shown = [], sel = -1, filter = 'all', inWord = false, busy = false;
  const L = () => (opts.lang === 'he' ? 1 : 0);
  const t = (k, ...a) => { const v = UI[k][L()]; return typeof v === 'function' ? v(...a) : v; };
  const plural = n => n === 1 ? t('mark') : t('marks');
  let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 4500); };

  // ---- language and settings ----
  function applyLang() {
    Msgs.lang = opts.lang === 'he' ? 'he' : 'en';
    document.documentElement.lang = Msgs.lang; document.documentElement.dir = Msgs.lang === 'he' ? 'rtl' : 'ltr';
    $('#h1').textContent = t('title'); $('#tagline').textContent = t('tagline'); $('#maker').textContent = t('maker'); $('#aboutH').textContent = t('aboutH'); $('#langbtn').textContent = t('switchTo'); $('#setbtn').textContent = t('settings');
    $('#introH').textContent = t('introH'); $('#introP').textContent = t('introP');
    $('#checkbtn').textContent = Words.ready ? t('check') : t('waitWords');
    $('#recheck').textContent = t('recheck'); $('#setH').textContent = t('setH'); $('#setdone').textContent = t('done');
    for (const [id, k] of [['lLang', 'lLang'], ['lGm', 'lGm'], ['lGr', 'lGr'], ['lQs', 'lQs'], ['lName', 'lName'], ['lSound', 'lSound'], ['lNotes', 'lNotes'], ['lUnknown', 'lUnknown'], ['lTeach', 'lTeach'], ['lModern', 'lModern'], ['lLong', 'lLong'], ['lQuotes', 'lQuotes'], ['lQsrc', 'lQsrc'], ['lGender', 'lGender'], ['lProf', 'prof'], ['profH', 'profH'], ['profclear', 'profClear'], ['profdone', 'back'], ['credit', 'credit']]) $('#' + id).textContent = t(k);
    for (const k of ['gm', 'gr', 'qs', 'name', 'sound']) { const s = $('#opt' + k); s.innerHTML = UI[k][L()].map((l, i) => `<option value="${esc(VALS[k][i])}">${esc(l)}</option>`).join(''); s.value = opts[k]; }
    $('#optlang').value = Msgs.lang; $('#optnotes').checked = opts.notes; $('#optunknown').checked = opts.unknown; $('#optteach').checked = !!opts.teach; $('#optmodern').checked = opts.modern !== false; $('#optlong').checked = opts.long !== false; $('#optquotes').checked = opts.quotes !== false; $('#optqsrc').checked = opts.quoteSrc !== false; $('#optgender').checked = opts.gender !== false;
    drawPrefs(); if (Words.ready) $('#lexstat').textContent = t('lexReady', Words.size.toLocaleString());
    if (text) recheckLocal();
  }
  function setOpt(k, v) { opts[k] = v; store('opts', opts); if (k === 'lang') applyLang(); else if (text) recheckLocal(); }
  function drawPrefs() {
    $('#mywords').innerHTML = mine.length ? `${t('myWords')} <span>${mine.slice(-12).map(esc).join(', ')}</span> <button class="ghost" id="clrwords">${t('clear')}</button>` : '';
    $('#ignored').innerHTML = ignore.length ? `${t('ignoredN', ignore.length)} <button class="ghost" id="unign">${t('showAgain')}</button>` : '';
  }

  // ---- reading and checking ----
  async function readDoc() {
    return Word.run(async ctx => {
      const ps = ctx.document.body.paragraphs; ps.load('items/text'); await ctx.sync();
      paras = ps.items.map(p => p.text);
    });
  }
  function recheckLocal() {
    text = paras.join('\n'); starts = []; let o = 0; for (const p of paras) { starts.push(o); o += p.length + 1; }
    const ro = { name: opts.name, sound: opts.sound || null, notes: opts.notes, gm: opts.gm, gr: opts.gr, qs: opts.qs };
    const a = Rules.check(text, ro);
    const b = Words.check(text, { mine: new Set(mine), unknown: opts.unknown, gm: opts.gm, gr: opts.gr }).filter(x => !a.some(y => y.kind !== 'note' && y.s < x.e && x.s < y.e));
    const ig = new Set(ignore);
    lastStyle = Coach.styleReady ? Coach.styleOf(text) : null;
    const ab = [...a, ...b], c = [...(opts.modern !== false && lastStyle ? lastStyle.items : []), ...(opts.long !== false ? Coach.longSentences(text) : []), ...(opts.quotes !== false && Quotes.ready ? Quotes.check(text, { suggest: opts.quoteSrc !== false }) : []), ...(opts.gender !== false ? Coach.numbers(text) : [])].filter(x => !ab.some(y => y.kind !== 'note' && y.s < x.e && x.s < y.e));
    items = [...ab, ...c].sort((p, q) => p.s - q.s || q.e - p.e).filter(x => !ig.has(x.key + '|' + text.slice(x.s, x.e)));
    for (const x of items) if (x.ktiv && Words.ready) x.more = Msgs.say('whyKtiv', x.ktiv[0], x.ktiv[1], Words.freq(x.ktiv[0]), Words.freq(x.ktiv[1]));
    shown = items.map((x, i) => i).filter(i => inFilter(items[i]));
    if (!shown.includes(sel)) sel = shown[0] ?? -1;
    draw();
  }
  const docKey = () => { const u = (window.Office && Office.context && Office.context.document && Office.context.document.url) || text.slice(0, 120); let h = 0; for (const ch of u) h = (h * 31 + ch.charCodeAt(0)) | 0; return 'w' + (h >>> 0).toString(36); };
  const inFilter = x => filter === 'all' ? x.kind !== 'note' : x.kind === filter;
  async function checkDoc() {
    if (!inWord || busy) return; busy = true; $('#checkbtn').disabled = true; $('#checkbtn').textContent = t('checking');
    try { await readDoc(); sel = -1; recheckLocal(); profile = Coach.record(profile, docKey(), text, items); store('profile', profile); $('#intro').hidden = true; $('#checkbtn').hidden = true; $('#results').hidden = false; }
    catch (e) { toast(String(e?.message || e)); }
    finally { busy = false; $('#checkbtn').disabled = false; $('#checkbtn').textContent = t('check'); }
  }

  // ---- drawing ----
  const showWS = s => s.replace(/ /g, '·').replace(/\n/g, '↵');
  const badOf = x => { const b = text.slice(x.s, x.e); return /^\s+$/.test(b) ? showWS(b) : b; };
  const LTR = /[\p{L}\p{M}״׳"'”“’\d]/u;
  const fixText = f => f === ' ' ? (L() ? 'רווח אחד' : 'one space') : f === '' ? (L() ? 'למחוק' : 'delete') : esc(f.trim() || f);
  function change(x) {
    const bad = text.slice(x.s, x.e);
    if (x.fix == null) return [esc(badOf(x)), ''];
    if (/^\s*$/.test(bad) || x.fix === '' || /\s/.test(x.fix + bad)) return [esc(badOf(x)), fixText(x.fix)];
    let a = x.s, b = x.e; while (a > 0 && LTR.test(text[a - 1])) a--; while (b < text.length && LTR.test(text[b])) b++;
    return [esc(text.slice(a, b)), esc(text.slice(a, x.s) + x.fix + text.slice(x.e, b))];
  }
  function snippet(x, w = 24) {
    let a = Math.max(0, x.s - w), b = Math.min(text.length, x.e + w);
    const l0 = text.lastIndexOf('\n', x.s - 1); if (l0 >= a) a = l0 + 1;
    const le = text.indexOf('\n', x.e); if (le !== -1 && le < b) b = le;
    return `${a > 0 && text[a - 1] !== '\n' ? '…' : ''}${esc(text.slice(a, x.s))}<mark>${esc(badOf(x))}</mark>${esc(text.slice(x.e, b))}${b < text.length && text[b] !== '\n' ? '…' : ''}`;
  }
  function draw() {
    const n = k => items.filter(x => x.kind === k).length, main = items.filter(x => x.kind !== 'note').length;
    $('#total').textContent = main; $('#totlbl').textContent = main ? plural(main) : t('clean'); $('#sum').classList.toggle('ok', !main);
    const chips = [['all', 'all'], ['error', 'error'], ['style', 'style'], ['check', 'check_'], ['note', 'note']].filter(([k]) => k === 'all' || n(k));
    $('#chips').innerHTML = chips.length > 1 ? chips.map(([k, l]) => `<button class="k-${k}${filter === k ? ' on' : ''}" data-f="${k}" aria-pressed="${filter === k}">${t(l)} <i>${k === 'all' ? main : n(k)}</i></button>`).join('') : '';
    const fixable = items.filter(x => (x.kind === 'error' || x.kind === 'style') && x.fix != null).length;
    $('#fixall').hidden = fixable < 2; $('#fixall').textContent = t('fixAll', fixable);
    drawScore(); drawCard(); drawList();
  }
  const heDir = (a, b) => /[א-ת]/.test(String(a) + String(b)) ? 'rtl' : 'ltr';
  const arrowFor = (a, b) => heDir(a, b) === 'rtl' ? '←' : '→';
  function drawScore() {
    const box = $('#scorebox'), sc = text.trim() ? Coach.score(text, items) : null;
    box.hidden = !sc; if (!sc) return;
    $('#scoresum').innerHTML = `${t('score')} <b>${sc.total}</b> <small>${esc(sc.label)}</small>`;
    const bars = Object.values(sc.parts).map(p => `<div class="bar"><span>${esc(p.name)}</span><i style="--v:${p.score}%"></i><b>${p.score}</b></div>${p.note ? `<p class="bnote">${esc(p.note)}</p>` : ''}`).join('');
    const st = lastStyle && lastStyle.main ? t('styleIs', lastStyle.mainName, Object.entries(lastStyle.pct).filter(([, v]) => v).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${lastStyle.names[k]} ${v}%`).join(', ')) : Coach.styleReady ? t('styleNone') : '';
    $('#scoredet').innerHTML = bars + (sc.rough ? `<p class="bnote">${t('roughScore')}</p>` : '') + (st ? `<p class="styleline">${esc(st)}</p>` : '');
  }
  function drawProfile() {
    const sm = Coach.summary(profile), tr = { better: '↓ ' + t('better'), worse: '↑ ' + t('worse'), same: t('same') };
    $('#profbody').innerHTML = `<div class="prof">${!sm ? `<p>${t('profEmpty')}</p>` : `<p>${t('profSum', sm.words.toLocaleString(), sm.docs, sm.days)}</p>
      ${sm.top.length ? `<p>${t('profTop')}</p><ol>${sm.top.map(x => `<li>${esc(x.name)}: <b>${x.per1000}</b><span class="tr">${tr[x.trend]}</span></li>`).join('')}</ol>` : ''}
      ${sm.practise ? `<p>${t('practise', esc(sm.practise))} ${esc(sm.tip)}</p>` : ''}
      ${sm.learned.length ? `<p>${t('learnedH')}</p>${sm.learned.map(l => `<div class="learn"><span>${esc(l.text)}</span>${opts[l.opt] === l.value ? '' : `<button class="ghost" data-opt="${l.opt}" data-val="${esc(l.value)}">${t('useIt')}</button>`}</div>`).join('')}` : ''}`}
      <p class="note">${t('profLocal')}</p></div>`;
    $('#profclear').hidden = !sm;
  }
  function drawCard() {
    const box = $('#cardbox');
    if (sel < 0) {
      const main = items.filter(x => x.kind !== 'note').length;
      box.innerHTML = main && filter !== 'all' ? `<div class="card state"><h2>${t('noneH')}</h2><p>${t('noneP')}</p><button class="ghost" data-f="all">${t('showAll')}</button></div>`
        : `<div class="card state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg><h2>${t('cleanH')}</h2><p>${t('cleanP')}</p></div>`;
      return;
    }
    const x = items[sel], pos = shown.indexOf(sel) + 1, same = items.filter(y => y.key === x.key && y.fix != null).length;
    const kind = { error: 'kError', style: 'kStyle', check: 'kCheck', note: 'kNote' }[x.kind];
    const [from, to] = change(x);
    box.innerHTML = `<div class="card k-${x.kind}">
      <div class="ctop"><span class="kind">${t(kind)}</span><span class="pos">${pos} ${t('of')} ${shown.length}</span><button data-nav="-1" aria-label="${t('prev')}">${L() ? '›' : '‹'}</button><button data-nav="1" aria-label="${t('next')}">${L() ? '‹' : '›'}</button></div>
      <p class="ctx">${snippet(x)}</p>
      ${x.fix != null ? `<p class="sugg" dir="${heDir(from, to)}"><span class="from">${from}</span><span class="arrow">${arrowFor(from, to)}</span><span class="to">${to}</span></p>` : ''}
      <p class="why">${esc(x.why)}${x.fix == null && x.kind !== 'note' ? ' ' + t('noAuto') : ''}</p>
      ${opts.teach ? (l => l ? `<div class="lesson"><b>${t('lesson')}: ${esc(l.title)}</b><p>${esc(l.rule)}</p>${l.right || l.wrong ? `<p class="ex">${l.right ? `<span class="ok" dir="auto">✓ ${esc(l.right)}</span>` : ''}${l.wrong ? `<span class="no" dir="auto">${esc(l.wrong)}</span>` : ''}</p>` : ''}${l.tip ? `<p class="tip">${esc(l.tip)}</p>` : ''}</div>` : '')(Coach.lesson(x)) : ''}
      ${(sy => sy.length ? `<p class="more syn">${t('similar')} <span dir="rtl">${sy.map(esc).join('، ').replace(/، /g, ', ')}</span></p>` : '')(Coach.synonyms(x.fix != null && /^[א-ת\u0591-\u05c7]+$/.test(x.fix) ? x.fix : (x.word || '')).filter(w => w !== (typeof text === 'string' ? text : tx.value).slice(x.s, x.e)))}
      ${x.more ? `<details class="more"><summary>${String(x.key).startsWith('quote') ? t('srcShow') : t('why')}</summary><p>${esc(x.more)}</p></details>` : ''}
      ${x.alts ? `<p class="more">${String(x.key).startsWith('gersh') ? t('either') : t('replaceWith')}</p><div class="alts">${x.alts.map((a, i) => `<button data-alt="${i}" dir="rtl">${esc(a)}</button>`).join('')}</div>` : ''}
      <div class="cacts">${x.fix != null ? `<button class="primary" data-act="fix">${t('fix')}</button>` : ''}<button class="${x.fix != null ? 'ghost' : 'primary'}" data-act="next">${x.kind === 'note' ? t('keepAbbr') : x.fix != null ? t('skip') : t('next')}</button>${x.kind !== 'note' ? `<button class="quiet" data-act="ign">${t('ignore')}</button>` : ''}${x.word ? `<button class="quiet" data-act="add">${t('add')}</button>` : ''}</div>
      ${x.fix != null && same > 1 ? `<button class="allk" data-act="allk">${t('fixKind', same)}</button>` : ''}
    </div>`;
  }
  function drawList() {
    const box = $('#allbox'); box.hidden = shown.length < 2; if (box.hidden) return;
    $('#allsum').textContent = t('allMarks', shown.length);
    $('#list').innerHTML = shown.slice(0, 300).map(i => { const x = items[i], [f, to] = change(x); return `<li><button class="k-${x.kind}${i === sel ? ' on' : ''}" data-i="${i}"><span class="dot"></span><span class="w" dir="${heDir(f, to)}">${x.fix != null ? `<s>${f}</s> ${arrowFor(f, to)} <b>${to}</b>` : esc(badOf(x))}</span><span class="r">${esc(x.why)}</span></button></li>`; }).join('');
  }

  // ---- finding a mark in the document ----
  const OPTS = { matchCase: true, matchWholeWord: false, matchWildcards: false, ignorePunct: false, ignoreSpace: false };
  const wesc = s => s.replace(/\^/g, '^^');
  const W = /[\p{L}\p{M}״׳"'”“’\d]/u;
  // Which occurrence (counted the way Word's search counts, without overlaps) starts at pos.
  function nth(hay, needle, pos) { let k = 0, i = hay.indexOf(needle); while (i !== -1 && i < pos) { k++; i = hay.indexOf(needle, i + needle.length); } return i === pos ? k : -1; }
  function plan(x) {
    let pi = 0; while (pi + 1 < starts.length && starts[pi + 1] <= x.s) pi++;
    const p = paras[pi], lo = x.s - starts[pi], hi = x.e - starts[pi];
    let cs = lo, ce = hi;
    while (cs > 0 && W.test(p[cs - 1])) cs--; while (ce < p.length && W.test(p[ce])) ce++;
    if (/^\s*$/.test(p.slice(lo, hi)) || ce - cs < 2) { while (cs > 0 && /[ \t]/.test(p[cs - 1])) cs--; while (cs > 0 && W.test(p[cs - 1])) cs--; while (ce < p.length && /[ \t]/.test(p[ce])) ce++; while (ce < p.length && W.test(p[ce])) ce++; }
    if (ce - cs > 250) { cs = Math.max(cs, lo - 60); ce = Math.min(ce, hi + 60); }
    const ctxt = p.slice(cs, ce), bad = p.slice(lo, hi);
    return { pi, ctxt, k: nth(p, ctxt, cs), bad, j: nth(ctxt, bad, lo - cs), whole: lo === cs && hi === ce, para: p };
  }
  // Ranges for several marks at once (three round trips to Word in all).
  async function ranges(ctx, list0) {
    const ps = ctx.document.body.paragraphs; ps.load('items/text'); await ctx.sync();
    const plans = list0.map(plan);
    const outer = plans.map(pl => { const pr = ps.items[pl.pi]; if (!pr || pr.text !== pl.para || pl.k < 0 || pl.j < 0) return null; const r = pr.search(wesc(pl.ctxt), OPTS); r.load('items'); return r; });
    await ctx.sync();
    const inner = plans.map((pl, i) => { const o = outer[i]?.items?.[pl.k]; if (!o) return null; if (pl.whole) return { direct: o }; const r = o.search(wesc(pl.bad), OPTS); r.load('items'); return r; });
    await ctx.sync();
    return inner.map((r, i) => r ? (r.direct || r.items?.[plans[i].j] || null) : null);
  }
  async function select(x) {
    if (!inWord) return;
    try { await Word.run(async ctx => { const [r] = await ranges(ctx, [x]); if (r) { r.select(); await ctx.sync(); } }); } catch {}
  }
  async function replace(list0, texts) {
    let n = 0, lostAny = false;
    await Word.run(async ctx => {
      const rs = await ranges(ctx, list0);
      list0.forEach((x, i) => { if (rs[i]) { rs[i].insertText(texts[i], 'Replace'); n++; } else lostAny = true; });
      await ctx.sync();
    });
    await readDoc(); recheckLocal();
    if (lostAny) toast(t('lost'));
    return n;
  }
  function nonOverlapping(list0) { const out = []; let edge = Infinity; for (const x of [...list0].sort((a, b) => b.s - a.s)) { if (x.e > edge) continue; out.push(x); edge = x.s; } return out; }

  // ---- actions ----
  function go(step) {
    if (!shown.length) return; const k = shown.indexOf(sel); let n = k < 0 ? 0 : k + step;
    if (n >= shown.length) { n = 0; toast(t('endDoc')); } else if (n < 0) { n = shown.length - 1; toast(t('startDoc')); }
    sel = shown[n]; draw(); select(items[sel]);
  }
  async function fixOne(textOverride) {
    const x = items[sel]; if (!x) return;
    const s0 = x.s; await replace([x], [textOverride ?? x.fix]);
    const after = shown.find(i => items[i].s >= s0); if (after === undefined && shown.length) toast(t('allDone'));
    sel = after ?? shown[0] ?? -1; draw(); if (sel >= 0) select(items[sel]);
  }
  async function fixMany(list0) {
    const l = nonOverlapping(list0.filter(x => x.fix != null)); if (!l.length) return;
    const n = await replace(l, l.map(x => x.fix)); sel = shown[0] ?? -1; draw(); toast(t('fixed', n));
  }

  // ---- events ----
  $('#checkbtn').onclick = checkDoc;
  $('#recheck').onclick = checkDoc;
  $('#langbtn').onclick = () => setOpt('lang', L() ? 'en' : 'he');
  $('#setbtn').onclick = () => { $('#home').hidden = true; $('#profsec').hidden = true; $('#settings').hidden = false; };
  $('#setdone').onclick = () => { $('#settings').hidden = true; $('#home').hidden = false; };
  $('#optlang').onchange = e => setOpt('lang', e.target.value);
  for (const k of ['gm', 'gr', 'qs', 'name', 'sound']) $('#opt' + k).onchange = e => setOpt(k, e.target.value);
  $('#optnotes').onchange = e => setOpt('notes', e.target.checked);
  $('#optunknown').onchange = e => setOpt('unknown', e.target.checked);
  $('#optteach').onchange = e => setOpt('teach', e.target.checked);
  $('#optmodern').onchange = e => setOpt('modern', e.target.checked);
  $('#optlong').onchange = e => setOpt('long', e.target.checked);
  $('#optquotes').onchange = e => setOpt('quotes', e.target.checked);
  $('#optqsrc').onchange = e => setOpt('quoteSrc', e.target.checked);
  $('#optgender').onchange = e => setOpt('gender', e.target.checked);
  $('#profbtn').onclick = () => { drawProfile(); $('#home').hidden = true; $('#settings').hidden = true; $('#profsec').hidden = false; };
  $('#profdone').onclick = () => { $('#profsec').hidden = true; $('#home').hidden = false; };
  $('#profbody').onclick = e => { const b = e.target.closest('[data-opt]'); if (!b) return; setOpt(b.dataset.opt, b.dataset.val); drawProfile(); toast(t('setDone')); };
  $('#profclear').onclick = () => { profile = null; store('profile', null); drawProfile(); toast(t('profCleared')); };
  $('#mywords').onclick = e => { if (e.target.id === 'clrwords') { mine = []; store('words', mine); drawPrefs(); if (text) recheckLocal(); } };
  $('#ignored').onclick = e => { if (e.target.id === 'unign') { ignore = []; store('ignore', ignore); drawPrefs(); if (text) recheckLocal(); } };
  $('#chips').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; sel = -1; recheckLocal(); };
  $('#fixall').onclick = () => fixMany(items.filter(x => (x.kind === 'error' || x.kind === 'style')));
  $('#list').onclick = e => { const b = e.target.closest('button[data-i]'); if (!b) return; sel = +b.dataset.i; draw(); select(items[sel]); };
  $('#cardbox').onclick = e => {
    const b = e.target.closest('button'); if (!b || busy) return;
    if (b.dataset.f) { filter = b.dataset.f; sel = -1; recheckLocal(); return; }
    if (b.dataset.nav) return go(+b.dataset.nav);
    const x = items[sel]; if (!x) return;
    if (b.dataset.alt) return fixOne(x.alts[+b.dataset.alt]);
    const a = b.dataset.act;
    if (a === 'fix') fixOne();
    else if (a === 'next') go(1);
    else if (a === 'allk') fixMany(items.filter(y => y.key === x.key));
    else if (a === 'add') { if (!mine.includes(x.word)) { mine.push(x.word); store('words', mine.slice(-3000)); } toast(t('added', x.word)); drawPrefs(); recheckLocal(); }
    else if (a === 'ign') { const k = x.key + '|' + text.slice(x.s, x.e); if (!ignore.includes(k)) { ignore.push(k); store('ignore', ignore.slice(-500)); } toast(t('ignored')); drawPrefs(); recheckLocal(); }
  };

  // ---- start ----
  function start(host) {
    inWord = host === 'Word';
    if (!opts.lang) opts.lang = 'en';
    applyLang();
    if (!inWord) { $('#introP').textContent = t('noWord'); }
    (async () => {
      try {
        fetch('sources.json').then(r => r.ok ? r.json() : Promise.reject()).then(m => { Quotes.load(m); if (text) recheckLocal(); }).catch(() => {});
        fetch('style.json').then(r => r.ok ? r.json() : Promise.reject()).then(m => { Coach.loadStyle(m); if (text) recheckLocal(); }).catch(() => {});
        const r = await fetch('words.txt'); if (!r.ok) throw 0;
        const n = Words.load(await r.text());
        $('#lexstat').textContent = t('lexReady', n.toLocaleString());
      } catch { $('#lexstat').textContent = t('lexFail'); }
      $('#checkbtn').textContent = t('check'); $('#checkbtn').disabled = !inWord;
    })();
  }
  if (window.Office && Office.onReady) Office.onReady(info => start(info && info.host)); else start(null);
})();
