import { create } from 'zustand';
import * as api from '../api';
import { BUILDINGS } from '../data/buildings';

function calcBuilderCount(buildings) {
  return 1 + buildings.filter(b => b.type === 'buildershut').length;
}

function calcBusyBuilders(buildings) {
  const now = Date.now();
  return buildings.filter(b => b.upgradeEndTime && b.upgradeEndTime > now).length;
}

function calcCaps(buildings) {
  let goldCap = 0;
  let elixirCap = 0;
  for (const b of buildings) {
    const lvlIdx = Math.max(0, (b.level || 1) - 1);
    const cfg = BUILDINGS[b.type];
    if (!cfg) continue;
    const lvl = cfg.levels[lvlIdx] || cfg.levels[0];
    goldCap += lvl.goldCap || 0;
    elixirCap += lvl.elixirCap || 0;
  }
  return { goldCap: Math.max(goldCap, 500), elixirCap: Math.max(elixirCap, 500) };
}

function autoCompleteUpgrades(buildings) {
  const now = Date.now();
  return buildings.map(b => {
    if (b.upgradeEndTime && b.upgradeEndTime <= now) {
      const cfg = BUILDINGS[b.type];
      const maxLevel = cfg?.levels.length || 3;
      return { ...b, level: Math.min((b.level || 1) + 1, maxLevel), upgradeEndTime: null };
    }
    return b;
  });
}

const useVillageStore = create((set, get) => ({
  buildings: [],
  resources: { gold: 500, elixir: 500 },
  mode: 'build',
  selectedBuildingType: null,
  selectedBuildingId: null,
  loaded: false,

  getBuilderCount: () => calcBuilderCount(get().buildings),
  getBusyBuilders: () => calcBusyBuilders(get().buildings),
  getResourceCaps: () => calcCaps(get().buildings),

  loadVillage: async () => {
    try {
      const village = await api.loadVillage();
      const tick = await api.getTick();
      const buildings = autoCompleteUpgrades(village.buildings || []);
      const { goldCap, elixirCap } = calcCaps(buildings);
      const resources = {
        gold: Math.min((village.resources?.gold || 0) + (tick.goldGained || 0), goldCap),
        elixir: Math.min((village.resources?.elixir || 0) + (tick.elixirGained || 0), elixirCap),
      };
      set({ buildings, resources, loaded: true });
    } catch (err) {
      console.error('Failed to load village:', err);
      set({ loaded: true });
    }
  },

  saveVillage: async () => {
    const { buildings, resources } = get();
    try {
      await api.saveVillage({ buildings, resources });
    } catch (err) {
      console.error('Failed to save village:', err);
    }
  },

  placeBuilding: (type, x, y) => {
    const id = crypto.randomUUID();
    const newBuilding = { id, type, x, y, level: 1, upgradeEndTime: null };
    set(s => ({ buildings: [...s.buildings, newBuilding], selectedBuildingType: null }));
    get().saveVillage();
  },

  removeBuilding: (id) => {
    set(s => ({ buildings: s.buildings.filter(b => b.id !== id), selectedBuildingId: null }));
    get().saveVillage();
  },

  moveBuilding: (id, x, y) => {
    set(s => ({
      buildings: s.buildings.map(b => b.id === id ? { ...b, x, y } : b),
      selectedBuildingId: null,
    }));
    get().saveVillage();
  },

  startUpgrade: (id) => {
    const { buildings, resources } = get();
    const building = buildings.find(b => b.id === id);
    if (!building) return { ok: false, reason: 'Building not found' };
    const cfg = BUILDINGS[building.type];
    if (!cfg) return { ok: false, reason: 'Unknown building type' };
    const currentLevel = building.level || 1;
    if (currentLevel >= cfg.levels.length) return { ok: false, reason: 'Already max level' };
    if (building.upgradeEndTime && building.upgradeEndTime > Date.now()) {
      return { ok: false, reason: 'Already upgrading' };
    }
    const nextLvl = cfg.levels[currentLevel]; // index = currentLevel (0-based next level)
    const busyBuilders = calcBusyBuilders(buildings);
    const totalBuilders = calcBuilderCount(buildings);
    if (busyBuilders >= totalBuilders) return { ok: false, reason: 'No free builders' };
    const costType = nextLvl.costType || 'gold';
    if ((resources[costType] || 0) < nextLvl.buildCost) {
      return { ok: false, reason: `Not enough ${costType}` };
    }
    const upgradeEndTime = Date.now() + (nextLvl.buildTime || 0) * 1000;
    const newResources = { ...resources, [costType]: resources[costType] - nextLvl.buildCost };
    const newBuildings = buildings.map(b => b.id === id ? { ...b, upgradeEndTime } : b);
    set({ buildings: newBuildings, resources: newResources, selectedBuildingId: null });
    get().saveVillage();
    return { ok: true };
  },

  tickUpgrades: () => {
    const { buildings } = get();
    const completed = autoCompleteUpgrades(buildings);
    const changed = completed.some((b, i) => b.level !== buildings[i].level || b.upgradeEndTime !== buildings[i].upgradeEndTime);
    if (changed) {
      set({ buildings: completed });
      get().saveVillage();
    }
  },

  accrueResources: () => {
    const { buildings, resources } = get();
    const { goldCap, elixirCap } = calcCaps(buildings);
    let goldPerSec = 0;
    let elixirPerSec = 0;
    for (const b of buildings) {
      const lvlIdx = Math.max(0, (b.level || 1) - 1);
      const cfg = BUILDINGS[b.type];
      if (!cfg) continue;
      const lvl = cfg.levels[lvlIdx] || cfg.levels[0];
      goldPerSec += (lvl.goldPerHour || 0) / 3600;
      elixirPerSec += (lvl.elixirPerHour || 0) / 3600;
    }
    set({
      resources: {
        gold: Math.min((resources.gold || 0) + goldPerSec, goldCap),
        elixir: Math.min((resources.elixir || 0) + elixirPerSec, elixirCap),
      },
    });
  },

  addResources: (gold, elixir) => {
    const { resources } = get();
    const { goldCap, elixirCap } = calcCaps(get().buildings);
    set({
      resources: {
        gold: Math.min((resources.gold || 0) + gold, goldCap),
        elixir: Math.min((resources.elixir || 0) + elixir, elixirCap),
      },
    });
    get().saveVillage();
  },

  setMode: (mode) => set({ mode }),
  setSelectedBuildingType: (type) => set({ selectedBuildingType: type, selectedBuildingId: null }),
  setSelectedBuildingId: (id) => set({ selectedBuildingId: id, selectedBuildingType: null }),
  clearSelection: () => set({ selectedBuildingType: null, selectedBuildingId: null }),
}));

export default useVillageStore;
