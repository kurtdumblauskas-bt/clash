import useVillageStore from '../store/villageStore';
import { BUILDINGS, BUILDING_TYPES } from '../data/buildings';

export default function BuildMenu() {
  const selectedBuildingType = useVillageStore(s => s.selectedBuildingType);
  const setSelectedBuildingType = useVillageStore(s => s.setSelectedBuildingType);
  const buildings = useVillageStore(s => s.buildings);
  const clearSelection = useVillageStore(s => s.clearSelection);

  function handleSelect(type) {
    if (selectedBuildingType === type) {
      clearSelection();
    } else {
      setSelectedBuildingType(type);
    }
  }

  function isAtMax(type) {
    const cfg = BUILDINGS[type];
    if (!cfg.maxCount) return false;
    return buildings.filter(b => b.type === type).length >= cfg.maxCount;
  }

  return (
    <div className="build-menu">
      <div className="build-menu-title">🏗 Buildings</div>
      <div className="build-menu-list">
        {BUILDING_TYPES.map(type => {
          const cfg = BUILDINGS[type];
          const atMax = isAtMax(type);
          const isActive = selectedBuildingType === type;
          return (
            <button
              key={type}
              className={`build-item ${isActive ? 'active' : ''} ${atMax ? 'at-max' : ''}`}
              onClick={() => !atMax && handleSelect(type)}
              title={atMax ? `${cfg.name} (limit reached)` : cfg.name}
              disabled={atMax}
            >
              <span className="build-emoji">{cfg.emoji}</span>
              <span className="build-name">{cfg.name}</span>
              {atMax && <span className="build-max">MAX</span>}
            </button>
          );
        })}
      </div>
      {selectedBuildingType && (
        <div className="build-hint">
          Click on the map to place {BUILDINGS[selectedBuildingType]?.name}.<br />
          <button className="btn-cancel" onClick={clearSelection}>Cancel (Esc)</button>
        </div>
      )}
    </div>
  );
}
