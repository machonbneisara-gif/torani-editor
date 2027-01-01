// Quotes: finds quotations from Tanach and Mishnah in the text, shows words that differ from the source,
// checks the reference given after the quote, and suggests one where none is given. Works offline.
const Quotes = (() => {
  const M = typeof Msgs !== 'undefined' ? Msgs : require('./msgs.js');
  const he = () => M.lang === 'he';
  let S = null, V = null, IDX = null, NAMES = null;

  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const plain = w => w.replace(/[\u0591-\u05c7]/g, '').replace(/[״׳"'’`]/g, '').replace(/[ךםןףץ]/g, c => FIN[c]);
  // Names of Hashem as people write them, back to the written form in the source.
  const DIV = [[/^([ובכלמשה]*)(?:ה|ד|יי|יקוק|יהוה|הויה)$/, '$1יהוה'], [/^([ובכלמשה]*)א[לו]*ק(ימ|י|ינו|יכ|יכמ|יהמ|יו|יה)$/, '$1אלה$2'], [/^([ובכלמשה]*)א[לו]*ק$/, '$1אלה'], [/^([ובכלמשה]*)אלוה(ימ|י|ינו|יכ|יכמ|יהמ|יו|יה)?$/, '$1אלה$2']];
  function norm(w) {
    let p = plain(w);
    for (const [re, to] of DIV) if (re.test(p) && (/[׳'"]/.test(w) || /ק/.test(p) || /^(?:[ובכלמשה]*)(?:יקוק|הויה)$/.test(p) || /אלוה/.test(p))) { p = p.replace(re, to); break; }
    return p;
  }
  // Letters without the reading vowels ו and י, so full and short spelling match.
  const skel = w => ((w = w.replace(/ינ$/, 'ימ')), w.length > 2 ? w[0] + w.slice(1, -1).replace(/[וי]/g, '') + w.slice(-1) : w);

  function load(obj) {
    if (!obj || !obj.books) return false;
    S = obj; V = []; IDX = null; NAMES = null;
    obj.books.forEach((b, bi) => b.ch.forEach((c, ci) => c.forEach((v, vi) => V.push({ b: bi, c: ci + 1, v: vi + 1, w: v ? v.split(' ') : [] }))));
    return true;
  }
  const alts = w => w.split('|').map(x => x.replace(/_/g, ' '));
  function index() {
    if (IDX) return IDX;
    IDX = new Map();
    const add = (k, id) => { const o = IDX.get(k); if (o === undefined) IDX.set(k, id); else if (typeof o === 'number') { if (o !== id) IDX.set(k, [o, id]); } else if (o[o.length - 1] !== id && o.length < 40) o.push(id); };
    V.forEach((x, id) => {
      const s = x.w.map(w => skel(plain(alts(w)[0])));
      for (let i = 0; i + 2 < s.length; i++) add(s[i] + ' ' + s[i + 1] + ' ' + s[i + 2], id);
      // Across the end of the verse into the next one
      const n = V[id + 1]; if (n && n.b === x.b && s.length >= 2) { const t = n.w.slice(0, 2).map(w => skel(plain(alts(w)[0]))); if (t.length) add(s[s.length - 2] + ' ' + s[s.length - 1] + ' ' + t[0], id); if (t.length > 1) add(s[s.length - 1] + ' ' + t[0] + ' ' + t[1], id); }
    });
    return IDX;
  }

  // Hebrew numbers
  const VAL = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400 };
  function num(s) { s = s.replace(/[״׳"'’]/g, ''); if (/^\d+$/.test(s)) return +s; if (!/^[א-ת]+$/.test(s)) return 0; let n = 0; for (const ch of s) n += VAL[ch] || 0; return n; }
  function heb(n) { let s = ''; for (const [v, l] of [[400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק']]) while (n >= v) { s += l; n -= v; } if (n === 15) return s + 'טו'; if (n === 16) return s + 'טז'; for (const [v, l] of [[90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י']]) if (n >= v) { s += l; n -= v; break; } if (n) s += 'אבגדהוזחט'[n - 1]; return s; }

  // Book names people write, longest first.
  const EXTRA = { 'ישעיהו': ['ישעיה', 'ישע׳', 'ישעי׳'], 'ירמיהו': ['ירמיה', 'ירמ׳'], 'תהילים': ['תהלים', 'תה׳', 'תהל׳'], 'בראשית': ['בר׳', 'בראש׳'], 'שמות': ['שמ׳'], 'ויקרא': ['ויק׳', 'ויקר׳'], 'במדבר': ['במ׳', 'במד׳', 'במדב׳'], 'דברים': ['דב׳', 'דבר׳'], 'יהושע': ['יהו׳', 'יהוש׳'], 'שופטים': ['שופ׳', 'שופט׳'], 'שמואל א': ['שמואל א׳', 'ש״א', 'שמ״א'], 'שמואל ב': ['שמואל ב׳', 'ש״ב', 'שמ״ב'], 'מלכים א': ['מלכים א׳', 'מל״א'], 'מלכים ב': ['מלכים ב׳', 'מל״ב'], 'יחזקאל': ['יחז׳', 'יחזק׳'], 'משלי': ['מש׳', 'משל׳'], 'איוב': [], 'שיר השירים': ['שה״ש', 'שיר השירים'], 'קהלת': ['קה׳', 'קהל׳'], 'דברי הימים א': ['דברי הימים א׳', 'דה״א', 'דהי״א'], 'דברי הימים ב': ['דברי הימים ב׳', 'דה״ב', 'דהי״ב'], 'עובדיה': ['עבדיה'], 'איכה': [], 'אסתר': [], 'דניאל': [], 'נחמיה': [], 'עזרא': [] };
  function names() {
    if (NAMES) return NAMES;
    const list = [];
    S.books.forEach((b, i) => {
      const n = [b.he]; if (b.k === 'm') n.push(b.he.replace(/^משנה /, '')); (EXTRA[b.he] || []).forEach(x => n.push(x));
      for (const x of n) list.push([plain(x).replace(/\s+/g, ' '), i]);
    });
    NAMES = list.sort((a, b) => b[0].length - a[0].length);
    return NAMES;
  }
  // "(בראשית ט, יז)", "(שמות פרק כ פסוק ב)", "(ברכות פ״א מ״ב)", "(תהלים קיט:א)"
  function parseRef(s) {
    let t = s.replace(/[\u0591-\u05c7]/g, '').replace(/[-–]/g, ' ').trim();
    t = t.replace(/^(?:עיין|ועיין|ע׳|ע״ע|ראה|וראה)\s+/, '');
    const flat = plain(t).replace(/[,:;.]/g, ' ').replace(/\s+/g, ' ').trim();
    const flatM = flat.replace(/^משנה /, '');
    let book = -1, rest = '';
    for (const [n, i] of names()) { for (const f of [flat, flatM]) if (book < 0 && (f === n || f.startsWith(n + ' '))) { book = i; rest = f.slice(n.length).trim(); } if (book >= 0) break; }
    if (book < 0) return null;
    const bn = names().find(x => x[1] === book && (flat === x[0] || flat.startsWith(x[0] + ' ') || flatM === x[0] || flatM.startsWith(x[0] + ' ')));
    let text = null; if (bn) { const ws = t.split(/\s+/); for (let k = 1; k <= ws.length; k++) { const cand = ws.slice(0, k).join(' '); const pc = plain(cand).replace(/[,:;.]/g, ''); if (pc === bn[0] || pc === 'משנה ' + bn[0]) { text = cand.replace(/[,:;.]$/, ''); break; } } }
    if (text) { let ro = t.slice(t.indexOf(text) + text.length); if (S.books[book].k === 'm') ro = ro.replace(/(^|[\s,])[פמ]["״'׳]/g, ' '); rest = plain(ro).replace(/[,:;.]/g, ' ').replace(/\s+/g, ' ').trim(); }
    rest = rest.replace(/(^|\s)(?:פרק|פסוק|משנה|הלכה)(?=\s|$)/g, ' ');
    const parts = rest.split(' ').filter(Boolean);
    const nums = parts.map(num).filter(n => n > 0);
    if (!nums.length) return { book, c: 0, v: 0, text };
    return { book, c: nums[0], v: nums[1] || 0, text };
  }
  const refText = (x, withM) => `${withM && S.books[x.b].k === 'm' ? S.books[x.b].he : S.books[x.b].he.replace(/^משנה /, 'משנה ')} ${heb(x.c)}, ${heb(x.v)}`;

  // Where quotations are in the text.
  const QOPEN = /(?<![א-ת\u0591-\u05c7])["“„״](?=[א-ת\u0591-\u05c7])/g;
  const MARK = /(?<![א-ת])(?:כמו שנאמר|כמו שכתוב|כדכתיב|כמש״כ|כמ״ש|שנאמר|שנא׳|דכתיב|דכתי׳|וכתיב|כתיב|ככתוב|שכתוב|ואומר|דאמר קרא|אמר קרא|ת״ל|תלמוד לומר)\s+/g;
  function segments(t) {
    const out = [];
    for (const m of t.matchAll(QOPEN)) {
      const from = m.index + 1, rest = t.slice(from, from + 400);
      const cl = rest.search(/(?<=[א-ת\u0591-\u05c7.,;:!?׳'])["”״](?![א-ת])/);
      if (cl < 0) continue;
      out.push({ s: from, e: from + cl, close: from + cl });
    }
    for (const m of t.matchAll(MARK)) {
      const from = m.index + m[0].length; if (out.some(o => from >= o.s - 2 && from <= o.e)) continue;
      if (/["“„״]/.test(t[from])) continue;
      const rest = t.slice(from, from + 200), stop = rest.search(/[.:;()\n]|וגו|וכו/);
      const e = from + (stop < 0 ? rest.length : stop);
      out.push({ s: from, e, close: -1 });
    }
    return out;
  }
  const tokens = (t, s, e) => [...t.slice(s, e).matchAll(/[א-ת\u0591-\u05c7][א-ת\u0591-\u05c7״׳"'’]*/g)].map(m => ({ s: s + m.index, e: s + m.index + m[0].length, w: m[0] })).filter(x => !/^(?:וגו|וכו|וגומר|וכולי)/.test(plain(x.w)));

  // Word alignment of the quote against the source words.
  function align(n, m, eq) {
    const D = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
    for (let i = 0; i <= n; i++) D[i][0] = i; for (let j = 0; j <= m; j++) D[0][j] = 0; // free start in the source
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (eq(i - 1, j - 1) ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1);
    let j = 0, best = Infinity; for (let k = 0; k <= m; k++) if (D[n][k] < best) { best = D[n][k]; j = k; }
    const ops = []; let i = n;
    while (i > 0) {
      if (j > 0 && D[i][j] === D[i - 1][j - 1] + (eq(i - 1, j - 1) ? 0 : 1)) { ops.push({ i: i - 1, j: j - 1, same: eq(i - 1, j - 1) }); i--; j--; }
      else if (D[i][j] === D[i - 1][j] + 1) { ops.push({ i: i - 1, j: -1 }); i--; }
      else if (j > 0) { ops.push({ i: -1, j: j - 1 }); j--; }
      else { ops.push({ i: i - 1, j: -1 }); i--; }
    }
    return { dist: best, ops: ops.reverse() };
  }

  function check(t, o = {}) {
    if (!S) return [];
    const out = [], idx = index();
    for (const seg of segments(t)) {
      const tk = tokens(t, seg.s, seg.e); if (tk.length < 4) continue;
      const sk = tk.map(x => skel(norm(x.w)));
      const votes = new Map();
      for (let i = 0; i + 2 < sk.length; i++) { const h = idx.get(sk[i] + ' ' + sk[i + 1] + ' ' + sk[i + 2]); if (h === undefined) continue; for (const id of typeof h === 'number' ? [h] : h) votes.set(id, (votes.get(id) || 0) + 1); }
      if (!votes.size) continue;
      const shingles = Math.max(1, sk.length - 2);
      const [bestId, hits] = [...votes.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
      if (hits < Math.min(2, shingles) || hits / shingles < 0.34) continue;
      // Source words: the verse, the one before and the two after, so a quote may run across verses.
      const ids = [bestId - 1, bestId, bestId + 1, bestId + 2].filter(id => V[id] && V[id].b === V[bestId].b);
      const src = []; for (const id of ids) V[id].w.forEach(w => src.push({ id, w }));
      const bs = src.map(x => skel(plain(alts(x.w)[0]))), alt2 = src.map(x => alts(x.w).map(a => skel(plain(a))));
      const al = align(sk.length, bs.length, (i, j) => sk[i] === bs[j] || alt2[j].includes(sk[i]));
      if (al.dist > Math.max(2, Math.floor(tk.length / 3))) continue;
      const used = al.ops.filter(op => op.j >= 0), idsUsed = [...new Set(used.map(op => src[op.j].id))].sort((x, y) => x - y);
      const first = V[idsUsed[0] ?? bestId], last = V[idsUsed[idsUsed.length - 1] ?? bestId];
      const book = S.books[first.b], ref = { b: first.b, c: first.c, v: first.v }, refStr = refText(ref) + (last !== first ? `-${last.c !== first.c ? heb(last.c) + ', ' : ''}${heb(last.v)}` : '');
      const kindName = book.k === 't' ? (he() ? 'הפסוק' : 'The verse') : (he() ? 'המשנה' : 'The Mishnah');
      const srcWindow = used.length ? src.slice(used[0].j, used[used.length - 1].j + 1).map(x => alts(x.w)[0].replace(/_/g, ' ')).join(' ') : '';
      // Words that differ from the source
      let diffs = 0;
      for (const op of al.ops) {
        if (op.i >= 0 && op.j >= 0 && !op.same) {
          const sw = alts(src[op.j].w)[0].replace(/_/g, ' '); diffs++;
          out.push({ s: tk[op.i].s, e: tk[op.i].e, fix: sw, kind: 'check', key: 'quote:' + plain(tk[op.i].w), why: he() ? `${kindName} (${refStr}) כותב כאן ״${sw}״.` : `${kindName} (${refStr}) reads “${sw}” here.`, more: srcWindow });
        } else if (op.i >= 0 && op.j < 0) {
          diffs++; out.push({ s: tk[op.i].s, e: tk[op.i].e, fix: null, kind: 'check', key: 'quote:' + plain(tk[op.i].w), why: he() ? `המילה הזו אינה ב${kindName.replace(/^ה/, '')} (${refStr}).` : `This word is not in ${kindName.toLowerCase()} (${refStr}).`, more: srcWindow });
        }
      }
      const inner = al.ops.filter(op => op.i < 0 && op.j >= 0 && used.length && op.j > used[0].j && op.j < used[used.length - 1].j);
      if (inner.length && tk.length) { diffs++; out.push({ s: tk[0].s, e: tk[tk.length - 1].e, fix: null, kind: 'check', key: 'quoteMissing:' + refStr, why: he() ? `חסרות כאן מילים מ${kindName} (${refStr}): ${inner.map(op => alts(src[op.j].w)[0]).join(' ')}` : `Words from ${kindName.toLowerCase()} (${refStr}) are missing: ${inner.map(op => alts(src[op.j].w)[0]).join(' ')}`, more: srcWindow }); }
      // The reference after the quote
      const after = seg.close >= 0 ? seg.close + 1 : seg.e, look = t.slice(after, after + 60), pm = look.match(/^[\s,.;:]{0,3}\(([^()\n]{2,45})\)/);
      if (pm) {
        const r = parseRef(pm[1]), rs = after + pm.index + pm[0].indexOf('(') + 1, re = rs + pm[1].length;
        const own = r && r.text ? r.text : null;
        if (r && !(r.book === first.b && (r.c === 0 || r.c === first.c) && (r.v === 0 || (r.v >= first.v && r.v <= (last.c === first.c ? last.v : 999))))) {
          out.push({ s: rs, e: re, fix: (own && r.book === first.b ? own + ` ${heb(first.c)}, ${heb(first.v)}` : refText(ref)) + (last.v !== first.v || last.c !== first.c ? `-${last.c !== first.c ? heb(last.c) + ', ' : ''}${heb(last.v)}` : ''), kind: 'error', key: 'quoteRef:' + pm[1], why: he() ? `המקור הנכון: ${refStr}.` : `The right source is ${refStr}.`, more: srcWindow });
        }
      } else if (o.suggest !== false) {
        const lt = tk[tk.length - 1], at = seg.close >= 0 ? { s: seg.close, e: seg.close + 1, w: t[seg.close] } : lt;
        if (seg.close < 0 && out.some(x => x.s < lt.e && lt.s < x.e)) continue;
        out.push({ s: at.s, e: at.e, fix: `${at.w} (${refStr})`, kind: 'check', key: 'quoteSrc:' + refStr, why: he() ? `מקור הציטוט: ${refStr}. להוסיף אותו?` : `Quoted from ${refStr}. Add the source?`, more: srcWindow });
      }
    }
    return out;
  }
  return { load, check, parseRef, heb, num, get ready() { return !!S; }, get size() { return V ? V.length : 0; } };
})();
if (typeof module !== 'undefined') module.exports = Quotes;
