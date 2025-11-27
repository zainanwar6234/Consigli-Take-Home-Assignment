import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Component, ComponentType, GridPosition } from '../types';
import './CeilingGrid.css';

interface CeilingGridProps {
  width: number; // grid squares
  height: number; // grid squares
  components: Component[];
  invalidGrids: Set<string>;
  onComponentMove: (id: string, position: GridPosition) => void;
  onComponentAdd: (type: ComponentType, position: GridPosition) => void;
  onComponentDelete: (id: string) => void;
  selectedComponentType: ComponentType | null;
  invalidMode?: boolean;
  onInvalidGridToggle?: (position: GridPosition) => void;
  zoom: number;
  pan: { x: number; y: number };
  onPanChange: (pan: { x: number; y: number }) => void;
  onZoomChange: (zoom: number) => void;
}

const GRID_SIZE = 60; // 0.6m = 60px per square
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 3;

const CeilingGrid: React.FC<CeilingGridProps> = ({
  width,
  height,
  components,
  invalidGrids,
  onComponentMove,
  onComponentAdd,
  onComponentDelete,
  selectedComponentType,
  invalidMode = false,
  onInvalidGridToggle,
  zoom,
  pan,
  onPanChange,
  onZoomChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [draggedComponent, setDraggedComponent] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number } | null>(null);

  // Convert screen coordinates to grid coordinates
  const screenToGrid = useCallback((screenX: number, screenY: number): GridPosition | null => {
    if (!canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.floor((screenX - rect.left - pan.x) / (GRID_SIZE * zoom));
    const y = Math.floor((screenY - rect.top - pan.y) / (GRID_SIZE * zoom));

    if (x < 0 || x >= width || y < 0 || y >= height) return null;
    return { x, y };
  }, [width, height, pan, zoom]);

  // Get component at grid position
  const getComponentAt = useCallback((pos: GridPosition): Component | null => {
    return components.find(c => c.position.x === pos.x && c.position.y === pos.y) || null;
  }, [components]);

  // Draw the grid with optimized rendering for large grids
  const drawGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scaledGridSize = GRID_SIZE * zoom;
    const startX = Math.max(0, Math.floor(-pan.x / scaledGridSize) - 1);
    const endX = Math.min(width, Math.ceil((canvas.width - pan.x) / scaledGridSize) + 1);
    const startY = Math.max(0, Math.floor(-pan.y / scaledGridSize) - 1);
    const endY = Math.min(height, Math.ceil((canvas.height - pan.y) / scaledGridSize) + 1);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Only draw grid lines if zoomed in enough (performance optimization)
    if (zoom > 0.2) {
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 1 / zoom;

      // Batch grid line drawing for better performance
      ctx.beginPath();
      for (let x = startX; x <= endX; x++) {
        ctx.moveTo(x * GRID_SIZE, startY * GRID_SIZE);
        ctx.lineTo(x * GRID_SIZE, endY * GRID_SIZE);
      }
      for (let y = startY; y <= endY; y++) {
        ctx.moveTo(startX * GRID_SIZE, y * GRID_SIZE);
        ctx.lineTo(endX * GRID_SIZE, y * GRID_SIZE);
      }
      ctx.stroke();
    }

    // Draw invalid grids (only visible ones)
    if (invalidGrids.size > 0) {
      ctx.fillStyle = '#ffcccc';
      invalidGrids.forEach(key => {
        const [x, y] = key.split(',').map(Number);
        if (x >= startX && x <= endX && y >= startY && y <= endY) {
          ctx.fillRect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
        }
      });
    }

    // Draw components
    const componentColors: Record<ComponentType, string> = {
      light: '#ffeb3b',
      airSupply: '#2196f3',
      airReturn: '#4caf50',
      smokeDetector: '#f44336',
      invalid: '#ffcccc',
    };

    const componentShapes: Record<ComponentType, (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => void> = {
      light: (ctx, x, y, size) => {
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f9a825';
        ctx.lineWidth = 2 / zoom;
        ctx.stroke();
      },
      airSupply: (ctx, x, y, size) => {
        ctx.beginPath();
        ctx.moveTo(x + size / 2, y + size * 0.2);
        ctx.lineTo(x + size * 0.2, y + size * 0.8);
        ctx.lineTo(x + size * 0.8, y + size * 0.8);
        ctx.closePath();
        ctx.fill();
      },
      airReturn: (ctx, x, y, size) => {
        ctx.beginPath();
        ctx.moveTo(x + size / 2, y + size * 0.8);
        ctx.lineTo(x + size * 0.2, y + size * 0.2);
        ctx.lineTo(x + size * 0.8, y + size * 0.2);
        ctx.closePath();
        ctx.fill();
      },
      smokeDetector: (ctx, x, y, size) => {
        ctx.fillRect(x + size * 0.2, y + size * 0.2, size * 0.6, size * 0.6);
        ctx.strokeStyle = '#d32f2f';
        ctx.lineWidth = 2 / zoom;
        ctx.strokeRect(x + size * 0.2, y + size * 0.2, size * 0.6, size * 0.6);
      },
      invalid: () => {},
    };

    // Create spatial index for faster component lookup (optimization for large grids)
    const visibleComponents = components.filter(component => {
      const pos = component.position;
      return pos.x >= startX && pos.x <= endX && pos.y >= startY && pos.y <= endY;
    });

    // Draw only visible components
    visibleComponents.forEach(component => {
      const pos = component.position;
      ctx.fillStyle = componentColors[component.type];
      componentShapes[component.type](ctx, pos.x * GRID_SIZE, pos.y * GRID_SIZE, GRID_SIZE);
    });

    ctx.restore();
  }, [width, height, components, invalidGrids, pan, zoom]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
        drawGrid();
      }
    };

    if (containerRef.current && canvasRef.current) {
      canvasRef.current.width = containerRef.current.clientWidth;
      canvasRef.current.height = containerRef.current.clientHeight;
      drawGrid();
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawGrid, width, height]);

  // Optimize rendering with requestAnimationFrame
  useEffect(() => {
    let animationFrameId: number;
    const render = () => {
      drawGrid();
    };
    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [drawGrid, components, invalidGrids, pan, zoom]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const gridPos = screenToGrid(e.clientX, e.clientY);
    if (!gridPos) return;

    const component = getComponentAt(gridPos);

    if (component) {
      // Start dragging component
      setIsDragging(true);
      setDraggedComponent(component.id);
      setDragStart({ x: e.clientX, y: e.clientY });
    } else if (e.button === 0 && !selectedComponentType && !invalidMode) {
      // Start panning only if no component type is selected and not in invalid mode
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && draggedComponent && dragStart) {
      const gridPos = screenToGrid(e.clientX, e.clientY);
      if (gridPos) {
        const existingComponent = getComponentAt(gridPos);
        if (!existingComponent || existingComponent.id === draggedComponent) {
          onComponentMove(draggedComponent, gridPos);
        }
      }
    } else if (isPanning && panStart) {
      onPanChange({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDragging) {
      setIsDragging(false);
      setDraggedComponent(null);
      setDragStart(null);
      return;
    }

    if (isPanning) {
      setIsPanning(false);
      setPanStart(null);
      return;
    }

    // Handle click (not dragging, not panning)
    const gridPos = screenToGrid(e.clientX, e.clientY);
    if (gridPos) {
      if (invalidMode && onInvalidGridToggle) {
        // Toggle invalid grid
        onInvalidGridToggle(gridPos);
      } else if (selectedComponentType) {
        // Add new component
        const existingComponent = getComponentAt(gridPos);
        const gridKey = `${gridPos.x},${gridPos.y}`;
        if (!existingComponent && !invalidGrids.has(gridKey)) {
          onComponentAdd(selectedComponentType, gridPos);
        }
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom * delta));
    onZoomChange(newZoom);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const gridPos = screenToGrid(e.clientX, e.clientY);
    if (gridPos) {
      const component = getComponentAt(gridPos);
      if (component) {
        onComponentDelete(component.id);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="ceiling-grid-container"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        setIsDragging(false);
        setIsPanning(false);
      }}
      onWheel={handleWheel}
      onContextMenu={handleContextMenu}
    >
      <canvas ref={canvasRef} className="ceiling-grid-canvas" />
    </div>
  );
};

export default CeilingGrid;
