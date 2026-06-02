import { BUILDINGS } from '../data/buildings';

// Chebyshev distance between two points
export function chebyshev(ax, ay, bx, by) {
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}

// Distance from point to nearest edge of a building footprint
export function distToBuilding(tx, ty, building) {
  const size = BUILDINGS[building.type]?.size || 1;
  const clampedX = Math.max(building.x, Math.min(tx, building.x + size - 1));
  const clampedY = Math.max(building.y, Math.min(ty, building.y + size - 1));
  return chebyshev(tx, ty, clampedX, clampedY);
}

// Find the best target for a troop
export function findTarget(troop, buildings, prefer) {
  const alive = buildings.filter(b => b.currentHp > 0);
  if (alive.length === 0) return null;

  if (prefer === 'defense') {
    const defenses = alive.filter(b => ['cannon', 'archertower'].includes(b.type));
    if (defenses.length > 0) {
      return defenses.reduce((best, b) => {
        return distToBuilding(troop.x, troop.y, b) < distToBuilding(troop.x, troop.y, best) ? b : best;
      });
    }
  }

  return alive.reduce((best, b) => {
    return distToBuilding(troop.x, troop.y, b) < distToBuilding(troop.x, troop.y, best) ? b : best;
  });
}

// Move troop one step toward the nearest edge of its target building
export function stepTowardBuilding(troop, target) {
  const size = BUILDINGS[target.type]?.size || 1;
  // Clamp to find the closest cell of the building
  const clampedX = Math.max(target.x, Math.min(troop.x, target.x + size - 1));
  const clampedY = Math.max(target.y, Math.min(troop.y, target.y + size - 1));
  const dx = clampedX - troop.x;
  const dy = clampedY - troop.y;
  return {
    x: troop.x + Math.sign(dx),
    y: troop.y + Math.sign(dy),
  };
}

// Check if troop is adjacent to (can attack) a building
export function isAdjacentTo(troop, building) {
  const size = BUILDINGS[building.type]?.size || 1;
  return (
    troop.x >= building.x - 1 &&
    troop.x <= building.x + size &&
    troop.y >= building.y - 1 &&
    troop.y <= building.y + size
  );
}

// Advance one AI tick for all troops; returns updated troops and buildings
export function tickCombat(troops, buildings, tickSeconds = 0.5) {
  let updatedBuildings = buildings.map(b => ({ ...b }));

  const updatedTroops = troops.map(troop => {
    if (troop.hp <= 0) return troop;

    // Re-acquire target each tick (buildings die)
    const target = findTarget(troop, updatedBuildings, troop.prefer);
    if (!target) return troop;

    if (isAdjacentTo(troop, target)) {
      // Attack: deal DPS * tickSeconds damage
      const dmg = troop.dps * tickSeconds;
      const bldIdx = updatedBuildings.findIndex(b => b.id === target.id);
      if (bldIdx !== -1) {
        updatedBuildings[bldIdx] = {
          ...updatedBuildings[bldIdx],
          currentHp: Math.max(0, updatedBuildings[bldIdx].currentHp - dmg),
        };
      }
      return { ...troop, targetId: target.id };
    }

    // Move toward target
    const next = stepTowardBuilding(troop, target);
    return { ...troop, x: next.x, y: next.y, targetId: target.id };
  });

  return { troops: updatedTroops, buildings: updatedBuildings };
}
