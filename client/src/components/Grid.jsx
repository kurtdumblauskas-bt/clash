import { useState, useRef, useCallback } from 'react';
import useVillageStore from '../store/villageStore';
import BuildingTile from './BuildingTile';
import { canPlace, GRID_SIZE, CELL_SIZE, getBuildingAt } from '../utils/grid';
import { BUILDINGS } from '../data/buildings';

export default function Grid() {
  const buildings = useVillageStore(s => s.buildings);
  const selectedBuildingType = useVillageStore(s => s.selectedBuildingType);
  const selectedBuildingId = useVillageStore(s => s.selectedBuildingId);
  const placeBuilding = useVillageStore(s => s.placeBuilding);
  const moveBuilding = useVillageStore(s => s.moveBuilding);
  const clearSelection = useVillageStore(s => s.clearSelection);
  const setSelectedBuildingId = useVillageStore(s => s.setSelectedBuildingId);

  const [ghostCell, setGhostCell] = useState(null); // { x, y }
  const [movingId, setMovingId] = useState(null);
  const gridRef = useRef(null);

  const cellFromEvent = useCallback((e) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
    const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);
    if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) return null;
    return { x, y };
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!selectedBuildingType && !movingId) return;
    const cell = cellFromEvent(e);
    setGhostCell(cell);
  }, [selectedBuildingType, movingId, cellFromEvent]);

  const handleMouseLeave = () => setGhostCell(null);

  const handleClick = useCallback((e) => {
    const cell = cellFromEvent(e);
    if (!cell) return;

    // If we're in move mode
    if (movingId) {
      const type = buildings.find(b => b.id === movingId)?.type;
      if (type && canPlace(buildings, type, cell.x, cell.y, movingId)) {
        moveBuilding(movingId, cell.x, cell.y);
        setMovingId(null);
        setGhostCell(null);
      }
      return;
    }

    // If placing a new building
    if (selectedBuildingType) {
      if (canPlace(buildings, selectedBuildingType, cell.x, cell.y)) {
        placeBuilding(selectedBuildingType, cell.x, cell.y);
        setGhostCell(null);
      }
      return;
    }

    // Otherwise deselect
    const hit = getBuildingAt(buildings, cell.x, cell.y);
    if (!hit) {
      clearSelection();
    }
  }, [movingId, selectedBuildingType, buildings, moveBuilding, placeBuilding, clearSelection]);

  // Escape key to cancel placement / move
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      clearSelection();
      setMovingId(null);
      setGhostCell(null);
    }
  }, [clearSelection]);

  // Start moving a selected building on double-click
  const handleDoubleClick = useCallback((e) => {
    if (!selectedBuildingId) return;
    e.stopPropagation();
    setMovingId(selectedBuildingId);
    setSelectedBuildingId(null);
  }, [selectedBuildingId, setSelectedBuildingId]);

  const ghostType = movingId
    ? buildings.find(b => b.id === movingId)?.type
    : selectedBuildingType;
  const ghostValid = ghostCell && ghostType
    ? canPlace(buildings, ghostType, ghostCell.x, ghostCell.y, movingId || undefined)
    : false;
  const ghostSize = ghostType ? (BUILDINGS[ghostType]?.size || 1) : 1;

  return (
    <div
      className="grid-wrapper"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      style={{ outline: 'none' }}
    >
      <div
        ref={gridRef}
        className="grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE,
          position: 'relative',
        }}
      >
        {/* Grid cell backgrounds */}
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
          <div key={i} className="grid-cell" />
        ))}

        {/* Placed buildings */}
        {buildings.map(b => (
          <BuildingTile key={b.id} building={b} cellSize={CELL_SIZE} />
        ))}

        {/* Ghost placement preview */}
        {ghostCell && ghostType && (
          <div
            style={{
              gridColumn: `${ghostCell.x + 1} / span ${ghostSize}`,
              gridRow: `${ghostCell.y + 1} / span ${ghostSize}`,
              background: ghostValid ? 'rgba(74, 222, 128, 0.4)' : 'rgba(239, 68, 68, 0.4)',
              border: `2px dashed ${ghostValid ? '#4ade80' : '#ef4444'}`,
              borderRadius: 4,
              pointerEvents: 'none',
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: Math.max(12, CELL_SIZE * ghostSize * 0.3),
            }}
          >
            {BUILDINGS[ghostType]?.emoji}
          </div>
        )}
      </div>
      {(selectedBuildingId || movingId) && (
        <div className="grid-hint">
          {movingId
            ? 'Click to move · Esc to cancel'
            : 'Click building to upgrade/remove · Double-click to move'}
        </div>
      )}
    </div>
  );
}
