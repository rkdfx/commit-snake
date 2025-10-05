export interface ContributionDay {
  date: string;
  count: number;
  level: number;
  x: number;
  y: number;
}

export interface Position {
  x: number;
  y: number;
}

export interface GameState {
  snake: Position[];
  eatenContributions: Set<string>; // Track eaten positions as "x,y" strings
  bombs: Position[]; // Bomb positions
  contributionsEatenCount: number; // Track how many contributions eaten (for growth)
  direction: Direction;
  score: number;
  gameOver: boolean;
  paused: boolean;
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export const GRID_WIDTH = 53; // 52 weeks + 1
export const GRID_HEIGHT = 7; // 7 days
