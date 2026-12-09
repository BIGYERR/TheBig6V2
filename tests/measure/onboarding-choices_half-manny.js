// Measure (standing ruling 5, docs/decisions/onboarding-choices.md): every HALF_MANNY card the onboarding choices
// package changes, printed before and after, with both digests. Read-only.
//   node tests/measure/onboarding-choices_half-manny.js <before.html> <after.html> > tests/measure/onboarding-choices_half-manny.md
const path = require('path');
const H = require(path.join(__dirname, '..', 'harness.js'));
const [bp, ap] = process.argv.slice(2);
const strip = s => String(s||'').replace(/<svg[\s\S]*?<\/svg>\s*/g,'').replace(/<[^>]+>/g,'').trim();
function build(page){ const IA = H.load(path.resolve(page)); const a = IA.buildProgram(JSON.parse(JSON.stringify(H.fixtures.HALF_MANNY)));
  const b = IA.buildProgram(JSON.parse(JSON.stringify(H.fixtures.HALF_MANNY)));
  if (H.progDigest(a) !== H.progDigest(b)) throw new Error('HALF_MANNY is not stable on ' + page); return a; }
function card(day){ if (!day) return ['(no day)']; if (day.rest) return ['REST']; const out = [];
  for (const s of day.sections || []) { out.push('# ' + strip(s.label) + (s.optional ? ' (optional)' : '') + (s.rounds ? ' [' + s.rounds + ' rounds]' : ''));
    for (const it of s.items || []) out.push('  ' + strip(it.name) + ' | ' + strip(it.detail)); } return out; }
const B = build(bp), A = build(ap);
const lines = ['# HALF_MANNY, every changed card', '', 'Before: ' + path.basename(bp) + ', digest ' + H.progDigest(B) + '. After: ' + path.basename(ap) + ', digest ' + H.progDigest(A) + '.', ''];
let changed = 0, total = 0;
for (const w of Object.keys(B.weeks).sort((x, y) => x - y)) for (const d of H.DAYS) {
  const b = card(B.weeks[w][d]), a = card(A.weeks[w] && A.weeks[w][d]); total++;
  if (b.join('\n') === a.join('\n')) continue; changed++;
  lines.push('## Week ' + w + ' ' + d, '', 'Before:', '```', ...b, '```', 'After:', '```', ...a, '```', '');
}
lines.splice(4, 0, changed + ' of ' + total + ' day cards change.', '');
console.log(lines.join('\n'));
