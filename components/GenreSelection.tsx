
import React, { useState } from 'react';

interface GenreSelectionProps {
    onSelectGenre: (genre: string) => void;
}

type Step = 'setting' | 'archetype' | 'tone' | 'inciting';

interface Option {
    label: string;
    desc: string;
    value: string;
}

const STEPS: Record<Step, { title: string; subtitle: string; options: Option[] }> = {
    setting: {
        title: "Choose Your Reality",
        subtitle: "Where will your legend be forged?",
        options: [
            { label: "High Fantasy", desc: "Dragons, magic, and ancient kingdoms.", value: "High Fantasy (LotR style)" },
            { label: "Cyberpunk", desc: "Neon lights, mega-corps, and high-tech low-life.", value: "Cyberpunk / Sci-Fi" },
            { label: "Eldritch Horror", desc: "Madness, cosmic dread, and the unknown.", value: "Lovecraftian Horror" },
            { label: "Post-Apocalyptic", desc: "Scavenging for survival in a ruined world.", value: "Post-Apocalyptic Survival" },
        ]
    },
    archetype: {
        title: "Who Are You?",
        subtitle: "Define your role in this world.",
        options: [
            { label: "The Veteran", desc: "Experienced, battle-hardened, weary.", value: "The Veteran Mercenary" },
            { label: "The Scholar", desc: "Intellectual, curious, physically weak.", value: "The Arcane Scholar / Hacker" },
            { label: "The Scoundrel", desc: "Charming, lucky, and morally gray.", value: "The Charismatic Scoundrel" },
            { label: "The Outcast", desc: "Misunderstood, hunted, hidden potential.", value: "The Exiled Outcast" },
        ]
    },
    tone: {
        title: "Set the Tone",
        subtitle: "How does this world feel?",
        options: [
            { label: "Grim & Gritty", desc: "Realistic consequences, dark themes.", value: "Grim, Dark, and Realistic" },
            { label: "Epic & Heroic", desc: "Grand adventures, good vs evil.", value: "Epic, Heroic, and Cinematic" },
            { label: "Mystery & Suspense", desc: "Secrets, shadows, and tension.", value: "Mysterious and Suspenseful" },
            { label: "Lighthearted", desc: "Humor, whimsy, and low stakes.", value: "Lighthearted and Humorous" },
        ]
    },
    inciting: {
        title: "The Spark",
        subtitle: "How does your story begin?",
        options: [
            { label: "The Ambush", desc: "You are attacked immediately.", value: "Starts with a sudden ambush" },
            { label: "The Letter", desc: "A mysterious message changes everything.", value: "Starts with receiving a mysterious letter" },
            { label: "The Prison", desc: "You wake up in a cell with no memory.", value: "Starts waking up in a prison cell" },
            { label: "The Discovery", desc: "You find something you shouldn't have.", value: "Starts with finding a forbidden artifact" },
        ]
    }
};

const STEP_ORDER: Step[] = ['setting', 'archetype', 'tone', 'inciting'];

