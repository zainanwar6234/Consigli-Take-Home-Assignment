import React from 'react';
import { Component, ComponentType } from '../types';
import './ComponentList.css';

interface ComponentListProps {
  components: Component[];
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  selectedId: string | null;
}

const ComponentList: React.FC<ComponentListProps> = ({
  components,
  onDelete,
  onSelect,
  selectedId,
}) => {
  const getComponentLabel = (type: ComponentType): string => {
    const labels: Record<ComponentType, string> = {
      light: 'Light',
      airSupply: 'Air Supply',
      airReturn: 'Air Return',
      smokeDetector: 'Smoke Detector',
      invalid: 'Invalid',
    };
    return labels[type];
  };

  const getComponentIcon = (type: ComponentType): string => {
    const icons: Record<ComponentType, string> = {
      light: '💡',
      airSupply: '⬇️',
      airReturn: '⬆️',
      smokeDetector: '🚨',
      invalid: '❌',
    };
    return icons[type];
  };

  const groupedComponents = components.reduce((acc, component) => {
    if (!acc[component.type]) {
      acc[component.type] = [];
    }
    acc[component.type].push(component);
    return acc;
  }, {} as Record<ComponentType, Component[]>);

  return (
    <div className="component-list">
      <h3>Components ({components.length})</h3>
      {components.length === 0 ? (
        <p className="empty-message">No components added yet</p>
      ) : (
        <div className="component-groups">
          {Object.entries(groupedComponents).map(([type, items]) => (
            <div key={type} className="component-group">
              <h4 className="group-header">
                {getComponentIcon(type as ComponentType)} {getComponentLabel(type as ComponentType)} ({items.length})
              </h4>
              <div className="component-items">
                {items.map(component => (
                  <div
                    key={component.id}
                    className={`component-item ${selectedId === component.id ? 'selected' : ''}`}
                    onClick={() => onSelect(component.id)}
                  >
                    <span className="component-info">
                      Position: ({component.position.x}, {component.position.y})
                    </span>
                    <button
                      className="delete-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(component.id);
                      }}
                      title="Delete component"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ComponentList;
