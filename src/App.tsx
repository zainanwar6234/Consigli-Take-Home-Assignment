import React, { useState, useCallback } from 'react';
import { Component, ComponentType, GridPosition, RoomDimensions } from './types';
import CeilingGrid from './components/CeilingGrid';
import ComponentToolbar from './components/ComponentToolbar';
import ComponentList from './components/ComponentList';
import ZoomControls from './components/ZoomControls';
import RoomSettings from './components/RoomSettings';
import './App.css';

function App() {
  const [components, setComponents] = useState<Component[]>([]);
  const [invalidGrids, setInvalidGrids] = useState<Set<string>>(new Set());
  const [selectedComponentType, setSelectedComponentType] = useState<ComponentType | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [invalidMode, setInvalidMode] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [roomDimensions, setRoomDimensions] = useState<RoomDimensions>({ width: 10, height: 10 });

  const generateId = useCallback(() => {
    return `component-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const handleComponentAdd = useCallback((type: ComponentType, position: GridPosition) => {
    const gridKey = `${position.x},${position.y}`;
    if (invalidGrids.has(gridKey)) return;

    const existingComponent = components.find(
      c => c.position.x === position.x && c.position.y === position.y
    );
    if (existingComponent) return;

    const newComponent: Component = {
      id: generateId(),
      type,
      position,
    };
    setComponents(prev => [...prev, newComponent]);
  }, [components, invalidGrids, generateId]);

  const handleComponentMove = useCallback((id: string, position: GridPosition) => {
    const gridKey = `${position.x},${position.y}`;
    if (invalidGrids.has(gridKey)) return;

    const existingComponent = components.find(
      c => c.id !== id && c.position.x === position.x && c.position.y === position.y
    );
    if (existingComponent) return;

    setComponents(prev =>
      prev.map(c => (c.id === id ? { ...c, position } : c))
    );
  }, [components, invalidGrids]);

  const handleComponentDelete = useCallback((id: string) => {
    setComponents(prev => prev.filter(c => c.id !== id));
    if (selectedComponentId === id) {
      setSelectedComponentId(null);
    }
  }, [selectedComponentId]);

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(3, prev * 1.2));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(0.1, prev / 1.2));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  const handleResetPan = useCallback(() => {
    setPan({ x: 0, y: 0 });
  }, []);

  const handleAddInvalidGrid = useCallback((position: GridPosition) => {
    const gridKey = `${position.x},${position.y}`;
    setInvalidGrids(prev => {
      const newSet = new Set(prev);
      newSet.add(gridKey);
      return newSet;
    });
    setComponents(prev => prev.filter(c =>
      !(c.position.x === position.x && c.position.y === position.y)
    ));
  }, []);

  const handleRemoveInvalidGrid = useCallback((position: GridPosition) => {
    const gridKey = `${position.x},${position.y}`;
    setInvalidGrids(prev => {
      const newSet = new Set(prev);
      newSet.delete(gridKey);
      return newSet;
    });
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Room Ceiling Editor</h1>
        <p>Design and manage ceiling components for your room</p>
      </header>
      <div className="app-content">
        <div className="sidebar">
          <RoomSettings
            dimensions={roomDimensions}
            onDimensionsChange={setRoomDimensions}
          />
          <ComponentToolbar
            selectedType={selectedComponentType}
            onSelectType={(type) => {
              setSelectedComponentType(type);
              setInvalidMode(false);
            }}
            onClearSelection={() => {
              setSelectedComponentType(null);
              setInvalidMode(false);
            }}
            onToggleInvalidMode={() => {
              setInvalidMode(!invalidMode);
              setSelectedComponentType(null);
            }}
            invalidMode={invalidMode}
          />
          <div className="sidebar-divider" />
          <ComponentList
            components={components}
            onDelete={handleComponentDelete}
            onSelect={setSelectedComponentId}
            selectedId={selectedComponentId}
          />
        </div>
        <div className="main-content">
          <div className="grid-wrapper">
            <CeilingGrid
              width={roomDimensions.width}
              height={roomDimensions.height}
              components={components}
              invalidGrids={invalidGrids}
              onComponentMove={handleComponentMove}
              onComponentAdd={handleComponentAdd}
              onComponentDelete={handleComponentDelete}
              selectedComponentType={selectedComponentType}
              invalidMode={invalidMode}
              onInvalidGridToggle={(position) => {
                const gridKey = `${position.x},${position.y}`;
                if (invalidGrids.has(gridKey)) {
                  handleRemoveInvalidGrid(position);
                } else {
                  handleAddInvalidGrid(position);
                }
              }}
              zoom={zoom}
              pan={pan}
              onPanChange={setPan}
              onZoomChange={setZoom}
            />
            <ZoomControls
              zoom={zoom}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onResetZoom={handleResetZoom}
              onResetPan={handleResetPan}
            />
          </div>
          <div className="instructions">
            <h3>Instructions:</h3>
            <ul>
              <li><strong>Add Component:</strong> Select a component type from the toolbar, then click on the grid</li>
              <li><strong>Move Component:</strong> Click and drag a component to a new position</li>
              <li><strong>Delete Component:</strong> Right-click on a component or use the delete button in the list</li>
              <li><strong>Pan Grid:</strong> Click and drag on empty space to move the view</li>
              <li><strong>Zoom:</strong> Use the mouse wheel or zoom controls in the top-right</li>
              <li><strong>Grid Size:</strong> Each square represents 0.6m × 0.6m</li>
              <li><strong>Invalid Grids:</strong> Red squares indicate invalid ceiling grids where components cannot be placed</li>
            </ul>
            <div className="performance-note">
              <strong>Performance:</strong> Optimized for large grids (100×100, 1000×1000). Only visible grid cells are rendered.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
