import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import { ExportIcon, LogIcon, DownloadIcon } from '../../components/Icons';

function getAvatarUrl(name) {
  const seed = encodeURIComponent(name || 'user');
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [filters, setFilters] = useState({ date: new Date().toISOString().split('T')[0], room_id: '', worker_id: '' });

  useEffect(() => {
    Promise.all([api.get('/rooms'), api.get('/workers')]).then(([r, w]) => { setRooms(r); setWorkers(w); });
  }, []);

  useEffect(() => { loadLogs(); }, [filters]);

  const loadLogs = () => {
    const params = new URLSearchParams();
    if (filters.date) params.set('date', filters.date);
    if (filters.room_id) params.set('room_id', filters.room_id);
    if (filters.worker_id) params.set('worker_id', filters.worker_id);
    api.get(`/logs?${params}`).then(setLogs).catch(() => {});
  };

  const exportCSV = async () => {
    const params = new URLSearchParams();
    if (filters.date) { params.set('start_date', filters.date); params.set('end_date', filters.date); }
    if (filters.room_id) params.set('room_id', filters.room_id);
    if (filters.worker_id) params.set('worker_id', filters.worker_id);
    try {
      const blob = await api.get(`/logs/export?${params}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farm-logs-${filters.date || 'all'}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Export failed');
    }
  };

  return (
    <div style={{ animation: 'pageIn 0.25s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
        <div>
          <p className="section-kicker">Archive</p>
          <h1 className="page-title">Daily Records</h1>
          <p className="text-sm text-muted" style={{ marginTop: 4 }}>Review and download collection history.</p>
        </div>
        <button className="btn-primary btn-small" onClick={exportCSV} style={{ width: 'auto' }}>
          <DownloadIcon style={{ fontSize: '0.9rem' }} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <label>
          Date
          <input type="date" value={filters.date} onChange={e => setFilters({ ...filters, date: e.target.value })} />
        </label>
        <label>
          Room
          <select value={filters.room_id} onChange={e => setFilters({ ...filters, room_id: e.target.value })}>
            <option value="">All Rooms</option>
            {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <label>
          Worker
          <select value={filters.worker_id} onChange={e => setFilters({ ...filters, worker_id: e.target.value })}>
            <option value="">All Workers</option>
            {workers.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </label>
      </div>

      {logs.length === 0 ? (
        <div className="content-panel" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}><LogIcon /></div>
          <p>No logs found for the selected filters.</p>
        </div>
      ) : (
        <section className="content-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Room</th>
                  <th>Worker</th>
                  <th>Shift</th>
                  <th style={{ textAlign: 'right' }}>Eggs</th>
                  <th style={{ textAlign: 'right' }}>Broken</th>
                  <th style={{ textAlign: 'right' }}>Dead</th>
                  <th>Feed</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id}>
                    <td className="font-mono text-sm">
                      {new Date(log.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td><span className="badge badge-green">{log.room_name}</span></td>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <img src={getAvatarUrl(log.worker_name)} alt={log.worker_name} style={{ width: 24, height: 24, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }} />
                        {log.worker_name}
                      </div>
                    </td>
                    <td><span className="badge badge-blue">{log.shift}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{log.egg_total}</td>
                    <td style={{ textAlign: 'right', color: log.broken_eggs > 0 ? 'var(--warning)' : 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {log.broken_eggs}
                    </td>
                    <td style={{ textAlign: 'right', color: log.dead_birds > 0 ? 'var(--danger)' : 'var(--text-muted)', fontWeight: log.dead_birds > 0 ? 700 : 400, fontFamily: 'var(--font-mono)' }}>
                      {log.dead_birds}
                    </td>
                    <td className="text-sm">
                      {log.feed_bags > 0 ? `${log.feed_bags} bags` : log.feed_kg > 0 ? `${log.feed_kg} kg` : <span className="text-muted">-</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
