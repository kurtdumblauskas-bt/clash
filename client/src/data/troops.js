export const TROOPS = {
  barbarian: {
    name: 'Barbarian',
    emoji: '⚔️',
    hp: 45,
    dps: 8,
    speed: 1,        // cells per tick
    prefer: 'any',
    trainCost: 25,   // elixir
  },
  archer: {
    name: 'Archer',
    emoji: '🏹',
    hp: 25,
    dps: 14,
    speed: 1,
    prefer: 'any',
    trainCost: 50,
  },
  giant: {
    name: 'Giant',
    emoji: '🗿',
    hp: 300,
    dps: 11,
    speed: 1,
    prefer: 'defense',
    trainCost: 150,
  },
};

export const TROOP_TYPES = Object.keys(TROOPS);

export const DEFAULT_ARMY = { barbarian: 10, archer: 8, giant: 3 };
