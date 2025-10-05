import './GameStats.css';

interface GameStatsProps {
  score: number;
  gameOver: boolean;
  paused: boolean;
  username: string | null;
  onReset: () => void;
}

export function GameStats({ score, gameOver, paused, username, onReset }: GameStatsProps) {
  return (
    <div className="game-stats">
      <div className="stats-header">
        <h1 className="game-title">🐍 Commit Snake</h1>
        {username && <p className="current-user">Playing on @{username}'s contributions</p>}
      </div>

      <div className="stats-info">
        <div className="stat-item">
          <span className="stat-label">Score:</span>
          <span className="stat-value">{score}</span>
        </div>

        {gameOver && (
          <div className="game-message game-over">
            <span>Game Over!</span>
            <button onClick={onReset} className="reset-button">
              Play Again
            </button>
          </div>
        )}

        {paused && !gameOver && (
          <div className="game-message paused">
            <span>Paused</span>
          </div>
        )}
      </div>

      <div className="controls-info">
        <h3>Controls</h3>
        <div className="controls-grid">
          <div className="control-item">
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            <kbd>←</kbd>
            <kbd>→</kbd>
            <span>or</span>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd>
            <span>Move</span>
          </div>
          <div className="control-item">
            <kbd>Space</kbd>
            <span>Pause</span>
          </div>
        </div>
      </div>

      <div className="game-info">
        <p>🎯 Eat ALL the green contribution squares!</p>
        <p>🟢 Darker green = More points (5, 10, 15, or 20)</p>
        <p>💙 Snake grows every 5 contributions eaten</p>
        <p>💣 Avoid the red bombs - they're deadly!</p>
      </div>
    </div>
  );
}
