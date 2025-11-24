import { CONFIG, INITIAL_MAP, BUILDINGS } from '../constants';
import { Position, PathNode, TileType } from '../types';

// Helper to check if a tile is walkable
const isWalkable = (x: number, y: number): boolean => {
  if (x < 0 || x >= CONFIG.boardWidth || y < 0 || y >= CONFIG.boardHeight) return false;
  
  // Roads are always walkable
  if (INITIAL_MAP[y][x] === TileType.ROAD) return true;
  
  // Building entrances are walkable (we treat them as road-adjacent targets)
  // In this simplified model, we will pathfind strictly on ROAD tiles. 
  // If the target is a building, we pathfind to its defined 'entrance' coordinate which MUST be on a road or accessible.
  // We check if the coordinate matches a building entrance.
  const isEntrance = BUILDINGS.some(b => b.entrance.x === x && b.entrance.y === y);
  
  return isEntrance;
};

const getNeighbors = (node: PathNode): Position[] => {
  const dirs = [
    { x: 0, y: -1 }, // Up
    { x: 0, y: 1 },  // Down
    { x: -1, y: 0 }, // Left
    { x: 1, y: 0 }   // Right
  ];

  return dirs
    .map(d => ({ x: node.x + d.x, y: node.y + d.y }))
    .filter(p => isWalkable(p.x, p.y));
};

const heuristic = (a: Position, b: Position): number => {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
};

export const findPath = (start: Position, end: Position): Position[] => {
  // If start or end is invalid (though end might be a building click, we should map building to entrance before calling this)
  if (!isWalkable(start.x, start.y) || !isWalkable(end.x, end.y)) {
    return [];
  }

  const openList: PathNode[] = [];
  const closedList: Set<string> = new Set();
  
  const startNode: PathNode = {
    x: start.x,
    y: start.y,
    f: 0,
    g: 0,
    h: 0,
    parent: null
  };

  openList.push(startNode);

  while (openList.length > 0) {
    // Sort by F cost (lowest first)
    openList.sort((a, b) => a.f - b.f);
    const currentNode = openList.shift()!;
    closedList.add(`${currentNode.x},${currentNode.y}`);

    // Found destination
    if (currentNode.x === end.x && currentNode.y === end.y) {
      const path: Position[] = [];
      let curr: PathNode | null = currentNode;
      while (curr) {
        path.push({ x: curr.x, y: curr.y });
        curr = curr.parent;
      }
      return path.reverse(); // Return from start to end
    }

    const neighbors = getNeighbors(currentNode);

    for (const neighborPos of neighbors) {
      if (closedList.has(`${neighborPos.x},${neighborPos.y}`)) continue;

      const gScore = currentNode.g + 1; // 1 cost per tile
      let neighborNode = openList.find(n => n.x === neighborPos.x && n.y === neighborPos.y);

      if (!neighborNode) {
        neighborNode = {
          x: neighborPos.x,
          y: neighborPos.y,
          f: 0,
          g: gScore,
          h: heuristic(neighborPos, end),
          parent: currentNode
        };
        neighborNode.f = neighborNode.g + neighborNode.h;
        openList.push(neighborNode);
      } else if (gScore < neighborNode.g) {
        neighborNode.g = gScore;
        neighborNode.f = neighborNode.g + neighborNode.h;
        neighborNode.parent = currentNode;
      }
    }
  }

  return []; // No path found
};