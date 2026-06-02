import useVillageStore from '../store/villageStore';

export default function HUD() {
  const resources = useVillageStore(s => s.resources);
  const mode = useVillageStore(s => s.mode);
  const setMode = useVillageStore(s => s.setMode);
  const getBuilderCount = useVillageStore(s => s.getBuilderCount);
  const getBusyBuilders = useVillageStore(s => s.getBusyBuilders);
  const getResourceCaps = useVillageStore(s => s.getResourceCaps);

  const totalBuilders = getBuilderCount();
  const busyBuilders = getBusyBuilders();
  const freeBuilders = totalBuilders - busyBuilders;
  const { goldCap, elixirCap } = getResourceCaps();

  return (
    <div className="hud">
      <div className="hud-resources">
        <div className="hud-resource gold">
          <span className="hud-icon">🪙</span>
          <div className="hud-values">
            <span className="hud-amount">{Math.floor(resources.gold).toLocaleString()}</span>
            <div className="hud-bar-wrap">
              <div
                className="hud-bar"
                style={{ width: `${Math.min(100, (resources.gold / goldCap) * 100)}%`, background: '#f4c430' }}
              />
            </div>
          </div>
          <span className="hud-cap">/ {goldCap.toLocaleString()}</span>
        </div>

        <div className="hud-resource elixir">
          <span className="hud-icon">💧</span>
          <div className="hud-values">
            <span className="hud-amount">{Math.floor(resources.elixir).toLocaleString()}</span>
            <div className="hud-bar-wrap">
              <div
                className="hud-bar"
                style={{ width: `${Math.min(100, (resources.elixir / elixirCap) * 100)}%`, background: '#c060ff' }}
              />
            </div>
          </div>
          <span className="hud-cap">/ {elixirCap.toLocaleString()}</span>
        </div>

        <div className="hud-builders">
          <span className="hud-icon">🔨</span>
          <span>
            {freeBuilders}/{totalBuilders} free
          </span>
        </div>
      </div>

      <div className="hud-title">⚔️ Clash Village</div>

      <div className="hud-actions">
        {mode === 'build' ? (
          <button className="btn-attack" onClick={() => setMode('attack')}>
            ⚔️ Attack!
          </button>
        ) : (
          <button className="btn-back" onClick={() => setMode('build')}>
            🏠 Village
          </button>
        )}
      </div>
    </div>
  );
}
