export type TemplateName = 'LINE' | 'DIAMOND' | 'PYRAMID' | 'TURTLE' | 'TOWER';

export interface Position { x: number; y: number; z: number; }
export interface LayoutResult { name: string; positions: Position[]; }

const BOUNDS: Record<TemplateName, { min: number; max: number; layers: number[] }> = {
  LINE:    { min: 8,  max: 24, layers: [1] },
  DIAMOND: { min: 8,  max: 40, layers: [1, 2] },
  PYRAMID: { min: 24, max: 72, layers: [2, 3] },
  TURTLE:  { min: 40, max: 72, layers: [2] },
  TOWER:   { min: 48, max: 80, layers: [2, 3] },
};

function checkBounds(t: TemplateName, n: number, layers: number) {
  const b = BOUNDS[t];
  if (n < b.min || n > b.max)
    throw new Error(`${t}: tileCount ${n} not in [${b.min},${b.max}]`);
  if (!b.layers.includes(layers))
    throw new Error(`${t}: maxLayer ${layers} not in [${b.layers}]`);
}

// Generate positions sorted by Manhattan distance from center (diamond shape)
function diamondBase(count: number): { x: number; y: number }[] {
  const size = Math.ceil(Math.sqrt(count)) + 4;
  const cx = size, cy = size;
  const all: { x: number; y: number; d: number }[] = [];
  for (let y = 0; y <= size * 2; y++)
    for (let x = 0; x <= size * 2; x++)
      all.push({ x, y, d: Math.abs(x - cx) + Math.abs(y - cy) });
  all.sort((a, b) => a.d - b.d || a.y - b.y || a.x - b.x);
  const sel = all.slice(0, count);
  const minX = Math.min(...sel.map(p => p.x));
  const minY = Math.min(...sel.map(p => p.y));
  return sel.map(p => ({ x: p.x - minX, y: p.y - minY }));
}

// Fill rows left-to-right with given width
function rowBase(count: number, w: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) out.push({ x: i % w, y: Math.floor(i / w) });
  return out;
}

// Pick the `count` positions closest to the centroid of `base`
function innerOf(base: { x: number; y: number }[], count: number): { x: number; y: number }[] {
  const cx = base.reduce((s, p) => s + p.x, 0) / base.length;
  const cy = base.reduce((s, p) => s + p.y, 0) / base.length;
  return [...base]
    .sort((a, b) =>
      (Math.abs(a.x - cx) + Math.abs(a.y - cy)) -
      (Math.abs(b.x - cx) + Math.abs(b.y - cy)) ||
      a.y - b.y || a.x - b.x
    )
    .slice(0, count);
}

function layered(
  base: { x: number; y: number }[],
  counts: number[]   // counts[0]=z0, counts[1]=z1, counts[2]=z2
): Position[] {
  const out: Position[] = [];
  let pool = base;
  for (let z = 0; z < counts.length; z++) {
    const sel = z === 0 ? pool.slice(0, counts[0]) : innerOf(pool, counts[z]);
    for (const p of sel) out.push({ x: p.x, y: p.y, z });
    if (z === 0) pool = pool.slice(0, counts[0]);
    else pool = sel;
  }
  return out;
}

function genLINE(n: number): Position[] {
  return Array.from({ length: n }, (_, x) => ({ x, y: 0, z: 0 }));
}

function genDIAMOND(n: number, maxLayer: number): Position[] {
  if (maxLayer === 1) return diamondBase(n).map(p => ({ ...p, z: 0 }));
  const n1 = Math.floor(n / 3), n0 = n - n1;
  const base = diamondBase(n0);
  return layered(base, [n0, n1]);
}

function genPYRAMID(n: number, maxLayer: number): Position[] {
  const w = Math.max(4, Math.ceil(Math.sqrt(n)));
  if (maxLayer === 2) {
    const n1 = Math.floor(n / 3), n0 = n - n1;
    return layered(rowBase(n0, w), [n0, n1]);
  }
  const n2 = Math.floor(n / 6), n1 = Math.floor(n / 3), n0 = n - n1 - n2;
  return layered(rowBase(n0, w), [n0, n1, n2]);
}

function genTURTLE(n: number): Position[] {
  const w = Math.max(4, Math.ceil(Math.sqrt(n * 1.6)));
  const n1 = Math.floor(n / 4), n0 = n - n1;
  return layered(rowBase(n0, w), [n0, n1]);
}

function genTOWER(n: number, maxLayer: number): Position[] {
  const w = Math.max(4, Math.ceil(Math.sqrt(n * 0.55)));
  if (maxLayer === 2) {
    const n1 = Math.floor(n / 3), n0 = n - n1;
    return layered(rowBase(n0, w), [n0, n1]);
  }
  const n2 = Math.floor(n / 6), n1 = Math.floor(n / 3), n0 = n - n1 - n2;
  return layered(rowBase(n0, w), [n0, n1, n2]);
}

export function generateLayout(
  template: TemplateName,
  tileCount: number,
  maxLayer: number
): LayoutResult {
  checkBounds(template, tileCount, maxLayer);

  let positions: Position[];
  switch (template) {
    case 'LINE':    positions = genLINE(tileCount); break;
    case 'DIAMOND': positions = genDIAMOND(tileCount, maxLayer); break;
    case 'PYRAMID': positions = genPYRAMID(tileCount, maxLayer); break;
    case 'TURTLE':  positions = genTURTLE(tileCount); break;
    case 'TOWER':   positions = genTOWER(tileCount, maxLayer); break;
  }

  // Validate
  if (positions.length !== tileCount)
    throw new Error(`${template}: got ${positions.length}, want ${tileCount}`);

  const keys = new Set(positions.map(p => `${p.x},${p.y},${p.z}`));
  if (keys.size !== tileCount)
    throw new Error(`${template}: duplicate positions`);

  for (const p of positions)
    if (p.z > 0 && !keys.has(`${p.x},${p.y},${p.z - 1}`))
      throw new Error(`${template}: floating tile at (${p.x},${p.y},${p.z})`);

  return { name: `${template}_${tileCount}_L${maxLayer}`, positions };
}
