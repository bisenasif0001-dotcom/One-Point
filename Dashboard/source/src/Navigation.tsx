import React, { useState } from 'react';
import { Icon } from './Shared';
import { useApp } from './AppContext';
import { NAV_SECTIONS, getPanelBreadcrumb } from './features/navigation/nav-config';
import { clearStoredAdminToken } from './security/adminSession';

const BrandMark = () => {
  const [imgFailed, setImgFailed] = useState(false);
  if (imgFailed) {
    return <div className="brand-mark-badge">OP</div>;
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <img
        src="../assets/logo-bisen-one-point.svg"
        alt="One Point"
        style={{ height: 28, width: 'auto', flexShrink: 0 }}
        onError={() => setImgFailed(true)}
      />
    </div>
  );
};

// ─── Top Command Bar ──────────────────────────────────────────────────────────
export const TopBar = ({ onSearchOpen }: { onSearchOpen: () => void }) => {
  const {
    role,
    setRole,
    activePanel,
    unreadCount,
    notifications,
    markAllRead,
    setActivePanel,
    backendSync,
    refreshBackend,
    rightPanelCollapsed,
    toggleRightPanel,
    sidebarCollapsed,
    toggleSidebar,
    mobileNavOpen,
    setMobileNavOpen,
    theme,
    setTheme,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const breadcrumb = getPanelBreadcrumb(activePanel);
  const isDark = theme === 'dark' || (theme === 'auto' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleRoleChange = (nextRole: any) => {
    setRole(nextRole);
    setActivePanel(nextRole === 'franchise' ? 'orders' : 'home');
  };

  const syncLabel = backendSync.status === 'live'
    ? 'Live'
    : backendSync.status === 'syncing'
      ? 'Syncing'
      : backendSync.status === 'offline'
        ? 'Offline'
        : 'Demo';

  const syncTitle = backendSync.lastSyncedAt
    ? `${backendSync.message} Last sync: ${new Date(backendSync.lastSyncedAt).toLocaleTimeString('en-IN')}`
    : backendSync.message;

  return (
    <header className="command-bar" style={{ position: 'relative' }}>
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
        >
          <Icon name="menu" size={18} />
        </button>

        <button
          type="button"
          className="icon-btn desktop-sidebar-toggle"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={sidebarCollapsed}
          onClick={toggleSidebar}
        >
          <Icon name={sidebarCollapsed ? 'panel-left-open' : 'panel-left-close'} size={17} />
        </button>

        <nav className="topbar-breadcrumbs" aria-label="Breadcrumb">
          <span className="topbar-crumb-section">{breadcrumb.section}</span>
          <span className="topbar-crumb-sep">/</span>
          <span className="topbar-crumb-current">{breadcrumb.label}</span>
        </nav>
      </div>

      <div className="topbar-center">
        <button
          type="button"
          className="global-search"
          onClick={onSearchOpen}
          title="Search customers, orders, or jump to any panel (Ctrl+K)"
        >
          <Icon name="search" size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span className="global-search-text">Search customers, orders, panels...</span>
          <span className="search-hint">Ctrl+K</span>
        </button>
      </div>

      <div className="cmd-right">
        <button
          type="button"
          className={`sys-status sys-status-${backendSync.status}`}
          onClick={refreshBackend}
          title={`${syncTitle} (Click to sync)`}
        >
          <span className="sys-dot" />
          <span className="sys-status-text">{syncLabel}</span>
          <Icon
            name={backendSync.status === 'syncing' ? 'loader-2' : 'refresh-cw'}
            size={12}
            className={backendSync.status === 'syncing' ? 'spin' : ''}
          />
        </button>

        <div className="role-switcher-wrap">
          <select
            className="role-switcher"
            value={role}
            onChange={e => handleRoleChange(e.target.value)}
            aria-label="Switch active role"
            title="Switch role view"
          >
            <option value="admin">Global Admin</option>
            <option value="operator">Operator</option>
            <option value="franchise">Franchise Partner</option>
            <option value="support">Support Staff</option>
          </select>
        </div>

        <button
          type="button"
          className="icon-btn"
          title={isDark ? 'Switch to Daylight Light mode' : 'Switch to Dark mode'}
          aria-label="Toggle color theme"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
        >
          <Icon name={isDark ? 'sun' : 'moon'} size={16} />
        </button>

        {/* Notification Bell */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setNotifOpen(o => !o)}
            title="Notifications"
            aria-label="Notifications"
          >
            <Icon name="bell" size={16} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: 3,
                right: 3,
                minWidth: 16,
                height: 16,
                background: 'var(--status-danger)',
                borderRadius: 999,
                border: '1.5px solid var(--surface-card)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 10,
                fontWeight: 700,
                color: '#fff',
                padding: '0 4px',
                lineHeight: 1,
                pointerEvents: 'none',
              }}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div style={{
              position: 'absolute',
              top: 42,
              right: 0,
              width: 340,
              maxWidth: 'calc(100vw - 24px)',
              background: 'var(--surface-card)',
              border: '1px solid var(--border-default)',
              borderRadius: 12,
              boxShadow: 'var(--shadow-lg)',
              zIndex: 3000,
              overflow: 'hidden',
              animation: 'fadeIn 0.14s var(--ease)',
            }}>
              <div style={{
                padding: '12px 16px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
                  Notifications
                  {unreadCount > 0 && (
                    <span className="badge badge-danger" style={{ marginLeft: 8 }}>{unreadCount}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={markAllRead}
                  style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-primary)', background: 'none', border: 'none' }}
                >
                  Mark all read
                </button>
              </div>
              <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)', fontSize: 12.5 }}>
                    No unread notifications
                  </div>
                ) : notifications.slice(0, 15).map((n, i) => (
                  <div
                    key={i}
                    onClick={() => { if (n.panelTarget) setActivePanel(n.panelTarget); setNotifOpen(false); }}
                    style={{
                      display: 'flex',
                      gap: 12,
                      padding: '12px 16px',
                      cursor: 'pointer',
                      borderBottom: '1px solid var(--border-subtle)',
                      background: n.read ? 'transparent' : 'var(--accent-primary-soft)',
                    }}
                  >
                    <div style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: 'var(--surface-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Icon name={n.icon} size={15} style={{ color: n.color }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{n.sub}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{n.time}</div>
                    </div>
                    {!n.read && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-primary)', flexShrink: 0, marginTop: 6 }} />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="icon-btn"
          title={rightPanelCollapsed ? 'Show live inspector & AI copilot' : 'Hide live inspector'}
          aria-pressed={!rightPanelCollapsed}
          onClick={toggleRightPanel}
        >
          <Icon name={rightPanelCollapsed ? 'panel-right-open' : 'panel-right-close'} size={17} />
        </button>

        <button type="button" className="quick-create-btn" onClick={() => setActivePanel('orders')}>
          <Icon name="plus" size={14} />
          <span className="sys-status-text">New Order</span>
        </button>
      </div>

      {notifOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 2999 }} onClick={() => setNotifOpen(false)} />
      )}
    </header>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────
export const Sidebar = ({ activePanel, setActivePanel }: any) => {
  const { role, allOrders, setMobileNavOpen } = useApp();
  const pendingCount = allOrders.filter(o => ['Pending', 'Processing', 'Verified'].includes(o.status)).length;
  const isAdmin = role === 'admin';

  const roleLabels: Record<string, string> = {
    admin: 'Global Admin',
    operator: 'Desk Operator',
    franchise: 'Franchise Partner',
    support: 'Support Staff',
    customer: 'Customer',
  };

  return (
    <aside className="sidebar" id="sidebar" aria-label="Primary navigation">
      <div className="sidebar-brand">
        <button
          type="button"
          className="brand-btn"
          onClick={() => setActivePanel('home')}
          title="Go to Dashboard Home"
        >
          <div className="brand-mark-badge">OP</div>
          <div className="brand-text-wrap">
            <span className="brand-name">One Point</span>
            <span className="brand-sub">Service OS · Kendra</span>
          </div>
        </button>
        <button
          type="button"
          className="icon-btn sidebar-close-mobile"
          aria-label="Close navigation menu"
          onClick={() => setMobileNavOpen(false)}
        >
          <Icon name="x" size={16} />
        </button>
      </div>

      <div className="sidebar-scroll">
        {NAV_SECTIONS.map(section => {
          if (section.adminOnly && !isAdmin) return null;
          const visibleItems = section.items.filter(item => !item.roles || item.roles.includes(role));
          if (visibleItems.length === 0) return null;

          return (
            <div className="nav-section" key={section.id}>
              <div className="nav-section-label">{section.title}</div>
              {visibleItems.map(item => {
                const isActive = activePanel === item.panel;
                const badge = item.panel === 'kanban' && pendingCount > 0 ? pendingCount : null;
                return (
                  <button
                    key={item.panel}
                    type="button"
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => setActivePanel(item.panel)}
                    title={item.label}
                  >
                    <Icon name={item.icon} className="ni" size={16} />
                    <span className="nav-link-label">{item.label}</span>
                    {badge !== null && <span className="nav-badge amber">{badge}</span>}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-portal-links">
          <a href="/" className="sidebar-portal-link" title="Open Public Website">
            <Icon name="globe" size={13} />
            <span>Website</span>
          </a>
          <a
            href="/customer-account-overview.html"
            target="_blank"
            rel="noopener noreferrer"
            className="sidebar-portal-link"
            title="Open Customer Account Portal"
          >
            <Icon name="external-link" size={13} />
            <span>Portal</span>
          </a>
        </div>

        <div className="sidebar-user-card">
          <div className="cust-avatar" style={{ width: 32, height: 32, background: 'var(--accent-primary)', fontSize: 11 }}>
            AS
          </div>
          <div className="sidebar-footer-meta" style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Asif Bisen
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {roleLabels[role] || 'Admin'}
            </div>
          </div>
          <div className="sidebar-footer-meta" style={{ display: 'flex', gap: 2 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 28, height: 28 }}
              title="Platform Settings"
              onClick={() => setActivePanel('settings')}
            >
              <Icon name="settings" size={14} />
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 28, height: 28, color: 'var(--status-danger)' }}
              title="Logout Admin"
              onClick={() => {
                clearStoredAdminToken();
                window.location.reload();
              }}
            >
              <Icon name="log-out" size={14} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

// ─── Right Inspector & AI Copilot Panel ──────────────────────────────────────
export const RightPanel = () => {
  const {
    role,
    livePayments,
    setActivePanel,
    addTask,
    addActivity,
    customers,
    allOrders,
    tasks,
    toggleRightPanel,
  } = useApp();

  const [aiInput, setAiInput] = useState('');
  const [aiResponses, setAiResponses] = useState<{ q: string; a: string }[]>([]);
  const isCustomer = role === 'customer';
  const currentCustomer = customers[0];
  const latestOrder = currentCustomer?.orders?.[0] || allOrders[0];
  const paidOrders = allOrders.filter(order => order.payStatus === 'Paid');
  const failedOrders = allOrders.filter(order => order.payStatus === 'Failed' || (order.payStatus === 'Pending' && order.status === 'Pending'));
  const pendingOrders = allOrders.filter(order => ['Pending', 'Verified'].includes(order.status));
  const totalRevenue = paidOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0);
  const activeTasksCount = tasks.filter(t => t.status !== 'done').length;
  const loyaltyPoints = currentCustomer ? Math.round((currentCustomer.totalSpent || 0) / 100) * 10 : 0;
  const money = (amount: any) => `Rs. ${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const processAIQuery = (query: string) => {
    const q = query.toLowerCase().trim();
    let answer = '';
    let panel = '';
    const score = (keywords: string[]) => keywords.filter(k => q.includes(k)).length;

    if (isCustomer) {
      const orders = currentCustomer?.orders || [];
      const docs = currentCustomer?.documents || [];
      const paidCustomerOrders = orders.filter(o => o.payStatus === 'Paid');
      const pendingCustomerOrders = orders.filter(o => ['Pending', 'Verified', 'Processing'].includes(o.status));
      const orderIdMatch = query.match(/OPDS-[\w-]+/i) || q.match(/opds/i);
      if (orderIdMatch) {
        const orderId = String(orderIdMatch[0]).toUpperCase();
        const found = orders.find(o => o.id.toUpperCase().includes(orderId));
        if (found) {
          answer = `Order ${found.id} — ${found.service}\nStatus: ${found.status} | Payment: ${found.payStatus}\nAmount: ${money(found.amount)}`;
          panel = 'customer-apps';
        } else {
          answer = `Order ID "${orderId}" not found in your profile.`;
          panel = 'customer-support';
        }
      } else if (score(['order', 'status', 'track', 'application', 'apply', 'pan', 'aadhaar', 'service']) >= 1) {
        if (orders.length === 0) {
          answer = 'No applications are linked with your profile yet.';
        } else if (pendingCustomerOrders.length > 0) {
          const latest = pendingCustomerOrders[0];
          answer = `${pendingCustomerOrders.length} application(s) in progress.\nLatest: ${latest.id} — ${latest.service} (${latest.status})`;
        } else {
          answer = `All ${orders.length} application(s) completed.\nLatest: ${latestOrder?.id} — ${latestOrder?.service}.`;
        }
        panel = 'customer-apps';
      } else if (score(['document', 'doc', 'locker', 'file', 'upload']) >= 1) {
        answer = docs.length ? `${docs.length} document(s) in your Digital Locker.` : 'No documents uploaded yet.';
        panel = 'customer-docs';
      } else if (score(['payment', 'invoice', 'bill', 'receipt', 'paid', 'amount']) >= 1) {
        if (paidCustomerOrders.length > 0) {
          const totalPaid = paidCustomerOrders.reduce((s, o) => s + o.amount, 0);
          answer = `${paidCustomerOrders.length} paid transaction(s). Total: ${money(totalPaid)}.`;
        } else {
          answer = latestOrder ? `Latest order ${latestOrder.id}: ${latestOrder.payStatus}` : 'No payment records found.';
        }
        panel = 'customer-payments';
      } else {
        answer = `Loyalty Points: ${loyaltyPoints} pts. Ask about order status, documents, or invoices.`;
      }
    } else {
      const completedOrders = allOrders.filter(o => o.status === 'Completed');
      const topServices = (() => {
        const counts: Record<string, number> = {};
        allOrders.forEach(o => { counts[o.service] = (counts[o.service] || 0) + 1; });
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
      })();

      if (score(['add task', 'create task', 'task banao', 'task add', 'new task']) >= 1 || score(['task', 'create', 'add']) >= 2) {
        const title = query.replace(/add task|create task|task banao|task add|new task/i, '').trim() || 'New Task';
        addTask({ title, sub: 'Created via AI Assistant', priority: 'Medium', type: 'warning', owner: 'AS', dueDate: '' });
        addActivity({ text: `Task created: "${title}"`, color: 'var(--violet)', bg: 'var(--violet-dim)', icon: 'sparkles' });
        answer = `Task "${title}" added to your queue.`;
        panel = 'tasks';
      } else if (score(['revenue', 'earning', 'income', 'money', 'kitna', 'profit', 'total']) >= 1) {
        const avgOrder = paidOrders.length ? totalRevenue / paidOrders.length : 0;
        answer = `Revenue Summary:\n• Collected: ${money(totalRevenue)}\n• Paid: ${paidOrders.length} | Pending/Failed: ${failedOrders.length}\n• Avg ticket: ${money(avgOrder)}\n• Top: ${topServices.map(([s, n]) => `${s} (${n})`).join(', ') || 'None'}`;
        panel = 'finance';
      } else if (score(['fail', 'failed', 'unsuccessful', 'decline']) >= 1) {
        answer = failedOrders.length
          ? `${failedOrders.length} failed/unpaid order(s):\n${failedOrders.slice(0, 3).map(o => `• ${o.id} — ${o.service} — ${money(o.amount)}`).join('\n')}`
          : 'No failed payments in current dataset.';
        panel = 'finance';
      } else if (score(['pending', 'verify', 'queue', 'waiting', 'check']) >= 1) {
        answer = `Verification Queue:\n• Pending: ${pendingOrders.length}\n• Processing: ${allOrders.filter(o => o.status === 'Processing').length}\n• Completed: ${completedOrders.length}`;
        panel = 'documents';
      } else if (score(['customer', 'client', 'crm', 'profile', 'user', 'search']) >= 1) {
        const matchedCustomer = customers.find(c => q.includes(c.name.toLowerCase().split(' ')[0]));
        answer = matchedCustomer
          ? `Found: ${matchedCustomer.name} (${matchedCustomer.phone}) · ${matchedCustomer.orders.length} orders · ${money(matchedCustomer.totalSpent)}`
          : `CRM Overview: ${customers.length} total citizens registered.`;
        panel = 'customer-db';
      } else if (score(['analytics', 'report', 'gst', 'chart', 'stats']) >= 1) {
        answer = `Analytics Snapshot: ${allOrders.length} orders · ${money(totalRevenue)} collected.`;
        panel = 'analytics';
      } else {
        answer = `Try asking:\n• "Revenue summary"\n• "Pending verifications"\n• "Failed payments"\n• "Add task: Call customer"`;
      }
    }

    if (panel) setActivePanel(panel);
    setAiResponses(prev => [{ q: query, a: answer }, ...prev.slice(0, 4)]);
    setAiInput('');
  };

  return (
    <aside className="right-panel" aria-label="Live inspector and AI copilot">
      <div className="rp-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--status-success)' }} />
          <span className="rp-label" style={{ color: 'var(--text-primary)' }}>Live Desk Inspector</span>
        </div>
        <button
          type="button"
          className="icon-btn"
          style={{ width: 26, height: 26 }}
          onClick={toggleRightPanel}
          title="Close inspector"
        >
          <Icon name="x" size={14} />
        </button>
      </div>

      {/* Telemetry */}
      <div className="rp-section">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div
            onClick={() => setActivePanel('finance')}
            style={{ background: 'var(--surface-subtle)', padding: '10px 11px', borderRadius: 8, border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
          >
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600 }}>Revenue</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--status-success)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{money(totalRevenue)}</div>
          </div>
          <div
            onClick={() => setActivePanel('orders')}
            style={{ background: 'var(--surface-subtle)', padding: '10px 11px', borderRadius: 8, border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
          >
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', fontWeight: 600 }}>Applications</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{allOrders.length}</div>
          </div>
          <div
            onClick={() => setActivePanel('documents')}
            style={{ background: 'var(--surface-subtle)', padding: '10px 11px', borderRadius: 8, border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
          >
            <div style={{ fontSize: 10.5, color: 'var(--accent-gold)', fontWeight: 600 }}>Pending Review</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--accent-gold)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{pendingOrders.length}</div>
          </div>
          <div
            onClick={() => setActivePanel('tasks')}
            style={{ background: 'var(--surface-subtle)', padding: '10px 11px', borderRadius: 8, border: '1px solid var(--border-subtle)', cursor: 'pointer' }}
          >
            <div style={{ fontSize: 10.5, color: 'var(--accent-primary)', fontWeight: 600 }}>Open Tasks</div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--accent-primary)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{activeTasksCount}</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rp-section">
        <div className="rp-label" style={{ marginBottom: 8 }}>Quick Desk Actions</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {[
            { label: 'Pipeline', icon: 'kanban', panel: 'kanban', color: 'var(--accent-primary)' },
            { label: 'WhatsApp', icon: 'message-circle', panel: 'whatsapp', color: 'var(--status-success)' },
            { label: 'Verify Docs', icon: 'file-check-2', panel: 'documents', color: 'var(--accent-gold)' },
            { label: 'Ledger', icon: 'indian-rupee', panel: 'finance', color: 'var(--status-info)' },
          ].map(act => (
            <button
              key={act.panel}
              type="button"
              className="btn btn-secondary btn-xs"
              style={{ justifyContent: 'flex-start', padding: '7px 9px' }}
              onClick={() => setActivePanel(act.panel)}
            >
              <Icon name={act.icon} size={13} style={{ color: act.color }} />
              {act.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Operations Stream */}
      <div className="rp-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span className="rp-label">Live Payments</span>
          <span className="badge badge-success">LIVE</span>
        </div>
        <div className="live-feed">
          {livePayments.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Waiting for live transactions...</div>
          ) : livePayments.slice(0, 4).map((p, i) => (
            <div
              className="live-item"
              key={i}
              style={{ padding: '7px 9px', borderRadius: 7, background: 'var(--surface-subtle)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="live-dot" style={{ background: p.color }} />
              <div className="live-text">{p.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Kabir AI Copilot */}
      <div className="rp-section" style={{ flex: 1, display: 'flex', flexDirection: 'column', borderBottom: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <Icon name="sparkles" size={14} style={{ color: 'var(--accent-primary)' }} />
          <span className="rp-label" style={{ color: 'var(--text-primary)' }}>Kabir AI Copilot</span>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 10 }}>
          Ask about revenue, pending queues, or create a task.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 10 }}>
          {['Revenue summary', 'Pending verifications', 'Failed payments'].map(q => (
            <button
              key={q}
              type="button"
              className="btn btn-ghost btn-xs"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => processAIQuery(q)}
            >
              <Icon name="zap" size={11} style={{ color: 'var(--accent-gold)' }} /> {q}
            </button>
          ))}
        </div>

        {aiResponses.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 190, overflowY: 'auto', marginBottom: 10 }}>
            {aiResponses.map((r, i) => (
              <div key={i} style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: 9, fontSize: 12 }}>
                <div style={{ color: 'var(--text-muted)', marginBottom: 3, fontSize: 11 }}>"{r.q}"</div>
                <div style={{ color: 'var(--text-primary)', whiteSpace: 'pre-line', lineHeight: 1.45 }}>{r.a}</div>
              </div>
            ))}
          </div>
        )}

        <div className="ai-prompt-bar" style={{ marginTop: 'auto' }}>
          <input
            className="ai-input"
            placeholder="Ask Kabir AI..."
            value={aiInput}
            onChange={e => setAiInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && aiInput.trim() && processAIQuery(aiInput)}
          />
          <button
            type="button"
            className="ai-send"
            onClick={() => aiInput.trim() && processAIQuery(aiInput)}
            disabled={!aiInput.trim()}
            aria-label="Send query to Kabir AI"
          >
            <Icon name="send" size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
};
