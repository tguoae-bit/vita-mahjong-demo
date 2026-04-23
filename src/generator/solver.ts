import type { Level, Tile } from '../game/types';
import { isTileClickable, isMatch } from '../game/rules';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function tryGreedy(tiles: Tile[]): boolean {
  const state = tiles.map(t => ({ ...t, currentState: 'front' as const }));

  while (true) {
    const remaining = state.filter(t => !t.isRemoved);
    if (remaining.length === 0) return true;

    const clickable = shuffle(remaining.filter(t => isTileClickable(t, state)));
    let matched = false;

    outer:
    for (let i = 0; i < clickable.length; i++) {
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
 * Randomized multi-attempt solvability check.
 * Requires at least `minRate` fraction of attempts to succeed so that
 * players rarely hit a deadlock through normal play.
 */
export function isSolvable(level: Level, attempts = 200, minRate = 0.80): boolean {
  const tiles = level.tiles.map(t => ({ ...t, isRemoved: false }));
  let successes = 0;
  const needed = Math.ceil(attempts * minRate);
  for (let i = 0; i < attempts; i++) {
    if (tryGreedy(tiles)) successes++;
    // early exit: already met threshold or impossible to reach it
    if (successes >= needed) return true;
    if (i + 1 - successes > attempts - needed) return false;
  }
  return false;
}
