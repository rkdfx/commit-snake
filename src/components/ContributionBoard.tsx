import type { ContributionDay, Position } from '../types';
import './ContributionBoard.css';

interface ContributionBoardProps {
  contributions: ContributionDay[];
  snake: Position[];
  eatenContributions: Set<string>;
  bombs: Position[];
}

export function ContributionBoard({ contributions, snake, eatenContributions, bombs }: ContributionBoardProps) {
  const positionKey = (x: number, y: number): string => `${x},${y}`;

  const isSnakeCell = (x: number, y: number): boolean => {
    return snake.some((segment) => segment.x === x && segment.y === y);
  };

  const isSnakeHead = (x: number, y: number): boolean => {
    return snake.length > 0 && snake[0].x === x && snake[0].y === y;
  };

  const isBomb = (x: number, y: number): boolean => {
    return bombs.some((bomb) => bomb.x === x && bomb.y === y);
  };

  const isEaten = (x: number, y: number): boolean => {
    return eatenContributions.has(positionKey(x, y));
  };

  const getContribution = (x: number, y: number): ContributionDay | undefined => {
    return contributions.find((c) => c.x === x && c.y === y);
  };

  const getCellClass = (x: number, y: number): string => {
    if (isSnakeHead(x, y)) return 'cell snake-head';
    if (isSnakeCell(x, y)) return 'cell snake-body';
    if (isBomb(x, y)) return 'cell bomb';

    // If eaten, show as empty
    if (isEaten(x, y)) return 'cell contribution-level-0';

    const contribution = getContribution(x, y);
    if (contribution) {
      return `cell contribution-level-${contribution.level}`;
    }

    return 'cell contribution-level-0';
  };

  // Create grid (7 rows x 53 columns)
  const rows = [];
  for (let y = 0; y < 7; y++) {
    const cells = [];
    for (let x = 0; x < 53; x++) {
      cells.push(
        <div
          key={`${x}-${y}`}
          className={getCellClass(x, y)}
          data-x={x}
          data-y={y}
        />
      );
    }
    rows.push(
      <div key={y} className="board-row">
        {cells}
      </div>
    );
  }

  return (
    <div className="contribution-board">
      <div className="board-grid">{rows}</div>
    </div>
  );
}
