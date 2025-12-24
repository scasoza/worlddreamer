import type { World } from '../types';

const STORAGE_KEYS = {
  WORLDS: 'drift_worlds',
  CURRENT_WORLD: 'drift_current_world',
  API_KEY: 'drift_api_key',
  SETTINGS: 'drift_settings',
};

// Save all worlds
export function saveWorlds(worlds: World[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WORLDS, JSON.stringify(worlds));
  } catch (e) {
    console.error('Failed to save worlds:', e);
  }
}

// Load all worlds
export function loadWorlds(): World[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.WORLDS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load worlds:', e);
    return [];
  }
}

// Save current world ID
export function saveCurrentWorldId(worldId: string | undefined): void {
  try {
    if (worldId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_WORLD, worldId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_WORLD);
    }
  } catch (e) {
    console.error('Failed to save current world ID:', e);
  }
}

// Load current world ID
export function loadCurrentWorldId(): string | undefined {
  try {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_WORLD) || undefined;
  } catch (e) {
    console.error('Failed to load current world ID:', e);
    return undefined;
  }
}

// Save API key (encrypted in production, plain for demo)
export function saveApiKey(apiKey: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
  } catch (e) {
    console.error('Failed to save API key:', e);
  }
}

// Load API key
export function loadApiKey(): string | undefined {
  try {
    return localStorage.getItem(STORAGE_KEYS.API_KEY) || undefined;
  } catch (e) {
    console.error('Failed to load API key:', e);
    return undefined;
  }
}

// Clear API key
export function clearApiKey(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.API_KEY);
  } catch (e) {
    console.error('Failed to clear API key:', e);
  }
}

// Update a single world
export function updateWorld(world: World): void {
  const worlds = loadWorlds();
  const index = worlds.findIndex(w => w.id === world.id);
  if (index >= 0) {
    worlds[index] = world;
  } else {
    worlds.push(world);
  }
  saveWorlds(worlds);
}

// Delete a world
export function deleteWorld(worldId: string): void {
  const worlds = loadWorlds().filter(w => w.id !== worldId);
  saveWorlds(worlds);

  // Clear current world if it was deleted
  if (loadCurrentWorldId() === worldId) {
    saveCurrentWorldId(undefined);
  }
}

// Get storage usage info
export function getStorageInfo(): { used: number; available: number } {
  let used = 0;
  try {
    for (const key of Object.keys(localStorage)) {
      used += localStorage.getItem(key)?.length || 0;
    }
  } catch (e) {
    console.error('Failed to calculate storage usage:', e);
  }

  // Estimate 5MB available (typical localStorage limit)
  return {
    used,
    available: 5 * 1024 * 1024,
  };
}

// Export world as JSON
export function exportWorld(world: World): string {
  return JSON.stringify(world, null, 2);
}

// Import world from JSON
export function importWorld(json: string): World {
  const world = JSON.parse(json) as World;
  // Validate basic structure
  if (!world.id || !world.name || !world.aesthetic) {
    throw new Error('Invalid world data');
  }
  return world;
}
