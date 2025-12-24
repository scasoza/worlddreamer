import React, { useState } from 'react';
import { useWorld } from '../context/WorldContext';
import './SeedInputScreen.css';

const placeholderExamples = [
  'rust',
  'cathedral',
  'the last summer',
  'forgotten',
  'beneath the waves',
  'clockwork hearts',
  'whispered names',
  'endless autumn',
];

export function SeedInputScreen() {
  const { createNewWorld, setScreen, state } = useWorld();
  const [seed, setSeed] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % placeholderExamples.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createNewWorld(seed.trim());
  };

  const handleJustDrift = () => {
    createNewWorld('');
  };

  return (
    <div className="seed-screen screen">
      <button className="back-button btn btn-ghost" onClick={() => setScreen('launch')}>
        ← Back
      </button>

      <div className="seed-content">
        <h2 className="seed-title animate-fade-in">
          Begin with something.
          <br />
          <span className="text-secondary">Or nothing at all.</span>
        </h2>

        <form onSubmit={handleSubmit} className="seed-form animate-fade-in-up">
          <div className="seed-input-group">
            <input
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              placeholder={placeholderExamples[placeholderIndex]}
              className="seed-input"
              autoFocus
            />
            <p className="seed-hint">a word, a feeling, a place...</p>
          </div>

          <div className="seed-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={state.isLoading}
            >
              Create World
            </button>

            <button
              type="button"
              className="btn btn-ghost just-drift"
              onClick={handleJustDrift}
              disabled={state.isLoading}
            >
              or just drift
            </button>
          </div>
        </form>

        {state.error && (
          <p className="error-message">{state.error}</p>
        )}
      </div>
    </div>
  );
}
