// Core data types for Drift worldbuilding app

export interface Aesthetic {
  colorPalette: string[];
  mood: string;
  era: string;
  keywords: string[];
  visualStyle: string;
}

export interface TimeState {
  currentSeason: string;
  currentTimeOfDay: string;
  changesOverTime: boolean;
  evolutionNotes: string[];
}

export interface Secret {
  id: string;
  hint: string;
  revealCondition: string;
  revealed: boolean;
  revealedAt?: number;
  content: string;
  connectedLoreId?: string;
}

export interface DetailImage {
  id: string;
  imageUrl: string;
  description: string;
  boundingBox: { x: number; y: number; width: number; height: number };
  promptUsed: string;
  discoveredLore: string[];
}

export interface Location {
  id: string;
  name: string;
  description: string;
  fullDescription?: string;
  imageUrl?: string;
  imagePrompt?: string;
  detailImages: DetailImage[];
  ambientAudioDescription?: string;
  coordinates: { x: number; y: number };
  connectedLocationIds: string[];
  characterIds: string[];
  loreIds: string[];
  visitCount: number;
  firstVisitedAt?: number;
  lastVisitedAt?: number;
  tags: string[];
  secrets: Secret[];
  timeState: TimeState;
  whisper?: string;
}

export interface ConversationTurn {
  id: string;
  timestamp: number;
  speaker: 'user' | 'character';
  content: string;
  emotionalTone?: string;
  revealedLoreIds: string[];
}

export interface Character {
  id: string;
  name: string;
  title: string;
  portraitUrl?: string;
  portraitPrompt?: string;
  visualDescription: string;
  voiceDescription?: string;
  personality: string;
  background: string;
  secrets: string[];
  homeLocationId: string;
  currentLocationId: string;
  relationshipToPlayer: string;
  conversationHistory: ConversationTurn[];
  knownLoreIds: string[];
  firstMetAt?: number;
  lastSpokenAt?: number;
  meetingCount: number;
  speechStyle?: string;
}

export type LoreCategory =
  | 'history'
  | 'culture'
  | 'geography'
  | 'mythology'
  | 'technology'
  | 'nature'
  | 'mystery';

export type DiscoveryMethod =
  | 'exploration'
  | 'conversation'
  | 'detail'
  | 'question'
  | 'inference';

export interface LoreEntry {
  id: string;
  title: string;
  category: LoreCategory;
  content: string;
  discoveredAt: number;
  discoveredVia: DiscoveryMethod;
  sourceLocationId?: string;
  sourceCharacterId?: string;
  connectedLoreIds: string[];
  importance: 'minor' | 'significant' | 'major';
  isSecret: boolean;
  tags: string[];
}

export interface Relationship {
  id: string;
  entityAId: string;
  entityAType: 'location' | 'character' | 'lore';
  entityBId: string;
  entityBType: 'location' | 'character' | 'lore';
  relationshipType: string;
  strength: number;
  description: string;
}

export type ExplorationEventType =
  | 'arrival'
  | 'departure'
  | 'detail_view'
  | 'question'
  | 'conversation'
  | 'upload';

export interface ExplorationEvent {
  id: string;
  timestamp: number;
  type: ExplorationEventType;
  locationId: string;
  details?: Record<string, unknown>;
}

export interface World {
  id: string;
  name: string;
  seed: string;
  createdAt: number;
  lastVisitedAt: number;
  aesthetic: Aesthetic;
  locations: Location[];
  characters: Character[];
  lore: LoreEntry[];
  relationships: Relationship[];
  currentLocationId?: string;
  explorationHistory: ExplorationEvent[];
}

// App state
export type AppScreen =
  | 'launch'
  | 'seed-input'
  | 'generating'
  | 'moment'
  | 'map'
  | 'codex'
  | 'characters'
  | 'settings'
  | 'conversation';

export interface AppState {
  currentScreen: AppScreen;
  worlds: World[];
  currentWorldId?: string;
  isLoading: boolean;
  error?: string;
  apiKeyConfigured: boolean;
}
