import React from 'react';
import { useWorld } from '../context/WorldContext';
import './LaunchScreen.css';

export function LaunchScreen() {
  const { state, setScreen, selectWorld, deleteWorld } = useWorld();
  const hasWorlds = state.worlds.length > 0;

  const handleNewWorld = () => {
    if (!state.apiKeyConfigured) {
      setScreen('settings');
    } else {
      setScreen('seed-input');
    }
  };

  const handleWorldClick = (worldId: string) => {
    selectWorld(worldId);
  };

  const handleDeleteWorld = (e: React.MouseEvent, worldId: string) => {
    e.stopPropagation();
    if (confirm('Delete this world? This cannot be undone.')) {
      deleteWorld(worldId);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="launch-screen screen">
      <div className="launch-content">
        <h1 className="launch-title animate-fade-in">Drift</h1>

        {hasWorlds ? (
          <>
            <p className="launch-subtitle animate-fade-in">Your worlds await</p>

            <div className="worlds-grid animate-fade-in-up">
              {state.worlds.map((world) => (
                <div
                  key={world.id}
                  className="world-card"
                  onClick={() => handleWorldClick(world.id)}
                  style={{
                    '--world-color': world.aesthetic.colorPalette[0] || '#74b9ff',
                  } as React.CSSProperties}
                >
                  <div className="world-card-bg" />
                  <div className="world-card-content">
                    <h3 className="world-name">{world.name}</h3>
                    <p className="world-meta">
                      {world.locations.length} {world.locations.length === 1 ? 'place' : 'places'} explored
                    </p>
                    <p className="world-date">{formatDate(world.lastVisitedAt)}</p>
                  </div>
                  <button
                    className="world-delete"
                    onClick={(e) => handleDeleteWorld(e, world.id)}
                    title="Delete world"
                  >
                    ×
                  </button>
                </div>
              ))}

              <button className="world-card new-world-card" onClick={handleNewWorld}>
                <div className="new-world-icon">+</div>
                <span>New World</span>
              </button>
            </div>
          </>
        ) : (
          <div className="launch-first-time animate-fade-in-up">
            <button className="begin-button animate-pulse" onClick={handleNewWorld}>
              <span className="begin-circle" />
              <span className="begin-text">Touch to begin</span>
            </button>
          </div>
        )}

        <button
          className="settings-button btn btn-ghost"
          onClick={() => setScreen('settings')}
        >
          Settings
        </button>
      </div>
    </div>
  );
}
