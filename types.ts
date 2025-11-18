export enum ItemType {
  WEAPON = 'WEAPON',
  POTION = 'POTION',
  KEY = 'KEY',
  MISC = 'MISC'
}

export interface Attributes {
  strength: number;
  agility: number;
  intelligence: number;
  charisma: number;
}

export interface CombatState {
  isInCombat: boolean;
  enemyName: string | null;
  enemyHp: number;
  enemyMaxHp: number;
}

export interface GameStats {
  hp: number;
  maxHp: number;
  xp: number;
  nextLevelXp: number;
  level: number;
  gold: number;
  attributes: Attributes;
  combat: CombatState;
  inventory: string[];
  locationName: string;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
}

export interface Choice {
  id: string;
  label: string;
  actionType: 'aggressive' | 'diplomatic' | 'stealth' | 'neutral' | 'magic' | 'item' | 'flee';
}

// Recursive partial type for deep updates
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export interface StorySegment {
  narrative: string;
  choices: Choice[];
  statsUpdate?: DeepPartial<GameStats>; // The AI might update stats
  isGameOver: boolean;
  visualCue?: string; // A short description for a potential image generator or UI mood
  imageUrl?: string; // URL for the generated scene image
}

export interface LogEntry {
  id: string;
  type: 'narrative' | 'user-action';
  content: string;
  imageUrl?: string;
  imagePending?: boolean; // If true, show skeleton
  timestamp: number;
}

export interface GameState {
  messages: LogEntry[];
  currentStats: GameStats;
  isLoading: boolean;
  isGameOver: boolean;
  lastSegment: StorySegment | null;
  showCharacterSheet: boolean;
  showInventory: boolean;
}