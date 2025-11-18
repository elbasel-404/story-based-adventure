
import React from 'react';
import { GameStats, Attributes } from '../types';

interface CharacterSheetProps {
  stats: GameStats;
}

const AttributeRow: React.FC<{ label: string; value: number; desc: string }> = ({ label, value, desc }) => (
    <div className="flex items-center justify-between p-3 border border-void-border bg-void-paper rounded group hover:border-obsidian-600 transition-colors font-mono">
        <div>
            <div className="text-obsidian-300 font-bold tracking-wider text-sm">{label}</div>
            <div className="text-obsidian-600 text-xs mt-0.5">{desc}</div>
        </div>
        <div className="text-xl text-gold-500 font-bold">{value}</div>
    </div>
);

const CharacterSheet: React.FC<CharacterSheetProps> = ({ stats }) => {
  const xpPercent = Math.min(100, (stats.xp / stats.nextLevelXp) * 100);

  return (
    <div className="absolute inset-0 bg-black/90 z-20 flex items-center justify-center p-4 animate-fade-in backdrop-blur-md font-mono">
        <div className="w-full max-w-2xl bg-black border border-void-border shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-8 border-b border-void-border bg-void-paper text-center">
                <h2 className="text-3xl font-bold text-white tracking-widest mb-2">CHARACTER RECORD</h2>
                <div className="text-obsidian-500 italic">Level {stats.level} Adventurer</div>
                
                {/* XP Bar */}
                <div className="mt-6 max-w-md mx-auto">
                    <div className="flex justify-between text-xs text-obsidian-400 mb-2 uppercase tracking-widest font-bold">
                        <span>Experience</span>
                        <span>{stats.xp} / {stats.nextLevelXp}</span>
                    </div>
                    <div className="h-2 bg-obsidian-900 rounded-full border border-obsidian-800 overflow-hidden">
                        <div 
                            className="h-full bg-gold-600 transition-all duration-500"
                            style={{ width: `${xpPercent}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Attributes Section */}
                    <div className="space-y-4">
                        <h3 className="text-obsidian-500 font-bold text-xs uppercase tracking-[0.2em] mb-4">Core Attributes</h3>
                        <AttributeRow 
                            label="Strength" 
                            value={stats.attributes.strength} 
                            desc="Physical power and melee damage."
                        />
                        <AttributeRow 
                            label="Agility" 
                            value={stats.attributes.agility} 
                            desc="Reflexes, speed, and stealth."
                        />
                        <AttributeRow 
                            label="Intelligence" 
                            value={stats.attributes.intelligence} 
                            desc="Arcane knowledge and deduction."
                        />
                        <AttributeRow 
                            label="Charisma" 
                            value={stats.attributes.charisma} 
                            desc="Influence and leadership."
                        />
                    </div>

                    {/* Status Summary */}
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-obsidian-500 font-bold text-xs uppercase tracking-[0.2em] mb-4">Vitals</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-void-paper border border-void-border rounded text-center">
                                    <div className="text-2xl text-red-500 font-bold">{stats.hp}</div>
                                    <div className="text-xs text-obsidian-500 uppercase tracking-widest mt-1">Health</div>
                                </div>
                                <div className="p-4 bg-void-paper border border-void-border rounded text-center">
                                    <div className="text-2xl text-gold-500 font-bold">{stats.gold}</div>
                                    <div className="text-xs text-obsidian-500 uppercase tracking-widest mt-1">Gold</div>
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <h3 className="text-obsidian-500 font-bold text-xs uppercase tracking-[0.2em] mb-4">Equipment</h3>
                            {stats.inventory.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {stats.inventory.map((item, i) => (
                                        <span key={i} className="px-3 py-1 bg-obsidian-900 border border-obsidian-800 text-obsidian-300 text-sm rounded">
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-obsidian-600 text-sm italic">No equipment carried.</p>
                            )}
                        </div>
                    </div>

                </div>
            </div>
            
        </div>
    </div>
  );
};

export default CharacterSheet;
