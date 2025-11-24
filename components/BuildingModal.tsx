import React from 'react';
import { BuildingData, BuildingAction } from '../types';
import * as Icons from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface BuildingModalProps {
  building: BuildingData;
  onAction: (action: BuildingAction) => void;
  onClose: () => void;
  playerMoney: number;
  playerEnergy: number;
}

const BuildingModal: React.FC<BuildingModalProps> = ({ building, onAction, onClose, playerMoney, playerEnergy }) => {
  // Dynamic Icon loading
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = (Icons as any)[building.icon] as LucideIcon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className={`w-full max-w-lg rounded-xl overflow-hidden shadow-2xl border-2 border-slate-600 bg-slate-800`}>
        {/* Header */}
        <div className={`${building.color} p-6 flex items-center justify-between text-white`}>
          <div className="flex items-center gap-3">
             {IconComponent && <IconComponent size={32} />}
            <h2 className="text-2xl font-bold">{building.name}</h2>
          </div>
          <button 
            onClick={onClose}
            className="bg-black/20 hover:bg-black/40 text-white rounded-full p-2 transition-colors"
          >
            <Icons.X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-slate-400 mb-6 text-sm uppercase tracking-wide font-semibold">Available Actions</p>
          
          <div className="space-y-3">
            {building.actions.map((action) => {
              const canAffordMoney = !action.moneyCost || playerMoney >= action.moneyCost;
              const hasEnoughEnergy = !action.energyCost || (action.energyCost > 0 ? playerEnergy >= action.energyCost : true);
              const isDisabled = !canAffordMoney || !hasEnoughEnergy;

              return (
                <button
                  key={action.id}
                  onClick={() => !isDisabled && onAction(action)}
                  disabled={isDisabled}
                  className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all ${
                    isDisabled 
                      ? 'border-slate-700 bg-slate-800/50 text-slate-500 cursor-not-allowed' 
                      : 'border-slate-600 bg-slate-700 hover:bg-slate-600 hover:border-slate-500 text-slate-100 shadow-md'
                  }`}
                >
                  <div className="text-left">
                    <div className="font-bold text-lg">{action.label}</div>
                    <div className="text-xs text-slate-400">{action.description}</div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-1 text-sm font-mono">
                    <span className="text-yellow-400 flex items-center gap-1">
                      <Icons.Clock size={14} /> -{action.timeCost}m
                    </span>
                    {action.moneyCost && (
                      <span className="text-red-400">-${action.moneyCost}</span>
                    )}
                    {action.moneyGain && (
                      <span className="text-green-400">+${action.moneyGain}</span>
                    )}
                     {action.energyCost !== undefined && action.energyCost > 0 && (
                      <span className="text-blue-400">-{action.energyCost} NRG</span>
                    )}
                    {action.energyCost !== undefined && action.energyCost < 0 && (
                      <span className="text-blue-400">+{Math.abs(action.energyCost)} NRG</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 flex justify-end">
           <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">
             Leave Building
           </button>
        </div>
      </div>
    </div>
  );
};

export default BuildingModal;