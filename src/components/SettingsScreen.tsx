import { useState } from 'react';
import { useWorld } from '../context/WorldContext';
import { loadApiKey } from '../services/storage';
import './SettingsScreen.css';

export function SettingsScreen() {
  const { setScreen, configureApiKey, state } = useWorld();
  const [apiKey, setApiKey] = useState(loadApiKey() || '');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveKey = () => {
    if (apiKey.trim()) {
      configureApiKey(apiKey.trim());
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleBack = () => {
    if (state.worlds.length > 0 || state.apiKeyConfigured) {
      setScreen('launch');
    }
  };

  return (
    <div className="settings-screen screen">
      <div className="settings-header">
        <button className="btn btn-ghost" onClick={handleBack}>
          ← Back
        </button>
        <h1>Settings</h1>
      </div>

      <div className="settings-content">
        <section className="settings-section">
          <h2>API Configuration</h2>
          <p className="settings-desc">
            Drift uses Google's Gemini AI to generate worlds. Enter your API key to begin.
          </p>

          <div className="api-key-input">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key"
            />
            <button
              type="button"
              className="show-key-btn"
              onClick={() => setShowKey(!showKey)}
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>

          <div className="api-key-actions">
            <button
              className="btn btn-primary"
              onClick={handleSaveKey}
              disabled={!apiKey.trim()}
            >
              {saved ? 'Saved!' : 'Save Key'}
            </button>

            {state.apiKeyConfigured && (
              <span className="key-status">Key configured</span>
            )}
          </div>

          <p className="api-key-help">
            Get your free API key at{' '}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google AI Studio
            </a>
          </p>
        </section>

        <section className="settings-section">
          <h2>About Drift</h2>
          <p className="settings-desc">
            A vibe-based worldbuilding experience. Explore procedurally generated
            worlds through intuitive gestures and natural curiosity.
          </p>

          <div className="about-info">
            <p><strong>Version:</strong> 1.0.0</p>
            <p><strong>Worlds created:</strong> {state.worlds.length}</p>
          </div>
        </section>

        <section className="settings-section">
          <h2>Controls</h2>
          <ul className="controls-list">
            <li><span>Swipe left/right</span> Explore new locations</li>
            <li><span>Swipe up</span> Ask the world a question</li>
            <li><span>Swipe down</span> View location details</li>
            <li><span>Tap image</span> Discover hidden details</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
