import { BUILDINGS } from '../data/buildings';

export const GRID_SIZE = 20;
export const CELL_SIZE = 40;

export function canPlace(buildings, type, x, y, excludeId = null) {
  const cfg = BUILDINGS[type];
  if (!cfg) return false;
  const size = cfg.size;
  if (x < 0 || y < 0 || x + size > GRID_SIZE || y + size > GRID_SIZE) return false;
  return buildings.every(b => {
    if (b.id === excludeId) return true;
    const bs = BUILDINGS[b.type]?.size || 1;
    // AABB overlap test
    return x >= b.x + bs || x + size <= b.x || y >= b.y + bs || y + size <= b.y;
  });
}

export function getBuildingAt(buildings, cellX, cellY) {
  return buildings.find(b => {
    const size = BUILDINGS[b.type]?.size || 1;
    return cellX >= b.x && cellX < b.x + size && cellY >= b.y && cellY < b.y + size;
  });
}
