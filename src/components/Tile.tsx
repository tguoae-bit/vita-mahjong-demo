import type { Tile as TileType } from '../game/types';
import './Tile.css';

const TILE_W = 44;
const TILE_H = 58;
const LAYER_OFFSET_X = 4;
const LAYER_OFFSET_Y = 4;

const COLOR_MAP: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  green: '#27ae60',
  yellow: '#f1c40f',
  purple: '#9b59b6',
  orange: '#e67e22',
};

interface Props {
  tile: TileType;
  isClickable: boolean;
  isSelected: boolean;
  isHinted: boolean;
  onClick: (id: string) => void;
}

function ShapeIcon({ shape, color }: { shape: string; color: string }) {
  const c = COLOR_MAP[color] ?? color;
  if (shape === 'circle_filled') {
    return <div className="shape-icon" style={{ background: c, borderRadius: '50%' }} />;
  }
  if (shape === 'circle_empty') {
    return (
      <div
        className="shape-icon"
        style={{
          borderRadius: '50%',
          border: `3px solid ${c}`,
          background: 'transparent',
          boxSizing: 'border-box',
        }}
      />
    );
  }
  if (shape === 'square_filled') {
    return <div className="shape-icon" style={{ background: c, borderRadius: '2px' }} />;
  }
  if (shape === 'triangle_filled') {
    return (
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: '12px solid transparent',
          borderRight: '12px solid transparent',
          borderBottom: `20px solid ${c}`,
        }}
      />
    );
  }
  return null;
}

export function Tile({ tile, isClickable, isSelected, isHinted, onClick }: Props) {
  const style: React.CSSProperties = {
    left: `${tile.x * TILE_W - tile.z * LAYER_OFFSET_X}px`,
    top: `${tile.y * TILE_H - tile.z * LAYER_OFFSET_Y}px`,
    zIndex: tile.z * 1000 + tile.y * 10 + tile.x,
  };

  const isBack = tile.currentState === 'back';
  const isColliding = tile.currentState === 'colliding';

  const classes = [
    'tile',
    isBack ? 'tile-back' : '',
    isColliding ? 'tile-colliding' : '',
    isClickable && !isColliding ? 'clickable' : 'not-clickable',
    isSelected ? 'selected' : '',
    isHinted ? 'hinted' : '',
  ]
    .filter(Boolean)
    .join(' ');

  function handleClick() {
    if (isClickable && !isColliding) onClick(tile.id);
  }

  return (
    <div className={classes} style={style} onClick={handleClick}>
      {!isBack && !isColliding && <ShapeIcon shape={tile.face.shape} color={tile.face.color} />}
    </div>
  );
}
