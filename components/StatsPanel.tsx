import React from 'react';
import { Player } from '../types';
import { DollarSign, Zap, Clock, Smile, Briefcase } from 'lucide-react';

interface StatsPanelProps {
  player: Player;
  isCurrentTurn: boolean;
  maxTime: number;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ player, isCurrentTurn, maxTime }) => {
  return (
    <div className={`transition-all duration-300 rounded-xl p-4 border-2 ${isCurrentTurn ? 'border-yellow-400 bg-slate-800 scale-105 shadow-yellow-900/20 shadow-lg' : 'border-slate-700 bg-slate-900 opacity-80'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${player.color}`}></div>
            <h3 className="font-bold text-lg">{player.name}</h3>
        </div>
        {isCurrentTurn && <span className="text-xs font-bold bg-yellow-500 text-black px-2 py-0.5 rounded">ACTIVE</span>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Time - The most critical resource */}
        <div className="col-span-2">
            <div className="flex justify-between text-sm text-slate-400 mb-1">
                <span className="flex items-center gap-1"><Clock size={14}/> Time Left</span>
                <span className={player.stats.time < 5 ? "text-red-500 animate-pulse font-bold" : "text-white"}>{player.stats.time} / {maxTime}</span>
            </div>
            <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-500 ${player.stats.time < 10 ? 'bg-red-500' : 'bg-blue-400'}`}
                    style={{ width: `${(player.stats.time / maxTime) * 100}%` }}
                />
            </div>
        </div>

        {/* Other Stats */}
        <div className="bg-slate-950/50 p-2 rounded border border-slate-700/50">
            <div className="text-xs text-slate-500 flex items-center gap-1"><DollarSign size={12}/> Money</div>
            <div className="text-xl font-mono text-green-400">${player.stats.money}</div>
        </div>
        
        <div className="bg-slate-950/50 p-2 rounded border border-slate-700/50">
            <div className="text-xs text-slate-500 flex items-center gap-1"><Zap size={12}/> Energy</div>
            <div className="text-xl font-mono text-blue-400">{player.stats.energy}%</div>
        </div>

         <div className="bg-slate-950/50 p-2 rounded border border-slate-700/50">
            <div className="text-xs text-slate-500 flex items-center gap-1"><Smile size={12}/> Happiness</div>
            <div className="text-xl font-mono text-yellow-400">{player.stats.happiness}</div>
        </div>

        <div className="bg-slate-950/50 p-2 rounded border border-slate-700/50">
            <div className="text-xs text-slate-500 flex items-center gap-1"><Briefcase size={12}/> Career Lvl</div>
            <div className="text-xl font-mono text-purple-400">{player.stats.careerLevel}</div>
        </div>

      </div>
    </div>
  );
};

export default StatsPanel;