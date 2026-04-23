import { useMemo, useRef, useState, useLayoutEffect } from 'react';
import type { Tile as TileType } from '../game/types';
import { isTileClickable } from '../game/rules';
import { Tile } from './Tile';
import './Board.css';

const TILE_W = 44;
const TILE_H = 58;
const LAYER_OFFSET_X = 4;
const LAYER_OFFSET_Y = 4;
const BOARD_PADDING = 8;

function calcBounds(tiles: TileType[]): { w: number; h: number; padLeft: number } {
  if (tiles.length === 0) return { w: TILE_W, h: TILE_H, padLeft: 0 };
  const maxZ = Math.max(...tiles.map(t => t.z));
  const maxX = Math.max(...tiles.map(t => t.x));
  const maxY = Math.max(...tiles.map(t => t.y));
  // Higher-z tiles shift left by z*LAYER_OFFSET_X, so we need left padding to avoid overflow
  const padLeft = maxZ * LAYER_OFFSET_X;
  const w = (maxX + 1) * TILE_W + padLeft;
  const h = (maxY + 1) * TILE_H + maxZ * LAYER_OFFSET_Y;
  return { w, h, padLeft };
}

interface Props {
  tiles: TileType[];
  selectedTileId: string | null;
  flippedBackTileId: string | null;
  hintTileIds: Set<string>;
  onTileClick: (id: string) => void;
}

export function Board({ tiles, selectedTileId, flippedBackTileId, hintTileIds, onTileClick }: Props) {
  const visible = tiles.filter(t => !t.isRemoved);

  const clickableSet = useMemo(() => {
    const set = new Set<string>();
    for (const t of visible) {
      if (isTileClickable(t, tiles)) set.add(t.id);
    }
    return set;
  }, [visible, tiles]);

  const areaRef = useRef<HTMLDivElement>(null);
  const [areaSize, setAreaSize] = useState({ w: 375, h: 670 });

  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    if (width > 0) setAreaSize({ w: width, h: height });
    const obs = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setAreaSize({ w: width, h: height });
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const { w, h, padLeft } = calcBounds(tiles);
  const scale = Math.min(1, (areaSize.w - BOARD_PADDING * 2) / w, (areaSize.h - BOARD_PADDING * 2) / h);

  return (
    <div className="board-area" ref={areaRef}>
      <div className="tile-stack" style={{ width: w, height: h, zoom: scale, paddingLeft: padLeft }}>
        {visible.map(tile => (
          <Tile
            key={tile.id}
            tile={tile}
            isClickable={clickableSet.has(tile.id)}
            isSelected={tile.id === selectedTileId || tile.id === flippedBackTileId}
            isHinted={hintTileIds.has(tile.id)}
            onClick={onTileClick}
          />
        ))}
      </div>
    </div>
  );
}
