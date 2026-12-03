import {SPECS} from '../videos/variantes/lot13-specs';
import {normalize} from '../src/lib/words';
let bad = 0;
for (const [id, s] of Object.entries(SPECS)) s.blocks.forEach((b, i) => {
  const toks = b.say.replace(/\[[^\]]*\]/g, ' ').split(/\s+/).map(normalize).filter(Boolean);
  b.scene?.((w: string) => { const q = normalize(w); if (!toks.some((n) => n === q || n.startsWith(q + "'") || n.endsWith("'" + q))) { bad++; console.log(id, i, 'ancre absente :', w); } return 1; }, 0);
});
console.log(bad ? `${bad} problème(s)` : 'ancres OK');
