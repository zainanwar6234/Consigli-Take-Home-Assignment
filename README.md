# Consigli Take Home Test - Room Ceiling Editor

A React-based web application for designing and managing ceiling components in a room. This application allows users to place, move, and manage various ceiling components on a grid-based ceiling layout.

## Features

### Core Functionality
- **Grid-Based Ceiling Layout**: Each grid square represents 0.6m × 0.6m
- **Component Management**: Add, move, and delete ceiling components
- **Component Types**:
  - 💡 Lights
  - ⬇️ Air Supply Points
  - ⬆️ Air Return Points
  - 🚨 Smoke Detectors
  - 🚫 Invalid Grids (marked areas where components cannot be placed)

### Interactive Features
- **Drag & Drop**: Click and drag components to move them to new positions
- **Pan**: Click and drag on empty space to pan the grid view
- **Zoom**: Use mouse wheel or zoom controls to zoom in/out (10% - 300%)
- **Component Placement**: Select a component type from the toolbar and click on the grid to place it
- **Component Deletion**: Right-click on a component or use the delete button in the component list
- **Invalid Grid Marking**: Toggle invalid grid mode to mark areas where components cannot be placed

### Performance Optimizations
- **Viewport Culling**: Only visible grid cells are rendered for optimal performance
- **Canvas Rendering**: Uses HTML5 Canvas for efficient rendering of large grids
- **Optimized for Large Grids**: Handles grids up to 1000×1000 efficiently
- **Spatial Indexing**: Fast component lookup for drag operations

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd consigli-take-home-test
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Usage

### Adding Components
1. Select a component type from the toolbar (Light, Air Supply, Air Return, or Smoke Detector)
2. Click on an empty grid square to place the component
3. Components cannot be placed on invalid grids (red squares) or on top of existing components

### Moving Components
1. Click and drag a component to move it to a new position
2. Components cannot be moved to invalid grids or on top of other components

### Deleting Components
1. Right-click on a component, or
2. Click the delete button (🗑️) next to the component in the component list

### Marking Invalid Grids
1. Click the "Mark Invalid Grids" button in the toolbar
2. Click on empty grid squares to mark them as invalid (they will turn red)
3. Click again on marked invalid grids to unmark them
4. Components cannot be placed on invalid grids

### Navigation
- **Pan**: Click and drag on empty space
- **Zoom In**: Use mouse wheel up or click the ➕ button
- **Zoom Out**: Use mouse wheel down or click the ➖ button
- **Reset Zoom**: Click the 🔍 button
- **Reset Pan**: Click the 🎯 button

### Room Dimensions
- Adjust the room width and height using the inputs in the sidebar
- Room dimensions are specified in number of grid squares
- Each grid square is 0.6m × 0.6m

## Project Structure

```
consigli-take-home-test/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── CeilingGrid.tsx       # Main grid component with canvas rendering
│   │   ├── CeilingGrid.css
│   │   ├── ComponentToolbar.tsx  # Component selection toolbar
│   │   ├── ComponentToolbar.css
│   │   ├── ComponentList.tsx     # List of all components
│   │   ├── ComponentList.css
│   │   ├── ZoomControls.tsx      # Zoom and pan controls
│   │   ├── ZoomControls.css
│   │   ├── RoomSettings.tsx      # Room dimension settings
│   │   └── RoomSettings.css
│   ├── types.ts                  # TypeScript type definitions
│   ├── App.tsx                   # Main application component
│   ├── App.css
│   ├── index.tsx                 # Application entry point
│   └── index.css
├── package.json
├── tsconfig.json
└── README.md
```

## Technologies Used

- **React 19**: UI library
- **TypeScript**: Type-safe JavaScript
- **Create React App**: Build tooling and development server
- **HTML5 Canvas**: High-performance grid rendering
- **CSS3**: Styling and layout

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Notes

The application is optimized to handle large grids efficiently:
- **100×100 grids**: Smooth performance with all features
- **1000×1000 grids**: Optimized rendering with viewport culling
- Only visible grid cells are rendered, ensuring consistent performance regardless of grid size

## Future Enhancements

Potential improvements for production use:
- Save/load ceiling designs
- Export to PDF or image
- Undo/redo functionality
- Component properties panel
- Grid snapping options
- Keyboard shortcuts
- Multi-select and bulk operations
- Component templates/presets

## License

This project was created as a take-home test for Consigli.
