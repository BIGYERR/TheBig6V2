// Reading a script's text in a test: what needs no app booted and no page.
//
//   stripComments(src)   the script with every comment blanked by a small lexer that knows strings, template
//                        literals (with ${} nesting) and regex literals, so a "this token is gone" scan never counts a
//                        comment and never eats code.
//
// It stood in support/week-view.ts, which boots the page; the engine's tests read it from here (the test ledger,
// Post-v1.1.0), and week-view.ts hands it on as before.

const BS = String.fromCharCode(92);

/** The source with every comment replaced (line comments dropped, block comments by one space). */
export function stripComments(src: string): string {
  const out: string[] = [], n = src.length, tpl: number[] = [];
  let i = 0, depth = 0, prevSig = '', prevWord = '';
  const RX_PREV = new Set('(,=:[!&|?{};+-*%<>~^'.split(''));
  const RX_WORDS = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'yield', 'await']);
  const readTemplate = () => {
    while (i < n) {
      const c = src[i];
      if (c === BS) { out.push(src.substr(i, 2)); i += 2; continue; }
      if (c === '`') { out.push(c); i++; return; }
      if (c === '$' && src[i + 1] === '{') { out.push('${'); i += 2; tpl.push(depth); depth++; return; }
      out.push(c); i++;
    }
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const j = src.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; out.push(' '); continue; }
    if (c === "'" || c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === BS) j++; j++; }
      out.push(src.slice(i, j + 1)); i = j + 1; prevSig = c; prevWord = ''; continue;
    }
    if (c === '`') { out.push(c); i++; readTemplate(); prevSig = '`'; prevWord = ''; continue; }
    if (c === '{') { depth++; out.push(c); i++; prevSig = c; prevWord = ''; continue; }
    if (c === '}') {
      depth--; out.push(c); i++; prevWord = '';
      if (tpl.length && tpl[tpl.length - 1] === depth) { tpl.pop(); readTemplate(); prevSig = '`'; } else prevSig = '}';
      continue;
    }
    if (c === '/') {
      if (prevSig === '' || prevSig === '}' || RX_PREV.has(prevSig) || RX_WORDS.has(prevWord)) {
        let j = i + 1, cls = false;
        while (j < n && src[j] !== '\n') {
          const x = src[j];
          if (x === BS) { j += 2; continue; }
          if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break;
          j++;
        }
        j++; while (j < n && /[a-z]/i.test(src[j])) j++;
        out.push(src.slice(i, j)); i = j; prevSig = 'r'; prevWord = ''; continue;
      }
      out.push(c); i++; prevSig = c; prevWord = ''; continue;
    }
    if (/[A-Za-z0-9_$]/.test(c)) {
      let j = i; while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++;
      const w = src.slice(i, j); out.push(w); i = j; prevWord = w; prevSig = 'w'; continue;
    }
    out.push(c); i++; if (!/\s/.test(c)) { prevSig = c; prevWord = ''; }
  }
  return out.join('');
}
