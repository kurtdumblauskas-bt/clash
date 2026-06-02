import { useState, useEffect, useRef, useCallback } from 'react';
import { BUILDINGS } from '../data/buildings';
import { TROOPS, DEFAULT_ARMY } from '../data/troops';
import { generateEnemyBase, calcStars, calcLoot } from '../utils/combatUtils';
import { tickCombat } from '../utils/troopAI';
import { GRID_SIZE, CELL_SIZE } from '../utils/grid';
import ResultScreen from './ResultScreen';

const TROOP_COLORS = {
  barbarian: '#ef4444',
  archer: '#22c55e',
  giant: '#a855f7',
};

export default function CombatView() {
  const [enemyBuildings, setEnemyBuildings] = useState([]);
  const [lootBase, setLootBase] = useState({ gold: 0, elixir: 0 });
  const [troops, setTroops] = useState([]);
  const [army, setArmy] = useState({ ...DEFAULT_ARMY });
  const [selectedTroop, setSelectedTroop] = useState('barbarian');
  const [phase, setPhase] = useState('fighting');
  const [result, setResult] = useState(null);
  const gridRef = useRef(null);

  // Refs so the interval callback always sees latest state
  const troopsRef = useRef(troops);
  const buildingsRef = useRef(enemyBuildings);
  const phaseRef = useRef(phase);
  useEffect(() => { troopsRef.current = troops; }, [troops]);
  useEffect(() => { buildingsRef.current = enemyBuildings; }, [enemyBuildings]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  const endBattle = useCallback((finalBuildings) => {
    if (phaseRef.current === 'ended') return;
    setPhase('ended');
    const stars = calcStars(finalBuildings);
    const loot = calcLoot(lootBase, finalBuildings);
    setResult({ stars, loot });
  }, [lootBase]);

  // Generate enemy base on mount
  useEffect(() => {
    const { buildings, loot } = generateEnemyBase();
    setEnemyBuildings(buildings);
    buildingsRef.current = buildings;
    setLootBase(loot);
  }, []);

  // Combat tick every 500ms
  useEffect(() => {
    if (phase !== 'fighting') return;
    const interval = setInterval(() => {
      const currentTroops = troopsRef.current;
      const currentBuildings = buildingsRef.current;

      const aliveTroops = currentTroops.filter(t => t.hp > 0);
      // All troops deployed and dead → end
      if (aliveTroops.length === 0 && currentTroops.length > 0) {
        endBattle(currentBuildings);
        return;
      }
      // All buildings destroyed → end
      if (currentBuildings.length > 0 && currentBuildings.every(b => b.currentHp <= 0)) {
        endBattle(currentBuildings);
        return;
      }
      if (aliveTroops.length === 0) return;

      const { troops: newTroops, buildings: newBuildings } = tickCombat(aliveTroops, currentBuildings, 0.5);
      setTroops(newTroops);
      setEnemyBuildings(newBuildings);
    }, 500);
    return () => clearInterval(interval);
  }, [phase, endBattle]);

  const cellFromEvent = useCallback((e) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const x = Math.floor((e.clientX - rect.left) / CELL_SIZE);
    const y = Math.floor((e.clientY - rect.top) / CELL_SIZE);
    if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) return null;
    return { x, y };
  }, []);

  function deployTroop(e) {
    if (phase !== 'fighting') return;
    const cell = cellFromEvent(e);
    if (!cell) return;
    if ((army[selectedTroop] || 0) <= 0) return;
    const cfg = TROOPS[selectedTroop];
    const newTroop = {
      id: crypto.randomUUID(),
      type: selectedTroop,
      x: cell.x,
      y: cell.y,
      hp: cfg.hp,
      maxHp: cfg.hp,
      dps: cfg.dps,
      prefer: cfg.prefer,
      targetId: null,
    };
    setTroops(t => [...t, newTroop]);
    setArmy(a => ({ ...a, [selectedTroop]: a[selectedTroop] - 1 }));
  }

  return (
    <div className="combat-view">
      <div className="combat-header">
        <span>⚔️ Attack Mode</span>
        <button className="btn-end-attack" onClick={() => endBattle(buildingsRef.current)}>
          End Battle
        </button>
      </div>

      <div className="combat-grid-area">
        <div
          ref={gridRef}
          className="grid"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
            position: 'relative',
            cursor: 'crosshair',
          }}
          onClick={deployTroop}
        >
          {/* Grid background cells */}
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
            <div key={i} className="grid-cell" />
          ))}

          {/* Enemy buildings */}
          {enemyBuildings.map(b => {
            const cfg = BUILDINGS[b.type];
            if (!cfg) return null;
            const size = cfg.size;
            const hpPct = Math.max(0, b.currentHp / b.maxHp);
            const destroyed = b.currentHp <= 0;
            return (
              <div
                key={b.id}
                style={{
                  gridColumn: `${b.x + 1} / span ${size}`,
                  gridRow: `${b.y + 1} / span ${size}`,
                  position: 'relative',
                  background: destroyed ? '#1c1917' : '#7c3aed',
                  border: destroyed ? '1px solid #292524' : '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  opacity: destroyed ? 0.35 : 1,
                  zIndex: 1,
                }}
              >
                <span style={{ fontSize: Math.max(10, CELL_SIZE * size * 0.3), lineHeight: 1 }}>
                  {destroyed ? '💥' : cfg.emoji}
                </span>
                {!destroyed && (
                  <div className="combat-hp-bar-wrap">
                    <div
                      className="combat-hp-bar"
                      style={{
                        width: `${hpPct * 100}%`,
                        background: hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#f59e0b' : '#ef4444',
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* Deployed troops */}
          {troops.map(troop =>
            troop.hp > 0 ? (
              <div
                key={troop.id}
                style={{
                  position: 'absolute',
                  left: troop.x * CELL_SIZE + CELL_SIZE * 0.1,
                  top: troop.y * CELL_SIZE + CELL_SIZE * 0.1,
                  width: CELL_SIZE * 0.8,
                  height: CELL_SIZE * 0.8,
                  background: TROOP_COLORS[troop.type] || '#888',
                  border: '2px solid rgba(255,255,255,0.6)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: CELL_SIZE * 0.42,
                  zIndex: 30,
                  transition: 'left 0.4s linear, top 0.4s linear',
                  pointerEvents: 'none',
                }}
                title={`${TROOPS[troop.type]?.name} HP:${Math.ceil(troop.hp)}`}
              >
                {TROOPS[troop.type]?.emoji}
              </div>
            ) : null
          )}
        </div>
      </div>

      {/* Troop tray */}
      <div className="troop-tray">
        {Object.entries(TROOPS).map(([type, cfg]) => (
          <button
            key={type}
            className={`troop-btn ${selectedTroop === type ? 'active' : ''} ${(army[type] || 0) <= 0 ? 'depleted' : ''}`}
            onClick={() => setSelectedTroop(type)}
          >
            <span className="troop-emoji">{cfg.emoji}</span>
            <span className="troop-count">×{army[type] || 0}</span>
            <span className="troop-name">{cfg.name}</span>
          </button>
        ))}
        <div className="troop-hint">
          Click on map to deploy {TROOPS[selectedTroop]?.name}
        </div>
      </div>

      {phase === 'ended' && result && (
        <ResultScreen stars={result.stars} loot={result.loot} onClose={() => setResult(null)} />
      )}
    </div>
  );
}
