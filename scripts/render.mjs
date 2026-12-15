/**
 * Rendu final + images de contrôle.
 *   node scripts/render.mjs <nom>   → out/<nom>-v<version>.mp4 (H.264) et out/frames/<nom>-*.png
 * La version est lue dans videos/<nom>/config.ts.
 */
import {readFileSync, mkdirSync, renameSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {ROOT, audioDuration} from './lib/common.mjs';

const video = process.argv[2];
if (!video) throw new Error('usage : node scripts/render.mjs <nom> [--studio]');
// --studio : moteur studio (composition « <nom>-studio »), rendu à côté de la version d'origine
// --turbo : style turbo (composition « <nom>-turbo », 15/12) → out/<nom>-v<n>-turbo.mp4
const turbo = process.argv.includes('--turbo');
const studio = !turbo && process.argv.includes('--studio');
const comp = turbo ? `${video}-turbo` : studio ? `${video}-studio` : video;
const cfgPath = path.join(ROOT, 'videos', video, 'config.ts');
const cfg = existsSync(cfgPath) ? readFileSync(cfgPath, 'utf8') : 'version: 1';
const version = (cfg.match(/version:\s*(\d+)/) || [])[1] || '1';
const out = path.join(ROOT, 'out', turbo ? `${video}-v${version}-turbo.mp4` : studio ? `${video}-v${version}-studio.mp4` : `${video}-v${version}.mp4`);
execFileSync('npx', ['remotion', 'render', 'src/index.ts', comp, out, '--codec=h264', '--crf=18'], {cwd: ROOT, stdio: 'inherit'});

// limiteur audio : évite la saturation quand un impact tombe sur la voix (image copiée telle quelle)
const tmp = out.replace(/\.mp4$/, '.tmp.mp4');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', out, '-c:v', 'copy', '-af', 'alimiter=limit=0.89:attack=2:release=60:level=disabled',
  '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp]);
renameSync(tmp, out);

const d = audioDuration(out);
const frames = path.join(ROOT, 'out', 'frames');
mkdirSync(frames, {recursive: true});
const points = {'0.5s': 0.5, '5s': 5, milieu: d / 2, '3-4': d * 0.75, fin: d - 0.1};
for (const [name, t] of Object.entries(points)) {
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(t), '-i', out, '-frames:v', '1', path.join(frames, `${comp}-${name}.png`)]);
}
console.log(`-> ${path.relative(ROOT, out)} (${d.toFixed(2)}s) + images de contrôle dans out/frames/`);
// contrôle anti-« diaporama » (détection automatique TikTok Shop) : verdict OK / LIMITE / RISQUE
try {
  const rep = execFileSync('python3', ['scripts/motion_audit.py', out], {cwd: ROOT, encoding: 'utf8'});
  const line = rep.trim().split('\n').pop();
  console.log(`   mouvement : ${line.replace(/\s+/g, ' ')}`);
  if (/RISQUE/.test(line)) console.log('   ⚠ RISQUE de détection « diaporama » : ne pas publier en l\'état (refaire en --studio)');
} catch (e) { console.log('   (audit de mouvement indisponible)'); }
