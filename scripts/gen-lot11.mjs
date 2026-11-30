/** Écrit videos/variantes/lot11.ts, videos/<id>/config.ts et les entrées de videos/index.ts (à lancer une fois les timings créés). */
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
const ids = [...readFileSync('videos/variantes/lot11-specs.ts', 'utf8').matchAll(/^  '([a-z0-9-]+)': \{p:/gm)].map((m) => m[1]);
const v = (id) => 't_' + id.replace(/-/g, '_');
const ok = ids.filter((id) => existsSync(`public/videos/${id}/timings.json`));
writeFileSync('videos/variantes/lot11.ts', `/** Lot 11 (30/11) : configs construites depuis lot11-specs.ts (blocs) + timings. */
import {fromBlocks} from '../../src/lib/blocks';
import {JACKETS} from '../../src/lib/variant';
import {SPECS, PRODUCTS} from './lot11-specs';
${ok.map((id) => `import ${v(id)} from '../../public/videos/${id}/timings.json';`).join('\n')}
const T = {${ok.map((id) => `'${id}': ${v(id)}`).join(', ')}};
const mk = (id: keyof typeof T) => {
  const s = SPECS[id];
  return fromBlocks({id, timings: T[id], ...PRODUCTS[s.p], jacket: JACKETS[s.jacket % 3], blocks: s.blocks});
};
export const L11 = Object.fromEntries((Object.keys(T) as (keyof typeof T)[]).map((id) => [id, mk(id)]));
`);
for (const id of ok) writeFileSync(`videos/${id}/config.ts`, `/** Variante — définie dans videos/variantes/lot11-specs.ts. version: 1 */
import {L11} from '../variantes/lot11';
export const config = L11['${id}'];
`);
let idx = readFileSync('videos/index.ts', 'utf8');
const name = (id) => 'l11_' + id.replace(/-/g, '_');
const imp = ok.filter((id) => !idx.includes(`'./${id}/config'`)).map((id) => `import {config as ${name(id)}} from './${id}/config';`);
if (imp.length) {
  idx = idx.replace(/\nexport const VIDEOS/, `\n${imp.join('\n')}\n\nexport const VIDEOS`);
  const add = ok.filter((id) => !idx.match(new RegExp(`[ ,]${name(id)}[,\\]]`))).map(name);
  idx = idx.replace(/\];\s*$/, `,\n  ${add.join(', ')}];\n`);
  writeFileSync('videos/index.ts', idx);
}
console.log(`${ok.length}/${ids.length} vidéos câblées`, ids.filter((id) => !ok.includes(id)));
