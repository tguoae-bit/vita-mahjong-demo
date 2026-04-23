import './HomeScreen.css';

interface Props {
  currentLevel: number;
  onStart: () => void;
  onStartFromFirst: () => void;
}

export function HomeScreen({ currentLevel, onStart, onStartFromFirst }: Props) {
  return (
    <div className="home-screen">
      <div className="home-logo">🀄</div>
      <div className="home-title">
        <div className="home-title-main">Vita 麻将</div>
        <div className="home-title-sub">迷你演示</div>
      </div>
      <button className="home-btn" onClick={onStart}>
        关卡 {currentLevel}
      </button>
      {currentLevel > 1 && (
        <button className="home-btn home-btn-secondary" onClick={onStartFromFirst}>
          从第一关开始
        </button>
      )}
    </div>
  );
}
