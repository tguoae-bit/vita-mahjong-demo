import './TopBar.css';

interface Props {
  levelId: number;
  matches: number;
  totalPairs: number;
  onRestart: () => void;
}

export function TopBar({ levelId, matches, totalPairs, onRestart }: Props) {
  return (
    <div className="top-bar">
      <span className="top-bar-level">关卡 {levelId}</span>
      <span className="top-bar-matches">已匹配 {matches} / {totalPairs}</span>
      <button className="top-bar-restart" onClick={onRestart}>重玩</button>
    </div>
  );
}
