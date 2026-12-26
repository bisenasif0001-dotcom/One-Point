import { useState, useEffect, type FormEvent } from 'react';
import { ShieldCheck, User, Lock, Eye, EyeOff, CheckCircle2, Layers, Activity, ArrowRight } from 'lucide-react';
import { AppProvider, useApp } from './AppContext';
import { TopBar, Sidebar, RightPanel } from './Navigation';
import { DashboardPanel, WorkPanels } from './panels/DashWork';
import { OrdersCrmPanels } from './panels/OrdersCrm';
import { SystemPanels } from './panels/System';
import { SearchModal, useSearchShortcut } from './SearchModal';
import { AssignmentPanel } from './panels/AssignmentPanel';
import { StaffPanel } from './panels/StaffPanel';
import { CustomerDatabase } from './panels/CustomerDatabase';
import { EnterpriseDashboardPanels } from './panels/EnterpriseCommandCenter';
import { getCsrfToken, hasAdminSession, setStoredAdminToken } from './security/adminSession';
import { DashboardShell } from './layouts/DashboardShell';
import EmployeePortalPanel from './panels/EmployeePortalPanel';

// ─── SaaS Admin Login Screen ──────────────────────────────────────────────────
const AdminLoginScreen = ({ onLogin }: { onLogin: () => void }) => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [status, setStatus] = useState<{ msg: string; type: 'error' | 'success' | '' }>({ msg: '', type: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId.trim() || !password) return;
    setLoading(true);
    setStatus({ msg: '', type: '' });
    try {
      const csrfToken = await getCsrfToken();
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ user_id: userId.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Login failed.');
      setStoredAdminToken(data.token);
      setStatus({ msg: 'Verified. Opening One Point Service OS...', type: 'success' });
      setTimeout(onLogin, 350);
    } catch (err: any) {
      setStatus({ msg: err.message || 'Login failed. Check credentials.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-shell">
      {/* Left Brand Showcase */}
      <div className="admin-login-hero">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <a
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 14px',
              borderRadius: 10,
              background: 'rgba(255, 255, 255, 0.96)',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.14)',
            }}
          >
            <img src="/assets/logo-bisen-one-point.svg" alt="Bisen One Point" style={{ height: 30 }} />
          </a>

          <div style={{ marginTop: 48, maxWidth: 460 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 11px',
              borderRadius: 999,
              background: 'rgba(234, 179, 8, 0.18)',
              border: '1px solid rgba(234, 179, 8, 0.4)',
              color: '#fde68a',
              fontSize: 11.5,
              fontWeight: 600,
              marginBottom: 18,
            }}>
              One Point Service OS · Enterprise Operations
            </div>
            <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em', marginBottom: 14 }}>
              Unified Citizen Operations &amp; Revenue Command.
            </h1>
            <p style={{ fontSize: 15, color: 'rgba(255, 255, 255, 0.78)', lineHeight: 1.6 }}>
              Manage applications, document verification, staff assignments, catalog pricing, and omnichannel citizen support from one precision workspace.
            </p>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, maxWidth: 520 }}>
          {[
            { icon: Layers, title: '4 Core Catalogs', sub: 'G2C, Edu & ProServe' },
            { icon: Activity, title: 'Live Telemetry', sub: 'Pipeline & Payments' },
            { icon: CheckCircle2, title: 'SLA Governed', sub: 'Audit & Role Control' },
          ].map(item => (
            <div key={item.title} style={{
              background: 'rgba(255, 255, 255, 0.09)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              borderRadius: 12,
              padding: 14,
            }}>
              <item.icon size={18} color="#fde68a" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 13, fontWeight: 700 }}>{item.title}</div>
              <div style={{ fontSize: 11.5, color: 'rgba(255, 255, 255, 0.72)', marginTop: 2 }}>{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Login Card */}
      <div className="admin-login-panel">
        <div className="admin-login-card">
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
              Authorized Access
            </div>
            <h2 style={{ fontSize: 23, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.025em', marginBottom: 6 }}>
              Sign in to Admin Console
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Enter your operator credentials to access live dashboard operations.
            </p>
          </div>

          <form className="admin-login-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-user-id">Admin User ID</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="admin-user-id"
                  type="text"
                  className="form-input"
                  placeholder="bisenasif0001"
                  value={userId}
                  onChange={e => setUserId(e.target.value)}
                  autoComplete="username"
                  autoFocus
                  required
                  style={{ paddingLeft: 38, height: 42 }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  style={{ paddingLeft: 38, paddingRight: 40, height: 42 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {status.msg && (
              <div style={{
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: 12.5,
                fontWeight: 600,
                background: status.type === 'error' ? 'var(--status-danger-soft)' : 'var(--status-success-soft)',
                color: status.type === 'error' ? 'var(--status-danger)' : 'var(--status-success)',
                border: `1px solid ${status.type === 'error' ? 'var(--status-danger-border)' : 'var(--status-success-border)'}`,
              }}>
                {status.msg}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !userId.trim() || !password}
              style={{ width: '100%', height: 44, fontSize: 14 }}
            >
              <ShieldCheck size={17} />
              <span>{loading ? 'Verifying Credentials...' : 'Sign in to Dashboard'}</span>
              {!loading && <ArrowRight size={15} />}
            </button>

            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              padding: '11px 12px',
              borderRadius: 9,
              background: 'var(--surface-subtle)',
              border: '1px solid var(--border-subtle)',
              marginTop: 4,
            }}>
              <ShieldCheck size={15} style={{ color: 'var(--accent-primary)', marginTop: 2, flexShrink: 0 }} />
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Restricted to authorized operations staff. All sign-in attempts and session actions are audit-logged.
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// ─── Inner app with context access ───────────────────────────────────────────
const AppInner = () => {
  const { activePanel, setActivePanel } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('portal') === 'customer') {
      window.location.replace('/customer-account-overview.html');
    }
  }, []);

  const [adminAuthed, setAdminAuthed] = useState(() => hasAdminSession());

  useEffect(() => {
    const interval = setInterval(() => {
      if (!hasAdminSession()) {
        setAdminAuthed(false);
        return;
      }
      if (!adminAuthed) setAdminAuthed(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [adminAuthed]);

  useSearchShortcut(() => setSearchOpen(true));

  if (!adminAuthed) {
    return <AdminLoginScreen onLogin={() => setAdminAuthed(true)} />;
  }

  return (
    <>
      <a href="#main-content" className="skip-nav-link">Skip to Main Content</a>
      <h1 className="sr-only">One Point OS Dashboard</h1>
      <TopBar onSearchOpen={() => setSearchOpen(true)} />
      <DashboardShell
        sidebar={<Sidebar activePanel={activePanel} setActivePanel={setActivePanel} />}
        workspace={
          <>
            {(activePanel === 'home' || activePanel === 'executive-workspace') ? <DashboardPanel setActivePanel={setActivePanel} /> : null}
            <WorkPanels activePanel={activePanel} />
            <OrdersCrmPanels activePanel={activePanel} />
            <SystemPanels activePanel={activePanel} />
            <EnterpriseDashboardPanels activePanel={activePanel} setActivePanel={setActivePanel} />

            {activePanel === 'assignments' && <AssignmentPanel />}
            {activePanel === 'staff' && <StaffPanel />}
            {activePanel === 'customer-db' && <CustomerDatabase />}
            {activePanel === 'employee-portal' && <EmployeePortalPanel />}
          </>
        }
        rightPanel={<RightPanel />}
      />

      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
