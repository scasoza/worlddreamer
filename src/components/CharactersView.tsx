import React, { useState } from 'react';
import { useWorld } from '../context/WorldContext';
import { generateCharacterResponse } from '../services/ai';
import { v4 as uuidv4 } from 'uuid';
import type { Character, ConversationTurn, LoreEntry } from '../types';
import './CharactersView.css';

export function CharactersView() {
  const {
    getCurrentWorld,
    getCurrentLocation,
    setScreen,
    dispatch,
    addLoreEntry,
  } = useWorld();
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const world = getCurrentWorld();
  const currentLocation = getCurrentLocation();

  if (!world) {
    return (
      <div className="characters-view screen">
        <p className="text-center text-secondary">No world loaded</p>
      </div>
    );
  }

  const selectedCharacter = selectedCharacterId
    ? world.characters.find((c) => c.id === selectedCharacterId)
    : null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !selectedCharacter || !currentLocation || isSending) return;

    setIsSending(true);

    // Add user message to history
    const userTurn: ConversationTurn = {
      id: uuidv4(),
      timestamp: Date.now(),
      speaker: 'user',
      content: message.trim(),
      revealedLoreIds: [],
    };

    const updatedCharacter: Character = {
      ...selectedCharacter,
      conversationHistory: [...selectedCharacter.conversationHistory, userTurn],
      lastSpokenAt: Date.now(),
      meetingCount: selectedCharacter.meetingCount + 1,
    };

    dispatch({
      type: 'UPDATE_CHARACTER',
      worldId: world.id,
      character: updatedCharacter,
    });

    setMessage('');

    try {
      const response = await generateCharacterResponse(
        world,
        updatedCharacter,
        currentLocation,
        message.trim()
      );

      // Add character response
      const characterTurn: ConversationTurn = {
        id: uuidv4(),
        timestamp: Date.now(),
        speaker: 'character',
        content: response.response,
        emotionalTone: response.emotionalTone,
        revealedLoreIds: [],
      };

      // Handle revealed lore
      if (response.revealedLore && response.revealedLore.title) {
        const lore: LoreEntry = {
          id: uuidv4(),
          title: response.revealedLore.title,
          category: response.revealedLore.category || 'mystery',
          content: response.revealedLore.content || '',
          discoveredAt: Date.now(),
          discoveredVia: 'conversation',
          sourceCharacterId: selectedCharacter.id,
          sourceLocationId: currentLocation.id,
          connectedLoreIds: [],
          importance: 'significant',
          isSecret: false,
          tags: [],
        };
        addLoreEntry(lore);
        characterTurn.revealedLoreIds.push(lore.id);
      }

      const finalCharacter: Character = {
        ...updatedCharacter,
        conversationHistory: [...updatedCharacter.conversationHistory, characterTurn],
        relationshipToPlayer: response.relationshipChange || updatedCharacter.relationshipToPlayer,
      };

      dispatch({
        type: 'UPDATE_CHARACTER',
        worldId: world.id,
        character: finalCharacter,
      });
    } catch (error) {
      console.error('Failed to get character response:', error);
      // Add error response
      const errorTurn: ConversationTurn = {
        id: uuidv4(),
        timestamp: Date.now(),
        speaker: 'character',
        content: '*remains silent, as if lost in thought*',
        revealedLoreIds: [],
      };

      dispatch({
        type: 'UPDATE_CHARACTER',
        worldId: world.id,
        character: {
          ...updatedCharacter,
          conversationHistory: [...updatedCharacter.conversationHistory, errorTurn],
        },
      });
    } finally {
      setIsSending(false);
    }
  };

  const getLocationName = (locationId: string) => {
    const loc = world.locations.find((l) => l.id === locationId);
    return loc?.name || 'Unknown';
  };

  return (
    <div className="characters-view screen">
      <div className="characters-header">
        <button className="btn btn-ghost" onClick={() => setScreen('moment')}>
          ← Back
        </button>
        <h1>Characters</h1>
      </div>

      <div className="characters-content">
        {selectedCharacter ? (
          <div className="character-conversation">
            <div className="character-profile">
              <div
                className="character-portrait"
                style={{
                  background: `linear-gradient(135deg, ${world.aesthetic.colorPalette[0]} 0%, ${world.aesthetic.colorPalette[2]} 100%)`,
                }}
              >
                <span className="portrait-icon">◎</span>
              </div>
              <div className="character-info">
                <h2>{selectedCharacter.name}</h2>
                <p className="character-title">{selectedCharacter.title}</p>
                <p className="character-location">
                  At: {getLocationName(selectedCharacter.currentLocationId)}
                </p>
              </div>
              <button
                className="btn btn-ghost"
                onClick={() => setSelectedCharacterId(null)}
              >
                ×
              </button>
            </div>

            <div className="conversation-history">
              {selectedCharacter.conversationHistory.length === 0 ? (
                <div className="conversation-start">
                  <p className="text-secondary">
                    {selectedCharacter.personality}
                  </p>
                  <p className="text-muted">Begin your conversation...</p>
                </div>
              ) : (
                selectedCharacter.conversationHistory.map((turn) => (
                  <div
                    key={turn.id}
                    className={`message ${turn.speaker}`}
                  >
                    <span className="message-speaker">
                      {turn.speaker === 'user' ? 'You' : selectedCharacter.name}
                    </span>
                    <p className="message-content">{turn.content}</p>
                    {turn.emotionalTone && (
                      <span className="message-tone">{turn.emotionalTone}</span>
                    )}
                  </div>
                ))
              )}
            </div>

            <form className="conversation-input" onSubmit={handleSendMessage}>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Speak..."
                disabled={isSending}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSending || !message.trim()}
              >
                {isSending ? '...' : 'Send'}
              </button>
            </form>
          </div>
        ) : (
          <div className="characters-list">
            {world.characters.length === 0 ? (
              <div className="empty-state">
                <p>No characters met yet.</p>
                <p className="text-muted">
                  Explore the world to encounter its inhabitants.
                </p>
              </div>
            ) : (
              world.characters.map((character) => (
                <div
                  key={character.id}
                  className="character-card"
                  onClick={() => setSelectedCharacterId(character.id)}
                >
                  <div
                    className="character-card-portrait"
                    style={{
                      background: `linear-gradient(135deg, ${world.aesthetic.colorPalette[0]} 0%, ${world.aesthetic.colorPalette[2]} 100%)`,
                    }}
                  >
                    <span>◎</span>
                  </div>
                  <div className="character-card-info">
                    <h3>{character.name}</h3>
                    <p className="character-title">{character.title}</p>
                    <p className="character-meta">
                      Met {character.meetingCount} times
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
