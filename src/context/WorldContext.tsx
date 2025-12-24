import { createContext, useContext, useReducer, useEffect, type ReactNode, type Dispatch } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { World, Location, Character, LoreEntry, ExplorationEvent, AppState, AppScreen } from '../types';
import { saveWorlds, loadWorlds, saveCurrentWorldId, loadCurrentWorldId, loadApiKey, saveApiKey } from '../services/storage';
import { initializeAI, isAIInitialized, generateWorldFromSeed, generateNewLocation } from '../services/ai';

// Action types
type Action =
  | { type: 'SET_SCREEN'; screen: AppScreen }
  | { type: 'SET_LOADING'; isLoading: boolean }
  | { type: 'SET_ERROR'; error?: string }
  | { type: 'LOAD_WORLDS'; worlds: World[] }
  | { type: 'CREATE_WORLD'; world: World }
  | { type: 'UPDATE_WORLD'; world: World }
  | { type: 'DELETE_WORLD'; worldId: string }
  | { type: 'SELECT_WORLD'; worldId: string }
  | { type: 'SET_API_KEY'; configured: boolean }
  | { type: 'ADD_LOCATION'; worldId: string; location: Location }
  | { type: 'UPDATE_LOCATION'; worldId: string; location: Location }
  | { type: 'ADD_CHARACTER'; worldId: string; character: Character }
  | { type: 'UPDATE_CHARACTER'; worldId: string; character: Character }
  | { type: 'ADD_LORE'; worldId: string; lore: LoreEntry }
  | { type: 'ADD_EXPLORATION_EVENT'; worldId: string; event: ExplorationEvent }
  | { type: 'SET_CURRENT_LOCATION'; worldId: string; locationId: string };

const initialState: AppState = {
  currentScreen: 'launch',
  worlds: [],
  currentWorldId: undefined,
  isLoading: false,
  error: undefined,
  apiKeyConfigured: false,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, currentScreen: action.screen };
    case 'SET_LOADING':
      return { ...state, isLoading: action.isLoading };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'LOAD_WORLDS':
      return { ...state, worlds: action.worlds };
    case 'CREATE_WORLD':
      return { ...state, worlds: [...state.worlds, action.world] };
    case 'UPDATE_WORLD':
      return {
        ...state,
        worlds: state.worlds.map(w => w.id === action.world.id ? action.world : w),
      };
    case 'DELETE_WORLD':
      return {
        ...state,
        worlds: state.worlds.filter(w => w.id !== action.worldId),
        currentWorldId: state.currentWorldId === action.worldId ? undefined : state.currentWorldId,
      };
    case 'SELECT_WORLD':
      return { ...state, currentWorldId: action.worldId };
    case 'SET_API_KEY':
      return { ...state, apiKeyConfigured: action.configured };
    case 'ADD_LOCATION': {
      const world = state.worlds.find(w => w.id === action.worldId);
      if (!world) return state;
      return {
        ...state,
        worlds: state.worlds.map(w =>
          w.id === action.worldId
            ? { ...w, locations: [...w.locations, action.location] }
            : w
        ),
      };
    }
    case 'UPDATE_LOCATION': {
      return {
        ...state,
        worlds: state.worlds.map(w =>
          w.id === action.worldId
            ? {
              ...w,
              locations: w.locations.map(l =>
                l.id === action.location.id ? action.location : l
              ),
            }
            : w
        ),
      };
    }
    case 'ADD_CHARACTER': {
      return {
        ...state,
        worlds: state.worlds.map(w =>
          w.id === action.worldId
            ? { ...w, characters: [...w.characters, action.character] }
            : w
        ),
      };
    }
    case 'UPDATE_CHARACTER': {
      return {
        ...state,
        worlds: state.worlds.map(w =>
          w.id === action.worldId
            ? {
              ...w,
              characters: w.characters.map(c =>
                c.id === action.character.id ? action.character : c
              ),
            }
            : w
        ),
      };
    }
    case 'ADD_LORE': {
      return {
        ...state,
        worlds: state.worlds.map(w =>
          w.id === action.worldId
            ? { ...w, lore: [...w.lore, action.lore] }
            : w
        ),
      };
    }
    case 'ADD_EXPLORATION_EVENT': {
      return {
        ...state,
        worlds: state.worlds.map(w =>
          w.id === action.worldId
            ? { ...w, explorationHistory: [...w.explorationHistory, action.event] }
            : w
        ),
      };
    }
    case 'SET_CURRENT_LOCATION': {
      return {
        ...state,
        worlds: state.worlds.map(w =>
          w.id === action.worldId
            ? { ...w, currentLocationId: action.locationId, lastVisitedAt: Date.now() }
            : w
        ),
      };
    }
    default:
      return state;
  }
}

interface WorldContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  // Helper functions
  getCurrentWorld: () => World | undefined;
  getCurrentLocation: () => Location | undefined;
  setScreen: (screen: AppScreen) => void;
  configureApiKey: (apiKey: string) => void;
  createNewWorld: (seed: string) => Promise<void>;
  selectWorld: (worldId: string) => void;
  deleteWorld: (worldId: string) => void;
  driftToLocation: (direction: 'left' | 'right' | 'forward') => Promise<void>;
  visitLocation: (locationId: string) => void;
  addLoreEntry: (lore: LoreEntry) => void;
}

