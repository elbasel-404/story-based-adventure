
import React, { useState, useEffect, useRef } from 'react';
import { LogEntry, Choice } from '../types';

interface StoryFeedProps {
  latestEntry: LogEntry | null;
  choices: Choice[];
  isLoading: boolean;
  isGameOver: boolean;
  onChoiceSelected: (choice: Choice) => void;
  textSpeed: number; // ms per character
}

const StoryFeed: React.FC<StoryFeedProps> = ({ 
    latestEntry, 
    choices, 
    isLoading, 
    isGameOver, 
    onChoiceSelected,
    textSpeed 
}) => {
  // --- State for Streaming ---
  const [displayNarrative, setDisplayNarrative] = useState('');
  // Map of choice ID -> displayed label text
  const [displayChoices, setDisplayChoices] = useState<Record<string, string>>({});
  
  const [narrativeComplete, setNarrativeComplete] = useState(false);
  const [choicesComplete, setChoicesComplete] = useState(false);
  
  const [customInputValue, setCustomInputValue] = useState('');
  
  // Track the current entry ID to detect turn switches
  const entryIdRef = useRef<string | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- Logic 1: Detect New Turn ---
  useEffect(() => {
    // If we have a new entry ID, it means the API has responded and we should reset/stream
    if (latestEntry?.id && latestEntry.id !== entryIdRef.current) {
        entryIdRef.current = latestEntry.id;
        
        // Reset states for new stream
        setDisplayNarrative('');
        setDisplayChoices({});
        setNarrativeComplete(false);
        setChoicesComplete(false);
        setCustomInputValue('');
    }
  }, [latestEntry]);

  // --- Logic 2: Stream Narrative ---
  useEffect(() => {
    if (!latestEntry) return;

    const fullText = latestEntry.content || "";
    
    // If already done, or if textSpeed is 0 (instant), finish immediately
    if (narrativeComplete || textSpeed === 0) {
        if (displayNarrative !== fullText) {
            setDisplayNarrative(fullText);
            setNarrativeComplete(true);
        }
        return;
    }

    if (displayNarrative === fullText) {
        setNarrativeComplete(true);
        return;
    }

    // Slower stream speed for comfortable reading
    const timeout = setTimeout(() => {
        // Add 1 character at a time
        const nextChunk = fullText.slice(0, displayNarrative.length + 1);
        setDisplayNarrative(nextChunk);
    }, textSpeed);

    return () => clearTimeout(timeout);
  }, [displayNarrative, latestEntry, narrativeComplete, textSpeed]);

  // --- Logic 3: Stream Choices (Only after Narrative is done) ---
  useEffect(() => {
    // Wait for narrative to finish, and ensure we aren't loading a new turn
    if (!narrativeComplete || choicesComplete || isLoading) return;

    // If instant speed, finish choices immediately
    if (textSpeed === 0) {
        const activeChoices = choices.slice(0, 2);
        const instantState: Record<string, string> = {};
        activeChoices.forEach(c => instantState[c.id] = c.label);
        setDisplayChoices(instantState);
        setChoicesComplete(true);
        return;
    }

    // We only care about the top 2 AI choices for streaming
    const activeChoices = choices.slice(0, 2);
    let allDone = true;
    const nextChoicesState = { ...displayChoices };

    activeChoices.forEach(choice => {
        const fullLabel = choice.label;
        const currentLabel = nextChoicesState[choice.id] || "";
        
        if (currentLabel !== fullLabel) {
            allDone = false;
            nextChoicesState[choice.id] = fullLabel.slice(0, currentLabel.length + 1);
        }
    });

    if (allDone) {
        setChoicesComplete(true);
    } else {
        const timeout = setTimeout(() => {
            setDisplayChoices(nextChoicesState);
        }, textSpeed);
        return () => clearTimeout(timeout);
    }

  }, [narrativeComplete, choicesComplete, displayChoices, choices, isLoading, textSpeed]);

  // --- Logic 4: Auto Scroll ---
  useEffect(() => {
    if (scrollRef.current) {
        // Smooth scroll to bottom as text expands
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayNarrative, narrativeComplete, choicesComplete]);


  // --- Handlers ---
  const handleCustomSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (customInputValue.trim() && !isLoading) {
          onChoiceSelected({
              id: 'custom-user-action',
              label: customInputValue.trim(),
              actionType: 'neutral'
          });
      }
  };

  const getActionStyles = (type: string) => {
      const base = "relative w-full min-h-[80px] border-2 transition-all duration-300 flex items-center justify-center text-center px-4 py-2 rounded-lg group active:scale-95 backdrop-blur-md bg-black/10";
      
      switch(type) {
          case 'aggressive':
              return `${base} border-red-800/60 text-red-500 hover:border-red-500 hover:shadow-[0_0_15px_rgba(220,38,38,0.3)]`;
          case 'magic':
              return `${base} border-blue-600/60 text-blue-400 hover:border-blue-400 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]`;
          case 'flee':
              return `${base} border-yellow-700/60 text-yellow-500 hover:border-yellow-400 hover:shadow-[0_0_15px_rgba(234,179,8,0.3)]`;
          case 'item':
          case 'diplomatic':
              return `${base} border-gold-600/60 text-gold-500 hover:border-gold-400 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)]`;
          case 'stealth':
              return `${base} border-indigo-600/60 text-indigo-400 hover:border-indigo-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.3)]`;
          default:
              return `${base} border-obsidian-600 text-obsidian-300 hover:border-obsidian-300 hover:text-white hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]`;
      }
  };

  const contentEntry = latestEntry;

  return (
    <div className="relative w-full h-full overflow-hidden bg-black select-none flex flex-col font-mono">
        
        {/* LAYER 1: BACKGROUND IMAGE */}
        <div className="absolute inset-0 z-0 transition-opacity duration-1000 bg-obsidian-950">
            {contentEntry?.imageUrl && !contentEntry.imagePending ? (
                 <img 
                    src={contentEntry.imageUrl} 
                    alt="Scene" 
                    className={`w-full h-full object-cover object-center transition-all duration-[30s] ease-linear scale-110 opacity-40`}
                 />
            ) : (
                <div className="w-full h-full bg-obsidian-950/80 flex items-center justify-center"></div>
            )}
        </div>

        {/* LAYER 2: GRADIENT OVERLAY */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/90 via-black/40 to-black/95 pointer-events-none" />

        {/* LAYER 3: CONTENT CONTAINER */}
        <div className="relative z-20 flex flex-col lg:flex-row h-full w-full max-w-7xl mx-auto pt-14 md:pt-16 lg:pt-0">
            
            {/* NARRATIVE AREA (Flex-1) */}
            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto custom-scrollbar px-4 md:px-8 lg:px-12 lg:pt-24 min-h-0 flex flex-col justify-start"
            >
                <div className="pb-6 w-full">
                    {contentEntry && (
                        <p className="font-mono text-2xl md:text-3xl lg:text-4xl leading-loose text-stone-200 text-left whitespace-pre-wrap text-shadow-strong antialiased">
                            {displayNarrative}
                            {!narrativeComplete && <span className="inline-block w-3 h-6 md:h-8 bg-gold-500 ml-1 animate-pulse align-middle"/>}
                        </p>
                    )}

                    {isGameOver && narrativeComplete && (
                        <div className="mt-8 p-6 border border-red-900/50 bg-red-950/40 rounded text-center backdrop-blur-sm animate-fade-in">
                            <h3 className="text-red-500 font-display tracking-widest text-3xl mb-2">JOURNEY ENDED</h3>
                            <button 
                                onClick={() => window.location.reload()}
                                className="text-red-300 hover:text-white transition-colors underline underline-offset-8 uppercase text-sm tracking-widest font-bold font-mono"
                            >
                                Restart Legend
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* CHOICES AREA (Responsive: Bottom on Mobile, Sidebar on Desktop) */}
            {!isGameOver && (
                <div className={`
                    flex-none w-full lg:w-[400px] 
                    p-4 md:p-6 lg:p-8 lg:pt-48
                    transition-opacity duration-500 
                    ${isLoading ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}
                    lg:h-full lg:border-l lg:border-obsidian-800/30 lg:bg-black/20 lg:backdrop-blur-sm
                    flex flex-col justify-end lg:justify-start
                `}>
                    {/* Render grid but keep invisible if narrative not done to prevent premature interaction/visuals, 
                        but keeping it in DOM reserves the height */}
                    <div className={`
                        grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 
                        transition-opacity duration-300 
                        ${narrativeComplete ? 'opacity-100' : 'invisible'}
                    `}>
                        
                        {/* AI Generated Choices */}
                        {choices.slice(0, 2).map((choice) => (
                            <button
                                key={choice.id}
                                onClick={() => onChoiceSelected(choice)}
                                className={getActionStyles(choice.actionType)}
                                disabled={isLoading}
                            >
                                <span className="font-mono font-bold text-xl md:text-2xl leading-tight px-2 text-shadow-outline">
                                    {displayChoices[choice.id] || ""}
                                </span>
                            </button>
                        ))}

                        {/* Custom Input */}
                        <div className="col-span-1 md:col-span-2 lg:col-span-1 mt-2">
                                <form 
                                onSubmit={handleCustomSubmit} 
                                className="relative w-full border-b-2 border-obsidian-700 bg-black/20 backdrop-blur-sm hover:border-gold-600 transition-colors focus-within:border-gold-500 flex items-end pb-1"
                            >
                                <input 
                                    type="text" 
                                    value={customInputValue}
                                    onChange={(e) => setCustomInputValue(e.target.value)}
                                    className="flex-1 bg-transparent text-gold-100 font-mono text-xl md:text-2xl px-2 py-2 placeholder-obsidian-600 focus:outline-none w-full"
                                    placeholder="Carve your own path..."
                                    disabled={isLoading}
                                    autoFocus={false}
                                />
                                <button 
                                    type="submit"
                                    disabled={!customInputValue.trim() || isLoading}
                                    className="px-4 py-2 mb-1 ml-2 text-gold-500 font-bold uppercase tracking-widest hover:text-white disabled:opacity-0 disabled:pointer-events-none transition-all text-sm font-mono"
                                >
                                    ACT &rarr;
                                </button>
                                </form>
                        </div>

                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default StoryFeed;
