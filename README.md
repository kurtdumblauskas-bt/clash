# ⚔️ Clash Village

A locally hosted Clash of Clans–style base-building strategy game.

## Tech Stack

- **Frontend:** React 19 + Vite (port 5173)
- **Backend:** Node.js + Express (port 3001)
- **State:** Zustand
- **Persistence:** JSON file (`server/data/village.json`)

## Setup

### 1. Install dependencies

```bash
npm install
npm install --prefix client
npm install --prefix server
```

Or use the convenience script:

```bash
npm run install:all
```

### 2. Start development servers

```bash
npm run dev
```

This starts both the Express server (port 3001) and Vite dev server (port 5173) concurrently.

Open **http://localhost:5173** in your browser.

## How to Play

### Village Mode

| Action | How |
|--------|-----|
| Place a building | Click a building in the left sidebar, then click on the grid |
| Select a building | Click it on the grid |
| Move a building | Select it, then double-click it, then click new location |
| Upgrade a building | Select it → click Upgrade in the modal |
| Remove a building | Select it → click Remove in the modal |
| Cancel placement | Press **Esc** or click Cancel |

### Resources

- 🪙 **Gold** and 💧 **Elixir** are generated passively by mines and collectors.
- Caps are set by storage buildings — add more storage to hold more.
- Upgrade mines/collectors to increase production rate.
- Resources are gained offline too (up to 8 hours of production applied on login).

### Builders

- You start with **1 builder**.
- Each **Builder's Hut** you place adds +1 builder.
- Only N buildings can upgrade simultaneously (based on your builder count).

### Attack Mode

1. Click **⚔️ Attack!** in the HUD.
2. A random enemy base is generated.
3. Select a troop type from the bottom tray.
4. Click anywhere on the grid to deploy troops.
5. Troops automatically pathfind to the nearest building and attack.
6. **Giants** prefer to target defenses (Cannon, Archer Tower) first.
7. Battle ends when all troops are defeated or all buildings are destroyed.
8. Earn ⭐ stars and loot based on destruction percentage:
   - 1★ = 50%+ destroyed
   - 2★ = 80%+ destroyed
   - 3★ = 100% destroyed
9. Loot is added to your village resources.

## Buildings

| Building | Size | Notes |
|---|---|---|
| 🏰 Town Hall | 4×4 | Core building — max 1 |
| ⛏️ Gold Mine | 3×3 | Generates gold passively |
| ⚗️ Elixir Collector | 3×3 | Generates elixir passively |
| 💰 Gold Storage | 3×3 | Raises gold cap |
| 💜 Elixir Storage | 3×3 | Raises elixir cap |
| 🔨 Builder's Hut | 2×2 | +1 builder slot each |
| 💣 Cannon | 3×3 | Defense (targeted in combat) |
| 🏹 Archer Tower | 3×3 | Defense (targeted in combat) |
| 🧱 Wall | 1×1 | Barrier — no build time |

All buildings have 3 upgrade levels.

## Project Structure

```
/
├── package.json          ← root: concurrently dev script
├── README.md
├── client/               ← Vite + React frontend
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js        ← API client
│   │   ├── data/         ← building & troop configs
│   │   ├── store/        ← Zustand village store
│   │   ├── utils/        ← grid, combat, troop AI
│   │   └── components/   ← UI components
│   └── vite.config.js
└── server/               ← Express backend
    ├── index.js          ← API + resource tick
    └── data/
        └── village.json  ← persisted village state
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET`  | `/api/village` | Load current village state |
| `POST` | `/api/village` | Save village state |
| `GET`  | `/api/tick` | Calculate offline resource gains |
