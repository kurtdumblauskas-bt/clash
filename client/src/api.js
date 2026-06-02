const BASE = '/api';

export async function loadVillage() {
  const res = await fetch(`${BASE}/village`);
  if (!res.ok) throw new Error('Failed to load village');
  return res.json();
}

export async function saveVillage(state) {
  const res = await fetch(`${BASE}/village`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  if (!res.ok) throw new Error('Failed to save village');
  return res.json();
}

export async function getTick() {
  const res = await fetch(`${BASE}/tick`);
  if (!res.ok) return { goldGained: 0, elixirGained: 0 };
  return res.json();
}
