import React, { useRef, useState, useEffect } from 'react';
import { useWorld } from '../context/WorldContext';
import './MapView.css';

export function MapView() {
  const { getCurrentWorld, getCurrentLocation, setScreen, visitLocation } = useWorld();
  const mapRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const world = getCurrentWorld();
  const currentLocation = getCurrentLocation();

  // Center on current location on mount
  useEffect(() => {
    if (currentLocation && mapRef.current) {
      const container = mapRef.current;
      const containerRect = container.getBoundingClientRect();
      setOffset({
        x: containerRect.width / 2 - currentLocation.coordinates.x * 100,
        y: containerRect.height / 2 - currentLocation.coordinates.y * 100,
      });
    }
  }, [currentLocation]);

  if (!world) {
    return (
      <div className="map-view screen">
        <p className="text-center text-secondary">No world loaded</p>
      </div>
    );
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale((s) => Math.min(Math.max(s * delta, 0.5), 2));
  };

  const handleLocationClick = (locationId: string) => {
    visitLocation(locationId);
  };

  // Get connections between locations
  const getConnections = () => {
    const connections: Array<{ from: { x: number; y: number }; to: { x: number; y: number } }> = [];

    world.locations.forEach((loc) => {
      loc.connectedLocationIds.forEach((connId) => {
        const connLoc = world.locations.find((l) => l.id === connId);
        if (connLoc) {
          // Avoid duplicate lines
          const exists = connections.some(
            (c) =>
              (c.from.x === loc.coordinates.x &&
                c.from.y === loc.coordinates.y &&
                c.to.x === connLoc.coordinates.x &&
                c.to.y === connLoc.coordinates.y) ||
              (c.from.x === connLoc.coordinates.x &&
                c.from.y === connLoc.coordinates.y &&
                c.to.x === loc.coordinates.x &&
                c.to.y === loc.coordinates.y)
          );
          if (!exists) {
            connections.push({
              from: loc.coordinates,
              to: connLoc.coordinates,
            });
          }
        }
      });
    });

    return connections;
  };

  const connections = getConnections();
  const nodeSize = 80;
  const spacing = 100;

  return (
    <div className="map-view screen">
      <div className="map-header">
        <button className="btn btn-ghost" onClick={() => setScreen('moment')}>
          ← Back
        </button>
        <h1>Map of {world.name}</h1>
      </div>

      <div
        ref={mapRef}
        className="map-container"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <div
          className="map-content"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          }}
        >
          {/* Connection Lines */}
          <svg className="map-connections">
            {connections.map((conn, i) => (
              <line
                key={i}
                x1={conn.from.x * spacing + nodeSize / 2}
                y1={conn.from.y * spacing + nodeSize / 2}
                x2={conn.to.x * spacing + nodeSize / 2}
                y2={conn.to.y * spacing + nodeSize / 2}
                stroke="var(--border)"
                strokeWidth="2"
              />
            ))}
          </svg>

          {/* Location Nodes */}
          {world.locations.map((loc) => (
            <div
              key={loc.id}
              className={`map-node ${loc.id === currentLocation?.id ? 'current' : ''}`}
              style={{
                left: loc.coordinates.x * spacing,
                top: loc.coordinates.y * spacing,
                width: nodeSize,
                height: nodeSize,
                '--node-color': world.aesthetic.colorPalette[
                  Math.abs(loc.coordinates.x + loc.coordinates.y) % world.aesthetic.colorPalette.length
                ],
              } as React.CSSProperties}
              onClick={() => handleLocationClick(loc.id)}
            >
              <div className="node-inner">
                <span className="node-icon">◇</span>
              </div>
              <span className="node-label">{loc.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="map-legend">
        <span>{world.locations.length} places discovered</span>
        <span>Scroll to zoom • Drag to pan</span>
      </div>
    </div>
  );
}
