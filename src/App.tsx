import { useState, useRef, useEffect } from 'react';
import type { Tile, Level, ScreenName } from './game/types';
import { isMatch, findHintPair, shuffleTiles } from './game/rules';
import { getCurrentLevel, markLevelComplete } from './game/storage';
import { PhoneFrame } from './components/PhoneFrame';
import { HomeScreen } from './components/HomeScreen';
import { ResultScreen } from './components/ResultScreen';
import { Board } from './components/Board';
import { TopBar } from './components/TopBar';
import { BottomBar } from './components/BottomBar';
import { CollisionFX } from './components/CollisionFX';
import './App.css';

const levelJsons = import.meta.glob('./levels/level_*.json', { eager: true }) as Record<
  string,
  { default: Record<string, unknown> }
>;

function loadLevel(id: number): Level {
  const key = `./levels/level_${String(id).padStart(2, '0')}.json`;
  const raw = levelJsons[key]?.default;
  if (!raw) throw new Error(`Level ${id} not found`);
  const rawLevel = raw as Omit<Level, 'tiles'> & { tiles: Omit<Tile, 'isRemoved' | 'currentState'>[] };
  return {
    ...rawLevel,
    tiles: rawLevel.tiles.map(t => ({
      ...t,
      isRemoved: false,
      currentState: t.initialState,
    })),
  };
}

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('home');
  const [currentLevelId, setCurrentLevelId] = useState<number>(() => getCurrentLevel());
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matches, setMatches] = useState(0);
  const [hintCount, setHintCount] = useState(3);
  const [shuffleCount, setShuffleCount] = useState(1);
  const [flippedBackTileId, setFlippedBackTileId] = useState<string | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const [collisionPair, setCollisionPair] = useState<[string, string] | null>(null);
  const [inputLocked, setInputLocked] = useState(false);
  const [hintIds, setHintIds] = useState<Set<string>>(new Set());
  const hintTimerRef = useRef<number | null>(null);

  // Check for level completion after tiles update
  useEffect(() => {
    if (screen === 'game' && tiles.length > 0 && tiles.every(t => t.isRemoved)) {
      markLevelComplete(currentLevelId);
      setScreen('result');
    }
  }, [tiles, screen, currentLevelId]);

  function clearFlipTimer() {
    if (flipTimerRef.current !== null) {
      clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
  }

  function startFlipTimer(tileId: string) {
    clearFlipTimer();
    flipTimerRef.current = window.setTimeout(() => {
      setTiles(prev => prev.map(t => t.id === tileId ? { ...t, currentState: 'back' } : t));
      setFlippedBackTileId(null);
      flipTimerRef.current = null;
    }, 3000);
  }

  function startGame(levelId: number) {
    clearFlipTimer();
    if (hintTimerRef.current !== null) {
      clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    const level = loadLevel(levelId);
    setTiles(level.tiles);
    setSelectedId(null);
    setMatches(0);
    setHintCount(level.toolCounts.hint);
    setShuffleCount(level.toolCounts.shuffle ?? 1);
    setCurrentLevelId(levelId);
    setFlippedBackTileId(null);
    setCollisionPair(null);
    setInputLocked(false);
    setHintIds(new Set());
    setScreen('game');
  }

  function triggerCollision(t1: Tile, t2: Tile) {
    setTiles(prev => prev.map(t =>
      t.id === t1.id || t.id === t2.id ? { ...t, currentState: 'colliding' } : t
    ));
    setCollisionPair([t1.id, t2.id]);
    setInputLocked(true);
    setSelectedId(null);
    setFlippedBackTileId(null);
  }

  function handleCollisionComplete() {
    setCollisionPair(null);
    setInputLocked(false);
    setMatches(m => m + 1);
    setTiles(prev => prev.map(t =>
      t.currentState === 'colliding' ? { ...t, isRemoved: true } : t
    ));
  }

  function handleTileClick(id: string) {
    if (inputLocked) return;

    const tile = tiles.find(t => t.id === id);
    if (!tile) return;

    // Clicking a back tile
    if (tile.currentState === 'back') {
      // If a back tile is already flipped and this one matches → flip to front 0.3s then eliminate
      if (flippedBackTileId !== null) {
        const flippedTile = tiles.find(t => t.id === flippedBackTileId)!;
        if (isMatch(flippedTile, tile)) {
          clearFlipTimer();
          setFlippedBackTileId(null);
          setSelectedId(null);
          setInputLocked(true);
          const flippedId = flippedBackTileId;
          const clickedId = id;
          // Show face-up for 300ms before collision
          setTiles(prev => prev.map(t => t.id === clickedId ? { ...t, currentState: 'front' } : t));
          window.setTimeout(() => {
            setTiles(prev => prev.map(t =>
              t.id === flippedId || t.id === clickedId ? { ...t, currentState: 'colliding' } : t
            ));
            setCollisionPair([flippedId, clickedId]);
          }, 300);
          return;
        }
      }
      // Flip this tile to front (flip back any previously flipped tile)
      const prevFlipped = flippedBackTileId;
      setTiles(prev => prev.map(t => {
        if (t.id === prevFlipped) return { ...t, currentState: 'back' };
        if (t.id === id) return { ...t, currentState: 'front' };
        return t;
      }));
      clearFlipTimer();
      setFlippedBackTileId(id);
      setSelectedId(null);
      startFlipTimer(id);
      return;
    }

    // Clicking a front tile
    const otherId = flippedBackTileId ?? selectedId;

    if (otherId === null) {
      setSelectedId(id);
      return;
    }

    // Clicking the same tile → deselect
    if (otherId === id) {
      if (flippedBackTileId === id) {
        clearFlipTimer();
        setTiles(prev => prev.map(t => t.id === id ? { ...t, currentState: 'back' } : t));
        setFlippedBackTileId(null);
      } else {
        setSelectedId(null);
      }
      return;
    }

    const t1 = tiles.find(t => t.id === otherId)!;
    const t2 = tile;

    if (isMatch(t1, t2)) {
      clearFlipTimer();
      triggerCollision(t1, t2);
    } else {
      // No match → clear selection, keep flipped back tile timer running
      setSelectedId(null);
    }
  }

  function handleHint() {
    if (hintCount <= 0 || inputLocked) return;
    const pair = findHintPair(tiles);
    if (!pair) return;
    setHintCount(h => h - 1);
    const ids = new Set([pair[0].id, pair[1].id]);
    setHintIds(ids);
    if (hintTimerRef.current !== null) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHintIds(new Set());
      hintTimerRef.current = null;
    }, 1500);
  }

  function handleShuffle() {
    if (shuffleCount <= 0 || inputLocked) return;
    clearFlipTimer();
    setSelectedId(null);
    setFlippedBackTileId(null);
    setHintIds(new Set());
    const result = shuffleTiles(tiles);
    if (result) {
      setShuffleCount(c => c - 1);
      setTiles(result);
    }
  }

  const totalPairs = tiles.length / 2;

  const collidingTiles = collisionPair
    ? [tiles.find(t => t.id === collisionPair[0])!, tiles.find(t => t.id === collisionPair[1])!]
    : null;

  return (
    <div className="app-root">
      <PhoneFrame>
        {screen === 'home' && (
          <HomeScreen currentLevel={currentLevelId} onStart={() => startGame(currentLevelId)} onStartFromFirst={() => startGame(1)} />
        )}

        {screen === 'game' && (
          <>
            <TopBar levelId={currentLevelId} matches={matches} totalPairs={totalPairs} onRestart={() => startGame(currentLevelId)} />
            <Board
              tiles={tiles}
              selectedTileId={selectedId}
              flippedBackTileId={flippedBackTileId}
              hintTileIds={hintIds}
              onTileClick={handleTileClick}
            />
            <BottomBar hintCount={hintCount} onHint={handleHint} shuffleCount={shuffleCount} onShuffle={handleShuffle} />
            {collidingTiles && (
              <CollisionFX
                key={collisionPair!.join('-')}
                tile1={collidingTiles[0]}
                tile2={collidingTiles[1]}
                allTiles={tiles}
                onComplete={handleCollisionComplete}
              />
            )}
          </>
        )}

        {screen === 'result' && (
          <ResultScreen
            levelId={currentLevelId}
            onNext={() => startGame(currentLevelId < 20 ? currentLevelId + 1 : 20)}
          />
        )}
      </PhoneFrame>
    </div>
  );
}
