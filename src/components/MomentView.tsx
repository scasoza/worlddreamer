import React, { useState, useRef, useEffect } from 'react';
import { useWorld } from '../context/WorldContext';
import { answerWorldQuestion, generateLocationDetail } from '../services/ai';
import { v4 as uuidv4 } from 'uuid';
import type { LoreEntry } from '../types';
import './MomentView.css';

export function MomentView() {
  const {
    getCurrentWorld,
    getCurrentLocation,
    setScreen,
    driftToLocation,
    addLoreEntry,
    state,
  } = useWorld();

  const [showAsk, setShowAsk] = useState(false);
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [detailResponse, setDetailResponse] = useState<string | null>(null);

  const contentRef = useRef<HTMLDivElement>(null);

  const world = getCurrentWorld();
  const location = getCurrentLocation();

  useEffect(() => {
    // Reset state when location changes
    setShowAsk(false);
    setResponse(null);
    setDetailResponse(null);
    setShowDetails(false);
  }, [location?.id]);

  if (!world || !location) {
    return (
      <div className="moment-view screen">
        <p className="text-center text-secondary">No location found</p>
      </div>
    );
  }

  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setTouchStart({ x: clientX, y: clientY });
  };

  const handleTouchEnd = (e: React.TouchEvent | React.MouseEvent) => {
    if (!touchStart) return;

    const clientX = 'changedTouches' in e ? e.changedTouches[0].clientX : e.clientX;
    const clientY = 'changedTouches' in e ? e.changedTouches[0].clientY : e.clientY;

    const deltaX = clientX - touchStart.x;
    const deltaY = clientY - touchStart.y;
    const minSwipe = 50;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (Math.abs(deltaX) > minSwipe) {
        if (deltaX > 0) {
          // Swipe right - go back or explore
          driftToLocation('right');
        } else {
          // Swipe left - explore
          driftToLocation('left');
        }
      }
    } else {
      // Vertical swipe
      if (Math.abs(deltaY) > minSwipe) {
        if (deltaY < 0) {
          // Swipe up - ask
          setShowAsk(true);
        } else {
          // Swipe down - show details
          setShowDetails(true);
        }
      }
    }

    setTouchStart(null);
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isAsking) return;

    setIsAsking(true);
    setResponse(null);

    try {
      const result = await answerWorldQuestion(world, location, question);
      setResponse(result.response);

      // Add new lore if generated
      if (result.newLore && result.newLore.title) {
        const lore: LoreEntry = {
          id: uuidv4(),
          title: result.newLore.title,
          category: result.newLore.category || 'mystery',
          content: result.newLore.content || '',
          discoveredAt: Date.now(),
          discoveredVia: 'question',
          sourceLocationId: location.id,
          connectedLoreIds: [],
          importance: result.newLore.importance || 'minor',
          isSecret: false,
          tags: [],
        };
        addLoreEntry(lore);
      }

      setQuestion('');
    } catch (error) {
      console.error('Failed to get answer:', error);
      setResponse('The world remains silent... Try again.');
    } finally {
      setIsAsking(false);
    }
  };

  const handleImageClick = async () => {
    if (state.isLoading) return;

    // Generate detail about the location
    try {
      const result = await generateLocationDetail(world, location, 'the scene before you');
      setDetailResponse(result.description);

      if (result.newLore && result.newLore.title) {
        const lore: LoreEntry = {
          id: uuidv4(),
          title: result.newLore.title,
          category: result.newLore.category || 'mystery',
          content: result.newLore.content || '',
          discoveredAt: Date.now(),
          discoveredVia: 'detail',
          sourceLocationId: location.id,
          connectedLoreIds: [],
          importance: result.newLore.importance || 'minor',
          isSecret: false,
          tags: [],
        };
        addLoreEntry(lore);
      }
    } catch (error) {
      console.error('Failed to get detail:', error);
    }
  };

  // Generate a simple visual based on location
  const getLocationBackground = () => {
    const colors = world.aesthetic.colorPalette;
    const c1 = colors[0] || '#2d3436';
    const c2 = colors[1] || '#636e72';
    const c3 = colors[2] || '#b2bec3';

    return `linear-gradient(135deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`;
  };

  return (
    <div className="moment-view screen">
      {/* Top Bar */}
      <div className="moment-topbar">
        <button className="btn btn-ghost" onClick={() => setScreen('launch')}>
          ←
        </button>
        <span className="world-name-small">{world.name}</span>
        <button className="btn btn-ghost" onClick={() => setShowMenu(!showMenu)}>
          ⋮
        </button>
      </div>

      {/* Menu */}
      {showMenu && (
        <div className="moment-menu card">
          <button onClick={() => { setScreen('map'); setShowMenu(false); }}>
            Map
          </button>
          <button onClick={() => { setScreen('codex'); setShowMenu(false); }}>
            Codex
          </button>
          <button onClick={() => { setScreen('characters'); setShowMenu(false); }}>
            Characters
          </button>
          <button onClick={() => { setScreen('settings'); setShowMenu(false); }}>
            Settings
          </button>
        </div>
      )}

      {/* Main Content */}
      <div
        ref={contentRef}
        className="moment-content"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleTouchStart}
        onMouseUp={handleTouchEnd}
      >
        {/* Location Image Area */}
        <div
          className="location-image"
          style={{ background: getLocationBackground() }}
          onClick={handleImageClick}
        >
          {location.imageUrl ? (
            <img src={location.imageUrl} alt={location.name} />
          ) : (
            <div className="location-placeholder">
              <span className="location-icon">◇</span>
            </div>
          )}

          {/* Loading overlay */}
          {state.isLoading && (
            <div className="loading-overlay">
              <div className="loading-mist" />
            </div>
          )}

          {/* Detail Response Popup */}
          {detailResponse && (
            <div className="detail-popup animate-fade-in" onClick={() => setDetailResponse(null)}>
              <p>{detailResponse}</p>
              <span className="dismiss-hint">tap to dismiss</span>
            </div>
          )}
        </div>

        {/* Location Info */}
        <div className="location-info">
          <h1 className="location-name">{location.name}</h1>
          <p className="location-description">{location.description}</p>

          {location.whisper && (
            <p className="location-whisper">"{location.whisper}"</p>
          )}

          {/* Navigation Hints */}
          <div className="navigation-hints">
            <span className="hint">← swipe to explore →</span>
            <span className="hint">↑ swipe up to ask</span>
          </div>
        </div>
      </div>

      {/* Details Panel */}
      {showDetails && (
        <div className="details-panel animate-fade-in" onClick={() => setShowDetails(false)}>
          <div className="details-content card" onClick={(e) => e.stopPropagation()}>
            <h2>{location.name}</h2>
            <p>{location.fullDescription || location.description}</p>

            {location.tags.length > 0 && (
              <div className="tags">
                {location.tags.map((tag, i) => (
                  <span key={i} className="tag">{tag}</span>
                ))}
              </div>
            )}

            {location.connectedLocationIds.length > 0 && (
              <div className="connections">
                <h3>Connected Places</h3>
                <p>{location.connectedLocationIds.length} locations</p>
              </div>
            )}

            <p className="visits">Visited {location.visitCount} times</p>

            <button className="btn btn-ghost" onClick={() => setShowDetails(false)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Ask Panel */}
      {showAsk && (
        <div className="ask-panel">
          <div className="ask-content card">
            <button className="close-ask" onClick={() => setShowAsk(false)}>×</button>

            <form onSubmit={handleAsk}>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask the world..."
                autoFocus
                disabled={isAsking}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isAsking || !question.trim()}
              >
                {isAsking ? 'Listening...' : 'Ask'}
              </button>
            </form>

            {response && (
              <div className="ask-response animate-fade-in">
                <p>{response}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
