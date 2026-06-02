import { BUILDINGS } from '../data/buildings';
import UpgradeProgressBar from './UpgradeProgressBar';
import useVillageStore from '../store/villageStore';

// Building color palette
const BUILDING_COLORS = {
  townhall:        '#6b21a8',
  goldmine:        '#854d0e',
  elixircollector: '#7e22ce',
  goldstorage:     '#92400e',
  elixirstorage:   '#581c87',
  buildershut:     '#374151',
  cannon:          '#1e3a5f',
  archertower:     '#14532d',
  wall:            '#78716c',
};

export default function BuildingTile({ building, cellSize, interactive = true }) {
  const selectedBuildingId = useVillageStore(s => s.selectedBuildingId);
  const setSelectedBuildingId = useVillageStore(s => s.setSelectedBuildingId);
  const mode = useVillageStore(s => s.mode);

  const cfg = BUILDINGS[building.type];
  if (!cfg) return null;
  const size = cfg.size;
  const cs = cellSize || 40;
  const isSelected = selectedBuildingId === building.id;
  const isUpgrading = !!(building.upgradeEndTime && building.upgradeEndTime > Date.now());

  const style = {
    gridColumn: `${building.x + 1} / span ${size}`,
    gridRow: `${building.y + 1} / span ${size}`,
    background: BUILDING_COLORS[building.type] || '#374151',
    border: isSelected ? '2px solid #facc15' : `1px solid rgba(255,255,255,0.15)`,
    borderRadius: 4,
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: interactive && mode === 'build' ? 'pointer' : 'default',
    userSelect: 'none',
    overflow: 'hidden',
    zIndex: isSelected ? 10 : 1,
    boxShadow: isSelected ? '0 0 0 2px #facc15' : 'none',
  };

  const handleClick = (e) => {
    if (!interactive || mode !== 'build') return;
    e.stopPropagation();
    setSelectedBuildingId(isSelected ? null : building.id);
  };

  return (
    <div style={style} onClick={handleClick} title={`${cfg.name} Lv${building.level}`}>
      <span style={{ fontSize: Math.max(12, cs * size * 0.35), lineHeight: 1 }}>{cfg.emoji}</span>
      <span style={{
        fontSize: 9,
        color: '#fff',
        background: 'rgba(0,0,0,0.6)',
        borderRadius: 2,
        padding: '0 2px',
        marginTop: 1,
      }}>
        Lv{building.level}
      </span>
      {isUpgrading && <UpgradeProgressBar building={building} />}
    </div>
  );
}
