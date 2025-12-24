import { useState } from 'react';
import { useWorld } from '../context/WorldContext';
import type { LoreCategory } from '../types';
import './CodexView.css';

const categories: Array<{ id: LoreCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'history', label: 'History' },
  { id: 'culture', label: 'Culture' },
  { id: 'geography', label: 'Geography' },
  { id: 'mythology', label: 'Mythology' },
  { id: 'technology', label: 'Technology' },
  { id: 'nature', label: 'Nature' },
  { id: 'mystery', label: 'Mysteries' },
];

export function CodexView() {
  const { getCurrentWorld, setScreen, visitLocation } = useWorld();
  const [selectedCategory, setSelectedCategory] = useState<LoreCategory | 'all'>('all');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const world = getCurrentWorld();

  if (!world) {
    return (
      <div className="codex-view screen">
        <p className="text-center text-secondary">No world loaded</p>
      </div>
    );
  }

  const filteredLore = world.lore.filter((entry) => {
    const matchesCategory = selectedCategory === 'all' || entry.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const selectedEntry = selectedEntryId
    ? world.lore.find((l) => l.id === selectedEntryId)
    : null;

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const getSourceLocation = (locationId?: string) => {
    if (!locationId) return null;
    return world.locations.find((l) => l.id === locationId);
  };

  return (
    <div className="codex-view screen">
      <div className="codex-header">
        <button className="btn btn-ghost" onClick={() => setScreen('moment')}>
          ← Back
        </button>
        <h1>Codex</h1>
      </div>

      <div className="codex-content">
        {/* Sidebar */}
        <aside className="codex-sidebar">
          <input
            type="text"
            placeholder="Search lore..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="codex-search"
          />

          <nav className="codex-categories">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`category-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.label}
                <span className="category-count">
                  {cat.id === 'all'
                    ? world.lore.length
                    : world.lore.filter((l) => l.category === cat.id).length}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="codex-main">
          {selectedEntry ? (
            <article className="lore-detail">
              <button
                className="btn btn-ghost back-to-list"
                onClick={() => setSelectedEntryId(null)}
              >
                ← Back to list
              </button>

              <header className="lore-detail-header">
                <span className="lore-category-badge">{selectedEntry.category}</span>
                <span className={`lore-importance ${selectedEntry.importance}`}>
                  {selectedEntry.importance}
                </span>
              </header>

              <h2>{selectedEntry.title}</h2>

              <div className="lore-content">
                {selectedEntry.content.split('\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <footer className="lore-meta">
                <p>
                  <strong>Discovered:</strong> {formatDate(selectedEntry.discoveredAt)} via{' '}
                  {selectedEntry.discoveredVia}
                </p>
                {selectedEntry.sourceLocationId && (
                  <p>
                    <strong>Source:</strong>{' '}
                    <button
                      className="location-link"
                      onClick={() => visitLocation(selectedEntry.sourceLocationId!)}
                    >
                      {getSourceLocation(selectedEntry.sourceLocationId)?.name || 'Unknown'}
                    </button>
                  </p>
                )}
                {selectedEntry.tags.length > 0 && (
                  <div className="lore-tags">
                    {selectedEntry.tags.map((tag, i) => (
                      <span key={i} className="lore-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </footer>
            </article>
          ) : (
            <div className="lore-list">
              {filteredLore.length === 0 ? (
                <div className="empty-state">
                  <p>No lore discovered yet.</p>
                  <p className="text-muted">
                    Explore the world and ask questions to uncover its secrets.
                  </p>
                </div>
              ) : (
                filteredLore.map((entry) => (
                  <div
                    key={entry.id}
                    className="lore-card"
                    onClick={() => setSelectedEntryId(entry.id)}
                  >
                    <div className="lore-card-header">
                      <span className="lore-category-badge">{entry.category}</span>
                      <span className={`lore-importance ${entry.importance}`}>
                        {entry.importance}
                      </span>
                    </div>
                    <h3>{entry.title}</h3>
                    <p className="lore-excerpt">
                      {entry.content.slice(0, 120)}
                      {entry.content.length > 120 ? '...' : ''}
                    </p>
                    <span className="lore-date">{formatDate(entry.discoveredAt)}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
