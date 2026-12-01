import { createVente } from '../../features/ventes/api';

const QUEUE_KEY = 'quincaillerie_offline_queue_v1';
const SYNCED_KEY = 'quincaillerie_offline_synced_uuids_v1';
const SIMULATED_OFFLINE_KEY = 'quincaillerie_offline_simulated';

let memoryQueue = [];
let memorySynced = [];
let memorySimulated = false;

function readJson(key, fallback) {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

function generateUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `offline-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function isOfflineSimulated() {
  if (typeof localStorage === 'undefined') return memorySimulated;
  return localStorage.getItem(SIMULATED_OFFLINE_KEY) === 'true';
}

export function setOfflineSimulated(value) {
  const bool = Boolean(value);
  memorySimulated = bool;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SIMULATED_OFFLINE_KEY, bool ? 'true' : 'false');
    window.dispatchEvent(new Event('quincaillerie-network-change'));
  }
}

export function isAppOnline() {
  const browserOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  return browserOnline && !isOfflineSimulated();
}

export function getOfflineQueue() {
  if (typeof localStorage === 'undefined') return memoryQueue;
  return readJson(QUEUE_KEY, []);
}

function setOfflineQueue(items) {
  memoryQueue = items;
  writeJson(QUEUE_KEY, items);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('quincaillerie-network-change'));
  }
}

function getSyncedUuids() {
  if (typeof localStorage === 'undefined') return memorySynced;
  return readJson(SYNCED_KEY, []);
}

function addSyncedUuid(uuid) {
  const list = getSyncedUuids();
  if (!list.includes(uuid)) {
    const next = [...list, uuid];
    memorySynced = next;
    writeJson(SYNCED_KEY, next);
  }
}

export function enqueueOfflineSale(payload) {
  const item = {
    uuid: generateUuid(),
    type: 'vente',
    payload,
    createdAt: new Date().toISOString(),
  };
  const next = [...getOfflineQueue(), item];
  setOfflineQueue(next);
  return item;
}

export async function syncOfflineQueue(overrideItems = null) {
  const queue = overrideItems || getOfflineQueue();
  const syncedUuids = getSyncedUuids();
  const remaining = [];
  let syncedCount = 0;

  for (const item of queue) {
    if (syncedUuids.includes(item.uuid)) {
      continue; // Deduplication par uuid (CDC §16)
    }
    try {
      if (item.type === 'vente') {
        await createVente(item.payload);
      }
      addSyncedUuid(item.uuid);
      syncedCount += 1;
    } catch {
      remaining.push(item);
    }
  }

  if (!overrideItems) {
    setOfflineQueue(remaining);
  }

  return { syncedCount, remainingCount: remaining.length };
}

export function clearOfflineStore() {
  memoryQueue = [];
  memorySynced = [];
  memorySimulated = false;
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(QUEUE_KEY);
    localStorage.removeItem(SYNCED_KEY);
    localStorage.removeItem(SIMULATED_OFFLINE_KEY);
  }
}
