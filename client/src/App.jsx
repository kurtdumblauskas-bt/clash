import { useEffect } from 'react';
import useVillageStore from './store/villageStore';
import HUD from './components/HUD';
import Grid from './components/Grid';
import BuildMenu from './components/BuildMenu';
import CombatView from './components/CombatView';
import UpgradeModal from './components/UpgradeModal';

export default function App() {
  const loadVillage = useVillageStore(s => s.loadVillage);
  const saveVillage = useVillageStore(s => s.saveVillage);
  const accrueResources = useVillageStore(s => s.accrueResources);
  const tickUpgrades = useVillageStore(s => s.tickUpgrades);
  const mode = useVillageStore(s => s.mode);
  const selectedBuildingId = useVillageStore(s => s.selectedBuildingId);
  const loaded = useVillageStore(s => s.loaded);

  useEffect(() => { loadVillage(); }, [loadVillage]);

  useEffect(() => {
    const id = setInterval(saveVillage, 30000);
    return () => clearInterval(id);
  }, [saveVillage]);

  useEffect(() => {
    const handler = () => saveVillage();
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [saveVillage]);

  useEffect(() => {
    const id = setInterval(accrueResources, 1000);
    return () => clearInterval(id);
  }, [accrueResources]);

  useEffect(() => {
    const id = setInterval(tickUpgrades, 1000);
    return () => clearInterval(id);
  }, [tickUpgrades]);

  if (!loaded) {
    return (
      <div className="loading-screen">
        <div className="loading-emoji">🏰</div>
        <div className="loading-text">Loading Village…</div>
      </div>
    );
  }

  return (
    <div className="app">
      <HUD />
      <div className="game-area">
        {mode === 'build' && (
          <>
            <BuildMenu />
            <div className="grid-container">
              <Grid />
            </div>
          </>
        )}
        {mode === 'attack' && <CombatView />}
      </div>
      {selectedBuildingId && mode === 'build' && <UpgradeModal />}
    </div>
  );
}
