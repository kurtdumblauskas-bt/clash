import { BUILDINGS } from '../data/buildings';
import { canPlace } from './grid';

const ENEMY_SPREAD = [
  'townhall', 'goldmine', 'goldmine', 'elixircollector', 'elixircollector',
  'goldstorage', 'elixirstorage', 'cannon', 'cannon', 'cannon',
  'archertower', 'archertower', 'buildershut',
  'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall',
];

export function generateEnemyBase() {
  const buildings = [];
  const shuffled = [...ENEMY_SPREAD].sort(() => Math.random() - 0.5);

  for (const type of shuffled) {
    const cfg = BUILDINGS[type];
    if (!cfg) continue;
    const size = cfg.size;
    let placed = false;
    for (let attempt = 0; attempt < 80; attempt++) {
      const x = Math.floor(Math.random() * (20 - size));
      const y = Math.floor(Math.random() * (20 - size));
      if (canPlace(buildings, type, x, y)) {
        const level = Math.ceil(Math.random() * 3);
        const lvlData = cfg.levels[level - 1] || cfg.levels[0];
        const maxHp = lvlData.hp;
        buildings.push({
          id: crypto.randomUUID(),
          type,
          x,
          y,
          level,
          currentHp: maxHp,
          maxHp,
        });
        placed = true;
        break;
      }
    }
    if (!placed) {
      // Try 1x1 fallback for walls
    }
  }

  const gold = 500 + Math.floor(Math.random() * 1500);
  const elixir = 500 + Math.floor(Math.random() * 1500);
  return { buildings, loot: { gold, elixir } };
}

export function calcStars(buildings) {
  const total = buildings.length;
  if (total === 0) return 0;
  const destroyed = buildings.filter(b => b.currentHp <= 0).length;
  const pct = destroyed / total;
  if (pct >= 1.0) return 3;
  if (pct >= 0.8) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

export function calcLoot(baseLoot, buildings) {
  const total = buildings.length;
  const destroyed = buildings.filter(b => b.currentHp <= 0).length;
  const pct = total > 0 ? destroyed / total : 0;
  return {
    gold: Math.floor(baseLoot.gold * pct * 0.2),
    elixir: Math.floor(baseLoot.elixir * pct * 0.2),
  };
}
