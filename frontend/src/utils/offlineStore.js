import localforage from 'localforage';

const pendingLogs = localforage.createInstance({ name: 'farm', storeName: 'pendingLogs' });

export async function savePendingLog(log) {
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  await pendingLogs.setItem(id, log);
  return id;
}

export async function getPendingLogs() {
  const logs = [];
  await pendingLogs.iterate((value, key) => {
    logs.push({ ...value, _offlineId: key });
  });
  return logs;
}

export async function removePendingLog(key) {
  await pendingLogs.removeItem(key);
}

export async function clearPendingLogs() {
  await pendingLogs.clear();
}

export async function syncPendingLogs(token) {
  const logs = await getPendingLogs();
  if (logs.length === 0) return 0;

  try {
    const res = await fetch('/api/logs/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ logs })
    });
    if (res.ok) {
      const { synced } = await res.json();
      await clearPendingLogs();
      return synced;
    }
  } catch {
    // offline, will retry later
  }
  return 0;
}
