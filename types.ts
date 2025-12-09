export enum GameStatus {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Player extends Position, Size {
  velocity: number;
  rotation: number;
}

export interface Obstacle extends Position, Size {
  id: number;
  type: 'scribble_top' | 'scribble_bottom' | 'eraser';
}

export interface Collectible extends Position, Size {
  id: number;
  collected: boolean;
}

export interface GameState {
  status: GameStatus;
  score: number;
  highScore: number;
  gameSpeed: number;
}