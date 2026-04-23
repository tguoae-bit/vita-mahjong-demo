const KEY = 'vita-mahjong';

interface SaveData {
  currentLevel: number;
  completedLevels: number[];
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as SaveData;
  } catch {}
  return { currentLevel: 1, completedLevels: [] };
}

function save(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function getCurrentLevel(): number {
  return load().currentLevel;
}

export function getCompletedLevels(): number[] {
  return load().completedLevels;
}

export function markLevelComplete(levelId: number): void {
  const data = load();
  if (!data.completedLevels.includes(levelId)) {
    data.completedLevels.push(levelId);
  }
  data.currentLevel = levelId < 20 ? levelId + 1 : 20;
  save(data);
}
