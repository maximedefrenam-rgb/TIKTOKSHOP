/** Lot 17 (04/12) : configs construites depuis lot17-specs.ts (blocs) + timings. */
import {fromBlocks} from '../../src/lib/blocks';
import {JACKETS} from '../../src/lib/variant';
import {SPECS, PRODUCTS} from './lot17-specs';
import t_cj_rep from '../../public/videos/cj-rep/timings.json';
import t_cj_cher from '../../public/videos/cj-cher/timings.json';
import t_cj_ouatte from '../../public/videos/cj-ouatte/timings.json';
import t_cj_cadeau from '../../public/videos/cj-cadeau/timings.json';
import t_cj_gouts from '../../public/videos/cj-gouts/timings.json';
import t_cj_moyenne from '../../public/videos/cj-moyenne/timings.json';
import t_cj_frere from '../../public/videos/cj-frere/timings.json';
import t_sj_resine from '../../public/videos/sj-resine/timings.json';
import t_sj_sac from '../../public/videos/sj-sac/timings.json';
import t_sj_ouatte from '../../public/videos/sj-ouatte/timings.json';
import t_sj_pote from '../../public/videos/sj-pote/timings.json';
import t_sj_frere from '../../public/videos/sj-frere/timings.json';
import t_sj_secret from '../../public/videos/sj-secret/timings.json';
import t_fm_mou from '../../public/videos/fm-mou/timings.json';
import t_fm_paquets from '../../public/videos/fm-paquets/timings.json';
import t_fm_defi from '../../public/videos/fm-defi/timings.json';
const T = {'cj-rep': t_cj_rep, 'cj-cher': t_cj_cher, 'cj-ouatte': t_cj_ouatte, 'cj-cadeau': t_cj_cadeau, 'cj-gouts': t_cj_gouts, 'cj-moyenne': t_cj_moyenne, 'cj-frere': t_cj_frere, 'sj-resine': t_sj_resine, 'sj-sac': t_sj_sac, 'sj-ouatte': t_sj_ouatte, 'sj-pote': t_sj_pote, 'sj-frere': t_sj_frere, 'sj-secret': t_sj_secret, 'fm-mou': t_fm_mou, 'fm-paquets': t_fm_paquets, 'fm-defi': t_fm_defi};
const mk = (id: keyof typeof T) => {
  const s = SPECS[id];
  return fromBlocks({id, timings: T[id], ...PRODUCTS[s.p], jacket: JACKETS[s.jacket % 3], blocks: s.blocks});
};
export const L17 = Object.fromEntries((Object.keys(T) as (keyof typeof T)[]).map((id) => [id, mk(id)]));
