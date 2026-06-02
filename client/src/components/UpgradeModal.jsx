import useVillageStore from '../store/villageStore';
import { BUILDINGS } from '../data/buildings';

function fmtTime(secs) {
  if (secs <= 0) return 'Instant';
  if (secs < 60) return `${secs}s`;
  if (secs < 3600) return `${Math.ceil(secs / 60)}m`;
  return `${Math.ceil(secs / 3600)}h`;
}

export default function UpgradeModal() {
  const selectedBuildingId = useVillageStore(s => s.selectedBuildingId);
  const buildings = useVillageStore(s => s.buildings);
  const resources = useVillageStore(s => s.resources);
  const removeBuilding = useVillageStore(s => s.removeBuilding);
  const startUpgrade = useVillageStore(s => s.startUpgrade);
  const clearSelection = useVillageStore(s => s.clearSelection);
  const getBuilderCount = useVillageStore(s => s.getBuilderCount);
  const getBusyBuilders = useVillageStore(s => s.getBusyBuilders);

  const building = buildings.find(b => b.id === selectedBuildingId);
  if (!building) return null;

  const cfg = BUILDINGS[building.type];
  if (!cfg) return null;

  const currentLevel = building.level || 1;
  const isMaxLevel = currentLevel >= cfg.levels.length;
  const isUpgrading = !!(building.upgradeEndTime && building.upgradeEndTime > Date.now());
  const nextLvl = cfg.levels[currentLevel]; // next level (0-based index = currentLevel)
  const currentLvlData = cfg.levels[currentLevel - 1];

  const freeBuilders = getBuilderCount() - getBusyBuilders();
  const canAfford = nextLvl && (resources[nextLvl.costType] || 0) >= nextLvl.buildCost;
  const canUpgrade = !isMaxLevel && !isUpgrading && freeBuilders > 0 && canAfford;

  function handleUpgrade() {
    const result = startUpgrade(building.id);
    if (!result.ok) {
      alert(result.reason);
    }
  }

  return (
    <div className="modal-overlay" onClick={clearSelection}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span style={{ fontSize: 32 }}>{cfg.emoji}</span>
          <div>
            <h2 className="modal-title">{cfg.name}</h2>
            <span className="modal-level">Level {currentLevel}</span>
          </div>
          <button className="modal-close" onClick={clearSelection}>✕</button>
        </div>

        <div className="modal-stats">
          <div className="stat-row">
            <span className="stat-label">HP</span>
            <span className="stat-val">{currentLvlData?.hp}</span>
            {!isMaxLevel && nextLvl && <span className="stat-next">→ {nextLvl.hp}</span>}
          </div>
          {currentLvlData?.goldPerHour != null && (
            <div className="stat-row">
              <span className="stat-label">🪙/hr</span>
              <span className="stat-val">{currentLvlData.goldPerHour}</span>
              {!isMaxLevel && nextLvl && <span className="stat-next">→ {nextLvl.goldPerHour}</span>}
            </div>
          )}
          {currentLvlData?.elixirPerHour != null && (
            <div className="stat-row">
              <span className="stat-label">💧/hr</span>
              <span className="stat-val">{currentLvlData.elixirPerHour}</span>
              {!isMaxLevel && nextLvl && <span className="stat-next">→ {nextLvl.elixirPerHour}</span>}
            </div>
          )}
          {currentLvlData?.goldCap != null && (
            <div className="stat-row">
              <span className="stat-label">🪙 Cap</span>
              <span className="stat-val">{currentLvlData.goldCap.toLocaleString()}</span>
              {!isMaxLevel && nextLvl?.goldCap && <span className="stat-next">→ {nextLvl.goldCap.toLocaleString()}</span>}
            </div>
          )}
          {currentLvlData?.dps != null && (
            <div className="stat-row">
              <span className="stat-label">DPS</span>
              <span className="stat-val">{currentLvlData.dps}</span>
              {!isMaxLevel && nextLvl?.dps && <span className="stat-next">→ {nextLvl.dps}</span>}
            </div>
          )}
        </div>

        <div className="modal-actions">
          {isUpgrading ? (
            <div className="upgrading-badge">⚙️ Upgrading…</div>
          ) : isMaxLevel ? (
            <div className="max-badge">✅ Max Level</div>
          ) : (
            <button
              className={`btn-upgrade ${canUpgrade ? '' : 'disabled'}`}
              onClick={handleUpgrade}
              disabled={!canUpgrade}
            >
              ⬆ Upgrade
              <span className="upgrade-cost">
                {nextLvl.costType === 'gold' ? '🪙' : '💧'} {nextLvl.buildCost.toLocaleString()}
              </span>
              <span className="upgrade-time"> · {fmtTime(nextLvl.buildTime)}</span>
              {!canAfford && <span className="need-more"> (need more {nextLvl.costType})</span>}
              {freeBuilders <= 0 && <span className="need-more"> (no builders)</span>}
            </button>
          )}

          <button className="btn-remove" onClick={() => removeBuilding(building.id)}>
            🗑 Remove
          </button>
        </div>
      </div>
    </div>
  );
}
