import useVillageStore from '../store/villageStore';

export default function ResultScreen({ stars, loot, onClose }) {
  const addResources = useVillageStore(s => s.addResources);
  const setMode = useVillageStore(s => s.setMode);

  function handleClose() {
    addResources(loot.gold, loot.elixir);
    setMode('build');
    onClose();
  }

  return (
    <div className="modal-overlay" style={{ zIndex: 200 }}>
      <div className="result-box">
        <h2 className="result-title">Battle Over!</h2>
        <div className="result-stars">
          {[0, 1, 2].map(i => (
            <span key={i} className={`result-star ${i < stars ? 'earned' : 'unearned'}`}>★</span>
          ))}
        </div>
        <div className="result-loot">
          <div>🪙 +{loot.gold.toLocaleString()} Gold</div>
          <div>💧 +{loot.elixir.toLocaleString()} Elixir</div>
        </div>
        {stars === 0 && <p className="result-msg">Better luck next time!</p>}
        {stars === 1 && <p className="result-msg">Good start — keep going!</p>}
        {stars === 2 && <p className="result-msg">Almost there!</p>}
        {stars === 3 && <p className="result-msg">Perfect destruction! 🎉</p>}
        <button className="btn-result-close" onClick={handleClose}>
          🏠 Back to Village
        </button>
      </div>
    </div>
  );
}
