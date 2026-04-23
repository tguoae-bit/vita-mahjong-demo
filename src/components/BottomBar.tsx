import './BottomBar.css';

interface Props {
  hintCount: number;
  onHint: () => void;
  shuffleCount: number;
  onShuffle: () => void;
}

export function BottomBar({ hintCount, onHint, shuffleCount, onShuffle }: Props) {
  const hintDisabled = hintCount <= 0;
  const shuffleDisabled = shuffleCount <= 0;
  return (
    <div className="bottom-bar">
      <button
        className={`tool-btn${hintDisabled ? ' tool-btn-disabled' : ''}`}
        onClick={hintDisabled ? undefined : onHint}
        disabled={hintDisabled}
      >
        💡 提示 × {hintCount}
      </button>
      <button
        className={`tool-btn${shuffleDisabled ? ' tool-btn-disabled' : ''}`}
        onClick={shuffleDisabled ? undefined : onShuffle}
        disabled={shuffleDisabled}
      >
        🔀 洗牌 × {shuffleCount}
      </button>
    </div>
  );
}
