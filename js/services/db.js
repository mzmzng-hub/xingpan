// 本地存储适配层。
// 当前实现：业务状态存 localStorage，语音等二进制存 IndexedDB。
// 接入真实后端时，新增 remote adapter，保持 load/save 与 AudioDB 接口一致即可。

const STATE_KEY = 'xingpan:state:v1';

export const StateStore = {
  load() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) return null;
      return parsed;
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn('[xingpan] 保存本地状态失败：', error);
      return false;
    }
  },
  clear() {
    localStorage.removeItem(STATE_KEY);
  },
};

const DB_NAME = 'xingpan-media';
const DB_VERSION = 1;
const STORE_NAME = 'audio';

let dbPromise = null;
const memoryAudio = new Map();

function openDb() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB unavailable'));
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
    }).catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

function idbRun(mode, operate) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = operate(store);
        tx.oncomplete = () => resolve(request?.result);
        tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
        tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
      }),
  );
}

export const AudioDB = {
  async put(id, blob) {
    memoryAudio.set(id, blob);
    try {
      await idbRun('readwrite', (store) => store.put(blob, id));
      return true;
    } catch (error) {
      console.warn('[xingpan] IndexedDB 写入失败，已临时保存在内存中：', error);
      return false;
    }
  },
  async get(id) {
    if (!id) return null;
    try {
      const blob = await idbRun('readonly', (store) => store.get(id));
      if (blob) return blob;
    } catch {
      // fall back to memory
    }
    return memoryAudio.get(id) || null;
  },
  async remove(id) {
    memoryAudio.delete(id);
    try {
      await idbRun('readwrite', (store) => store.delete(id));
    } catch {
      // ignore
    }
  },
};
