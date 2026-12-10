const DB_NAME = 'riri-junior-memory-book';
const STORE = 'site-state';
const KEY = 'current';
const FALLBACK = 'riri-junior-state-v1';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Não foi possível abrir o armazenamento'));
  });
}

export async function loadState(defaults) {
  try {
    const db = await openDatabase();
    const saved = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (saved && saved.version === defaults.version) return mergeState(defaults, saved);
  } catch (error) {
    console.warn('IndexedDB indisponível; será usado o armazenamento local.', error);
  }
  try {
    const saved = localStorage.getItem(FALLBACK);
    if (saved) return mergeState(defaults, JSON.parse(saved));
  } catch (error) {
    console.warn('Não foi possível ler a cópia local.', error);
  }
  return structuredClone(defaults);
}

function mergeState(defaults, saved) {
  const merged = {...structuredClone(defaults), ...saved};
  for (const key of ['gallery','timeline','admiration','letters','comfort','albums','chapterOrder']) {
    if (!Array.isArray(merged[key])) merged[key] = structuredClone(defaults[key]);
  }
  return merged;
}

export async function saveState(state) {
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(state, KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('A gravação falhou'));
      tx.onabort = () => reject(tx.error || new Error('A gravação foi cancelada'));
    });
    db.close();
    return true;
  } catch (error) {
    console.warn('Falha no IndexedDB; a tentar armazenamento local.', error);
    try {
      localStorage.setItem(FALLBACK, JSON.stringify(state));
      return true;
    } catch (fallbackError) {
      console.error('O armazenamento local também falhou.', fallbackError);
      throw new Error('O navegador ficou sem espaço para guardar estas alterações. Descarrega uma cópia de segurança e remove alguns ficheiros.');
    }
  }
}

export function downloadBackup(state) {
  const payload = {format:'riri-junior-backup',version:1,createdAt:new Date().toISOString(),state};
  const blob = new Blob([JSON.stringify(payload)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `riri-junior-copia-${new Date().toISOString().slice(0,10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function readBackup(file, defaults) {
  const payload = JSON.parse(await file.text());
  const candidate = payload?.state;
  if (payload?.format !== 'riri-junior-backup' || payload?.version !== 1 || !candidate || !Array.isArray(candidate.gallery) || !Array.isArray(candidate.timeline) || !Array.isArray(candidate.letters)) {
    throw new Error('Este ficheiro não parece ser uma cópia de segurança válida desta história.');
  }
  return mergeState(defaults, candidate);
}
