
import React from 'react';
import { GameStats } from '../types';

interface HUDProps {
  stats: GameStats;
  onToggleCharacter: () => void;
  onToggleInventory: () => void;
  onToggleImageGeneration: () => void;
  onToggleTextSpeed: () => void;
  showCharacterSheet: boolean;
  showInventory: boolean;
  imageGenerationEnabled: boolean;
  textSpeed: number;
}

const HUD: React.FC<HUDProps> = ({ 
  stats, 
  onToggleCharacter, 
  onToggleInventory, 
  onToggleImageGeneration,
  onToggleTextSpeed,
  showCharacterSheet, 
  showInventory,
  imageGenerationEnabled,
  textSpeed
}) => {
  const hpPercent = Math.max(0, Math.min(100, (stats.hp / stats.maxHp) * 100));
  
  const isInCombat = stats.combat?.isInCombat;
  const enemyHpPercent = isInCombat 
    ? Math.max(0, Math.min(100, (stats.combat.enemyHp / stats.combat.enemyMaxHp) * 100)) 
    : 0;

  // Speed Label Logic
  const getSpeedLabel = () => {
      if (textSpeed === 20) return "1x";
      if (textSpeed === 10) return "2x";
      return "MAX";
  };

  return (
    <div className="absolute top-0 right-0 p-2 z-40 flex flex-col items-end pointer-events-none gap-2 w-full max-w-md font-mono">
        
        {/* Bars Group - Semi-transparent, visible on hover */}
        <div className="pointer-events-auto flex flex-col items-end gap-2 opacity-40 hover:opacity-100 transition-opacity duration-300">
            
            {/* Player Health Bar */}
            <div className="bg-black/80 backdrop-blur-md border border-obsidian-800 p-2 rounded-lg shadow-2xl w-40 md:w-56 transition-all duration-300 hover:border-obsidian-600">
                <div className="flex justify-between text-xs text-obsidian-400 mb-1 font-bold uppercase tracking-wide">
                    <span className="text-obsidian-200">Vitality</span>
                    <span className={stats.hp < stats.maxHp * 0.3 ? 'text-red-500 animate-pulse' : ''}>
                        {stats.hp}/{stats.maxHp}
                    </span>
                </div>
                <div className="h-1.5 bg-obsidian-900/50 rounded-full overflow-hidden border border-obsidian-800">
                    <div 
                        className="h-full bg-gradient-to-r from-red-900 to-red-600 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(220,38,38,0.3)]"
                        style={{ width: `${hpPercent}%` }}
                    />
                </div>
            </div>

            {/* Enemy Health Bar (Conditional) */}
            {isInCombat && (
                <div className="bg-red-950/80 backdrop-blur-md border border-red-900/50 p-2 rounded-lg shadow-2xl w-40 md:w-56 animate-fade-in">
                    <div className="flex justify-between items-end mb-1">
                        <span className="text-red-500 font-bold text-xs uppercase tracking-widest truncate max-w-[120px]">
                            {stats.combat.enemyName}
                        </span>
                        <span className="text-[10px] text-red-400 font-mono">
                            {stats.combat.enemyHp} HP
                        </span>
                    </div>
                    <div className="h-1.5 bg-black/50 rounded-full overflow-hidden border border-red-900/30">
                        <div 
                            className="h-full bg-red-500 transition-all duration-300 ease-out"
                            style={{ width: `${enemyHpPercent}%` }}
                        />
                    </div>
                </div>
            )}
        </div>

        {/* Utility Icons Stack */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
            
            {/* Gold Indicator - Always Visible */}
            <div className="bg-black/60 backdrop-blur-sm border border-obsidian-800 px-3 py-1 rounded-md flex items-center justify-end gap-2 text-gold-500 font-mono shadow-lg w-auto min-w-[80px]">
                <span className="text-base">🪙</span>
                <span className="text-sm font-bold">{stats.gold}</span>
            </div>

            {/* Toggles Group - Semi-transparent, visible on hover */}
            <div className="flex flex-col items-end gap-2 opacity-40 hover:opacity-100 transition-opacity duration-300">
                
                {/* Text Speed Toggle */}
                <button 
                    onClick={onToggleTextSpeed}
                    className="bg-black/60 border border-obsidian-800 text-obsidian-200 hover:text-white hover:border-gold-500 p-1.5 rounded-md transition-all shadow-lg flex items-center justify-center gap-1 w-auto min-w-[60px]"
                    title="Toggle Text Speed"
                >
                    <span className="text-base">⚡</span>
                    <span className="text-xs font-bold text-gold-500">{getSpeedLabel()}</span>
                </button>

                {/* Image Gen Toggle */}
                <button 
                    onClick={onToggleImageGeneration}
                    className={`
                        p-1.5 rounded-md border transition-all shadow-lg flex items-center justify-center w-9 h-9
                        ${imageGenerationEnabled 
                            ? 'bg-black/60 border-obsidian-800 text-obsidian-200 hover:text-gold-500 hover:border-gold-500' 
                            : 'bg-obsidian-900/50 border-obsidian-800 text-obsidian-600 hover:text-obsidian-400'}
                    `}
                    title={imageGenerationEnabled ? "Disable Visions" : "Enable Visions"}
                >
                    <span className="text-base">{imageGenerationEnabled ? '👁️' : '✕'}</span>
                </button>

                {/* Inventory Toggle */}
                <button 
                    onClick={onToggleInventory}
                    className={`
                        p-1.5 rounded-md border transition-all shadow-lg flex items-center justify-center w-9 h-9
                        ${showInventory 
                            ? 'bg-gold-900/20 border-gold-500 text-gold-400' 
                            : 'bg-black/60 border-obsidian-800 text-obsidian-400 hover:border-obsidian-500 hover:text-obsidian-200'}
                    `}
                    title="Inventory"
                >
                    <span className="text-base">🎒</span>
                </button>

                {/* Stats Toggle */}
                <button 
                    onClick={onToggleCharacter}
                    className={`
                        p-1.5 rounded-md border transition-all shadow-lg flex items-center justify-center w-9 h-9
                        ${showCharacterSheet 
                            ? 'bg-obsidian-100 text-black border-obsidian-100' 
                            : 'bg-black/60 border-obsidian-800 text-obsidian-400 hover:border-obsidian-500 hover:text-obsidian-200'}
                    `}
                    title="Character Sheet"
                >
                    <span className="text-base">👤</span>
                </button>
            </div>
        </div>

    </div>
  );
};

export default HUD;
