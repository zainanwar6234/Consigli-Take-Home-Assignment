export type ComponentType =
  | 'light'
  | 'airSupply'
  | 'airReturn'
  | 'smokeDetector'
  | 'invalid';

export interface GridPosition {
  x: number;
  y: number;
}

export interface Component {
  id: string;
  type: ComponentType;
  position: GridPosition;
}

export interface RoomDimensions {
  width: number; // in grid squares
  height: number; // in grid squares
}
