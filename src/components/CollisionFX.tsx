import { useEffect, useRef, useMemo } from 'react';
import type { Tile } from '../game/types';
import './CollisionFX.css';

const TILE_W = 44;
const TILE_H = 58;
const LAYER_OFFSET_X = 4;
const LAYER_OFFSET_Y = 4;
const BOARD_TOP = 60;
const BOARD_H = 670;
const PHONE_W = 375;
const BOARD_PADDING = 8;

const COLOR_MAP: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  green: '#27ae60',
  yellow: '#f1c40f',
  purple: '#9b59b6',
  orange: '#e67e22',
};

// Use all tiles (same as Board.tsx calcBounds) for a stable, zoom-aware position
function calcLayout(allTiles: Tile[]): { left: number; top: number; scale: number; padLeft: number } {
  if (allTiles.length === 0) return { left: 0, top: BOARD_TOP, scale: 1, padLeft: 0 };
  const maxZ = Math.max(...allTiles.map(t => t.z));
  const maxX = Math.max(...allTiles.map(t => t.x));
  const maxY = Math.max(...allTiles.map(t => t.y));
  const padLeft = maxZ * LAYER_OFFSET_X;
  const stackW = (maxX + 1) * TILE_W + padLeft;
  const stackH = (maxY + 1) * TILE_H + maxZ * LAYER_OFFSET_Y;
  const scale = Math.min(1, (PHONE_W - BOARD_PADDING * 2) / stackW, (BOARD_H - BOARD_PADDING * 2) / stackH);
  return {
    left: (PHONE_W - stackW * scale) / 2,
    top: BOARD_TOP + (BOARD_H - stackH * scale) / 2,
    scale,
    padLeft,
  };
}

function getTileTopLeft(tile: Tile, allTiles: Tile[]): { x: number; y: number } {
  const { left, top, scale, padLeft } = calcLayout(allTiles);
  return {
    x: left + (padLeft + tile.x * TILE_W - tile.z * LAYER_OFFSET_X) * scale,
    y: top + (tile.y * TILE_H - tile.z * LAYER_OFFSET_Y) * scale,
  };
}

const CENTER_X = PHONE_W / 2;
const CENTER_Y = BOARD_TOP + BOARD_H / 2;

interface Props {
  tile1: Tile;
  tile2: Tile;
  allTiles: Tile[];
  onComplete: () => void;
}

export function CollisionFX({ tile1, tile2, allTiles, onComplete }: Props) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const t = window.setTimeout(() => onCompleteRef.current(), 620);
    return () => clearTimeout(t);
  }, []);

  const { scale } = calcLayout(allTiles);
  const tileW = TILE_W * scale;
  const tileH = TILE_H * scale;

  const pos1 = getTileTopLeft(tile1, allTiles);
  const pos2 = getTileTopLeft(tile2, allTiles);

  const tx1 = CENTER_X - pos1.x - tileW / 2;
  const ty1 = CENTER_Y - pos1.y - tileH / 2;
  const tx2 = CENTER_X - pos2.x - tileW / 2;
  const ty2 = CENTER_Y - pos2.y - tileH / 2;

  const colors = [
    COLOR_MAP[tile1.face.color] ?? '#fff',
    COLOR_MAP[tile2.face.color] ?? '#fff',
  ];

  // 12 particles in fixed angles, stable (no Math.random to avoid re-render flicker)
  const particles = useMemo(() => {
    const distances = [90, 70, 110, 80, 100, 75, 95, 85, 115, 65, 105, 80];
    return Array.from({ length: 12 }, (_, i) => ({
      angle: i * 30,
      distance: distances[i],
      color: colors[i % 2],
    }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="collision-fx">
      {/* Ghost tiles fly to center */}
      <div
        className="cfx-tile"
        style={{
          left: pos1.x,
          top: pos1.y,
          width: tileW,
          height: tileH,
          '--tx': `${tx1}px`,
          '--ty': `${ty1}px`,
        } as React.CSSProperties}
      />
      <div
        className="cfx-tile"
        style={{
          left: pos2.x,
          top: pos2.y,
          width: tileW,
          height: tileH,
          '--tx': `${tx2}px`,
          '--ty': `${ty2}px`,
        } as React.CSSProperties}
      />
      {/* Particles burst outward */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="cfx-particle"
          style={{
            left: CENTER_X,
            top: CENTER_Y,
            background: p.color,
            '--angle': `${p.angle}deg`,
            '--distance': `${p.distance}px`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