const GenreSelection: React.FC<GenreSelectionProps> = ({ onSelectGenre }) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [selections, setSelections] = useState<Record<Step, string>>({
      setting: '',
      archetype: '',
      tone: '',
      inciting: ''
  });
  const [customInput, setCustomInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const currentStepKey = STEP_ORDER[currentStepIdx];
  const stepData = STEPS[currentStepKey];

  const handleOptionSelect = (value: string) => {
      const newSelections = { ...selections, [currentStepKey]: value };
      setSelections(newSelections);
      
      if (currentStepIdx < STEP_ORDER.length - 1) {
          setCustomInput('');
          setShowCustomInput(false);
          setCurrentStepIdx(prev => prev + 1);
      } else {
          // Construct final prompt
          const finalPrompt = `
              Setting: ${newSelections.setting}.
              Character Archetype: ${newSelections.archetype}.
              Tone: ${newSelections.tone}.
              Inciting Incident: ${newSelections.inciting}.
          `;
          onSelectGenre(finalPrompt.trim());
      }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (customInput.trim()) {
          handleOptionSelect(customInput.trim());
      }
  };

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-black relative overflow-hidden font-mono text-obsidian-200 selection:bg-gold-600/30">
        
        {/* Background Ambience */}
        <div className="absolute inset-0 pointer-events-none">
             <div className="absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-obsidian-900/10 rounded-full blur-[120px]"></div>
             <div className="absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-gold-900/5 rounded-full blur-[100px]"></div>
        </div>

        <div className="z-10 w-full max-w-5xl flex flex-col h-full max-h-[100dvh]">
            
            {/* Header / Progress */}
            <header className="flex-none pt-8 pb-4 text-center px-4">
                <div className="flex justify-center gap-2 mb-6">
                    {STEP_ORDER.map((_, idx) => (
                        <div 
                            key={idx} 
                            className={`h-1 w-8 rounded-full transition-colors duration-500 ${idx <= currentStepIdx ? 'bg-gold-500' : 'bg-obsidian-800'}`} 
                        />
                    ))}
                </div>
                <h1 className="text-2xl md:text-4xl font-bold text-white tracking-widest mb-2 animate-fade-in">
                    {stepData.title}
                </h1>
                <p className="text-obsidian-400 text-sm md:text-base italic animate-fade-in delay-100">
                    {stepData.subtitle}
                </p>
            </header>

            {/* Options Grid (Scrollable) */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-4">
                <div className="w-full flex flex-col items-center">
                    {!showCustomInput ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full animate-fade-in max-w-4xl">
                            {stepData.options.map((opt, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleOptionSelect(opt.value)}
                                    className="group relative p-6 border-2 border-obsidian-800 hover:border-gold-600 rounded-lg text-left transition-all duration-300 bg-black/40 backdrop-blur-sm hover:bg-obsidian-900/20 flex flex-col justify-center min-h-[120px]"
                                >
                                    <h3 className="text-lg md:text-xl font-bold text-obsidian-100 group-hover:text-gold-400 mb-2 tracking-wide font-mono">
                                        {opt.label}
                                    </h3>
                                    <p className="text-obsidian-500 group-hover:text-obsidian-300 text-sm leading-relaxed font-mono">
                                        {opt.desc}
                                    </p>
                                </button>
                            ))}
                            
                            {/* Custom Option Button */}
                            <button
                                onClick={() => setShowCustomInput(true)}
                                className="group relative p-6 border-2 border-obsidian-800 border-dashed hover:border-obsidian-500 rounded-lg text-center transition-all duration-300 flex items-center justify-center min-h-[120px]"
                            >
                                <span className="text-obsidian-600 group-hover:text-obsidian-400 tracking-widest uppercase text-sm font-bold font-mono">
                                    + Write your own
                                </span>
                            </button>
                        </div>
                    ) : (
                        /* Custom Input View */
                        <form onSubmit={handleCustomSubmit} className="w-full max-w-2xl animate-fade-in">
                            <textarea
                                autoFocus
                                value={customInput}
                                onChange={(e) => setCustomInput(e.target.value)}
                                placeholder={`Describe your specific ${currentStepKey}...`}
                                className="w-full h-48 bg-black border-2 border-gold-600/50 p-6 rounded-lg text-lg font-mono text-white placeholder-obsidian-700 focus:outline-none focus:border-gold-500 resize-none mb-6"
                            />
                            <div className="flex gap-4">
                                <button 
                                    type="button"
                                    onClick={() => setShowCustomInput(false)}
                                    className="flex-1 py-4 border border-obsidian-700 text-obsidian-500 font-bold uppercase tracking-widest hover:text-white hover:border-white transition-all font-mono"
                                >
                                    Back
                                </button>
                                <button 
                                    type="submit"
                                    disabled={!customInput.trim()}
                                    className="flex-1 py-4 bg-gold-600 text-black font-bold uppercase tracking-widest hover:bg-gold-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-mono"
                                >
                                    Confirm
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* Back Button */}
            <footer className="flex-none h-16 flex justify-center items-center">
                {currentStepIdx > 0 && !showCustomInput && (
                    <button 
                        onClick={() => setCurrentStepIdx(prev => prev - 1)}
                        className="text-obsidian-600 hover:text-obsidian-300 uppercase tracking-widest text-xs font-bold transition-colors font-mono"
                    >
                        &larr; Go Back
                    </button>
                )}
            </footer>

        </div>
    </div>
  );
};

export default GenreSelection;
