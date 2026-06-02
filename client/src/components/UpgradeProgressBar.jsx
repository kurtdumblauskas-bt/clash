import { useState, useEffect } from 'react';
import { BUILDINGS } from '../data/buildings';

export default function UpgradeProgressBar({ building }) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 500);
    return () => clearInterval(id);
  }, []);

  if (!building.upgradeEndTime) return null;

  const cfg = BUILDINGS[building.type];
  const currentLevel = building.level || 1;
  const nextLvl = cfg?.levels[currentLevel]; // next level data
  const totalMs = (nextLvl?.buildTime || 1) * 1000;
  const remaining = building.upgradeEndTime - Date.now();
  const pct = Math.max(0, Math.min(100, (1 - remaining / totalMs) * 100));

  const secs = Math.max(0, Math.ceil(remaining / 1000));
  const label = secs < 60 ? `${secs}s` : `${Math.ceil(secs / 60)}m`;

  return (
    <div className="upgrade-bar-overlay">
      <div className="upgrade-bar-fill" style={{ width: `${pct}%` }} />
      <span className="upgrade-bar-label">⬆ {label}</span>
    </div>
  );
}
