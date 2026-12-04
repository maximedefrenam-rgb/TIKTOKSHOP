/** Lot 15 (04/12) : configs construites depuis lot15-specs.ts (blocs) + timings. */
import {fromBlocks} from '../../src/lib/blocks';
import {JACKETS} from '../../src/lib/variant';
import {SPECS, PRODUCTS} from './lot15-specs';
import t_co_mere from '../../public/videos/co-mere/timings.json';
import t_co_ouatte from '../../public/videos/co-ouatte/timings.json';
import t_co_salle from '../../public/videos/co-salle/timings.json';
import t_co_pov from '../../public/videos/co-pov/timings.json';
import t_co_secret from '../../public/videos/co-secret/timings.json';
const T = {'co-mere': t_co_mere, 'co-ouatte': t_co_ouatte, 'co-salle': t_co_salle, 'co-pov': t_co_pov, 'co-secret': t_co_secret};
const mk = (id: keyof typeof T) => {
  const s = SPECS[id];
  return fromBlocks({id, timings: T[id], ...PRODUCTS[s.p], jacket: JACKETS[s.jacket % 3], blocks: s.blocks});
};
export const L15 = Object.fromEntries((Object.keys(T) as (keyof typeof T)[]).map((id) => [id, mk(id)]));
