export type Shape = 'circle_filled' | 'circle_empty' | 'square_filled' | 'triangle_filled';
export type Color = 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange';

export interface TileFace {
  shape: Shape;
  color: Color;
}

export interface Tile {
  id: string;
  x: number;
  y: number;
  z: number;
  face: TileFace;
  initialState: 'front' | 'back';
  isRemoved: boolean;
  currentState: 'front' | 'back' | 'flipping' | 'colliding';
}

export interface Level {
  levelId: number;
  difficulty: number;
  gridSize: [number, number];
  tiles: Tile[];
  toolCounts: { hint: number; shuffle: number };
}

export type ScreenName = 'home' | 'game' | 'result';

export interface GameState {
  screen: ScreenName;
  currentLevel: Level;
  selectedTileId: string | null;
  flippedBackTileId: string | null;
  flipTimerId: number | null;
  matches: number;
  remainingTools: { hint: number };
  collisionPair: [string, string] | null;
  inputLocked: boolean;
}
