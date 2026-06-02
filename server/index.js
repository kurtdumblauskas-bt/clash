import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const VILLAGE_FILE = join(DATA_DIR, 'village.json');

// Building production rates (gold or elixir per hour per level)
const PRODUCTION_RATES = {
  goldmine:        [120, 240, 480],
  elixircollector: [120, 240, 480],
};

const STORAGE_CAPS = {
  goldstorage:   [1500, 3000, 6000],
  elixirstorage: [1500, 3000, 6000],
  townhall:      [1000, 2000, 4000],
};

const DEFAULT_VILLAGE = {
  buildings: [
    { id: 'init-th', type: 'townhall', x: 8, y: 8, level: 1, upgradeEndTime: null },
    { id: 'init-gm', type: 'goldmine', x: 3, y: 3, level: 1, upgradeEndTime: null },
    { id: 'init-ec', type: 'elixircollector', x: 14, y: 3, level: 1, upgradeEndTime: null },
    { id: 'init-bh', type: 'buildershut', x: 1, y: 1, level: 1, upgradeEndTime: null },
  ],
  resources: { gold: 500, elixir: 500 },
  lastSaved: Date.now(),
};

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

function loadVillage() {
  ensureDataDir();
  if (!existsSync(VILLAGE_FILE)) {
    writeFileSync(VILLAGE_FILE, JSON.stringify(DEFAULT_VILLAGE, null, 2));
    return { ...DEFAULT_VILLAGE };
  }
  try {
    return JSON.parse(readFileSync(VILLAGE_FILE, 'utf-8'));
  } catch {
    return { ...DEFAULT_VILLAGE };
  }
}

function saveVillage(state) {
  ensureDataDir();
  writeFileSync(VILLAGE_FILE, JSON.stringify(state, null, 2));
}

function calcResourceGains(village, elapsedMs) {
  const elapsedHours = Math.min(elapsedMs / 3600000, 8); // cap at 8 hours offline

  let goldRate = 0;
  let elixirRate = 0;
  let goldCap = 0;
  let elixirCap = 0;

  for (const b of village.buildings) {
    const lvlIdx = (b.level || 1) - 1;
    if (PRODUCTION_RATES.goldmine && b.type === 'goldmine') {
      goldRate += PRODUCTION_RATES.goldmine[lvlIdx] ?? PRODUCTION_RATES.goldmine.at(-1);
    }
    if (b.type === 'elixircollector') {
      elixirRate += PRODUCTION_RATES.elixircollector[lvlIdx] ?? PRODUCTION_RATES.elixircollector.at(-1);
    }
    if (b.type === 'goldstorage') {
      goldCap += STORAGE_CAPS.goldstorage[lvlIdx] ?? STORAGE_CAPS.goldstorage.at(-1);
    }
    if (b.type === 'elixirstorage') {
      elixirCap += STORAGE_CAPS.elixirstorage[lvlIdx] ?? STORAGE_CAPS.elixirstorage.at(-1);
    }
    if (b.type === 'townhall') {
      goldCap += STORAGE_CAPS.townhall[lvlIdx] ?? STORAGE_CAPS.townhall.at(-1);
      elixirCap += STORAGE_CAPS.townhall[lvlIdx] ?? STORAGE_CAPS.townhall.at(-1);
    }
  }

  const goldGained = Math.floor(goldRate * elapsedHours);
  const elixirGained = Math.floor(elixirRate * elapsedHours);

  return { goldGained, elixirGained, goldCap, elixirCap };
}

// --- Resource tick (server-side, runs every 10 seconds) ---
let cachedVillage = loadVillage();

setInterval(() => {
  const now = Date.now();
  const elapsed = now - (cachedVillage.lastSaved || now);
  const { goldGained, elixirGained, goldCap, elixirCap } = calcResourceGains(cachedVillage, elapsed);

  cachedVillage.resources.gold = Math.min((cachedVillage.resources.gold || 0) + goldGained, goldCap || 9999);
  cachedVillage.resources.elixir = Math.min((cachedVillage.resources.elixir || 0) + elixirGained, elixirCap || 9999);
  cachedVillage.lastSaved = now;
  saveVillage(cachedVillage);
}, 10000);

// --- Express app ---
const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

// GET /api/village — load current village state
app.get('/api/village', (_req, res) => {
  cachedVillage = loadVillage();
  res.json(cachedVillage);
});

// POST /api/village — save village state
app.post('/api/village', (req, res) => {
  const state = req.body;
  if (!state || !Array.isArray(state.buildings)) {
    return res.status(400).json({ error: 'Invalid village state' });
  }
  state.lastSaved = Date.now();
  cachedVillage = state;
  saveVillage(state);
  res.json({ ok: true, lastSaved: state.lastSaved });
});

// GET /api/tick — calculate offline resource gains since lastSaved
app.get('/api/tick', (_req, res) => {
  const village = loadVillage();
  const now = Date.now();
  const elapsed = now - (village.lastSaved || now);
  const gains = calcResourceGains(village, elapsed);
  res.json({ ...gains, elapsedMs: elapsed });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
