import type { Tile, TileFace } from './types';

export function isTileClickable(tile: Tile, allTiles: Tile[]): boolean {
  if (tile.isRemoved) return false;

  const hasTileAbove = allTiles.some(
    t => !t.isRemoved && t.x === tile.x && t.y === tile.y && t.z > tile.z
  );
  if (hasTileAbove) return false;

  const hasLeftNeighbor = allTiles.some(
    t => !t.isRemoved && t.x === tile.x - 1 && t.y === tile.y && t.z === tile.z
  );
  const hasRightNeighbor = allTiles.some(
    t => !t.isRemoved && t.x === tile.x + 1 && t.y === tile.y && t.z === tile.z
  );
  return !hasLeftNeighbor || !hasRightNeighbor;
}

export function isMatch(t1: Tile, t2: Tile): boolean {
  return t1.face.shape === t2.face.shape && t1.face.color === t2.face.color;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function tryGreedySolve(tiles: Tile[]): boolean {
  const state = tiles.map(t => ({ ...t, currentState: 'front' as const, isRemoved: false }));
  while (true) {
    const remaining = state.filter(t => !t.isRemoved);
    if (remaining.length === 0) return true;
    const clickable = shuffle(remaining.filter(t => isTileClickable(t, state)));
    let matched = false;
    outer: for (let i = 0; i < clickable.length; i++) {
      for (let j = i + 1; j < clickable.length; j++) {
        if (isMatch(clickable[i], clickable[j])) {
          state.find(t => t.id === clickable[i].id)!.isRemoved = true;
          state.find(t => t.id === clickable[j].id)!.isRemoved = true;
          matched = true;
          break outer;
        }
      }
    }
    if (!matched) return false;
  }
}

/**
 * Reassigns faces of all remaining (non-removed) tiles randomly, keeping pairs intact.
 * Retries until the resulting arrangement passes the solvability check.
 * Returns new tile array or null if no valid shuffle found after maxAttempts.
 */
export function shuffleTiles(tiles: Tile[], maxAttempts = 20): Tile[] | null {
  const active = tiles.filter(t => !t.isRemoved);
  const faces: TileFace[] = shuffle(active.map(t => t.face));

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const shuffledFaces = shuffle(faces);
    const candidate = tiles.map(t => {
      if (t.isRemoved) return t;
      const idx = active.findIndex(a => a.id === t.id);
      return { ...t, face: shuffledFaces[idx], currentState: t.initialState };
    });

    // Require 80% of greedy attempts to succeed
    const CHECKS = 50;
    let successes = 0;
    for (let i = 0; i < CHECKS; i++) {
      if (tryGreedySolve(candidate)) successes++;
    }
    if (successes / CHECKS >= 0.8) return candidate;
  }
  return null;
}

export function findHintPair(tiles: Tile[]): [Tile, Tile] | null {
  // First try to find a pair among front-facing clickable tiles
  const frontClickable = tiles.filter(
    t => !t.isRemoved && isTileClickable(t, tiles) && t.currentState === 'front'
  );
  for (let i = 0; i < frontClickable.length; i++) {
    for (let j = i + 1; j < frontClickable.length; j++) {
      if (isMatch(frontClickable[i], frontClickable[j])) return [frontClickable[i], frontClickable[j]];
    }
  }
  // Fall back to any clickable tiles (including back-facing), keeping back tiles face-down in hint
  const allClickable = tiles.filter(
    t => !t.isRemoved && isTileClickable(t, tiles)
  );
  for (let i = 0; i < allClickable.length; i++) {
    for (let j = i + 1; j < allClickable.length; j++) {
      if (isMatch(allClickable[i], allClickable[j])) return [allClickable[i], allClickable[j]];
    }
  }
  return null;
}
