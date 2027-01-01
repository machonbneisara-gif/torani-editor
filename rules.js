// Writing rules for Torah texts in Hebrew and English. Pure functions, no network.
// Rules.check(text, options) returns [{s, e, fix, kind, why, key}], sorted by position.
// kind: error (almost surely wrong), style (house style or your choice), check (look at it), note (what an abbreviation stands for).
// options: name ('keep' | 'short'), sound (null | 'a' Ashkenazi | 'b' modern), notes (true to list abbreviations).
const Rules = (() => {
  // Hebrew letters, and the vowel and cantillation marks that sit on them.
  // The maqaf (05BE), paseq (05C0), sof pasuq (05C3) and nun hafukha (05C6) separate words, so they are left out.
  const H = 'א-ת', P = '\\u0591-\\u05bd\\u05bf\\u05c1\\u05c2\\u05c4\\u05c5\\u05c7', HW = `[${H}${P}]`;
  const ABBR = { // expansion shown as a note; those with several readings list them
    'ע״ה': 'עליו השלום / עם הארץ / עבד ה׳', 'זצ״ל': 'זכר צדיק לברכה', 'ז״ל': 'זכרונו לברכה', 'שליט״א': 'שיחיה לאורך ימים טובים אמן', 'זי״ע': 'זכותו יגן עלינו', 'חז״ל': 'חכמינו זכרונם לברכה', 'הקב״ה': 'הקדוש ברוך הוא', 'רש״י': 'רבי שלמה יצחקי', 'רמב״ם': 'רבי משה בן מימון', 'רמב״ן': 'רבי משה בן נחמן', 'רשב״א': 'רבי שלמה בן אדרת', 'ריטב״א': 'רבי יום טוב בן אברהם אשבילי', 'רא״ש': 'רבנו אשר', 'ר״ן': 'רבנו נסים', 'רי״ף': 'רבי יצחק אלפסי', 'רדב״ז': 'רבי דוד בן זמרא', 'ר״ת': 'רבנו תם / ראשי תיבות', 'שו״ע': 'שולחן ערוך', 'או״ח': 'אורח חיים', 'יו״ד': 'יורה דעה', 'אבה״ע': 'אבן העזר', 'חו״מ': 'חושן משפט / חול המועד', 'מ״ב': 'משנה ברורה', 'שו״ת': 'שאלות ותשובות', 'גמ׳': 'גמרא', 'תוס׳': 'תוספות', 'מס׳': 'מסכת / מספר', 'סי׳': 'סימן', 'ס״ק': 'סעיף קטן', 'ס״ל': 'סבירא ליה', 'קמ״ל': 'קא משמע לן', 'צ״ע': 'צריך עיון', 'צ״ל': 'צריך לומר / צריך להיות', 'י״ל': 'יש לומר', 'וי״ל': 'ויש לומר', 'אע״פ': 'אף על פי', 'אעפ״כ': 'אף על פי כן', 'א״כ': 'אם כן', 'וא״כ': 'ואם כן', 'ע״כ': 'עד כאן / על כן / על כרחך', 'עכ״ל': 'עד כאן לשונו', 'וז״ל': 'וזה לשונו', 'ז״א': 'זאת אומרת / זה אינו', 'כנ״ל': 'כנזכר לעיל', 'הנ״ל': 'הנזכר לעיל', 'ע״ש': 'עיין שם', 'עי״ש': 'עיין שם', 'ד״ה': 'דיבור המתחיל', 'בד״כ': 'בדרך כלל', 'עפ״י': 'על פי', 'ע״פ': 'על פי', 'ע״י': 'על ידי / על יד', 'עי״ז': 'על ידי זה', 'משא״כ': 'מה שאין כן', 'לכאו׳': 'לכאורה', 'נ״מ': 'נפקא מינה', 'ק״ו': 'קל וחומר', 'גז״ש': 'גזירה שווה', 'מ״ש': 'מה שכתוב / מאי שנא', 'ת״ר': 'תנו רבנן', 'א״ר': 'אמר רבי', 'ב״ק': 'בבא קמא', 'ב״מ': 'בבא מציעא', 'ב״ב': 'בבא בתרא', 'ר״ה': 'ראש השנה', 'יו״ט': 'יום טוב', 'בעז״ה': 'בעזרת ה׳', 'בס״ד': 'בסייעתא דשמיא', 'אי״ה': 'אם ירצה ה׳' };
  // Pairs with s (Ashkenazi) against t (modern) follow the spelling choice. The others only need to stay consistent.
  const SPELL = [['Shabbos', 'Shabbat', 1], ['mitzvos', 'mitzvot', 1], ['halachos', 'halachot', 1], ['Shavuos', 'Shavuot', 1], ['Sukkos', 'Sukkot', 1], ['berachos', 'berachot', 1], ['brachos', 'brachot', 1], ['Shacharis', 'Shacharit', 1], ['Maariv', "Ma'ariv"], ['Bereishis', 'Bereishit', 1], ['Shemos', 'Shemot', 1], ['tallis', 'tallit', 1], ['bris', 'brit', 1], ['Kesubos', 'Ketubot', 1], ['Avos', 'Avot', 1], ['Torah', 'Tora'], ['Hashem', 'HaShem'], ['tzedakah', 'tzedaka'], ['Gemara', 'Gemora'], ['Mishnah', 'Mishna'], ['halachah', 'halacha'], ['parshah', 'parsha'], ['Chanukah', 'Hanukkah'], ['Pesach', 'Pesah'], ['tefillah', 'tefilla'], ['bas mitzvah', 'bat mitzvah', 1], ['Beis', 'Beit', 1]];
  // A daf number written with . or : for the amud, as נ. or קכ: or בנ: (on daf נ, amud ב).
  const GV = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'צ': 90, 'ק': 100, 'ר': 200 };
  const isNum = w => { if (!w || w.length > 3) return false; if (w === 'טו' || w === 'טז') return true; let last = Infinity; for (const c of w) { const v = GV[c]; if (!v || v > last || (v === last && v < 100)) return false; last = v; } return true; };
  const dafNum = w => { w = w.replace(/[\u0591-\u05c7]/g, ''); return isNum(w) || (/^[בדולמה]/.test(w) && isNum(w.slice(1))); };
  const WHY = { Maariv: 'whyApos', Torah: 'whyStd', Hashem: 'whyHashem', tzedakah: 'whyH', Gemara: 'whyGemara', Mishnah: 'whyH', halachah: 'whyH', parshah: 'whyH', Chanukah: 'whyChanukah', Pesach: 'whyStd', tefillah: 'whyH' };
  const OKDOUBLE = /^(איש|יום|שנה|בוקר|בבוקר|אמן|מעט|לאט|שבת|אחד|דור|לך|לכה|אברהם|משה|יעקב|שמואל|נחמו|סוף|זה|פנים|מדה|אט|כל|very|had|that|שלום|קדוש|צדק|עוד|הן)$/;
  // Common English misspellings, with a few Torah words and names.
  const EN = { recieve: 'receive', recieved: 'received', beleive: 'believe', beleived: 'believed', belive: 'believe', beleif: 'belief', seperate: 'separate', seperated: 'separated', definately: 'definitely', occured: 'occurred', occuring: 'occurring', occurence: 'occurrence', untill: 'until', wich: 'which', teh: 'the', thier: 'their', alot: 'a lot', acheive: 'achieve', arguement: 'argument', begining: 'beginning', calender: 'calendar', commited: 'committed', concious: 'conscious', existance: 'existence', foriegn: 'foreign', goverment: 'government', grammer: 'grammar', independant: 'independent', knowlege: 'knowledge', neccessary: 'necessary', necesary: 'necessary', noticable: 'noticeable', occassion: 'occasion', persue: 'pursue', posession: 'possession', prefered: 'preferred', publically: 'publicly', realy: 'really', reccomend: 'recommend', recomend: 'recommend', refered: 'referred', relevent: 'relevant', religous: 'religious', sieze: 'seize', succesful: 'successful', suprise: 'surprise', tommorow: 'tomorrow', tomorow: 'tomorrow', truely: 'truly', wierd: 'weird', writting: 'writing', explaination: 'explanation', comming: 'coming', dissapear: 'disappear', embarass: 'embarrass', enviroment: 'environment', finaly: 'finally', freind: 'friend', garantee: 'guarantee', immediatly: 'immediately', oppurtunity: 'opportunity', peice: 'piece', perseverence: 'perseverance', posible: 'possible', priviledge: 'privilege', priveledge: 'privilege', sacrafice: 'sacrifice', sacrifise: 'sacrifice', sentance: 'sentence', similiar: 'similar', sincerly: 'sincerely', speach: 'speech', strenght: 'strength', wether: 'whether', accross: 'across', adress: 'address', basicly: 'basically', bussiness: 'business', carefull: 'careful', faithfull: 'faithful', forgivness: 'forgiveness', repentence: 'repentance', humilty: 'humility', mercyful: 'merciful', rightous: 'righteous', righteus: 'righteous', righteousnes: 'righteousness', holyness: 'holiness', comandment: 'commandment', commandmant: 'commandment', comandments: 'commandments', commandmants: 'commandments', blesing: 'blessing', blesings: 'blessings', prophit: 'prophet', prophits: 'prophets', Isreal: 'Israel', Jeruselem: 'Jerusalem', Jerusalam: 'Jerusalem', Pharoah: 'Pharaoh', Pharoh: 'Pharaoh', Genisis: 'Genesis', Levitcus: 'Leviticus', Deutoronomy: 'Deuteronomy', Duteronomy: 'Deuteronomy', Sinia: 'Sinai', Egyptain: 'Egyptian', Egyptains: 'Egyptians', Rebbeca: 'Rebecca', Rachael: 'Rachel' };
  const ENKEY = Object.fromEntries(Object.entries(EN).map(([k, v]) => [k.toLowerCase(), v]));
  const SKIPDOT = /^(etc|ibid|vol|vols|cf|viz|approx|ch|chs|ed|eds|trans|pp|no|nos)$/i;
  const LET = new RegExp(`[${H}${P}A-Za-z]`, 'u');
  const g = s => s.replace(new RegExp(`[${P}]`, 'g'), '');
  // The whole word around position i: Hebrew letters with their marks, or English letters.
  function wordAt(t, i) {
    let a = i, b = i;
    while (a > 0 && LET.test(t[a - 1])) a--;
    while (b < t.length && LET.test(t[b])) b++;
    return t.slice(a, b);
  }
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Known abbreviations, written with the Hebrew marks or with " and '. Longest first, so וא״כ wins over א״כ.
  const Q2 = '"״”“', Q1 = "'׳’";
  const ABBRRE = new RegExp(`(?<![${H}${P}${Q2}${Q1}])([ובכלמשה]{0,2}?)(${Object.keys(ABBR).sort((a, b) => b.length - a.length).map(k => reEsc(k).replace(/״/g, `[${Q2}]`).replace(/׳/g, `[${Q1}]`)).join('|')})(?![${H}${P}])`, 'g');
  const norm = s => s.replace(/["”“]/g, '״').replace(/['’]/g, '׳');
  const M = typeof Msgs !== 'undefined' ? Msgs : require('./msgs.js'), say = (...a) => M.say(...a);
  const QS = { straight: ['"', '"'], curly: ['“', '”'], low: ['„', '”'] };

  // Options: name ('keep'|'short'), sound (null|'a'|'b'), notes (list abbreviations),
  // gm (abbreviation mark: ״ " ”), gr (geresh: ׳ ' ’), qs (quotation marks: keep|straight|curly|low).
  function check(t, o = {}) {
    const gm = o.gm || '״', gr = o.gr || '׳';
    const out = [], add = (m, off, len, fix, kind, why, key, extra) => out.push({ s: m + off, e: m + off + len, fix, kind, why, key: key || why, ...extra });
    const each = (re, fn) => { for (const m of t.matchAll(re)) fn(m, m.index); };
    // Spacing and punctuation
    each(/(\S)( {2,})(?=\S)/g, (m, i) => add(i, 1, m[2].length, ' ', 'error', say('space'), 'space'));
    each(/([^\s.(\[־–—-]) +([,.;:!?])(?=\s|$)/g, (m, i) => add(i, 1, m[0].length - 1, m[2], 'error', say('spBefore'), 'spBefore'));
    each(new RegExp(`([${H}a-z])([,;!?])(?=[${H}A-Za-z])`, 'g'), (m, i) => add(i, 1, 1, m[2] + ' ', 'error', say('spAfter'), 'spAfter'));
    each(/([,;:])\1+/g, (m, i) => add(i, 0, m[0].length, m[1], 'error', say('dbl'), 'dbl'));
    each(/\.{4,}/g, (m, i) => add(i, 0, m[0].length, '...', 'error', say('ellipsis'), 'ellipsis'));
    each(/(?<![.,])([,;:][.]|[.][,;:])(?![.,])/g, (m, i) => add(i, 0, 2, m[1][0] === '.' || m[1][1] === '.' ? '.' : m[1][0], 'error', say('twoMarks'), 'twoMarks'));
    each(/([(\[]) +/g, (m, i) => add(i, 1, m[0].length - 1, '', 'error', say('brOpen'), 'brOpen'));
    each(/(\S) +([)\]])/g, (m, i) => add(i, 1, m[0].length - 2, '', 'error', say('brClose'), 'brClose'));
    // Repeated words
    each(new RegExp(`(^|[^${H}${P}\\p{L}])((?:${HW}|[A-Za-z])+)( +)\\2(?![${H}${P}\\p{L}${Q2}${Q1}])`, 'gu'), (m, i) => { const ok = OKDOUBLE.test(g(m[2])); add(i, m[1].length, m[0].length - m[1].length, m[2], ok ? 'check' : 'error', say(ok ? 'repeatOk' : 'repeat'), ok ? 'repeatOk' : 'repeat'); });
    // Final letters
    each(new RegExp(`[ךםןףץ](?=[${P}]*[${H}])`, 'g'), (m, i) => { const w = g(wordAt(t, i)); if (w === 'לםרבה') return; add(i, 0, 1, { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }[m[0]], 'error', say('finalMid'), 'finalMid'); });
    each(new RegExp(`(${HW}{2,})(?![${H}${P}${Q2}${Q1}])`, 'g'), (m, i) => { const w = m[1], k = w.search(new RegExp(`[כמנצ][${P}]*$`)); if (k > 0 && /^[.:]/.test(t.slice(i + w.length)) && dafNum(w)) return; if (k > 0 && !new RegExp(`[${Q2}${Q1}]`).test(t[i - 1] || '')) add(i, k, 1, { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'צ': 'ץ' }[w[k]], 'error', say('finalEnd'), 'finalEnd'); });
    // Abbreviation marks, written the way the settings say
    each(new RegExp(`(${HW})([${Q2}])(?=${HW}(?!${HW}))`, 'g'), (m, i) => { if (m[2] !== gm) add(i, m[1].length, 1, gm, 'style', say('gersh', gm), 'gersh'); });
    each(new RegExp(`(${HW})([${Q1}])(?![${H}A-Za-z])`, 'g'), (m, i) => { if (m[2] !== gr) add(i, m[1].length, 1, gr, 'style', say('geresh', gr), 'geresh'); });
    each(new RegExp(`(^|[^${H}${Q2}${Q1}])(י[${Q2}]([הו]))(?![${H}])`, 'g'), (m, i) => add(i, m[1].length, 3, m[3] === 'ה' ? 'ט' + gm + 'ו' : 'ט' + gm + 'ז', 'check', say(m[3] === 'ה' ? 'n15' : 'n16'), m[3] === 'ה' ? 'n15' : 'n16'));
    each(new RegExp(`(^|[^${H}])([${H}]{2,})[${Q2}]([${H}]{2,})(?![${H}])`, 'g'), (m, i) => { const w = m[2] + m[3], fix = w.slice(0, -1) + gm + w.slice(-1); if (m[2].length < 6 && !ABBR[m[2] + '״' + m[3]]) add(i, m[1].length, m[0].length - m[1].length, fix, 'check', say('gershPos'), 'gershPos'); });
    // Names of Hashem
    if (o.name === 'short') {
      each(new RegExp(`(^|[^${H}${P}])([ובכלמשה]?)(י[${P}]*ה[${P}]*ו[${P}]*ה[${P}]*)(?![${H}])`, 'g'), (m, i) => add(i, m[1].length + m[2].length, m[3].length, 'ה' + gr, 'style', say('nameShort'), 'name'));
      each(new RegExp(`(?<![${H}${P}])((?:[ובכלמשה][${P}]*)*א[${P}]*ל[${P}]*(?:ו[${P}]*)?)(ה)(?=[${P}]*(?:י|ינו|יך|יכם|יהם)[${P}]*(?:[${H}${P}]*))`, 'g'), (m, i) => /^[ובכלמשה]*אלו?ה(ים|י|ינו|יך|יכם|יהם)$/.test(g(wordAt(t, i))) && add(i, m[1].length, 1, 'ק', 'style', say('nameK'), 'name'));
      each(/\bGod\b/g, (m, i) => add(i, 0, 3, 'G-d', 'style', say('god'), 'name'));
    }
    // One spelling throughout. A chosen sound decides the s/t pairs; otherwise the spelling used more often wins.
    for (const [a, b, snd] of SPELL) {
      const f = w => [...t.matchAll(new RegExp(`(?<![\\p{L}'’])[${w[0].toUpperCase()}${w[0].toLowerCase()}]${reEsc(w.slice(1))}(?![\\p{L}])`, 'gu'))];
      const A = f(a), B = f(b), want = snd && o.sound === 'a' ? a : snd && o.sound === 'b' ? b : null;
      if (!want && !(A.length && B.length)) continue;
      const keep = want || (snd ? (A.length >= B.length ? a : b) : (B.length > 2 * A.length ? b : a)), bad = keep === a ? B : A;
      const more = say(snd ? 'whySound' : WHY[a] || 'whyStd', a, b);
      for (const m of bad) {
        if (/^(Beis|Beit)$/i.test(m[0]) && !want) continue;
        const fix = /^\p{Lu}/u.test(m[0]) ? keep[0].toUpperCase() + keep.slice(1) : keep[0].toLowerCase() + keep.slice(1);
        add(m.index, 0, m[0].length, fix, 'style', want ? say('spellChosen', keep) : say('spellBoth', a, b), 'spell:' + a, { more, pair: [a, b] });
      }
    }
    // One Hebrew spelling throughout: the same word with and without a ו or י (כתיב מלא and חסר).
    {
      const seen = new Map();
      for (const m of t.matchAll(new RegExp(`(?<![${H}${P}${Q2}${Q1}])${HW}{3,}(?![${H}${P}${Q2}${Q1}])`, 'g'))) { const w = g(m[0]); if (!seen.has(w)) seen.set(w, []); seen.get(w).push(m); }
      const done = new Set();
      for (const [w, ms] of seen) for (let k = 1; k < w.length - 1; k++) {
        if (!'וי'.includes(w[k])) continue;
        const v = w.slice(0, k) + w.slice(k + 1), other = seen.get(v); if (!other || done.has(v + '|' + w)) continue;
        done.add(v + '|' + w);
        const keep = ms.length >= other.length ? w : v, lose = keep === w ? other : ms;
        for (const m of lose) if (m[0] === g(m[0])) add(m.index, 0, m[0].length, keep, 'style', say('ktiv', w, v), 'ktiv:' + v, { more: say('whyKtiv', w, v), ktiv: [w, v] });
      }
    }
    // English basics
    each(/\b([Aa]) (?=(hour|honest|honor|heir|[aeio][a-z]+|un(?!i|anim)[a-z]+|ultimate|usher|upright|upper|umbrella)\b)/g, (m, i) => {
      if (/^(one|once|ouija|eu[a-z]*|ew[a-z]*)$/i.test(m[2])) return;
      if (m[1] === 'A' && /[\p{L}\d,] *$/u.test(t.slice(Math.max(0, i - 3), i))) return; // "Plan A is", not an article
      add(i, 0, 1, m[1] + 'n', 'error', say('an'), 'an');
    });
    each(/\b([Aa])n (?=(?!hour|honest|honor|heir)[bcdfgjkpqtvwyz][a-z]+\b)/g, (m, i) => add(i, 0, 2, m[1], 'error', say('a'), 'a'));
    each(/(?<![\p{L}])i(?=(?:'(?:m|ve|ll|d))?\s)(?!\s*[.)])/gu, (m, i) => /[a-z]/i.test(t.slice(Math.max(0, i - 12), i)) && add(i, 0, 1, 'I', 'error', say('capI'), 'capI'));
    each(/([a-z]{3,})([.!?] +)([a-z])(?=[a-z]*\s)/g, (m, i) => { if (m[2][0] === '.' && SKIPDOT.test(wordAt(t, i + m[1].length - 1))) return; add(i, m[1].length + m[2].length, 1, m[3].toUpperCase(), 'check', say('capSent'), 'capSent'); });
    each(new RegExp(`\\b(${Object.keys(ENKEY).join('|')})\\b`, 'gi'), (m, i) => { const r = ENKEY[m[1].toLowerCase()]; add(i, 0, m[0].length, /^[A-Z]/.test(m[0]) ? r[0].toUpperCase() + r.slice(1) : r, 'error', say('enSpell'), 'en:' + m[1].toLowerCase()); });
    // Daf references: one style in one document
    const L = [...t.matchAll(/\b(\d{1,3})([ab])\b/g)], C = [...t.matchAll(/\bdaf (\d{1,3}):([ab12])\b/gi)];
    if (L.length && C.length) for (const m of C) add(m.index, 0, m[0].length, m[1] + ({ 1: 'a', 2: 'b' }[m[2]] || m[2]), 'style', say('dafLat'), 'dafLat');
    const hx = [...t.matchAll(new RegExp(`(?<=דף )([${H}]{1,3}(?:[${Q2}][${H}])?)([.:])(?=[\\s,)]|$)`, 'g'))], hl = [...t.matchAll(new RegExp(`ע[${Q2}][אב](?![א-ת])`, 'g'))];
    if (hx.length && hl.length) for (const m of hx) add(m.index, 0, m[0].length, m[1] + (m[2] === '.' ? ' ע' + gm + 'א' : ' ע' + gm + 'ב'), 'check', say('dafHeb'), 'dafHeb');
    // Brackets and quotation marks, inside each paragraph
    let p = 0;
    for (const line of t.split('\n')) {
      const st = [];
      [...line.matchAll(/[()\[\]{}]/g)].forEach(m => {
        const c = m[0];
        if ('([{'.includes(c)) st.push(m);
        else { const q = st[st.length - 1]; if (q && '([{'.indexOf(q[0]) === ')]}'.indexOf(c)) st.pop(); else if (!/(^|\s)[\p{L}\d]{1,3}$/u.test(line.slice(0, m.index))) add(p, m.index, 1, null, 'error', say('brNoPartner'), 'brNoPartner'); }
      });
      st.forEach(m => add(p, m.index, 1, null, 'error', say('brUnclosed'), 'brUnclosed'));
      // A quotation mark opens after a space or line start and closes before a space, a mark or the line end.
      // The same character between two Hebrew letters is an abbreviation mark, not a quotation.
      let open = null; const want = QS[o.qs];
      for (const m of line.matchAll(/["״”“„]/g)) {
        const j = m.index, pv = line[j - 1] || '', nx = line[j + 1] || '';
        if (new RegExp(`[${H}${P}]`).test(pv) && new RegExp(`[${H}]`).test(nx)) continue;
        const isOpen = (!pv || /[\s(\[—–-]/.test(pv)) && nx && !/\s/.test(nx), isClose = (!nx || /[\s.,;:!?)\]—–-]/.test(nx)) && pv && !/\s/.test(pv);
        if (isOpen === isClose) continue;
        if (isOpen) {
          if (open) add(p, open.index, 1, null, 'check', say('qUnclosed'), 'qUnclosed');
          open = m;
        } else if (open) {
          if (want && open[0] !== want[0]) add(p, open.index, 1, want[0], 'style', say('qStyle', ...want), 'qStyle');
          if (want && m[0] !== want[1]) add(p, j, 1, want[1], 'style', say('qStyle', ...want), 'qStyle');
          open = null;
        } else if (m[0] !== '״' && m[0] !== '"') add(p, j, 1, null, 'check', say('qNoOpen'), 'qNoOpen');
      }
      if (open) add(p, open.index, 1, null, 'check', say('qUnclosed'), 'qUnclosed');
      p += line.length + 1;
    }
    // What known abbreviations stand for, with each reading offered as a replacement
    if (o.notes) for (const m of t.matchAll(ABBRRE)) { const k = norm(m[2]); if (ABBR[k]) { const alts = ABBR[k].split(' / '); add(m.index, m[1].length, m[2].length, null, 'note', say('abbr', ABBR[k]), 'abbr:' + k, { alts }); } }

    // Tidy: one entry per range and fix, in reading order.
    const seen = new Set(), res = [];
    const PRI = { error: 0, style: 1, check: 2, note: 3 };
    for (const x of out.sort((a, b) => a.s - b.s || b.e - a.e || PRI[a.kind] - PRI[b.kind])) {
      const id = x.s + ':' + x.e + ':' + x.fix;
      if (x.e <= x.s || seen.has(id)) continue;
      seen.add(id); res.push(x);
    }
    return res;
  }

  // Apply fixes from the end, skipping any that overlap one already taken. Returns {text, n}.
  function apply(t, items) {
    let n = 0, edge = Infinity;
    for (const x of [...items].filter(x => x.fix != null).sort((a, b) => b.s - a.s || b.e - a.e)) {
      if (x.e > edge) continue;
      t = t.slice(0, x.s) + x.fix + t.slice(x.e); edge = x.s; n++;
    }
    return { text: t, n };
  }

  return { check, apply, wordAt, ABBR, SPELL, EN };
})();
if (typeof module !== 'undefined') module.exports = Rules;
