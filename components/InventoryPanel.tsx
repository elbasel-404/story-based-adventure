
import React from 'react';

interface InventoryPanelProps {
  items: string[];
  isOpen: boolean;
  onClose: () => void;
}

const InventoryPanel: React.FC<InventoryPanelProps> = ({ items, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 pointer-events-none overflow-hidden font-mono">
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm pointer-events-auto animate-fade-in"
        onClick={onClose}
      />
      <div className="absolute top-0 bottom-0 right-0 w-80 bg-void-paper border-l border-void-border shadow-2xl pointer-events-auto flex flex-col transform transition-transform duration-300 animate-slide-in-right">
        
        {/* Header */}
        <div className="p-6 border-b border-obsidian-900 flex justify-between items-center bg-obsidian-950">
            <h3 className="text-obsidian-400 font-bold uppercase tracking-[0.2em] text-sm">
                Satchel
            </h3>
            <button 
                onClick={onClose}
                className="text-obsidian-600 hover:text-red-400 transition-colors text-xl leading-none"
            >
                &times;
            </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-obsidian-700 opacity-50">
                    <span className="text-4xl mb-2 grayscale">🎒</span>
                    <p className="italic text-sm">Nothing but dust...</p>
                </div>
            ) : (
                <ul className="space-y-3">
                {items.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-obsidian-300 text-base p-3 bg-black border border-obsidian-900 hover:border-gold-900/50 transition-colors rounded-sm group">
                        <div className="w-1.5 h-1.5 rounded-full bg-obsidian-700 group-hover:bg-gold-600 transition-colors flex-shrink-0"></div>
                        <span className="leading-tight">{item}</span>
                    </li>
                ))}
                </ul>
            )}
        </div>
        
        {/* Footer */}
        <div className="p-6 bg-obsidian-950 border-t border-obsidian-900">
            <p className="text-obsidian-600 text-xs leading-relaxed italic text-center">
                "Tools for the journey, burdens for the soul."
            </p>
        </div>
      </div>
    </div>
  );
};

export default InventoryPanel;
