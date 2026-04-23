import * as fs from 'fs';
import * as path from 'path';
import { generateLayout } from './layouts';
import type { TemplateName } from './layouts';
import { assignFaces } from './faceAssigner';
import { isSolvable } from './solver';

const LEVEL_CONFIGS = [
  { levelId: 1,  difficulty: 1,   tileCount: 8,  maxLayer: 1, faceVariety: 4,  backTileCount: 0,  template: 'LINE'    as TemplateName },
  { levelId: 2,  difficulty: 2,   tileCount: 12, maxLayer: 1, faceVariety: 6,  backTileCount: 0,  template: 'DIAMOND' as TemplateName },
  { levelId: 3,  difficulty: 4,   tileCount: 16, maxLayer: 1, faceVariety: 8,  backTileCount: 0,  template: 'DIAMOND' as TemplateName },
  { levelId: 4,  difficulty: 6,   tileCount: 20, maxLayer: 2, faceVariety: 10, backTileCount: 0,  template: 'DIAMOND' as TemplateName },
  { levelId: 5,  difficulty: 10,  tileCount: 24, maxLayer: 2, faceVariety: 12, backTileCount: 2,  template: 'DIAMOND' as TemplateName },
  { levelId: 6,  difficulty: 5,   tileCount: 24, maxLayer: 2, faceVariety: 6,  backTileCount: 0,  template: 'PYRAMID' as TemplateName },
  { levelId: 7,  difficulty: 7,   tileCount: 28, maxLayer: 2, faceVariety: 8,  backTileCount: 2,  template: 'DIAMOND' as TemplateName },
  { levelId: 8,  difficulty: 10,  tileCount: 32, maxLayer: 2, faceVariety: 8,  backTileCount: 2,  template: 'PYRAMID' as TemplateName },
  { levelId: 9,  difficulty: 14,  tileCount: 36, maxLayer: 2, faceVariety: 8,  backTileCount: 4,  template: 'DIAMOND' as TemplateName },
  { levelId: 10, difficulty: 20,  tileCount: 40, maxLayer: 2, faceVariety: 10, backTileCount: 4,  template: 'PYRAMID' as TemplateName },
  { levelId: 11, difficulty: 14,  tileCount: 40, maxLayer: 2, faceVariety: 10, backTileCount: 2,  template: 'TURTLE'  as TemplateName },
  { levelId: 12, difficulty: 18,  tileCount: 48, maxLayer: 2, faceVariety: 10, backTileCount: 4,  template: 'PYRAMID' as TemplateName },
  { levelId: 13, difficulty: 24,  tileCount: 56, maxLayer: 2, faceVariety: 12, backTileCount: 4,  template: 'TURTLE'  as TemplateName },
  { levelId: 14, difficulty: 32,  tileCount: 64, maxLayer: 2, faceVariety: 12, backTileCount: 6,  template: 'PYRAMID' as TemplateName },
  { levelId: 15, difficulty: 42,  tileCount: 72, maxLayer: 3, faceVariety: 12, backTileCount: 6,  template: 'PYRAMID' as TemplateName },
  { levelId: 16, difficulty: 30,  tileCount: 64, maxLayer: 2, faceVariety: 12, backTileCount: 4,  template: 'TOWER'   as TemplateName },
  { levelId: 17, difficulty: 40,  tileCount: 72, maxLayer: 2, faceVariety: 12, backTileCount: 6,  template: 'TURTLE'  as TemplateName },
  { levelId: 18, difficulty: 54,  tileCount: 76, maxLayer: 2, faceVariety: 12, backTileCount: 8,  template: 'TOWER'   as TemplateName },
  { levelId: 19, difficulty: 68,  tileCount: 80, maxLayer: 2, faceVariety: 12, backTileCount: 10, template: 'TOWER'   as TemplateName },
  { levelId: 20, difficulty: 100, tileCount: 80, maxLayer: 3, faceVariety: 12, backTileCount: 10, template: 'TOWER'   as TemplateName },
];

function validateAllConfigs() {
  for (const cfg of LEVEL_CONFIGS) {
    if (cfg.tileCount % 2 !== 0)
      throw new Error(`Level ${cfg.levelId}: tileCount must be even`);
    if (cfg.faceVariety * 2 > cfg.tileCount)
      throw new Error(`Level ${cfg.levelId}: faceVariety*2 > tileCount`);
    if (cfg.backTileCount < 0 || cfg.backTileCount > cfg.tileCount)
      throw new Error(`Level ${cfg.levelId}: backTileCount out of range`);
    // bounds checked inside generateLayout
    generateLayout(cfg.template, cfg.tileCount, cfg.maxLayer);
  }
  console.log('✅ All configs valid');
}

const MAX_RETRY = 50;
const OUT_DIR = path.resolve(process.cwd(), 'src', 'levels');

validateAllConfigs();

for (const cfg of LEVEL_CONFIGS) {
  const tpl = generateLayout(cfg.template, cfg.tileCount, cfg.maxLayer);
  let level = null;

  for (let attempt = 0; attempt < MAX_RETRY; attempt++) {
    const candidate = assignFaces(tpl.positions, cfg);
    if (isSolvable(candidate)) {
      level = candidate;
      break;
    }
    console.log(`  level ${cfg.levelId} attempt ${attempt + 1} unsolvable, retrying...`);
  }

  if (!level) throw new Error(`Level ${cfg.levelId}: no solvable layout after ${MAX_RETRY} retries`);

  const filename = `level_${String(cfg.levelId).padStart(2, '0')}.json`;
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(level, null, 2));
  console.log(`✅ level_${String(cfg.levelId).padStart(2, '0')}.json  (${cfg.tileCount} tiles, ${cfg.template})`);
}

console.log('\n🎉 All 20 levels generated!');
