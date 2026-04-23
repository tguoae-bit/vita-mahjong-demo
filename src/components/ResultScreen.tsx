import './ResultScreen.css';

interface Props {
  levelId: number;
  onNext: () => void;
}

export function ResultScreen({ levelId, onNext }: Props) {
  const isLast = levelId >= 20;

  return (
    <div className="result-screen">
      <div className="result-emoji">🎉</div>
      {isLast ? (
        <>
          <div className="result-title">恭喜完成所有通关！</div>
          <div className="result-sub">你已通关全部 20 关</div>
        </>
      ) : (
        <>
          <div className="result-title">恭喜通关！</div>
          <div className="result-sub">关卡 {levelId} 完成</div>
          <button className="result-btn" onClick={onNext}>
            下一关
          </button>
        </>
      )}
    </div>
  );
}