const WorldContext = createContext<WorldContextValue | null>(null);

export function WorldProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load initial state from storage
  useEffect(() => {
    const worlds = loadWorlds();
    const currentWorldId = loadCurrentWorldId();
    const apiKey = loadApiKey();

    dispatch({ type: 'LOAD_WORLDS', worlds });
    if (currentWorldId) {
      dispatch({ type: 'SELECT_WORLD', worldId: currentWorldId });
    }
    if (apiKey) {
      initializeAI(apiKey);
      dispatch({ type: 'SET_API_KEY', configured: true });
    }
  }, []);

  // Persist worlds on change
  useEffect(() => {
    if (state.worlds.length > 0) {
      saveWorlds(state.worlds);
    }
  }, [state.worlds]);

  // Persist current world on change
  useEffect(() => {
    saveCurrentWorldId(state.currentWorldId);
  }, [state.currentWorldId]);

  // Helper functions
  const getCurrentWorld = () => state.worlds.find(w => w.id === state.currentWorldId);

  const getCurrentLocation = () => {
    const world = getCurrentWorld();
    if (!world?.currentLocationId) return undefined;
    return world.locations.find(l => l.id === world.currentLocationId);
  };

  const setScreen = (screen: AppScreen) => {
    dispatch({ type: 'SET_SCREEN', screen });
  };

  const configureApiKey = (apiKey: string) => {
    saveApiKey(apiKey);
    initializeAI(apiKey);
    dispatch({ type: 'SET_API_KEY', configured: true });
  };

  const createNewWorld = async (seed: string) => {
    if (!isAIInitialized()) {
      dispatch({ type: 'SET_ERROR', error: 'Please configure your API key first' });
      return;
    }

    dispatch({ type: 'SET_LOADING', isLoading: true });
    dispatch({ type: 'SET_SCREEN', screen: 'generating' });

    try {
      const result = await generateWorldFromSeed(seed || 'mysterious forgotten realm');

      const worldId = uuidv4();
      const locationId = uuidv4();
      const now = Date.now();

      // Create first location
      const firstLocation: Location = {
        id: locationId,
        name: result.firstLocation.name || 'The Beginning',
        description: result.firstLocation.description || 'A place shrouded in mystery.',
        whisper: result.firstLocation.whisper,
        imagePrompt: result.firstLocation.imagePrompt,
        tags: result.firstLocation.tags || [],
        ambientAudioDescription: result.firstLocation.ambientAudioDescription,
        detailImages: [],
        coordinates: { x: 0, y: 0 },
        connectedLocationIds: [],
        characterIds: [],
        loreIds: [],
        visitCount: 1,
        firstVisitedAt: now,
        lastVisitedAt: now,
        secrets: [],
        timeState: {
          currentSeason: 'unknown',
          currentTimeOfDay: 'dusk',
          changesOverTime: true,
          evolutionNotes: [],
        },
      };

      // Create initial lore entries
      const loreEntries: LoreEntry[] = (result.initialLore || []).map((l) => ({
        id: uuidv4(),
        title: l.title || 'Ancient Knowledge',
        category: l.category || 'mystery',
        content: l.content || '',
        discoveredAt: now,
        discoveredVia: 'exploration',
        sourceLocationId: locationId,
        connectedLoreIds: [],
        importance: l.importance || 'minor',
        isSecret: false,
        tags: [],
      }));

      // Create world
      const world: World = {
        id: worldId,
        name: result.name || 'Unnamed World',
        seed,
        createdAt: now,
        lastVisitedAt: now,
        aesthetic: result.aesthetic || {
          colorPalette: ['#2d3436', '#636e72', '#b2bec3', '#dfe6e9', '#74b9ff'],
          mood: 'mysterious',
          era: 'timeless',
          keywords: ['forgotten', 'ancient', 'ethereal'],
          visualStyle: 'painterly',
        },
        locations: [firstLocation],
        characters: [],
        lore: loreEntries,
        relationships: [],
        currentLocationId: locationId,
        explorationHistory: [
          {
            id: uuidv4(),
            timestamp: now,
            type: 'arrival',
            locationId,
          },
        ],
      };

      dispatch({ type: 'CREATE_WORLD', world });
      dispatch({ type: 'SELECT_WORLD', worldId });
      dispatch({ type: 'SET_SCREEN', screen: 'moment' });
    } catch (error) {
      console.error('Failed to create world:', error);
      dispatch({ type: 'SET_ERROR', error: 'Failed to generate world. Please try again.' });
      dispatch({ type: 'SET_SCREEN', screen: 'seed-input' });
    } finally {
      dispatch({ type: 'SET_LOADING', isLoading: false });
    }
  };

  const selectWorld = (worldId: string) => {
    dispatch({ type: 'SELECT_WORLD', worldId });
    dispatch({ type: 'SET_SCREEN', screen: 'moment' });
  };

  const deleteWorld = (worldId: string) => {
    dispatch({ type: 'DELETE_WORLD', worldId });
  };

  const driftToLocation = async (direction: 'left' | 'right' | 'forward') => {
    const world = getCurrentWorld();
    const currentLocation = getCurrentLocation();

    if (!world || !currentLocation) return;

    dispatch({ type: 'SET_LOADING', isLoading: true });

    try {
      // Check for existing connections first
      const existingConnections = currentLocation.connectedLocationIds
        .map(id => world.locations.find(l => l.id === id))
        .filter(Boolean) as Location[];

      let targetLocation: Location;

      if (existingConnections.length > 0 && Math.random() > 0.5) {
        // Sometimes revisit an existing connection
        targetLocation = existingConnections[Math.floor(Math.random() * existingConnections.length)];
      } else {
        // Generate new location
        const result = await generateNewLocation(world, currentLocation, direction);

        const locationId = uuidv4();
        const now = Date.now();

        // Calculate new coordinates based on direction
        const directionOffset = {
          left: { x: -1, y: 0 },
          right: { x: 1, y: 0 },
          forward: { x: 0, y: 1 },
        };

        targetLocation = {
          id: locationId,
          name: result.name || 'Unknown Place',
          description: result.description || 'A place yet to be understood.',
          whisper: result.whisper,
          imagePrompt: result.imagePrompt,
          tags: result.tags || [],
          ambientAudioDescription: result.ambientAudioDescription,
          detailImages: [],
          coordinates: {
            x: currentLocation.coordinates.x + directionOffset[direction].x,
            y: currentLocation.coordinates.y + directionOffset[direction].y,
          },
          connectedLocationIds: [currentLocation.id],
          characterIds: [],
          loreIds: [],
          visitCount: 1,
          firstVisitedAt: now,
          lastVisitedAt: now,
          secrets: (result.secrets || []).map(s => ({
            id: uuidv4(),
            hint: s.hint || '',
            revealCondition: s.revealCondition || '',
            content: s.content || '',
            revealed: false,
          })),
          timeState: {
            currentSeason: 'unknown',
            currentTimeOfDay: 'dusk',
            changesOverTime: true,
            evolutionNotes: [],
          },
        };

        // Add new location
        dispatch({ type: 'ADD_LOCATION', worldId: world.id, location: targetLocation });

        // Update current location to include connection
        const updatedCurrentLocation: Location = {
          ...currentLocation,
          connectedLocationIds: [...currentLocation.connectedLocationIds, locationId],
        };
        dispatch({ type: 'UPDATE_LOCATION', worldId: world.id, location: updatedCurrentLocation });
      }

      // Navigate to target
      targetLocation = {
        ...targetLocation,
        visitCount: targetLocation.visitCount + 1,
        lastVisitedAt: Date.now(),
      };
      dispatch({ type: 'UPDATE_LOCATION', worldId: world.id, location: targetLocation });
      dispatch({ type: 'SET_CURRENT_LOCATION', worldId: world.id, locationId: targetLocation.id });

      // Add exploration event
      dispatch({
        type: 'ADD_EXPLORATION_EVENT',
        worldId: world.id,
        event: {
          id: uuidv4(),
          timestamp: Date.now(),
          type: 'arrival',
          locationId: targetLocation.id,
        },
      });
    } catch (error) {
      console.error('Failed to drift:', error);
      dispatch({ type: 'SET_ERROR', error: 'Failed to explore. The path is unclear.' });
    } finally {
      dispatch({ type: 'SET_LOADING', isLoading: false });
    }
  };

  const visitLocation = (locationId: string) => {
    const world = getCurrentWorld();
    if (!world) return;

    const location = world.locations.find(l => l.id === locationId);
    if (!location) return;

    const updatedLocation: Location = {
      ...location,
      visitCount: location.visitCount + 1,
      lastVisitedAt: Date.now(),
    };

    dispatch({ type: 'UPDATE_LOCATION', worldId: world.id, location: updatedLocation });
    dispatch({ type: 'SET_CURRENT_LOCATION', worldId: world.id, locationId });
    dispatch({ type: 'SET_SCREEN', screen: 'moment' });
  };

  const addLoreEntry = (lore: LoreEntry) => {
    const world = getCurrentWorld();
    if (!world) return;
    dispatch({ type: 'ADD_LORE', worldId: world.id, lore });
  };

  const value: WorldContextValue = {
    state,
    dispatch,
    getCurrentWorld,
    getCurrentLocation,
    setScreen,
    configureApiKey,
    createNewWorld,
    selectWorld,
    deleteWorld,
    driftToLocation,
    visitLocation,
    addLoreEntry,
  };

  return (
    <WorldContext.Provider value={value}>
      {children}
    </WorldContext.Provider>
  );
}

export function useWorld() {
  const context = useContext(WorldContext);
  if (!context) {
    throw new Error('useWorld must be used within a WorldProvider');
  }
  return context;
}
