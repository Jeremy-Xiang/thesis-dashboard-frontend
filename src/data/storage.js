/* Browser storage can be missing, blocked, full or hold junk. None of that
   may break the page. */
export function browserStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

export function readJSON(storage, key) {
  try { return JSON.parse(storage.getItem(key)); } catch { return null; }
}

export function writeStoredList(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* not saved */ }
}

export function readStoredList(storage, key) {
  const value = readJSON(storage, key);
  return Array.isArray(value) ? [...new Set(value.filter((v) => typeof v === "string"))] : [];
}
