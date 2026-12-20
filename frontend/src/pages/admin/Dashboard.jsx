import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../utils/api';
import {
  EggIcon, SkullIcon, LogIcon, RoomIcon, WorkerIcon, FlockIcon,
  FeedIcon, BrokenEggIcon, AlertTriangleIcon, CalendarIcon
} from '../../components/Icons';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function MetricCard({ icon, iconBg, iconColor, label, value, primary, danger }) {
  return (
    <div className={`metric-card${primary ? ' metric-card-primary' : ''}${danger ? ' metric-card-danger' : ''}`}>
      <div className="metric-icon" style={{ background: primary ? 'rgba(255,255,255,0.2)' : iconBg, color: primary ? 'white' : iconColor }}>
        {icon}
      </div>
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div style={{ animation: 'pageIn 0.3s ease-out' }}>
      <div style={{ marginBottom: 24 }}>
        <div className="skeleton" style={{ width: 120, height: 14, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: 240, height: 28, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: 200, height: 14 }} />
      </div>
      <div className="metric-grid" style={{ marginBottom: 14 }}>
        {[1,2,3].map(i => (
          <div key={i} className="metric-card" style={{ padding: 20 }}>
            <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 10 }} />
            <div className="skeleton" style={{ width: 80, height: 12, marginTop: 10 }} />
            <div className="skeleton" style={{ width: 60, height: 28, marginTop: 6 }} />
          </div>
        ))}
      </div>
      <div className="metric-grid" style={{ marginBottom: 24 }}>
        {[1,2,3,4,5,6].map(i => (
          <div key={i} className="metric-card" style={{ padding: 20 }}>
            <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 10 }} />
            <div className="skeleton" style={{ width: 70, height: 12, marginTop: 10 }} />
            <div className="skeleton" style={{ width: 50, height: 24, marginTop: 6 }} />
          </div>
        ))}
      </div>
      <div className="content-panel">
        <div className="skeleton" style={{ width: '100%', height: 240, borderRadius: 8 }} />
      </div>
    </div>
  );
}

