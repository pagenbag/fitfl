import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CONFIG, INITIAL_MAP, BUILDINGS, INITIAL_PLAYERS } from './constants';
import { Player, Position, TileType, BuildingData, BuildingAction, Notification } from './types';
import { findPath } from './services/pathfinding';
import StatsPanel from './components/StatsPanel';
import BuildingModal from './components/BuildingModal';
import * as Icons from 'lucide-react';
import { LucideIcon } from 'lucide-react';

const TILE_SIZE = 48; // px
const ANIMATION_DURATION = 300; // ms per tile move

function App() {
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [hoverPath, setHoverPath] = useState<{ path: Position[]; cost: number } | null>(null);
  const [activeBuilding, setActiveBuilding] = useState<BuildingData | null>(null);
  const [turnCount, setTurnCount] = useState(1);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isMoving, setIsMoving] = useState(false);

  const currentPlayer = players[currentPlayerIdx];
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Determine if a coordinate has a building on it, and return that building
  const getBuildingAt = useCallback((x: number, y: number): BuildingData | undefined => {
    return BUILDINGS.find(b => 
      x >= b.topLeft.x && 
      x < b.topLeft.x + b.size.width && 
      y >= b.topLeft.y && 
      y < b.topLeft.y + b.size.height
    );
  }, []);

  // Handle Mouse Hover for Pathfinding
  const handleTileHover = useCallback((x: number, y: number) => {
    if (activeBuilding || isMoving) return; // Modal open or moving, disable hover
    
    // Don't calculate path if hovering over same tile
    if (currentPlayer.position.x === x && currentPlayer.position.y === y) {
      setHoverPath(null);
      return;
    }

    // Determine target.
    // If hovering a building, path to its entrance.
    // If hovering a road, path to that road.
    let target = { x, y };
    const building = getBuildingAt(x, y);
    
    if (building) {
      target = building.entrance;
    } else if (INITIAL_MAP[y][x] !== TileType.ROAD) {
        // Hovering over void/wall
        setHoverPath(null);
        return;
    }

    // A* Calculation
    const path = findPath(currentPlayer.position, target);
    
    if (path.length > 1) {
      const cost = path.length - 1;
      setHoverPath({ path, cost });
    } else {
      setHoverPath(null);
    }
  }, [currentPlayer.position, activeBuilding, getBuildingAt, isMoving]);

  const movePlayerAlongPath = async (path: Position[]) => {
    setIsMoving(true);
    setHoverPath(null);

    // We start from index 1 because index 0 is current position
    for (let i = 1; i < path.length; i++) {
        const nextPos = path[i];
        
        // Update position and decrement time
        setPlayers(prev => {
            const nextPlayers = [...prev];
            const active = nextPlayers[currentPlayerIdx];
            
            nextPlayers[currentPlayerIdx] = {
                ...active,
                position: nextPos,
                stats: {
                    ...active.stats,
                    time: active.stats.time - 1
                }
            };
            return nextPlayers;
        });

        // Wait for animation to complete before next step
        await new Promise(resolve => setTimeout(resolve, ANIMATION_DURATION));
    }

    setIsMoving(false);

    // Check if we landed on a building interaction point
    const endPos = path[path.length - 1];
    
    // Check if we are at a building entrance
    const entranceBuilding = BUILDINGS.find(b => b.entrance.x === endPos.x && b.entrance.y === endPos.y);
    
    if (entranceBuilding) {
        setActiveBuilding(entranceBuilding);
    }
  };

  // Handle Click to Move
  const handleTileClick = (x: number, y: number) => {
    if (activeBuilding || isMoving) return;

    if (!hoverPath) return;

    if (hoverPath.cost > currentPlayer.stats.time) {
      addNotification("Not enough time!", "error");
      return;
    }

    movePlayerAlongPath(hoverPath.path);
  };

  const addNotification = (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message: msg, type }]);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const handleBuildingAction = (action: BuildingAction) => {
    const p = currentPlayer;
    
    if ((action.moneyCost && p.stats.money < action.moneyCost) || p.stats.time < action.timeCost) {
        addNotification("Cannot afford action!", "error");
        return;
    }

    const newStats = { ...p.stats };
    newStats.time -= action.timeCost;
    if (action.moneyCost) newStats.money -= action.moneyCost;
    if (action.moneyGain) newStats.money += action.moneyGain;
    if (action.energyCost) newStats.energy -= action.energyCost;
    // Cap Energy at 100
    if (newStats.energy > 100) newStats.energy = 100;
    
    if (action.happiness) newStats.happiness += action.happiness;
    if (action.education) newStats.education += action.education;

    const updatedPlayers = [...players];
    updatedPlayers[currentPlayerIdx] = { ...p, stats: newStats };
    setPlayers(updatedPlayers);

    addNotification(`${action.label} complete!`, "success");
    
    if (newStats.time <= 0) {
        setActiveBuilding(null);
        addNotification("Time's up for this turn!", "info");
    }
  };

  const nextTurn = () => {
    if (isMoving) return;
    
    let nextIdx = currentPlayerIdx + 1;
    let newTurnCount = turnCount;

    if (nextIdx >= players.length) {
      nextIdx = 0;
      newTurnCount++;
    }

    const updatedPlayers = [...players];
    updatedPlayers[nextIdx].stats.time = CONFIG.maxTimePerTurn;

    setPlayers(updatedPlayers);
    setCurrentPlayerIdx(nextIdx);
    setTurnCount(newTurnCount);
    setActiveBuilding(null);
    setHoverPath(null);
    addNotification(`${updatedPlayers[nextIdx].name}'s Turn`, "info");
  };

  // Render Grid
  const renderGrid = () => {
    const gridElements = [];
    
    for (let y = 0; y < CONFIG.boardHeight; y++) {
      for (let x = 0; x < CONFIG.boardWidth; x++) {
        const tileType = INITIAL_MAP[y][x];
        const isRoad = tileType === TileType.ROAD;
        
        const inPath = hoverPath?.path.some(p => p.x === x && p.y === y);
        const isTarget = hoverPath?.path[hoverPath.path.length - 1].x === x && hoverPath?.path[hoverPath.path.length - 1].y === y;

        let bgClass = "bg-slate-900"; 
        if (isRoad) bgClass = "bg-slate-700 border border-slate-800"; 
        
        gridElements.push(
          <div
            key={`tile-${x}-${y}`}
            className={`absolute ${bgClass} flex items-center justify-center cursor-pointer transition-colors duration-150`}
            style={{
              left: x * TILE_SIZE,
              top: y * TILE_SIZE,
              width: TILE_SIZE,
              height: TILE_SIZE,
            }}
            onMouseEnter={() => handleTileHover(x, y)}
            onClick={() => handleTileClick(x, y)}
          >
            {isRoad && (
                <div className="w-2 h-2 rounded-full bg-slate-600/30"></div>
            )}
            
            {/* Path Dots */}
            {inPath && isRoad && (
              <div className={`w-3 h-3 rounded-full ${isTarget ? 'bg-yellow-400 animate-ping' : 'bg-yellow-500/50'}`}></div>
            )}
          </div>
        );
      }
    }

    return gridElements;
  };

  const renderBuildings = () => {
      return BUILDINGS.map(b => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const Icon = (Icons as any)[b.icon] as LucideIcon;
          
          const isHoveredTarget = hoverPath && 
            getBuildingAt(hoverPath.path[hoverPath.path.length-1].x, hoverPath.path[hoverPath.path.length-1].y)?.id === b.id;

          return (
            <div
                key={b.id}
                className={`absolute ${b.color} rounded-lg shadow-lg flex flex-col items-center justify-center text-white border-b-4 border-black/20 hover:brightness-110 transition-all cursor-pointer z-10`}
                style={{
                    left: b.topLeft.x * TILE_SIZE + 4, 
                    top: b.topLeft.y * TILE_SIZE + 4,
                    width: b.size.width * TILE_SIZE - 8,
                    height: b.size.height * TILE_SIZE - 8,
                }}
                onMouseEnter={() => handleTileHover(b.topLeft.x, b.topLeft.y)}
                onClick={() => handleTileClick(b.topLeft.x, b.topLeft.y)}
            >
                {Icon && <Icon size={32} className="mb-1" />}
                <span className="text-xs font-bold text-center px-1 leading-tight">{b.name}</span>
                {isHoveredTarget && (
                    <div className="absolute -top-3 -right-3 bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded-full shadow-sm z-20 animate-bounce">
                        Target
                    </div>
                )}
            </div>
          )
      })
  }

  const renderPlayers = () => {
    return players.map((p, idx) => (
      <div
        key={p.id}
        className={`absolute flex items-center justify-center transition-all ease-linear z-20 pointer-events-none`}
        style={{
          left: p.position.x * TILE_SIZE,
          top: p.position.y * TILE_SIZE,
          width: TILE_SIZE,
          height: TILE_SIZE,
          transitionDuration: `${ANIMATION_DURATION}ms`,
          // Offset slightly if multiple players on same tile
          transform: players.filter((other, i) => i < idx && other.position.x === p.position.x && other.position.y === p.position.y).length > 0 
            ? 'translate(5px, -5px)' 
            : 'translate(0, 0)'
        }}
      >
        <div className={`w-8 h-8 rounded-full border-2 border-white shadow-lg ${p.color} flex items-center justify-center relative`}>
            <span className="text-[10px] font-bold text-slate-900">{p.name.charAt(p.name.length-1)}</span>
            {idx === currentPlayerIdx && isMoving && (
                <div className="absolute inset-0 rounded-full border-2 border-yellow-400 animate-ping opacity-50"></div>
            )}
        </div>
      </div>
    ));
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      
      {/* Notifications - Fixed Overlay */}
      <div className="fixed top-6 right-6 z-[60] flex flex-col gap-2 pointer-events-none">
        {notifications.map(n => (
            <div 
                key={n.id} 
                className={`
                    pointer-events-auto px-4 py-3 rounded-lg shadow-xl border-l-4 backdrop-blur-md animate-in slide-in-from-right fade-in duration-300 min-w-[250px]
                    ${n.type === 'error' ? 'bg-red-900/80 border-red-500 text-white' : 
                      n.type === 'success' ? 'bg-green-900/80 border-green-500 text-white' : 
                      'bg-slate-800/90 border-cyan-500 text-cyan-100'}
                `}
            >
                <div className="flex items-center gap-2">
                    {n.type === 'error' ? <Icons.AlertCircle size={18}/> : 
                     n.type === 'success' ? <Icons.CheckCircle2 size={18}/> : 
                     <Icons.Info size={18}/>}
                    <span className="font-medium text-sm">{n.message}</span>
                </div>
            </div>
        ))}
      </div>

      {/* Header Info */}
      <div className="w-full max-w-6xl mb-4 flex justify-between items-end">
         <div>
             <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 tracking-tighter">
                URBAN SIMULATOR
             </h1>
             <p className="text-slate-500 text-sm">Turn: {turnCount} <span className="mx-2">|</span> {isMoving ? "Moving..." : "Ready"}</p>
         </div>
         <button 
            onClick={nextTurn}
            disabled={isMoving}
            className={`bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded shadow-lg transition-transform flex items-center gap-2 ${isMoving ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
         >
            End Turn <Icons.SkipForward size={16}/>
         </button>
      </div>

      <div className="flex gap-6 items-start w-full max-w-6xl">
        
        {/* Game Board Container */}
        <div className="relative bg-slate-800 p-4 rounded-xl shadow-2xl border border-slate-700 overflow-hidden">
             
             {/* The Map */}
             <div 
                ref={mapContainerRef}
                className="relative bg-slate-900 shadow-inner rounded-lg overflow-hidden"
                style={{
                    width: CONFIG.boardWidth * TILE_SIZE,
                    height: CONFIG.boardHeight * TILE_SIZE,
                }}
             >
                {renderGrid()}
                {renderBuildings()}
                {renderPlayers()}

                {/* Hover Cost Tooltip */}
                {hoverPath && !isMoving && (
                    <div 
                        className="absolute pointer-events-none z-30 bg-black/80 text-white px-2 py-1 rounded text-xs font-mono border border-yellow-500/30 shadow-lg"
                        style={{
                            left: (hoverPath.path[hoverPath.path.length-1].x * TILE_SIZE) + 10,
                            top: (hoverPath.path[hoverPath.path.length-1].y * TILE_SIZE) - 30
                        }}
                    >
                        <span className="text-yellow-400 font-bold">{hoverPath.cost} min</span> travel
                    </div>
                )}
             </div>

             <div className="mt-2 text-xs text-slate-500 flex gap-4">
                <span className="flex items-center gap-1"><div className="w-3 h-3 bg-slate-700 border border-slate-600"></div> Road</span>
                <span className="flex items-center gap-1"><div className="w-3 h-3 bg-orange-600 rounded"></div> Buildings</span>
             </div>
        </div>

        {/* HUD Side Panel */}
        <div className="flex-1 flex flex-col gap-4">
            {players.map((p, i) => (
                <StatsPanel 
                    key={p.id} 
                    player={p} 
                    isCurrentTurn={i === currentPlayerIdx}
                    maxTime={CONFIG.maxTimePerTurn}
                />
            ))}
        </div>

      </div>

      {/* Building Action Modal */}
      {activeBuilding && (
        <BuildingModal 
            building={activeBuilding} 
            playerMoney={currentPlayer.stats.money}
            playerEnergy={currentPlayer.stats.energy}
            onClose={() => setActiveBuilding(null)}
            onAction={handleBuildingAction}
        />
      )}
    </div>
  );
}

export default App;