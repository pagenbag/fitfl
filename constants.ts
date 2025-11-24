import { BuildingData, GameConfig, TileType } from './types';
import { Briefcase, ShoppingCart, GraduationCap, Utensils, Home, Zap } from 'lucide-react';

export const CONFIG: GameConfig = {
  maxTimePerTurn: 40, // Minutes or generic units
  boardWidth: 20,
  boardHeight: 12,
};

// Simple map generator helper
const generateMap = () => {
  const map: TileType[][] = Array(CONFIG.boardHeight).fill(null).map(() => Array(CONFIG.boardWidth).fill(TileType.EMPTY));
  
  // Create a road network
  // Main Horizontal Roads
  for (let x = 0; x < CONFIG.boardWidth; x++) {
    map[2][x] = TileType.ROAD;
    map[6][x] = TileType.ROAD;
    map[10][x] = TileType.ROAD;
  }
  // Main Vertical Roads
  for (let y = 0; y < CONFIG.boardHeight; y++) {
    map[y][3] = TileType.ROAD;
    map[y][10] = TileType.ROAD;
    map[y][16] = TileType.ROAD;
  }

  return map;
};

export const INITIAL_MAP = generateMap();

// Building Definitions (The "JSON" file content)
export const BUILDINGS: BuildingData[] = [
  {
    id: 'home',
    name: 'Cheap Apartments',
    color: 'bg-orange-600',
    icon: 'Home',
    topLeft: { x: 0, y: 0 },
    size: { width: 3, height: 2 },
    entrance: { x: 1, y: 1 }, // Actually places them on road next to it or logic handles it
    actions: [
      { id: 'sleep', label: 'Sleep', timeCost: 8, energyCost: -50, description: 'Recover energy.' },
      { id: 'relax', label: 'Watch TV', timeCost: 2, happiness: 5, description: 'Relax for a bit.' },
    ]
  },
  {
    id: 'burger-shack',
    name: 'Burger Shack',
    color: 'bg-red-500',
    icon: 'Utensils',
    topLeft: { x: 5, y: 0 },
    size: { width: 4, height: 2 },
    entrance: { x: 6, y: 1 },
    actions: [
      { id: 'eat-cheap', label: 'Eat Value Meal', timeCost: 1, moneyCost: 5, energyCost: -10, description: 'Greasy but fills you up.' },
      { id: 'work-shift', label: 'Flip Burgers', timeCost: 4, moneyGain: 25, energyCost: 15, description: 'Minimum wage work.' },
    ]
  },
  {
    id: 'university',
    name: 'City University',
    color: 'bg-blue-600',
    icon: 'GraduationCap',
    topLeft: { x: 12, y: 0 },
    size: { width: 4, height: 2 },
    entrance: { x: 13, y: 1 },
    actions: [
      { id: 'study', label: 'Attend Class', timeCost: 4, moneyCost: 50, education: 5, description: 'Gain knowledge for better jobs.' },
    ]
  },
  {
    id: 'market',
    name: 'Super Mart',
    color: 'bg-green-600',
    icon: 'ShoppingCart',
    topLeft: { x: 4, y: 7 },
    size: { width: 3, height: 3 },
    entrance: { x: 5, y: 9 },
    actions: [
      { id: 'groceries', label: 'Buy Groceries', timeCost: 2, moneyCost: 40, description: 'Stock up the fridge.' },
    ]
  },
  {
    id: 'tech-corp',
    name: 'Monolith Corp',
    color: 'bg-indigo-700',
    icon: 'Briefcase',
    topLeft: { x: 12, y: 7 },
    size: { width: 4, height: 3 },
    entrance: { x: 14, y: 9 },
    actions: [
      { id: 'intern', label: 'Unpaid Intern', timeCost: 4, energyCost: 10, education: 1, description: 'Get foot in the door.' },
      { id: 'dev-job', label: 'Junior Dev', timeCost: 8, moneyGain: 150, energyCost: 30, description: 'Requires Education Lvl 20' },
    ]
  },
  {
    id: 'power-plant',
    name: 'Power Plant',
    color: 'bg-yellow-600',
    icon: 'Zap',
    topLeft: { x: 0, y: 7 },
    size: { width: 3, height: 3 },
    entrance: { x: 1, y: 9 },
    actions: [
      { id: 'repair', label: 'Maintenance Job', timeCost: 6, moneyGain: 80, energyCost: 40, description: 'Hard labor.' },
    ]
  }
];

export const INITIAL_PLAYERS = [
  {
    id: 1,
    name: "Player 1",
    color: "bg-cyan-400",
    position: { x: 1, y: 2 }, // Start on road near home
    stats: {
      time: CONFIG.maxTimePerTurn,
      money: 100,
      energy: 100,
      happiness: 50,
      education: 0,
      careerLevel: 0
    }
  },
  {
    id: 2,
    name: "Player 2",
    color: "bg-fuchsia-400",
    position: { x: 1, y: 2 },
    stats: {
      time: CONFIG.maxTimePerTurn,
      money: 100,
      energy: 100,
      happiness: 50,
      education: 0,
      careerLevel: 0
    }
  }
];
