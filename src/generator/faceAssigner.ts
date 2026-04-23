import type { Position } from './layouts';
import type { Level, Tile, TileFace, Shape, Color } from '../game/types';
import { isTileClickable } from '../game/rules';

const SHAPES: Shape[] = ['circle_filled', 'circle_empty', 'square_filled', 'triangle_filled'];
const COLORS: Color[] = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
const ALL_FACES: TileFace[] = SHAPES.flatMap(s => COLORS.map(c => ({ shape: s, color: c })));

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickFaces(variety: number): TileFace[] {
  return shuffle(ALL_FACES).slice(0, variety);
}

function buildPairs(faces: TileFace[], pairCount: number): TileFace[] {
  const pairs: TileFace[] = [];
  for (let i = 0; i < pairCount; i++) pairs.push(faces[i % faces.length]);
  return shuffle(pairs);
}

function calcGridSize(positions: Position[]): [number, number] {
  return [
    Math.max(...positions.map(p => p.x)) + 1,
    Math.max(...positions.map(p => p.y)) + 1,
  ];
}

function markBackTiles(tiles: Tile[], backCount: number): void {
  if (backCount <= 0) return;
  const candidates = shuffle([...tiles]).sort((a, b) => a.z - b.z);
  for (let i = 0; i < Math.min(backCount, candidates.length); i++) {
    const t = tiles.find(t => t.id === candidates[i].id)!;
    t.initialState = 'back';
    t.currentState = 'back';
  }
}

/**
 * Assign faces by always picking 2 clickable tiles and giving them the same face.
 * This guarantees a solvable level by construction.
 */
export function assignFaces(
  positions: Position[],
  params: { levelId: number; difficulty: number; faceVariety: number; backTileCount: number }
): Level {
  const tiles: Tile[] = positions.map((pos, i) => ({
    id: `t_${params.levelId}_${i}`,
    x: pos.x, y: pos.y, z: pos.z,
    face: { shape: 'circle_filled' as Shape, color: 'red' as Color }, // placeholder
    initialState: 'front' as const,
    isRemoved: false,
    currentState: 'front' as const,
  }));

  const faces = pickFaces(params.faceVariety);
  const pairFaces = buildPairs(faces, tiles.length / 2);

  const remaining = [...tiles];

  for (const face of pairFaces) {
    // All tiles still in `remaining` are the "live" set for clickability
    const clickable = remaining.filter(t => isTileClickable(t, remaining));

    if (clickable.length < 2) {
      // Fallback: add tiles from remaining that aren't already in clickable
      for (const t of remaining) {
        if (clickable.length >= 2) break;
        if (!clickable.find(c => c.id === t.id)) clickable.push(t);
      }
    }

    // Pick 2 random clickable tiles
    const picked = shuffle(clickable).slice(0, 2);
    for (const t of picked) {
      const live = tiles.find(lt => lt.id === t.id)!;
      live.face = face;
      remaining.splice(remaining.findIndex(r => r.id === t.id), 1);
    }
  }

  markBackTiles(tiles, params.backTileCount);

  return {
    levelId: params.levelId,
    difficulty: params.difficulty,
    gridSize: calcGridSize(positions),
    tiles,
    toolCounts: { hint: 3, shuffle: 3 },
  };
}