function getAvatarUrl(name) {
  const seed = encodeURIComponent(name || 'user');
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [chart, setChart] = useState([]);
  const [workerData, setWorkerData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/stats'),
      api.get('/stats/chart'),
      api.get('/stats/workers'),
      api.get('/stats/alerts'),
    ]).then(([s, c, w, a]) => {
      setStats(s);
      setChart(c);
      setWorkerData(w);
      setAlerts(Array.isArray(a) ? a : a?.alerts || []);
    }).catch(() => {}).finally(() => setLoading(false));

    const interval = setInterval(() => {
      api.get('/stats').then(setStats).catch(() => {});
      api.get('/stats/chart').then(setChart).catch(() => {});
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const firstName = user?.name?.split(' ')[0] || 'Admin';

  if (loading) return <LoadingSkeleton />;

  if (!stats) return (
    <div style={{ padding: 48, textAlign: 'center' }}>
      <div style={{ width: 64, height: 64, borderRadius: 16, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: '1.5rem', color: '#DC2626' }}>!</div>
      <p style={{ fontSize: '1rem', fontWeight: 600, color: '#0F172A', marginBottom: 4 }}>Could not load dashboard</p>
      <p style={{ fontSize: '0.85rem', color: '#94A3B8', marginBottom: 20 }}>Check your connection and try again.</p>
      <button onClick={() => window.location.reload()} className="btn-primary" style={{ width: 'auto', padding: '10px 24px' }}>
        Retry
      </button>
    </div>
  );

  return (
    <div style={{ animation: 'pageIn 0.3s ease-out' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <p className="section-kicker">{today}</p>
        <h1 className="page-title" style={{ marginTop: 2 }}>{getGreeting()}, {firstName}</h1>
        <p className="text-sm text-muted" style={{ marginTop: 6 }}>
          Here&apos;s what&apos;s happening on your farm today.
        </p>
      </div>

      {/* Alerts */}
      {alerts.map((alert, i) => (
        <div key={i} className={`alert-banner alert-banner-${alert.severity === 'danger' ? 'danger' : 'warning'}`} style={{ marginBottom: 12 }}>
          <AlertTriangleIcon style={{ fontSize: '1rem', flexShrink: 0 }} />
          <span>{alert.message}</span>
        </div>
      ))}

      {/* Primary Metrics */}
      <div className="metric-grid" style={{ marginBottom: 14 }}>
        <MetricCard primary icon={<EggIcon />} label="Total eggs today" value={stats.today_eggs.toLocaleString()} />
        <MetricCard danger={stats.today_mortality > 0} icon={<SkullIcon />} iconBg="#FEF2F2" iconColor="#EF4444" label="Mortality" value={stats.today_mortality} />
        <MetricCard icon={<LogIcon />} iconBg="#EFF6FF" iconColor="#3B82F6" label="Logs submitted" value={stats.today_logs} />
      </div>

      {/* Secondary Metrics */}
      <div className="metric-grid" style={{ marginBottom: 28 }}>
        <MetricCard icon={<FlockIcon />} iconBg="#ECFDF5" iconColor="#059669" label="Live birds" value={stats.total_birds.toLocaleString()} />
        <MetricCard icon={<RoomIcon />} iconBg="#EDE9FE" iconColor="#7C3AED" label="Active rooms" value={stats.active_rooms} />
        <MetricCard icon={<WorkerIcon />} iconBg="#FFF7ED" iconColor="#F97316" label="Active workers" value={stats.active_workers} />
        <MetricCard icon={<FeedIcon />} iconBg="#ECFDF5" iconColor="#059669" label="Feed today (kg)" value={stats.today_feed || 0} />
        <MetricCard icon={<BrokenEggIcon />} iconBg="#FEF3C7" iconColor="#D97706" label="Broken eggs" value={stats.today_broken || 0} />
        <MetricCard icon={<EggIcon />} iconBg="#FEF3C7" iconColor="#D97706" label="Lay rate" value={`${stats.lay_rate || 0}%`} />
      </div>

      {/* 7-Day Chart */}
      <section className="content-panel" style={{ marginBottom: 24 }}>
        <div className="panel-heading">
          <div>
            <p className="section-kicker">Performance</p>
            <h2>Last 7 days</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, background: 'var(--muted)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <CalendarIcon style={{ width: 14, height: 14 }} /> Weekly
          </div>
        </div>
        <div style={{ marginTop: 20, height: 260, width: '100%' }}>
          <ResponsiveContainer>
            <BarChart data={chart} margin={{ left: -20, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8', fontWeight: 500 }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip
                cursor={{ fill: 'rgba(22,163,74,0.04)' }}
                contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontFamily: 'Inter', fontSize: '0.82rem', padding: '10px 14px' }}
              />
              <Legend wrapperStyle={{ fontSize: '0.78rem', fontWeight: 600 }} />
              <Bar dataKey="eggs" fill="#059669" radius={[6, 6, 0, 0]} name="Eggs" />
              <Bar dataKey="mortality" fill="#EF4444" radius={[6, 6, 0, 0]} name="Mortality" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Shift Breakdown */}
      {stats.shift_breakdown && stats.shift_breakdown.length > 0 && (
        <section className="content-panel" style={{ marginBottom: 24 }}>
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Today's collection</p>
              <h2>Eggs by shift</h2>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
            {stats.shift_breakdown.map(sb => (
              <div key={sb.shift} style={{
                flex: 1, minWidth: 100, background: 'var(--muted)', borderRadius: 12,
                padding: '16px 16px', textAlign: 'center', border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {sb.shift}
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text)', marginTop: 4, letterSpacing: '-0.02em' }}>
                  {sb.eggs.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Worker Breakdown Table */}
      {workerData.length > 0 && (
        <section className="content-panel">
          <div className="panel-heading" style={{ marginBottom: 16 }}>
            <div>
              <p className="section-kicker">Daily breakdown</p>
              <h2>Eggs by worker</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Worker</th>
                  <th style={{ textAlign: 'right' }}>Morning</th>
                  <th style={{ textAlign: 'right' }}>Afternoon</th>
                  <th style={{ textAlign: 'right' }}>Evening</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {workerData.map(w => (
                  <tr key={w.worker}>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <img src={getAvatarUrl(w.worker)} alt={w.worker} style={{ width: 28, height: 28, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                        {w.worker}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{w.shifts?.Morning || 0}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{w.shifts?.Afternoon || 0}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{w.shifts?.Evening || 0}</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>
                      {w.total_eggs}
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
