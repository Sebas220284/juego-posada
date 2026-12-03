const KEY = "casino-navideno-state-v1";

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("No se pudo guardar el torneo en este navegador:", error);
  }
}

export function clearState() {
  localStorage.removeItem(KEY);
}