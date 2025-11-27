import React from 'react';
import { ComponentType } from '../types';
import './ComponentToolbar.css';

interface ComponentToolbarProps {
  selectedType: ComponentType | null;
  onSelectType: (type: ComponentType | null) => void;
  onClearSelection: () => void;
  onToggleInvalidMode?: () => void;
  invalidMode?: boolean;
}

const ComponentToolbar: React.FC<ComponentToolbarProps> = ({
  selectedType,
  onSelectType,
  onClearSelection,
  onToggleInvalidMode,
  invalidMode = false,
}) => {
  const componentTypes: { type: ComponentType; label: string; icon: string }[] = [
    { type: 'light', label: 'Light', icon: '💡' },
    { type: 'airSupply', label: 'Air Supply', icon: '⬇️' },
    { type: 'airReturn', label: 'Air Return', icon: '⬆️' },
    { type: 'smokeDetector', label: 'Smoke Detector', icon: '🚨' },
  ];

  return (
    <div className="component-toolbar">
      <h3>Components</h3>
      <div className="toolbar-buttons">
        {componentTypes.map(({ type, label, icon }) => (
          <button
            key={type}
            className={`toolbar-button ${selectedType === type ? 'active' : ''}`}
            onClick={() => onSelectType(selectedType === type ? null : type)}
            title={label}
          >
            <span className="icon">{icon}</span>
            <span className="label">{label}</span>
          </button>
        ))}
        <button
          className="toolbar-button clear-button"
          onClick={onClearSelection}
          title="Clear Selection"
        >
          <span className="icon">✖️</span>
          <span className="label">Clear</span>
        </button>
      </div>
      {onToggleInvalidMode && (
        <div className="invalid-grid-control">
          <button
            className={`toolbar-button ${invalidMode ? 'active' : ''}`}
            onClick={onToggleInvalidMode}
            title="Toggle Invalid Grid Mode"
          >
            <span className="icon">🚫</span>
            <span className="label">Mark Invalid Grids</span>
          </button>
        </div>
      )}
      {selectedType && (
        <p className="toolbar-hint">
          Click on the grid to add a {componentTypes.find(c => c.type === selectedType)?.label.toLowerCase()}
        </p>
      )}
      {invalidMode && (
        <p className="toolbar-hint">
          Click on empty grid squares to mark them as invalid (components cannot be placed here)
        </p>
      )}
    </div>
  );
};

export default ComponentToolbar;
