// Coach: teach mode lessons, a document score, a personal writing profile and style of language.
// Works offline in the portable app, the web page and the Word add-in. Nothing here sends text anywhere.
const Coach = (() => {
  const M = typeof Msgs !== 'undefined' ? Msgs : require('./msgs.js');
  const he = () => M.lang === 'he';
  const pick = v => (Array.isArray(v) ? v[he() ? 1 : 0] : v);

  // Which family each mark belongs to, from its key.
  const FAM = {
    finalEnd: 'final', finalMid: 'final', gersh: 'gersh', gershPos: 'gershPos', geresh: 'geresh', n15: 'n15', n16: 'n15',
    space: 'spacing', dbl: 'spacing', spBefore: 'spacing', spAfter: 'spacing', ellipsis: 'marks', twoMarks: 'marks',
    brUnclosed: 'brackets', brNoPartner: 'brackets', brOpen: 'brackets', brClose: 'brackets',
    qUnclosed: 'quotes', qNoOpen: 'quotes', qStyle: 'quotes', repeat: 'repeat', repeatOk: 'repeat', name: 'name',
    ktiv: 'ktiv', spell: 'spell', typo: 'typo', split: 'split', join: 'join', unknown: 'unknown', kb: 'kb',
    en: 'en', an: 'article', a: 'article', capI: 'caps', capSent: 'caps', dafLat: 'daf', dafHeb: 'daf', abbr: 'abbr', modern: 'modern', long: 'long', quote: 'quote', quoteMissing: 'quote', quoteRef: 'quoteRef', quoteSrc: 'quoteSrc', numGender: 'numGender'
  };
  function family(x) {
    const k = String(x.key || '').split(':')[0];
    if (k === 'gersh' && x.kind === 'error') return 'gershMissing';
    return FAM[k] || 'other';
  }
  // Score areas
  const AREA = { numGender: 'spelling', final: 'spelling', gershMissing: 'spelling', n15: 'spelling', repeat: 'spelling', typo: 'spelling', split: 'spelling', join: 'spelling', unknown: 'spelling', kb: 'spelling', en: 'spelling', article: 'spelling',
    spacing: 'punctuation', marks: 'punctuation', brackets: 'punctuation', quotes: 'punctuation', caps: 'punctuation',
    ktiv: 'consistency', spell: 'consistency', quote: 'consistency', quoteRef: 'consistency', quoteSrc: 'presentation', daf: 'consistency', name: 'consistency', modern: 'consistency',
    gersh: 'presentation', geresh: 'presentation', gershPos: 'presentation', long: 'presentation', other: 'presentation' };

  const NAMES = {
    final: ['Final letters', 'אותיות סופיות'], gersh: ['Gershayim mark', 'סימן הגרשיים'], gershMissing: ['Abbreviations without gershayim', 'ראשי תיבות בלי גרשיים'],
    gershPos: ['Where the gershayim go', 'מקום הגרשיים'], geresh: ['Geresh in shortened words', 'גרש בקיצורים'], n15: ['Writing 15 and 16', 'כתיבת 15 ו־16'],
    spacing: ['Spaces around punctuation', 'רווחים ליד סימני פיסוק'], marks: ['Doubled punctuation', 'סימני פיסוק כפולים'], brackets: ['Brackets', 'סוגריים'],
    quotes: ['Quotation marks', 'מירכאות'], repeat: ['Repeated words', 'מילים כפולות'], name: ['Names of Hashem', 'שמות ה׳'], ktiv: ['Full and short spelling', 'כתיב מלא וחסר'],
    spell: ['English spelling of Hebrew words', 'כתיב באנגלית של מילים עבריות'], typo: ['Typos', 'שגיאות הקלדה'], split: ['Words run together', 'מילים צמודות'],
    join: ['Stray spaces inside words', 'רווחים באמצע מילה'], unknown: ['Words not in the library', 'מילים שלא נמצאו בספרות'], kb: ['Wrong keyboard language', 'שפת מקלדת שגויה'],
    en: ['English spelling', 'איות באנגלית'], article: ['A and an', 'a ו־an'], caps: ['Capital letters', 'אותיות גדולות'], daf: ['Daf references', 'הפניות לדף'],
    abbr: ['Abbreviations', 'ראשי תיבות'], modern: ['Modern words in Torani writing', 'מילים מודרניות בכתיבה תורנית'], long: ['Very long sentences', 'משפטים ארוכים מאוד'], quote: ['Quotes that differ from the source', 'ציטוטים ששונים מהמקור'], quoteRef: ['Wrong sources for quotes', 'מקורות שגויים לציטוטים'], quoteSrc: ['Quotes without a source', 'ציטוטים בלי מקור'], numGender: ['Masculine and feminine numbers', 'מספרים בזכר ובנקבה'], other: ['Other', 'אחר']
  };
  const name = f => pick(NAMES[f] || NAMES.other);

  // Teach mode: the rule, a right and a wrong example, and a tip.
  const L = {
    final: { rule: ['Five letters have a final form: ך ם ן ף ץ. The final form comes only at the end of a word, and the regular form everywhere else.', 'לחמש אותיות יש צורה סופית: ך ם ן ף ץ. הצורה הסופית באה רק בסוף מילה, ובכל מקום אחר הצורה הרגילה.'], right: 'עולם, ארץ, מלכים', wrong: 'עולמ, ארצ, מלךים', tip: ['The five are remembered as מנצפ״ך.', 'זוכרים את החמש בסימן מנצפ״ך.'] },
    gersh: { rule: ['Hebrew abbreviations take the gershayim mark ״ before the last letter. A straight quote " looks like a Hebrew mark on screen, but it is a different character.', 'ראשי תיבות כותבים עם גרשיים ״ לפני האות האחרונה. מירכאות ישרות " נראות דומות, אבל הן תו אחר.'], right: 'רש״י, חז״ל, שו״ע', wrong: 'רש"י, חז"ל', tip: ['Your choice of mark is in Settings. Fix all swaps every one at once.', 'את הסימן שלך בוחרים בהגדרות. ״לתקן הכל״ מחליף את כולם בבת אחת.'] },
    gershMissing: { rule: ['An abbreviation needs its mark, or it reads as a word. The gershayim go before the last letter.', 'ראשי תיבות צריכים סימן, אחרת הם נקראים כמילה. הגרשיים באים לפני האות האחרונה.'], right: 'הרמב״ם, השו״ע', wrong: 'הרמבם, השוע', tip: ['When a word looks odd, ask whether it is an abbreviation.', 'כשמילה נראית מוזרה, כדאי לבדוק אם היא ראשי תיבות.'] },
    gershPos: { rule: ['The gershayim go between the last two letters of an abbreviation, whatever prefix comes before it.', 'הגרשיים באים בין שתי האותיות האחרונות של ראשי התיבות, גם כשיש לפניהם אות שימוש.'], right: 'ברמב״ם, כמש״כ', wrong: 'ברמ״בם', tip: ['Count from the end: one letter after the mark.', 'סופרים מהסוף: אות אחת אחרי הסימן.'] },
    geresh: { rule: ['A shortened word takes one geresh ׳ at its end.', 'מילה מקוצרת מקבלת גרש אחד ׳ בסופה.'], right: 'גמ׳, תוס׳, וכו׳', wrong: "גמ', וכו''", tip: ['Geresh for a shortened word, gershayim for letters of several words.', 'גרש למילה מקוצרת, גרשיים לראשי תיבות של כמה מילים.'] },
    n15: { rule: ['15 and 16 are written ט״ו and ט״ז, not י״ה and י״ו, so that letters of Hashem’s name are not written together.', 'את 15 ו־16 כותבים ט״ו וט״ז, ולא י״ה וי״ו, כדי שלא לכתוב אותיות מהשם.'], right: 'ט״ו בשבט, ט״ז', wrong: 'י״ה בשבט', tip: ['The same holds inside larger numbers, like תשט״ו.', 'כך גם בתוך מספרים גדולים, כמו תשט״ו.'] },
    spacing: { rule: ['One space between words. No space before , . : ; ? ! and one space after them.', 'רווח אחד בין מילים. אין רווח לפני , . : ; ? ! ויש רווח אחד אחריהם.'], right: 'כתב הרמב״ם, ושם.', wrong: 'כתב  הרמב״ם , ושם .', tip: ['Punctuation leans on the word before it.', 'סימן הפיסוק נצמד למילה שלפניו.'] },
    marks: { rule: ['One mark is enough: a comma or a period, not both. An ellipsis has exactly three dots.', 'סימן אחד מספיק: פסיק או נקודה, לא שניהם. שלוש נקודות בדיוק לסימן השמטה.'], right: 'וכו׳. ...', wrong: 'וכו׳,. .....', tip: ['Read the sentence end aloud: one pause, one mark.', 'קוראים את סוף המשפט בקול: עצירה אחת, סימן אחד.'] },
    brackets: { rule: ['Every opening bracket needs a closing one, with no space inside the brackets.', 'לכל סוגריים פותחים צריך סוגריים סוגרים, בלי רווח בתוכם.'], right: '(שם, ב)', wrong: '( שם, ב', tip: ['Type both brackets first, then fill in the middle.', 'מקלידים את שני הסוגריים ואז כותבים באמצע.'] },
    quotes: { rule: ['A quotation opens and closes, and the whole text uses one style of quotation marks.', 'ציטוט נפתח ונסגר, ובכל הטקסט משתמשים בסוג אחד של מירכאות.'], right: 'וכתב ״ויאמר משה אל העם״.', wrong: 'וכתב ״ויאמר משה אל העם.', tip: ['Your quotation style is in Settings.', 'את סוג המירכאות בוחרים בהגדרות.'] },
    repeat: { rule: ['A word typed twice in a row is usually a slip. Some doublings are intended, like איש איש.', 'מילה שהוקלדה פעמיים ברצף היא בדרך כלל טעות. יש כפילויות מכוונות, כמו ״איש איש״.'], right: 'ביום שבת', wrong: 'ביום ביום שבת', tip: ['This happens most at the end of a line.', 'זה קורה בעיקר בסוף שורה.'] },
    name: { rule: ['Many write Names of Hashem in a form that may be erased or thrown away, since the printed page may end up in the garbage.', 'רבים כותבים את שמות ה׳ בצורה שמותר למחוק, כי הדף המודפס עלול להגיע לאשפה.'], right: 'ה׳, אלקים, G-d', wrong: 'יהוה, אלהים', tip: ['This is a setting. Leave it off if your text needs the full Names.', 'זו הגדרה. אפשר לכבות אותה כשהטקסט צריך את השמות המלאים.'] },
    ktiv: { rule: ['Hebrew can be spelled full (with ו and י) or short. Either is fine, but one word should be spelled one way through the whole text.', 'אפשר לכתוב בכתיב מלא (עם ו׳ ו־י׳) או חסר. שניהם בסדר, אבל כל מילה צריכה להיכתב באותו אופן בכל הטקסט.'], right: 'מצוה ... מצוה', wrong: 'מצוה ... מצווה', tip: ['Torah books mostly use the short form. The app keeps the form you use more.', 'בספרים תורניים נפוץ יותר הכתיב החסר. התוכנה שומרת על הצורה שמופיעה אצלך יותר.'] },
    spell: { rule: ['Hebrew words in English have several spellings. Pick one and keep it: Shabbos or Shabbat, not both.', 'למילים עבריות באנגלית יש כמה איותים. בוחרים אחד ונשארים איתו: Shabbos או Shabbat, לא שניהם.'], right: 'Shabbos ... Shabbos', wrong: 'Shabbos ... Shabbat', tip: ['Set Ashkenazi or modern spelling once in Settings.', 'בוחרים פעם אחת בהגדרות כתיב אשכנזי או מודרני.'] },
    typo: { rule: ['This word is one letter away from a much more common word in the Torah library.', 'המילה רחוקה אות אחת ממילה נפוצה הרבה יותר בספרות התורנית.'], right: 'בהלכות', wrong: 'בהלכוט', tip: ['Look for letters that sound alike: ט and ת, כ and ק, ס and ש.', 'שימו לב לאותיות שנשמעות דומה: ט ו־ת, כ ו־ק, ס ו־ש.'] },
    split: { rule: ['Two words were typed without a space between them.', 'שתי מילים הוקלדו בלי רווח ביניהן.'], right: 'את השמים', wrong: 'אתהשמים', tip: ['Fast typing often skips the space bar.', 'בהקלדה מהירה מקש הרווח נשמט.'] },
    join: { rule: ['A space split one word in two.', 'רווח חצה מילה אחת לשתיים.'], right: 'בשביל', wrong: 'בש ביל', tip: ['Check words broken at the end of a line.', 'בודקים מילים שנשברו בסוף שורה.'] },
    unknown: { rule: ['This word was not found among about 454,000 words of the Torah library. It may be a name, a rare word or a typo.', 'המילה לא נמצאה בין כ־454,000 מילים מהספרות התורנית. ייתכן שזה שם, מילה נדירה או טעות.'], right: '', wrong: '', tip: ['If it is right, add it to your dictionary and it will not be marked again.', 'אם היא נכונה, הוסיפו אותה למילון שלכם והיא לא תסומן שוב.'] },
    kb: { rule: ['The keyboard was set to the other language, so the letters came out wrong.', 'המקלדת הייתה בשפה השנייה, ולכן יצאו אותיות שגויות.'], right: 'שלום / hello', wrong: 'akuo / יקךךם', tip: ['Alt+Shift switches the keyboard language in Windows.', 'ב־Windows מחליפים שפת מקלדת ב־Alt+Shift.'] },
    en: { rule: ['A common English misspelling.', 'טעות איות נפוצה באנגלית.'], right: 'receive, separate', wrong: 'recieve, seperate', tip: ['I before E, except after C.', 'I לפני E, חוץ מאחרי C.'] },
    article: { rule: ['Use "an" before a vowel sound and "a" before a consonant sound.', 'באנגלית כותבים an לפני צליל של תנועה, ו־a לפני עיצור.'], right: 'an important lesson, a halacha', wrong: 'a important lesson', tip: ['It goes by the sound: an hour, a user.', 'הולכים לפי הצליל: an hour, a user.'] },
    caps: { rule: ['In English, "I" and the first word of a sentence take a capital letter.', 'באנגלית המילה I והמילה הראשונה במשפט באות באות גדולה.'], right: 'I think. The Gemara says', wrong: 'i think. the Gemara says', tip: ['Hebrew has no capitals, so mixed texts slip here often.', 'בעברית אין אותיות גדולות, ולכן בטקסט מעורב זה נשכח.'] },
    daf: { rule: ['Write daf references one way through the text: ט״ו ע״ב or 15b.', 'כותבים הפניות לדף באותו אופן בכל הטקסט: ט״ו ע״ב או 15b.'], right: 'ברכות ט״ו ע״ב ... שבת ל׳ ע״א', wrong: 'ברכות ט״ו ע״ב ... שבת 30a', tip: ['Pick the form your readers know.', 'בוחרים את הצורה שהקוראים מכירים.'] },
    abbr: { rule: ['Readers outside the yeshiva may not know every abbreviation. The full spelling is offered in case you want it.', 'לא כל הקוראים מכירים כל ראשי תיבות. הכתיב המלא מוצע למקרה שתרצו אותו.'], right: 'רבי שלמה יצחקי (רש״י)', wrong: '', tip: ['Spell an abbreviation out the first time it appears.', 'כותבים את ראשי התיבות במלואם בפעם הראשונה שהם מופיעים.'] },
    modern: { rule: ['This word belongs to modern Hebrew. In a Torani text, the classic word reads more naturally.', 'המילה שייכת לעברית המודרנית. בטקסט תורני המילה הקלאסית נשמעת טבעית יותר.'], right: 'מפני ש..., לפיכך', wrong: 'בגלל ש..., לכן זה אומר', tip: ['Ask how a sefer you like would say it.', 'שאלו את עצמכם איך ספר שאתם אוהבים היה אומר את זה.'] },
    numGender: { rule: ['Numbers follow the noun’s gender. From 3 to 10 the forms look reversed: masculine nouns take the form with ה (שלשה דינים), feminine nouns the form without it (שלש ברכות). Two is שני for masculine and שתי for feminine.', 'המספר הולך אחרי מין שם העצם. משלש עד עשר הצורות נראות הפוכות: שם עצם זכר מקבל את הצורה עם ה׳ (שלשה דינים), ונקבה את הצורה בלי ה׳ (שלש ברכות). שנים: שני בזכר ושתי בנקבה.'], right: 'שלשה דינים, שתי ברכות', wrong: 'שלש דינים, שני ברכות', tip: ['Words ending in ות are usually feminine, but אבות, דורות and מקומות are masculine, and שנים, נשים and פעמים are feminine.', 'מילים שמסתיימות ב־ות הן בדרך כלל נקבה, אבל אבות, דורות ומקומות הם זכר, ושנים, נשים ופעמים הן נקבה.'] },
    quote: { rule: ['A quotation from Tanach or Mishnah should match the source word for word. Small changes creep in when quoting from memory.', 'ציטוט מהתנ״ך או מהמשנה צריך להתאים למקור מילה במילה. שינויים קטנים נכנסים כשמצטטים מהזיכרון.'], right: 'זכור את היום הזה', wrong: 'זכרו את היום הזה', tip: ['When unsure of the rest, stop and write וגו׳.', 'כשלא בטוחים בהמשך, עוצרים וכותבים וגו׳.'] },
    quoteRef: { rule: ['The source after a quote should point to the exact chapter and verse, or chapter and mishnah.', 'המקור אחרי ציטוט צריך להפנות בדיוק לפרק ולפסוק, או לפרק ולמשנה.'], right: '(שמות יג, ג)', wrong: '(שמות יב, ג)', tip: ['Numbers copied from another sefer are where errors hide. Check the verse itself.', 'מספרים שהועתקו מספר אחר הם המקום שבו מסתתרות טעויות. בודקים את הפסוק עצמו.'] },
    quoteSrc: { rule: ['Readers can look a quote up when its source comes right after it.', 'הקוראים יכולים לעיין במקור כשהוא בא מיד אחרי הציטוט.'], right: '״זכור את היום הזה״ (שמות יג, ג)', wrong: '', tip: ['Give the source the first time a verse is quoted.', 'כותבים את המקור בפעם הראשונה שפסוק מצוטט.'] },
    long: { rule: ['A very long sentence is hard to follow. Two shorter sentences often say it more clearly.', 'משפט ארוך מאוד קשה לעקוב אחריו. שני משפטים קצרים אומרים זאת לעתים בבהירות רבה יותר.'], right: '', wrong: '', tip: ['Look for a ו or "and" where a new sentence could start.', 'חפשו ו׳ החיבור או and שאפשר להתחיל בהם משפט חדש.'] }
  };
  function lesson(x) {
    const f = family(x), l = L[f];
    if (!l) return null;
    return { title: name(f), rule: pick(l.rule), right: l.right, wrong: l.wrong, tip: pick(l.tip) };
  }

  // Masculine and feminine numbers before a plural noun
  const NUM_M = { 'שני': 'שתי', 'שלשה': 'שלש', 'שלושה': 'שלוש', 'ארבעה': 'ארבע', 'חמשה': 'חמש', 'חמישה': 'חמש', 'ששה': 'שש', 'שישה': 'שש', 'שבעה': 'שבע', 'תשעה': 'תשע', 'שלשת': 'שלש', 'שלושת': 'שלוש', 'ארבעת': 'ארבע', 'חמשת': 'חמש', 'ששת': 'שש', 'שבעת': 'שבע', 'תשעת': 'תשע' };
  const NUM_F = { 'שתי': 'שני', 'שלש': 'שלשה', 'שלוש': 'שלושה', 'ארבע': 'ארבעה', 'חמש': 'חמשה', 'שש': 'ששה', 'שבע': 'שבעה', 'תשע': 'תשעה' };
  const GEN = {};
  'אבות דורות לילות מקומות כוחות כחות קולות שולחנות שלחנות עולמות מזלות חלומות כסאות ארונות שופרות לוחות מקלות קירות בורות גורלות גורלות אוצרות רעיונות שמות חובות זנבות יינות מעיינות מעינות קברות דיוטות פירות פרות קרבנות? חזיונות נהרות שדות מכתבות שבועות שטרות חותמות קצוות עורות זוגות נרות מקואות ספיקות ספקות חלוקות חילוקות לקוחות דינין תינוקות מפתחות'.split(' ').forEach(w => { if (!w.endsWith('?')) GEN[w] = 'm'; });
  'נשים שנים פעמים ערים מילים מלים ביצים שעורים עזים רחלים יונים נמלים דבורים ציפורים צפרים אבנים עתים רגלים ידים ידיים אזנים אזניים עינים עיניים ברכים כתפים נעלים כנפים קרנים צפרנים ציפורנים גפנים תאנים שבלים שיטין סאין שעות? מחטים סלעים'.split(' ').forEach(w => { if (!w.endsWith('?')) GEN[w] = 'f'; });
  const AMBIG = new Set(['דרכים', 'דרכין', 'מימות', 'ימות']);
  const genderOf = n => AMBIG.has(n) ? null : GEN[n] || (n.endsWith('ות') && n.length >= 4 ? 'f' : n.endsWith('ים') && n.length >= 4 ? 'm' : null);
  function numbers(t) {
    const out = [], re = /(?<![א-ת\u0591-\u05c7״׳"'])(ו?(?:[בלמכ])?ה?)(שני|שתי|שלשה|שלושה|שלש|שלוש|ארבעה|ארבע|חמשה|חמישה|חמש|ששה|שישה|שש|שבעה|שבע|תשעה|תשע|שלשת|שלושת|ארבעת|חמשת|ששת|שבעת|תשעת)\s+(ה?)([א-ת]{3,})(?![א-ת\u0591-\u05c7״׳"'])/g;
    let m;
    while ((m = re.exec(t))) {
      const num = m[2], noun = m[4], g = genderOf(noun) || (m[3] && genderOf(m[3] + noun));
      if (!g) continue;
      if (g === 'f' && NUM_M[num]) { const s = m.index + m[1].length; out.push({ s, e: s + num.length, fix: NUM_M[num], kind: 'check', key: 'numGender:' + num + ' ' + noun, why: he() ? `״${noun}״ לשון נקבה, ולכן ״${NUM_M[num]}״.` : `“${noun}” is feminine, so the number is “${NUM_M[num]}”.` }); }
      else if (g === 'm' && NUM_F[num]) { const s = m.index + m[1].length; out.push({ s, e: s + num.length, fix: NUM_F[num], kind: 'check', key: 'numGender:' + num + ' ' + noun, why: he() ? `״${noun}״ לשון זכר, ולכן ״${NUM_F[num]}״.` : `“${noun}” is masculine, so the number is “${NUM_F[num]}”.` }); }
    }
    return out;
  }
  // Similar words, shown for reference next to a suggested word.
  const SYN = new Map();
  `קושיא שאלה תמיהה פירכא
תירוץ יישוב ביאור
סברא טעם נימוק
ראיה הוכחה סמך
מחלוקת פלוגתא
הלכה דין פסק
מנהג נוהג
ביאור פירוש הסבר
כוונה פירוש משמעות
משמע נראה מבואר
נראה מסתבר מסתברא
מבואר מפורש מוכח
כתב אמר סבר
לפיכך לכן ולכן
מפני משום מחמת בגלל
כיון מאחר מכיוון
אבל אולם אך ברם
גם אף נמי
עתה כעת עכשיו
תמיד לעולם
מיד תיכף
מאד הרבה טובא המון
מעט קצת
דבר ענין
ספר חיבור
עיון לימוד
מקור מראה
דעה שיטה
חילוק הבדל
דומה שוה
כגון כמו למשל לדוגמא
עיקר יסוד
תכלית מטרה
צריך חייב מחויב
רשאי יכול
נכון ראוי הגון
קל פשוט
קשה חמור
מקיל מתיר
מחמיר אוסר
תחילה בתחילה קודם
סוף לבסוף
ודאי בודאי בוודאי בהחלט
אולי שמא דילמא
כלומר היינו דהיינו
בפרט ביחוד במיוחד
לגמרי לחלוטין
הכרעה החלטה
ביאר פירש הסביר
השיב תירץ ענה
שאל הקשה
תמה התפלא
הביא הזכיר
דוחה סותר
מודה מסכים
חולק פליג
שכר גמול
מצוה חובה
עבירה חטא עון
תפלה תפילה תחינה
עולם בריאה
אדם איש
ידיעה דעת
חכמה בינה תבונה
שמחה ששון
צער עצב
ענין נושא
גדול רב
יפה טוב
אמת נכון
שקר כזב
עשיר אמיד
עני דל אביון
בקש ביקש שאל
ראה הבחין
שמע הבין
ידע הכיר
עשה פעל
הלך נסע
בא הגיע
נתן מסר
לקח נטל
שם הניח
קבע תיקן
תיקון תקנה
גזירה תקנה
אופן דרך
זמן עת שעה
מקום מקום
ראשון קודם
אחרון אחרון`.split('\n').forEach(line => { const g = [...new Set(line.trim().split(/\s+/))]; if (g.length < 2) return; for (const w of g) SYN.set(w, [...new Set([...(SYN.get(w) || []), ...g.filter(x => x !== w)])]); });
  function synonyms(word) {
    if (!word || /\s/.test(word)) return [];
    const w = word.replace(/[\u0591-\u05c7״׳"']/g, '');
    if (SYN.has(w)) return SYN.get(w).slice(0, 5);
    for (let k = 1; k <= 3 && k < w.length - 1; k++) { if (!/^[והבכלמש]+$/.test(w.slice(0, k))) break; const b = w.slice(k); if (SYN.has(b)) return SYN.get(b).slice(0, 5).map(x => w.slice(0, k) + x); }
    return [];
  }
  // Long sentences count toward presentation.
  function longSentences(t) {
    const out = [], re = /[^.!?:\n]+[.!?:]?/g; let m;
    while ((m = re.exec(t))) {
      const words = (m[0].match(/[\p{L}\u0591-\u05c7״׳"']+/gu) || []).length;
      if (words > 45) { const s = m.index + m[0].search(/\S/); out.push({ s, e: m.index + m[0].trimEnd().length, fix: null, kind: 'check', key: 'long', why: he() ? `משפט ארוך מאוד: ${words} מילים.` : `A very long sentence: ${words} words.` }); }
    }
    return out;
  }
  const countWords = t => (t.match(/[\p{L}\u0591-\u05c7'״׳"]+/gu) || []).length;

  // Document score: 0 to 100 per area, from weighted marks per 100 words.
  const WEIGHT = { error: 1, style: 0.5, check: 0.3, note: 0 };
  const PARTS = ['spelling', 'punctuation', 'consistency', 'presentation'];
  const PART_NAME = { spelling: ['Spelling', 'כתיב'], punctuation: ['Punctuation', 'פיסוק'], consistency: ['Consistency', 'אחידות'], presentation: ['Presentation', 'הגשה'] };
  const SHARE = { spelling: 0.35, punctuation: 0.25, consistency: 0.2, presentation: 0.2 };
  function score(t, items) {
    const words = countWords(t);
    if (!words) return null;
    const load = {}, fams = {}, wsum = {};
    for (const p of PARTS) { load[p] = 0; fams[p] = {}; }
    for (const x of items) {
      const f = family(x), a = AREA[f] || 'presentation', w = f === 'quoteSrc' ? 0 : WEIGHT[x.kind] ?? 0.3;
      if (!w) continue;
      fams[a][f] = (fams[a][f] || 0) + 1; wsum[a + '|' + f] = (wsum[a + '|' + f] || 0) + w;
    }
    // The same kind of mark many times counts less each time, so one habit does not sink the score.
    for (const [k, ws] of Object.entries(wsum)) { const [a, f] = k.split('|'), n = fams[a][f], eff = n <= 3 ? n : 3 + 2 * Math.log(n - 2); load[a] += ws / n * eff; }
    const parts = {};
    for (const p of PARTS) {
      const rate = load[p] * 100 / Math.max(words, 50);
      const val = Math.round(100 * Math.exp(-0.25 * rate));
      const top = Object.entries(fams[p]).sort((a, b) => b[1] - a[1]).slice(0, 2);
      parts[p] = { name: pick(PART_NAME[p]), score: val, note: val < 95 && top.length ? top.map(([f, n]) => `${name(f)} (${n})`).join(', ') : '' };
    }
    const total = Math.round(PARTS.reduce((s, p) => s + parts[p].score * SHARE[p], 0));
    const word = total >= 95 ? ['Excellent', 'מצוין'] : total >= 85 ? ['Good', 'טוב'] : total >= 70 ? ['Needs a little work', 'צריך עוד קצת עבודה'] : ['Needs work', 'צריך עבודה'];
    return { total, label: pick(word), parts, words, rough: words < 40 };
  }

  // Personal writing profile: counts per document per day, so typing never inflates it.
  function record(profile, docId, t, items) {
    const p = profile && profile.v === 1 ? profile : { v: 1, days: {}, style: {} };
    const words = countWords(t); if (words < 15) return p;
    const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const c = {};
    for (const x of items) { if (x.kind === 'note') continue; const f = family(x); c[f] = (c[f] || 0) + 1; }
    p.days[docId + '|' + day] = { d: day, w: words, c };
    const keys = Object.keys(p.days); if (keys.length > 400) keys.sort((a, b) => p.days[a].d < p.days[b].d ? -1 : 1).slice(0, keys.length - 400).forEach(k => delete p.days[k]);
    // Style choices seen in this document
    const st = choices(t); p.style[docId] = st;
    const sk = Object.keys(p.style); if (sk.length > 200) delete p.style[sk[0]];
    return p;
  }
  // Which spellings and marks a text uses.
  function choices(t) {
    const R = typeof Rules !== 'undefined' ? Rules : require('./rules.js');
    let a = 0, b = 0;
    for (const [x, y, snd] of R.SPELL) if (snd) {
      const f = w => (t.match(new RegExp(`(?<![\\p{L}])[${w[0].toUpperCase()}${w[0].toLowerCase()}]${w.slice(1)}(?![\\p{L}])`, 'gu')) || []).length;
      a += f(x); b += f(y);
    }
    const heb = '[א-ת]';
    const gm = { '״': (t.match(new RegExp(`${heb}״${heb}`, 'g')) || []).length, '"': (t.match(new RegExp(`${heb}"${heb}`, 'g')) || []).length };
    return { a, b, g1: gm['״'], g2: gm['"'] };
  }
  function summary(profile) {
    if (!profile || !profile.days) return null;
    const rows = Object.values(profile.days); if (!rows.length) return null;
    const today = new Date(); const cut = new Date(today - 14 * 864e5);
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, cutS = iso(cut);
    const tot = { w: 0, c: {} }, recent = { w: 0, c: {} }, older = { w: 0, c: {} };
    for (const r of rows) for (const g of [tot, r.d >= cutS ? recent : older]) { g.w += r.w; for (const [f, n] of Object.entries(r.c)) g.c[f] = (g.c[f] || 0) + n; }
    const per = (g, f) => g.w ? (g.c[f] || 0) * 1000 / g.w : 0;
    const top = Object.entries(tot.c).filter(([f]) => f !== 'abbr' && f !== 'unknown').sort((a, b) => b[1] - a[1]).slice(0, 5).map(([f, n]) => {
      let trend = 'same';
      if (recent.w >= 200 && older.w >= 200) { const r = per(recent, f), o = per(older, f); trend = r < o * 0.75 ? 'better' : r > o * 1.25 ? 'worse' : 'same'; }
      return { family: f, name: name(f), count: n, per1000: Math.round(per(tot, f) * 10) / 10, trend };
    });
    const docs = new Set(Object.keys(profile.days).map(k => k.split('|')[0])).size;
    // Steady style choices across documents
    const st = Object.values(profile.style || {});
    const sum = k => st.reduce((s, x) => s + (x[k] || 0), 0), withAny = (k1, k2) => st.filter(x => (x[k1] || 0) + (x[k2] || 0) > 0).length;
    const learned = [];
    const A = sum('a'), B = sum('b');
    if (withAny('a', 'b') >= 3 && (A + B) >= 6 && Math.max(A, B) / (A + B) >= 0.9) learned.push({ opt: 'sound', value: A >= B ? 'a' : 'b', text: A >= B ? (he() ? 'אתם כותבים באנגלית בכתיב אשכנזי (Shabbos).' : 'You write Hebrew words in Ashkenazi spelling (Shabbos).') : (he() ? 'אתם כותבים באנגלית בכתיב מודרני (Shabbat).' : 'You write Hebrew words in modern spelling (Shabbat).') });
    const G1 = sum('g1'), G2 = sum('g2');
    if (withAny('g1', 'g2') >= 3 && (G1 + G2) >= 10 && Math.max(G1, G2) / (G1 + G2) >= 0.9) learned.push({ opt: 'gm', value: G1 >= G2 ? '״' : '"', text: G1 >= G2 ? (he() ? 'אתם כותבים ראשי תיבות עם גרשיים עבריים ״.' : 'You write abbreviations with Hebrew gershayim ״.') : (he() ? 'אתם כותבים ראשי תיבות עם מירכאות ישרות ".' : 'You write abbreviations with straight quotes ".') });
    const tip = top[0] && L[top[0].family] ? pick(L[top[0].family].tip) : '';
    return { words: tot.w, docs, days: new Set(rows.map(r => r.d)).size, top, learned, practise: top[0] ? top[0].name : '', tip };
  }

  // Style of language: Lashon Hakodesh, Aramaic, Torani, modern.
  let SM = null;
  const CL = ['lh', 'ar', 'tor', 'mod'];
  const CL_NAME = { lh: ['Lashon Hakodesh', 'לשון הקודש'], ar: ['Aramaic', 'ארמית'], tor: ['Torani Hebrew', 'עברית תורנית'], mod: ['Modern Hebrew', 'עברית מודרנית'] };
  function loadStyle(m) { SM = m && m.w ? m : null; return !!SM; }
  const strip = w => w.replace(/[\u0591-\u05c7]/g, '').replace(/[״׳"'’]/g, '');
  function styleOf(t) {
    if (!SM) return null;
    const out = [], share = { lh: 0, ar: 0, tor: 0, mod: 0 }, flagged = [];
    const re = /[^.!?:\n]+[.!?:]?/g; let m;
    while ((m = re.exec(t))) {
      const seg = m[0]; const toks = [...seg.matchAll(/[א-ת\u0591-\u05c7״׳"']+/g)];
      if (toks.length < 4) continue;
      const sc = [0, 0, 0, 0]; let known = 0;
      for (const k of toks) { const sw = strip(k[0]); if (SM.alt && SM.alt[sw]) continue; const v = SM.w[sw]; if (!v) continue; known++; for (let i = 0; i < 4; i++) sc[i] += v[i] / 10; }
      if (known < 3) continue;
      const order = [0, 1, 2, 3].sort((a, b) => sc[b] - sc[a]), best = order[0], margin = (sc[best] - sc[order[1]]) / known;
      const label = margin < 0.15 ? null : CL[best];
      out.push({ s: m.index, e: m.index + seg.length, label, words: toks.length });
      if (label) share[label] += toks.length;
    }
    const tot = Object.values(share).reduce((a, b) => a + b, 0);
    const main = tot ? Object.entries(share).sort((a, b) => b[1] - a[1])[0][0] : null;
    // In classic writing, point out clearly modern words.
    if (main && main !== 'mod') {
      for (const k of t.matchAll(/(?<![א-ת\u0591-\u05c7״׳"'])[א-ת][א-ת\u0591-\u05c7]*(?![א-ת\u0591-\u05c7״׳"'])/g)) {
        const w = strip(k[0]), alt = SM.alt && SM.alt[w];
        if (!alt && !(SM.modern && SM.modern.includes(w))) continue;
        flagged.push({ s: k.index, e: k.index + k[0].length, fix: alt ? alt.split(' / ')[0] : null, alts: alt && alt.includes(' / ') ? alt.split(' / ') : undefined, kind: 'check', key: 'modern:' + w, why: alt ? (he() ? `מילה מודרנית. בכתיבה תורנית: ${alt}` : `A modern word. In Torani writing: ${alt}`) : (he() ? 'מילה מהעברית המודרנית.' : 'A word from modern Hebrew.') });
      }
    }
    const pct = {}; for (const c of CL) pct[c] = tot ? Math.round(share[c] * 100 / tot) : 0;
    return { sentences: out, pct, main, mainName: main ? pick(CL_NAME[main]) : '', names: Object.fromEntries(CL.map(c => [c, pick(CL_NAME[c])])), items: flagged };
  }

  return { family, lesson, name, numbers, synonyms, score, record, summary, choices, longSentences, countWords, loadStyle, styleOf, get styleReady() { return !!SM; } };
})();
if (typeof module !== 'undefined') module.exports = Coach;
