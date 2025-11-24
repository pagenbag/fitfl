export enum TileType {
  EMPTY = 'EMPTY',
  ROAD = 'ROAD',
  BUILDING = 'BUILDING',
}

export interface Position {
  x: number;
  y: number;
}

export interface BuildingAction {
  id: string;
  label: string;
  timeCost: number;
  moneyCost?: number;
  moneyGain?: number;
  energyCost?: number;
  happiness?: number;
  education?: number;
  description: string;
}

export interface BuildingData {
  id: string;
  name: string;
  color: string;
  icon: string;
  actions: BuildingAction[];
  entrance: Position; // Where the player actually stands to interact
  size: { width: number; height: number };
  topLeft: Position;
}

export interface Player {
  id: number;
  name: string;
  color: string;
  position: Position;
  stats: {
    time: number;
    money: number;
    energy: number;
    happiness: number;
    education: number;
    careerLevel: number;
  };
}

export interface GameConfig {
  maxTimePerTurn: number;
  boardWidth: number;
  boardHeight: number;
}

export interface PathNode {
  x: number;
  y: number;
  f: number;
  g: number;
  h: number;
  parent: PathNode | null;
}

export interface Notification {
  id: number;
  message: string;
  type: 'info' | 'success' | 'error';
}