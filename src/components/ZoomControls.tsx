import React from 'react';
import './ZoomControls.css';

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onResetPan: () => void;
}

const ZoomControls: React.FC<ZoomControlsProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onResetPan,
}) => {
  return (
    <div className="zoom-controls">
      <button onClick={onZoomIn} title="Zoom In" className="zoom-button">
        ➕
      </button>
      <span className="zoom-level">{Math.round(zoom * 100)}%</span>
      <button onClick={onZoomOut} title="Zoom Out" className="zoom-button">
        ➖
      </button>
      <button onClick={onResetZoom} title="Reset Zoom" className="zoom-button">
        🔍
      </button>
      <button onClick={onResetPan} title="Reset Pan" className="zoom-button">
        🎯
      </button>
    </div>
  );
};

export default ZoomControls;
