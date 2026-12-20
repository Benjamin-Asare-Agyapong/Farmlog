import { Component } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './context/AuthContext'
import { DashboardIcon, RoomIcon, WorkerIcon, LogIcon, NoteIcon, ClockIcon, LogoutIcon, SyncIcon, FlockIcon } from './components/Icons'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/Dashboard'
import AdminRooms from './pages/admin/Rooms'
import AdminWorkers from './pages/admin/Workers'
import AdminLogs from './pages/admin/Logs'
import AdminFlocks from './pages/admin/Flocks'
import WorkerLog from './pages/worker/WorkerLog'
import WorkerHistory from './pages/worker/WorkerHistory'

const avatarGradients = [
  'linear-gradient(135deg, #3B82F6, #1D4ED8)',
  'linear-gradient(135deg, #059669, #047857)',
  'linear-gradient(135deg, #8B5CF6, #6D28D9)',
  'linear-gradient(135deg, #EF4444, #DC2626)',
  'linear-gradient(135deg, #F97316, #EA580C)',
  'linear-gradient(135deg, #0D9488, #0F766E)',
  'linear-gradient(135deg, #EC4899, #DB2777)',
  'linear-gradient(135deg, #6366F1, #4F46E5)',
];
function getAvatarGradient(name) { return avatarGradients[(name || '').charCodeAt(0) % avatarGradients.length]; }
function getInitials(name) { return (name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2); }

function FarmLogo() {
  return (
    <div className="farm-logo">
      <div style={{
        width: 32, height: 32, borderRadius: 9,
        background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.82rem', fontWeight: 800, color: 'white', flexShrink: 0,
      }}>F</div>
      <div className="farm-logo-text">
        <h1>FarmLog</h1>
        <span>Poultry Management</span>
      </div>
    </div>
  );
}

function AppHeader() {
  const { user, logout } = useAuth();
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <FarmLogo />
        <div className="header-user">
          <div className="user-avatar" style={{ background: getAvatarGradient(user?.name), boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            {getInitials(user?.name)}
          </div>
          <span className="header-user-name">{user?.name}</span>
          <button className="btn-logout" onClick={logout}>
            <LogoutIcon style={{ fontSize: '0.82rem' }} />
            <span style={{ display: 'none' }} className="logout-label">Log out</span>
          </button>
          <style>{`@media(min-width:640px){.logout-label{display:inline !important;}}`}</style>
        </div>
      </div>
    </header>
  );
}

class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 48, textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '1.5rem', color: '#DC2626' }}>!</div>
          <h2 style={{ color: '#0F172A', marginBottom: 8, fontSize: '1.25rem' }}>Something went wrong</h2>
          <p style={{ color: '#64748B', fontSize: '0.88rem', marginBottom: 20 }}>{this.state.error.message}</p>
          <button onClick={() => { this.setState({ error: null }); window.location.reload(); }}
            style={{ padding: '10px 24px', background: '#059669', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: '0.88rem', fontFamily: 'inherit' }}>
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const { user, online } = useAuth();

  if (!user) return <Login />;

  return (
    <ErrorBoundary>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
        {!online && (
          <div className="offline-banner">
            <SyncIcon style={{ fontSize: '0.9rem' }} />
            You are offline — data will sync when connection returns
          </div>
        )}
        <AppHeader />
        {user.role === 'admin' ? <AdminLayout /> : <WorkerLayout />}
      </div>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { background: '#111827', color: '#fff', borderRadius: 12, fontWeight: 600, fontSize: '0.85rem', padding: '12px 18px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' },
          success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
        }}
      />
    </ErrorBoundary>
  );
}

function PageTransition({ children }) {
  const location = useLocation();
  return (
    <div key={location.pathname} style={{ animation: 'pageIn 0.3s ease-out' }}>
      {children}
    </div>
  );
}

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { path: '/admin', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/admin/rooms', label: 'Rooms', icon: <RoomIcon /> },
    { path: '/admin/workers', label: 'Workers', icon: <WorkerIcon /> },
    { path: '/admin/logs', label: 'Records', icon: <LogIcon /> },
    { path: '/admin/flocks', label: 'Flocks', icon: <FlockIcon /> },
  ];

  return (
    <div className="admin-shell">
      <div className="admin-shell-inner">
        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map(({ path, label, icon }) => (
            <button
              key={path}
              className={`admin-nav-link ${location.pathname === path ? 'admin-nav-link-active' : ''}`}
              onClick={() => navigate(path)}
            >
              {icon} {label}
            </button>
          ))}
        </nav>
        <main style={{ minWidth: 0 }}>
          <PageTransition>
            <Routes>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/rooms" element={<AdminRooms />} />
              <Route path="/admin/workers" element={<AdminWorkers />} />
              <Route path="/admin/logs" element={<AdminLogs />} />
              <Route path="/admin/flocks" element={<AdminFlocks />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </PageTransition>
        </main>
      </div>
    </div>
  );
}

function WorkerLayout() {
  return (
    <>
      <TabNav tabs={[
        { path: '/worker', label: 'New Log', icon: <NoteIcon /> },
        { path: '/worker/history', label: "Today's Logs", icon: <ClockIcon /> },
      ]} />
      <PageTransition>
        <Routes>
          <Route path="/worker" element={<WorkerLog />} />
          <Route path="/worker/history" element={<WorkerHistory />} />
          <Route path="*" element={<Navigate to="/worker" replace />} />
        </Routes>
      </PageTransition>
    </>
  );
}

function TabNav({ tabs }) {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <div className="tab-bar">
      {tabs.map(t => (
        <button
          key={t.path}
          className={location.pathname === t.path ? 'active' : ''}
          onClick={() => navigate(t.path)}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  );
}

export default App
