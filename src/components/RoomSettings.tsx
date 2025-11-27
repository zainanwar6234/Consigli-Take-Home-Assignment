import React from 'react';
import { RoomDimensions } from '../types';
import './RoomSettings.css';

interface RoomSettingsProps {
  dimensions: RoomDimensions;
  onDimensionsChange: (dimensions: RoomDimensions) => void;
}

const RoomSettings: React.FC<RoomSettingsProps> = ({
  dimensions,
  onDimensionsChange,
}) => {
  return (
    <div className="room-settings">
      <h3>Room Dimensions</h3>
      <div className="dimension-inputs">
        <div className="dimension-input">
          <label>Width (grids):</label>
          <input
            type="number"
            min="1"
            max="1000"
            value={dimensions.width}
            onChange={(e) => onDimensionsChange({
              ...dimensions,
              width: parseInt(e.target.value) || 1,
            })}
          />
        </div>
        <div className="dimension-input">
          <label>Height (grids):</label>
          <input
            type="number"
            min="1"
            max="1000"
            value={dimensions.height}
            onChange={(e) => onDimensionsChange({
              ...dimensions,
              height: parseInt(e.target.value) || 1,
            })}
          />
        </div>
      </div>
      <p className="room-info">
        Room size: {(dimensions.width * 0.6).toFixed(1)}m × {(dimensions.height * 0.6).toFixed(1)}m
        <br />
        (Each grid square is 0.6m × 0.6m)
      </p>
    </div>
  );
};

export default RoomSettings;
