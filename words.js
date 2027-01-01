// Word check against a frequency list of the Torah library: a word that is very rare there,
// but one keystroke away from a common word, is probably a typo. Pure functions, no network.
// Words.load(text) reads the compact word list built from the library; Words.check(text, {mine, unknown}) returns items like Rules.check.
const Words = (() => {
  const P = '\\u0591-\\u05bd\\u05bf\\u05c1\\u05c2\\u05c4\\u05c5\\u05c7';
  const STRIP = new RegExp(`[${P}]`, 'g');
  const TOK = new RegExp(`[א-ת][א-ת${P}]*(?:["״”“][א-ת][א-ת${P}]*)?['׳’]?`, 'g');
  const PRE = 'ובכלמשהד';
  const ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
  const FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }, UNFIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const NAMEBEFORE = /^(רבי|ר׳|רב|הרב|הגאון|מרן|בן|בר|בת|ב״ר|רבינו|רבנו|רבן|מהר״ר|כמהר״ר|רבי׳|האדמו״ר)$/;
  // The standard Hebrew keyboard: which Hebrew letter each English key types.
  const KB = { q: '/', w: '׳', e: 'ק', r: 'ר', t: 'א', y: 'ט', u: 'ו', i: 'ן', o: 'ם', p: 'פ', a: 'ש', s: 'ד', d: 'ג', f: 'כ', g: 'ע', h: 'י', j: 'ח', k: 'ל', l: 'ך', ';': 'ף', z: 'ז', x: 'ס', c: 'ב', v: 'ה', b: 'נ', n: 'מ', m: 'צ', ',': 'ת', '.': 'ץ', "'": ',', '/': '.' };
  const BK = Object.fromEntries(Object.entries(KB).map(([k, v]) => [v, k])); BK["'"] = 'w';
  const toHeb = s => [...s.toLowerCase()].map(c => KB[c] ?? c).join('');
  const toEng = s => [...s].map(c => BK[c] ?? c).join('');
  let lex = null, size = 0;
  const cache = new Map();

  // Final letters only at the end, plain forms elsewhere.
  const shape = w => { let s = ''; for (let i = 0; i < w.length; i++) { const c = w[i], last = i === w.length - 1 || /[״׳]/.test(w[i + 1] || ''); s += last ? (FIN[c] || c) : (UNFIN[c] || c); } return s; };
  const key = w => w.replace(STRIP, '').replace(/["”“]/g, '״').replace(/['’]/g, '׳');
  const M = typeof Msgs !== 'undefined' ? Msgs : require('./msgs.js'), say = (...a) => M.say(...a);

  function load(text) {
    lex = new Map(); cache.clear();
    // Sorted lines "<shared prefix length><rest of word>\t<n>", where the count is about e^(n/4).
    let prev = '';
    for (const line of text.split('\n')) {
      const t = line.indexOf('\t'); if (t < 2) continue;
      const w = prev.slice(0, +line[0]) + line.slice(1, t); prev = w;
      lex.set(w, Math.round(Math.exp(+line.slice(t + 1) / 4)));
    }
    size = lex.size; return size;
  }
  // How often a word appears, also when it carries up to three prefix letters (ו ה ב ל מ ש כ ד).
  function freq(w, mine) {
    if (mine?.has(w)) return 1e6;
    let n = lex.get(w) || 0;
    for (let k = 1; k <= 3 && k < w.length - 1 && !n; k++) { if (!PRE.includes(w[k - 1])) break; n = lex.get(w.slice(k)) || (mine?.has(w.slice(k)) ? 1e6 : 0); }
    return n;
  }
  // Every spelling one keystroke away: a letter dropped, added, changed, or two letters swapped.
  function edits(w) {
    const base = [...w.replace(/[ךםןףץ]/g, c => UNFIN[c])], out = new Map();
    const put = (arr, how) => { const s = shape(arr.join('')); if (s !== w && s.length > 1 && !out.has(s)) out.set(s, how); };
    for (let i = 0; i < base.length; i++) { const a = base.slice(); const [c] = a.splice(i, 1); put(a, 'del:' + c); }
    for (let i = 0; i <= base.length; i++) for (const c of ABC) { const a = base.slice(); a.splice(i, 0, c); put(a, 'ins:' + c); }
    for (let i = 0; i < base.length; i++) for (const c of ABC) if (c !== base[i]) { const a = base.slice(); a[i] = c; put(a, 'sub'); }
    for (let i = 0; i < base.length - 1; i++) if (base[i] !== base[i + 1]) { const a = base.slice(); [a[i], a[i + 1]] = [a[i + 1], a[i]]; put(a, 'swap'); }
    return out;
  }
  // What to say about one unknown word (cached).
  function judge(w, mine) {
    if (cache.has(w)) return cache.get(w);
    let r = null;
    const n = freq(w, mine);
    // An abbreviation that lost its gershayim, as רמבם for רמב״ם.
    if (!/[״׳]/.test(w) && w.length >= 3) {
      let best = null;
      for (let i = w.length - 1; i >= 1; i--) { const c = shape(w.slice(0, i)) + '״' + w.slice(i); const m = lex.get(c) || 0; if (m >= 30 && (!best || m > best.m)) best = { c, m }; }
      // It may also be a shortened word with a geresh, as ועי׳ for ועיין.
      const g1 = w + '׳', gm1 = lex.get(g1) || 0;
      if (best && best.m > 50 * (n + 1)) {
        if (gm1 >= 30 && gm1 * 10 >= best.m) { const two = gm1 > best.m ? [g1, best.c] : [best.c, g1]; r = { fix: two[0], kind: 'check', why: say('gershEither', two[0], two[1]), tag: 'gersh', alts: two }; }
        else r = { fix: best.c, kind: 'error', why: say('gershMissing', best.c), tag: 'gersh' };
      } else if (gm1 >= 30 && gm1 > 50 * (n + 1)) r = { fix: g1, kind: 'error', why: say('gereshMissing', g1), tag: 'gersh' };
    }
    if (!r && n === 0) { // a word found at least 5 times in 2 books of the library is accepted
      // A slip of a much more common word, in the word itself or in the word after its prefix letters.
      // Only ו or י added or dropped is a spelling variant, not a typo.
      if (!r && w.length >= 3 && !/[״׳]/.test(w)) {
        let best = null, variant = false;
        for (let k = 0; k <= 3 && w.length - k >= 3; k++) {
          if (k && !PRE.includes(w[k - 1])) break;
          const pre = w.slice(0, k), stem = w.slice(k), sn = k ? (lex.get(stem) || 0) : n;
          if (k && sn >= 5) break; // the stem is a known word
          for (const [c, how] of edits(stem)) {
            const m = mine.has(pre + c) || mine.has(c) ? 1e6 : (lex.get(c) || 0);
            if (m < 50 || m < 50 * (sn + 1)) continue;
            if (how === 'del:ו' || how === 'del:י' || how === 'ins:ו' || how === 'ins:י') { variant = true; continue; }
            if (!best || m > best.m) best = { c: pre + c, m };
          }
        }
        if (best) r = { fix: best.c, kind: best.m >= 2000 && w.length >= 4 ? 'error' : 'check', why: say('typo', best.c), tag: 'typo' };
        else if (variant) r = { skip: true };
      }
      // Two words run together, as אתהשמים for את השמים.
      if (!r && w.length >= 5 && n === 0 && !/[״׳]/.test(w)) {
        let best = null;
        for (let i = 2; i <= w.length - 2; i++) {
          const a = shape(w.slice(0, i)), b = w.slice(i), fa = lex.get(a) || 0, fb = freq(b, mine);
          if (fa >= 300 && fb >= 300 && (!best || fa * fb > best.m)) best = { c: a + ' ' + b, m: fa * fb };
        }
        if (best) r = { fix: best.c, kind: 'check', why: say('split', best.c), tag: 'split' };
      }
      if (!r && n === 0 && !/[״׳]/.test(w)) r = { fix: null, kind: 'check', why: say('unknown'), tag: 'unknown' };
    }
    cache.set(w, r); return r;
  }

  function check(t, o = {}) {
    if (!lex) return [];
    if (cache.lang !== M.lang) { cache.clear(); cache.lang = M.lang; }
    const gm = o.gm || '״';
    const mine = o.mine || new Set(), out = [], toks = [];
    for (const m of t.matchAll(TOK)) toks.push({ s: m.index, e: m.index + m[0].length, w: key(m[0]) });
    // English typed with the Hebrew keyboard on: two or more words in a row, none of them Hebrew words.
    const bad = new Set();
    for (let j = 0; j < toks.length; j++) {
      const odd = q => q < toks.length && freq(toks[q].w.replace(/׳$/, ''), mine) < 3 && !/[״]/.test(toks[q].w);
      const glued = q => /^[\s,.']+$/.test(t.slice(toks[q - 1].e, toks[q].s));
      let k = j; while (k < toks.length && (k === j ? odd(k) : glued(k) && (odd(k) || (toks[k].w.length <= 3 && odd(k + 1) && glued(k + 1))))) k++;
      if (k - j >= 2) {
        let s0 = toks[j].s; if (t[s0 - 1] === "'" || t[s0 - 1] === '׳') s0--;
        const e0 = toks[k - 1].e, eng = toEng(t.slice(s0, e0).replace(/׳/g, "'"));
        if (/^[a-z ,.;'/]+$/.test(eng) && /[aeiou]/.test(eng)) { out.push({ s: s0, e: e0, fix: eng, kind: 'check', why: say('kbHe', eng), key: 'kb' }); for (let q = j; q < k; q++) bad.add(q); }
        j = k - 1;
      }
    }
    // Hebrew typed with the English keyboard on, as akuo for שלום, next to Hebrew text.
    for (const m of t.matchAll(/(?<![A-Za-z])[a-z;,.]{2,}(?![A-Za-z])/g)) {
      const raw = m[0].replace(/[,.]+$/, ''); if (raw.length < 2) continue;
      const he = shape(toHeb(raw)); if (!/^[א-ת]+$/.test(he) || freq(he, mine) < 800) continue;
      const near = t.slice(Math.max(0, m.index - 30), m.index) + t.slice(m.index + raw.length, m.index + raw.length + 30);
      if ((near.match(/[א-ת]/g) || []).length < 6) continue;
      out.push({ s: m.index, e: m.index + raw.length, fix: he, kind: 'error', why: say('kbEn', he), key: 'kbe:' + raw });
    }
    for (let j = 0; j < toks.length; j++) {
      if (bad.has(j)) continue;
      const x = toks[j], w = x.w.replace(/׳$/, '');
      if (w.length < 3 || /[ךםןףץ][א-ת]/.test(w) || /[כמנצ]$/.test(w)) continue; // final letters belong to the rules
      if (t[x.e] && /[A-Za-z]/.test(t[x.e])) continue;
      if (x.w.endsWith('׳')) continue; // a shortened word already written with its geresh, as וכו׳ or ועי׳, is fine as it is
      const nx = toks[j + 1];
      // A word split by a stray space, as הימ נו for הימנו.
      if (nx && t.slice(x.e, nx.s) === ' ' && !/[״׳]/.test(x.w + nx.w)) {
        const joined = shape(x.w + nx.w), fj = lex.get(joined) || 0;
        if (fj >= 200 && (freq(x.w, mine) < 3 || freq(nx.w, mine) < 3) && fj > 20 * Math.min(freq(x.w, mine), freq(nx.w, mine)) + 1) {
          out.push({ s: x.s, e: nx.e, fix: joined, kind: 'check', why: say('join', joined), key: 'join:' + joined }); j++; continue;
        }
      }
      const r = judge(w, mine); if (!r || r.skip) continue;
      if (r.tag === 'unknown' && (o.unknown === false || (j > 0 && NAMEBEFORE.test(toks[j - 1].w)))) continue;
      out.push({ s: x.s, e: x.s + (x.w.endsWith('׳') && !w.endsWith('׳') ? x.e - x.s - 1 : x.e - x.s), fix: r.tag === 'gersh' ? r.fix.replace('״', gm).replace(/׳$/, o.gr || '׳') : r.fix, alts: r.alts ? r.alts.map(f => f.replace('״', gm).replace(/׳$/, o.gr || '׳')) : undefined, kind: r.kind, why: r.why, key: r.tag === 'unknown' ? 'unknown' : r.tag + ':' + w, word: w });
    }
    return out;
  }
  return { load, check, freq, toHeb, toEng, get size() { return size; }, get ready() { return !!lex; } };
})();
if (typeof module !== 'undefined') module.exports = Words;
