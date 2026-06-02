// Static building config — levels are 1-indexed arrays
export const BUILDINGS = {
  townhall: {
    name: 'Town Hall',
    emoji: '🏰',
    size: 4,
    maxCount: 1,
    levels: [
      { hp: 1500, buildCost: 0,    costType: 'gold',   buildTime: 0,   goldCap: 1000, elixirCap: 1000 },
      { hp: 2100, buildCost: 2000, costType: 'gold',   buildTime: 120, goldCap: 2000, elixirCap: 2000 },
      { hp: 2800, buildCost: 5000, costType: 'gold',   buildTime: 300, goldCap: 4000, elixirCap: 4000 },
    ],
  },
  goldmine: {
    name: 'Gold Mine',
    emoji: '⛏️',
    size: 3,
    levels: [
      { hp: 400,  buildCost: 0,    costType: 'gold',   buildTime: 0,   goldPerHour: 120 },
      { hp: 500,  buildCost: 500,  costType: 'gold',   buildTime: 60,  goldPerHour: 240 },
      { hp: 620,  buildCost: 1500, costType: 'gold',   buildTime: 180, goldPerHour: 480 },
    ],
  },
  elixircollector: {
    name: 'Elixir Collector',
    emoji: '⚗️',
    size: 3,
    levels: [
      { hp: 400,  buildCost: 0,    costType: 'elixir', buildTime: 0,   elixirPerHour: 120 },
      { hp: 500,  buildCost: 500,  costType: 'elixir', buildTime: 60,  elixirPerHour: 240 },
      { hp: 620,  buildCost: 1500, costType: 'elixir', buildTime: 180, elixirPerHour: 480 },
    ],
  },
  goldstorage: {
    name: 'Gold Storage',
    emoji: '💰',
    size: 3,
    levels: [
      { hp: 600,  buildCost: 0,    costType: 'gold',   buildTime: 0,   goldCap: 1500 },
      { hp: 780,  buildCost: 1000, costType: 'gold',   buildTime: 90,  goldCap: 3000 },
      { hp: 1000, buildCost: 3000, costType: 'gold',   buildTime: 240, goldCap: 6000 },
    ],
  },
  elixirstorage: {
    name: 'Elixir Storage',
    emoji: '💜',
    size: 3,
    levels: [
      { hp: 600,  buildCost: 0,    costType: 'elixir', buildTime: 0,   elixirCap: 1500 },
      { hp: 780,  buildCost: 1000, costType: 'elixir', buildTime: 90,  elixirCap: 3000 },
      { hp: 1000, buildCost: 3000, costType: 'elixir', buildTime: 240, elixirCap: 6000 },
    ],
  },
  buildershut: {
    name: "Builder's Hut",
    emoji: '🔨',
    size: 2,
    levels: [
      { hp: 250, buildCost: 0,    costType: 'gold', buildTime: 0   },
      { hp: 310, buildCost: 800,  costType: 'gold', buildTime: 60  },
      { hp: 380, buildCost: 2000, costType: 'gold', buildTime: 150 },
    ],
  },
  cannon: {
    name: 'Cannon',
    emoji: '💣',
    size: 3,
    levels: [
      { hp: 420, buildCost: 0,    costType: 'gold', buildTime: 0,   dps: 11 },
      { hp: 580, buildCost: 1000, costType: 'gold', buildTime: 90,  dps: 18 },
      { hp: 760, buildCost: 3000, costType: 'gold', buildTime: 240, dps: 28 },
    ],
  },
  archertower: {
    name: 'Archer Tower',
    emoji: '🏹',
    size: 3,
    levels: [
      { hp: 380, buildCost: 0,    costType: 'gold', buildTime: 0,   dps: 14 },
      { hp: 520, buildCost: 1000, costType: 'gold', buildTime: 90,  dps: 22 },
      { hp: 700, buildCost: 3000, costType: 'gold', buildTime: 240, dps: 34 },
    ],
  },
  wall: {
    name: 'Wall',
    emoji: '🧱',
    size: 1,
    levels: [
      { hp: 300,  buildCost: 0,   costType: 'gold', buildTime: 0 },
      { hp: 500,  buildCost: 200, costType: 'gold', buildTime: 0 },
      { hp: 800,  buildCost: 500, costType: 'gold', buildTime: 0 },
    ],
  },
};

export const BUILDING_TYPES = Object.keys(BUILDINGS);

export const DEFENSE_TYPES = ['cannon', 'archertower'];
