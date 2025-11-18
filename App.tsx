import React, { useState, useCallback } from 'react';
import { gameService } from './services/geminiService';
import { GameState, LogEntry, GameStats, StorySegment, Choice, Attributes } from './types';
import HUD from './components/HUD';
import StoryFeed from './components/StoryFeed';
import InventoryPanel from './components/InventoryPanel';
import CharacterSheet from './components/CharacterSheet';
import GenreSelection from './components/GenreSelection';

const INITIAL_ATTRIBUTES: Attributes = {
    strength: 10,
    agility: 10,
    intelligence: 10,
    charisma: 10
};

const INITIAL_STATS: GameStats = {
  hp: 100,
  maxHp: 100,
  xp: 0,
  nextLevelXp: 100,
  level: 1,
  gold: 0,
  attributes: INITIAL_ATTRIBUTES,
  combat: {
      isInCombat: false,
      enemyName: null,
      enemyHp: 0,
      enemyMaxHp: 0
  },
  inventory: [],
  locationName: 'Unknown',
  timeOfDay: 'Morning'
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    messages: [],
    currentStats: INITIAL_STATS,
    isLoading: false,
    isGameOver: false,
    lastSegment: null,
    showCharacterSheet: false,
    showInventory: false
  });

  const [gameStarted, setGameStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Image generation disabled by default
  const [imageGenerationEnabled, setImageGenerationEnabled] = useState(false);
  
  // Text Streaming Speed (ms delay). 20 = 1x, 10 = 2x, 0 = Instant
  const [textSpeed, setTextSpeed] = useState(20);

  const toggleTextSpeed = () => {
      setTextSpeed(prev => {
          if (prev === 20) return 10; // Fast (2x)
          if (prev === 10) return 0;  // Instant
          return 20; // Normal (1x)
      });
  };

  // Helper to trigger image generation in background
  const triggerImageGeneration = useCallback(async (segment: StorySegment, locationName: string) => {
      if (!segment.visualCue || !imageGenerationEnabled) return;

      try {
          const imageUrl = await gameService.generateSceneImage(segment.visualCue, locationName);
          
          setGameState(prev => {
              const newMessages = [...prev.messages];
              const lastMessageIndex = newMessages.length - 1;
              
              if (lastMessageIndex >= 0 && newMessages[lastMessageIndex].type === 'narrative') {
                  newMessages[lastMessageIndex] = {
                      ...newMessages[lastMessageIndex],
                      imageUrl: imageUrl, 
                      imagePending: false
                  };
              }

              return {
                  ...prev,
                  messages: newMessages,
                  lastSegment: prev.lastSegment ? { ...prev.lastSegment, imageUrl } : null
              };
          });
      } catch (e) {
          console.error("Background image generation failed", e);
          setGameState(prev => {
              const newMessages = [...prev.messages];
              const lastMessageIndex = newMessages.length - 1;
              if (lastMessageIndex >= 0 && newMessages[lastMessageIndex].type === 'narrative') {
                  newMessages[lastMessageIndex] = {
                      ...newMessages[lastMessageIndex],
                      imagePending: false
                  };
              }
              return { ...prev, messages: newMessages };
          });
      }
  }, [imageGenerationEnabled]);

  const handleStartGame = useCallback(async (genre: string) => {
    try {
        setGameStarted(true);
        setGameState(prev => ({ ...prev, isLoading: true }));
        const initialSegment = await gameService.startGame(genre);
        
        processSegment(initialSegment);

        const location = initialSegment.statsUpdate?.locationName || 'Unknown Location';
        triggerImageGeneration(initialSegment, location);

    } catch (err: any) {
        console.error(err);
        let errorMessage = "Failed to connect to the Realm. Please check your API connection.";
        
        if (err.message === "QUOTA_EXCEEDED") {
            errorMessage = "The spirits require rest (API Quota Exceeded). Please try again in a few minutes.";
        }
        
        setError(errorMessage);
        setGameStarted(false);
    } finally {
        setGameState(prev => ({ ...prev, isLoading: false }));
    }
  }, [triggerImageGeneration]);

  const processSegment = (segment: StorySegment) => {
    setGameState(prev => {
        const current = prev.currentStats;
        const update = segment.statsUpdate || {};
        
        const newAttributes = {
            ...current.attributes,
            ...(update.attributes || {})
        };

        const newCombat = update.combat ? {
            ...current.combat,
            ...update.combat
        } : current.combat;

        if (update.combat && update.combat.isInCombat === false) {
            newCombat.enemyName = null;
            newCombat.enemyHp = 0;
        }

        const newStats: GameStats = {
            ...current,
            ...update,
            attributes: newAttributes,
            combat: newCombat,
            inventory: update.inventory ? update.inventory : current.inventory 
        };
        
        const newLogEntry: LogEntry = {
            id: Date.now().toString(),
            type: 'narrative',
            content: segment.narrative,
            timestamp: Date.now(),
            imageUrl: segment.imageUrl, 
            // Only set pending if user wants images AND there is a cue
            imagePending: imageGenerationEnabled && !!segment.visualCue 
        };

        return {
            ...prev,
            currentStats: newStats,
            messages: [...prev.messages, newLogEntry],
            lastSegment: segment,
            isGameOver: segment.isGameOver || newStats.hp <= 0,
            isLoading: false
        };
    });
  };

  const handleChoice = async (choice: Choice) => {
    if (gameState.isLoading || gameState.isGameOver) return;
    
    setGameState(prev => ({
        ...prev,
        isLoading: true,
        showCharacterSheet: false,
        showInventory: false
    }));

    try {
        const nextSegment = await gameService.sendAction(choice.label);
        processSegment(nextSegment);
        const location = nextSegment.statsUpdate?.locationName || gameState.currentStats.locationName;
        triggerImageGeneration(nextSegment, location);

    } catch (err: any) {
        let errorMessage = "The spirits are silent... (Network Error)";
        if (err.message === "QUOTA_EXCEEDED") {
            errorMessage = "The spirits require rest (API Quota Exceeded). Please try again in a few minutes.";
        }
        setError(errorMessage);
        setGameState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const toggleCharacterSheet = () => {
      setGameState(prev => ({ ...prev, showCharacterSheet: !prev.showCharacterSheet, showInventory: false }));
  };

  const toggleInventory = () => {
      setGameState(prev => ({ ...prev, showInventory: !prev.showInventory, showCharacterSheet: false }));
  };
  
  const toggleImageGeneration = () => {
      setImageGenerationEnabled(prev => !prev);
  };

  // Render Order Updated: Check Error first
  if (error) {
      return (
          <div className="h-[100dvh] w-screen flex items-center justify-center bg-black text-red-700 font-mono p-4 text-center">
              <div>
                <h2 className="text-2xl mb-2 tracking-widest uppercase">Connection Severed</h2>
                <p className="text-obsidian-500">{error}</p>
                <button 
                    onClick={() => { setError(null); setGameStarted(false); }} 
                    className="mt-6 border border-red-900 px-6 py-2 text-red-500 hover:bg-red-900/20 uppercase tracking-widest text-xs"
                >
                    Return to Void
                </button>
              </div>
          </div>
      );
  }

  if (!gameStarted) {
      return <GenreSelection onSelectGenre={handleStartGame} />;
  }

  const currentSceneEntry = gameState.messages.length > 0 
        ? gameState.messages[gameState.messages.length - 1] 
        : null;

  return (
    <div className="h-[100dvh] w-screen bg-black text-obsidian-200 flex flex-col font-mono overflow-hidden selection:bg-gold-600/30 selection:text-gold-200 relative">
      
      {/* Floating HUD */}
      <HUD 
          stats={gameState.currentStats} 
          onToggleCharacter={toggleCharacterSheet}
          onToggleInventory={toggleInventory}
          onToggleImageGeneration={toggleImageGeneration}
          onToggleTextSpeed={toggleTextSpeed}
          showCharacterSheet={gameState.showCharacterSheet}
          showInventory={gameState.showInventory}
          imageGenerationEnabled={imageGenerationEnabled}
          textSpeed={textSpeed}
      />

      {/* Floating Location Indicator (Top Left) */}
      <div className="absolute top-2 left-2 z-30 pointer-events-none">
          <h1 className="text-[10px] md:text-xs font-bold text-obsidian-500 uppercase tracking-[0.3em] mb-0.5">
             ECHOES OF AETHERIA
          </h1>
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-gold-500 rounded-full animate-pulse"></div>
            <span className="text-sm md:text-lg text-obsidian-200 italic tracking-wide drop-shadow-lg">
                {gameState.currentStats.locationName}
            </span>
          </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-obsidian-900/20 via-black to-black pointer-events-none" />

        <main className="flex-1 relative flex flex-col min-h-0 w-full">
            <StoryFeed 
                latestEntry={currentSceneEntry}
                choices={gameState.lastSegment?.choices || []}
                isGameOver={gameState.isGameOver}
                isLoading={gameState.isLoading}
                onChoiceSelected={handleChoice}
                textSpeed={textSpeed}
            />
        </main>
        
        {/* Overlays */}
        <InventoryPanel 
            items={gameState.currentStats.inventory} 
            isOpen={gameState.showInventory}
            onClose={toggleInventory}
        />

        {gameState.showCharacterSheet && (
            <div className="absolute inset-0 z-50">
                <CharacterSheet stats={gameState.currentStats} />
                <button 
                    onClick={toggleCharacterSheet}
                    className="absolute top-4 right-4 text-white z-50 p-2"
                >
                    &times;
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default App;