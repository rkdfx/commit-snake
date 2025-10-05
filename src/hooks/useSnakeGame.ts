import { useState, useEffect, useCallback, useRef } from 'react';
import type { Position, Direction, GameState, ContributionDay } from '../types';
import { GRID_WIDTH, GRID_HEIGHT } from '../types';

const INITIAL_SNAKE: Position[] = [{ x: 5, y: 3 }];
const INITIAL_DIRECTION: Direction = 'RIGHT';
const GAME_SPEED = 150; // milliseconds

interface UseSnakeGameProps {
  contributions: ContributionDay[];
}

export function useSnakeGame({ contributions }: UseSnakeGameProps) {
  // Generate random bomb positions
  const generateBombs = useCallback((): Position[] => {
    const bombs: Position[] = [];
    const numBombs = Math.floor(Math.random() * 5) + 3; // 3-7 bombs

    for (let i = 0; i < numBombs; i++) {
      const x = Math.floor(Math.random() * GRID_WIDTH);
      const y = Math.floor(Math.random() * GRID_HEIGHT);

      // Make sure bomb doesn't spawn on initial snake position
      if (!(x === INITIAL_SNAKE[0].x && y === INITIAL_SNAKE[0].y)) {
        bombs.push({ x, y });
      }
    }
    return bombs;
  }, []);

  const [gameState, setGameState] = useState<GameState>({
    snake: INITIAL_SNAKE,
    eatenContributions: new Set<string>(),
    bombs: generateBombs(),
    contributionsEatenCount: 0,
    direction: INITIAL_DIRECTION,
    score: 0,
    gameOver: false,
    paused: false,
  });

  const directionRef = useRef<Direction>(INITIAL_DIRECTION);
  const gameLoopRef = useRef<number | undefined>(undefined);

  // Helper to create position key
  const positionKey = (x: number, y: number): string => `${x},${y}`;

  // Get contribution at position
  const getContributionAt = useCallback((x: number, y: number): ContributionDay | undefined => {
    return contributions.find((c) => c.x === x && c.y === y);
  }, [contributions]);

  // Calculate points based on contribution level
  const getPointsForLevel = (level: number): number => {
    switch (level) {
      case 1: return 5;
      case 2: return 10;
      case 3: return 15;
      case 4: return 20;
      default: return 0;
    }
  };

  // Toggle pause
  const togglePause = useCallback(() => {
    setGameState((prev) => ({ ...prev, paused: !prev.paused }));
  }, []);

  // Change direction
  const changeDirection = useCallback((newDirection: Direction) => {
    setGameState((prev) => {
      const currentDirection = directionRef.current;

      // Prevent reversing direction
      if (
        (currentDirection === 'UP' && newDirection === 'DOWN') ||
        (currentDirection === 'DOWN' && newDirection === 'UP') ||
        (currentDirection === 'LEFT' && newDirection === 'RIGHT') ||
        (currentDirection === 'RIGHT' && newDirection === 'LEFT')
      ) {
        return prev;
      }

      directionRef.current = newDirection;
      return { ...prev, direction: newDirection };
    });
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameState.gameOver) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          changeDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          changeDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          changeDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          changeDirection('RIGHT');
          break;
        case ' ':
          e.preventDefault();
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [changeDirection, gameState.gameOver, togglePause]);

  // Game loop
  useEffect(() => {
    if (gameState.gameOver || gameState.paused || contributions.length === 0) {
      return;
    }

    const moveSnake = () => {
      setGameState((prev) => {
        const head = prev.snake[0];
        const direction = directionRef.current;

        // Calculate new head position
        let newHead: Position;
        switch (direction) {
          case 'UP':
            newHead = { x: head.x, y: head.y - 1 };
            break;
          case 'DOWN':
            newHead = { x: head.x, y: head.y + 1 };
            break;
          case 'LEFT':
            newHead = { x: head.x - 1, y: head.y };
            break;
          case 'RIGHT':
            newHead = { x: head.x + 1, y: head.y };
            break;
        }

        // Check wall collision
        if (newHead.x < 0 || newHead.x >= GRID_WIDTH || newHead.y < 0 || newHead.y >= GRID_HEIGHT) {
          return { ...prev, gameOver: true };
        }

        // Check self collision
        if (prev.snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          return { ...prev, gameOver: true };
        }

        // Check bomb collision
        if (prev.bombs.some((bomb) => bomb.x === newHead.x && bomb.y === newHead.y)) {
          return { ...prev, gameOver: true };
        }

        // Check if landed on a contribution square
        const contribution = getContributionAt(newHead.x, newHead.y);
        const posKey = positionKey(newHead.x, newHead.y);
        const isEdible = contribution && contribution.level > 0 && !prev.eatenContributions.has(posKey);

        let newSnake: Position[];
        let newScore = prev.score;
        let newEaten = prev.eatenContributions;
        let newContributionsEatenCount = prev.contributionsEatenCount;

        if (isEdible && contribution) {
          // Eat the contribution
          newScore += getPointsForLevel(contribution.level);
          newEaten = new Set(prev.eatenContributions);
          newEaten.add(posKey);
          newContributionsEatenCount += 1;

          // Grow snake only every 5 contributions
          if (newContributionsEatenCount % 5 === 0) {
            newSnake = [newHead, ...prev.snake]; // Grow
          } else {
            newSnake = [newHead, ...prev.snake.slice(0, -1)]; // Move without growing
          }
        } else {
          // Just move snake
          newSnake = [newHead, ...prev.snake.slice(0, -1)];
        }

        return {
          ...prev,
          snake: newSnake,
          eatenContributions: newEaten,
          contributionsEatenCount: newContributionsEatenCount,
          score: newScore,
        };
      });
    };

    gameLoopRef.current = window.setInterval(moveSnake, GAME_SPEED);

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameState.gameOver, gameState.paused, contributions, getContributionAt, getPointsForLevel, positionKey]);

  const resetGame = useCallback(() => {
    directionRef.current = INITIAL_DIRECTION;
    setGameState({
      snake: INITIAL_SNAKE,
      eatenContributions: new Set<string>(),
      bombs: generateBombs(),
      contributionsEatenCount: 0,
      direction: INITIAL_DIRECTION,
      score: 0,
      gameOver: false,
      paused: false,
    });
  }, [generateBombs]);

  return {
    ...gameState,
    resetGame,
    togglePause,
  };
}
