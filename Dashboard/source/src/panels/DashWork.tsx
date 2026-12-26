import { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, XAxis, YAxis, Tooltip, AreaChart, Area, CartesianGrid } from 'recharts';
import { Badge, Icon } from '../Shared';
import { useApp } from '../AppContext';
import { ServicesPanel } from './ServicesPanel';
import { TasksPanel } from './TasksPanel';
import { AddTaskModal } from '../Modals';
import { getStoredAdminToken } from '../security/adminSession';
import { PageHeader, KpiCard, SectionCard, SegmentedControl, EmptyState, StatusBadge, ModalShell } from '../components/ui';

// ─── Payment Simulator (Secondary Utility Trigger) ───────────────────────────
const PaymentSimulator = () => {
  const { customers, triggerEvent, addOrder } = useApp();
  const [simOpen, setSimOpen] = useState(false);
  const [form, setForm] = useState({ customerId: customers[0]?.id || '', service: 'PAN Card Application', amount: '499', gateway: 'Razorpay' });
  const [status, setStatus] = useState<'idle' | 'success' | 'fail'>('idle');

  const simulate = (success: boolean) => {
    const customer = customers.find(c => c.id === form.customerId);
    if (!customer) return;

    const orderId = `OPDS-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const amount = parseInt(form.amount) || 499;

    if (success) {
      addOrder(form.customerId, {
        id: orderId, service: form.service, category: 'E-Services',
        amount, status: 'Pending', payStatus: 'Paid', gateway: form.gateway,
        date: new Date().toISOString().split('T')[0],
      });
      triggerEvent('payment.captured', {
        orderId, amount, customerName: customer.name,
        service: form.service, gateway: form.gateway,
      });
      setStatus('success');
    } else {
      triggerEvent('payment.failed', {
        orderId, amount, customerName: customer.name, service: form.service,
      });
      setStatus('fail');
    }
    setTimeout(() => { setStatus('idle'); setSimOpen(false); }, 1800);
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => setSimOpen(true)}
        title="Test automation rules with a simulated payment event"
      >
        <Icon name="zap" size={14} style={{ color: 'var(--accent-gold)' }} /> Simulate
      </button>

      {simOpen && (
        <ModalShell
          title="Payment Event Simulator"
          subtitle="Trigger automation rules and live telemetry locally"
          icon="zap"
          width={440}
          onClose={() => setSimOpen(false)}
        >
          {status !== 'idle' ? (
            <div style={{ padding: '28px 12px', textAlign: 'center' }}>
              <Icon
                name={status === 'success' ? 'check-circle-2' : 'x-circle'}
                size={44}
                style={{ color: status === 'success' ? 'var(--status-success)' : 'var(--status-danger)', marginBottom: 12 }}
              />
              <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                {status === 'success' ? 'Payment Captured' : 'Payment Failed'}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>
                {status === 'success' ? 'Automation rules triggered. Check Live Activity Stream.' : 'Failed event logged in Notifications.'}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Customer</label>
                <select className="form-input" value={form.customerId} onChange={e => setForm(p => ({ ...p, customerId: e.target.value }))}>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Service</label>
                <input className="form-input" value={form.service} onChange={e => setForm(p => ({ ...p, service: e.target.value }))} />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Amount (INR)</label>
                  <input type="number" className="form-input" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Gateway</label>
                  <select className="form-input" value={form.gateway} onChange={e => setForm(p => ({ ...p, gateway: e.target.value }))}>
                    <option>Razorpay</option><option>Paytm</option><option>UPI</option><option>Cash</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, paddingTop: 6 }}>
                <button type="button" className="btn btn-success" style={{ flex: 1 }} onClick={() => simulate(true)}>
                  <Icon name="check" size={14} /> Simulate Paid
                </button>
                <button type="button" className="btn btn-danger" style={{ flex: 1 }} onClick={() => simulate(false)}>
                  <Icon name="x" size={14} /> Simulate Failed
                </button>
              </div>
            </div>
          )}
        </ModalShell>
      )}
    </>
  );
};

const money = (amount: any) => `Rs. ${Number(amount || 0).toLocaleString('en-IN')}`;

function buildRevenueChart(orders: any[], range: '7d' | '30d' | 'all') {
  const paid = orders.filter(o => o.payStatus === 'Paid' && o.date);
  if (paid.length === 0) return [];
  const cutoff = new Date();
  if (range === '7d') cutoff.setDate(cutoff.getDate() - 7);
  if (range === '30d') cutoff.setDate(cutoff.getDate() - 30);

  const scoped = range === 'all'
    ? paid
    : paid.filter(o => {
        const dt = new Date(String(o.date).slice(0, 10));
        return Number.isNaN(dt.getTime()) || dt >= cutoff;
      });

  const source = scoped.length ? scoped : paid;
  const byDate = new Map<string, { amount: number; count: number }>();
  source.forEach(o => {
    const d = String(o.date).slice(0, 10);
    const prev = byDate.get(d) || { amount: 0, count: 0 };
    byDate.set(d, { amount: prev.amount + Number(o.amount || 0), count: prev.count + 1 });
  });
  const sorted = Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  let cumulative = 0;
  return sorted.map(([date, stats]) => {
    cumulative += stats.amount;
    const d = new Date(date);
    const label = Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    return { date: label, value: cumulative, daily: stats.amount, orders: stats.count };
  });
}

const statusTone = (value: any) => {
  const status = String(value || '').toLowerCase();
  if (status.includes('complete') || status.includes('done') || status.includes('success')) return 'success';
  if (status.includes('reject') || status.includes('cancel') || status.includes('fail')) return 'danger';
  if (status.includes('process') || status.includes('verify') || status.includes('review') || status.includes('pending')) return 'warning';
  return 'info';
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

const formatDate = (value: any) => {
  if (!value) return 'No date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPanel = ({ setActivePanel }: any) => {
  const { activities, allOrders, customers, tasks, backendSync, refreshBackend } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshDone, setRefreshDone] = useState(false);
  const [executiveSummary, setExecutiveSummary] = useState<any>(null);
  const [queueSearch, setQueueSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [chartRange, setChartRange] = useState<'7d' | '30d' | 'all'>('30d');

  useEffect(() => {
    let active = true;
    const loadExecutiveSummary = async () => {
      try {
        const response = await fetch('/api/admin/executive/summary', {
          headers: { 'X-Admin-Token': getStoredAdminToken() },
        });
        if (!response.ok) return;
        const payload = await response.json();
        if (active) setExecutiveSummary(payload.summary || null);
      } catch {
        if (active) setExecutiveSummary(null);
      }
    };
    loadExecutiveSummary();
    return () => { active = false; };
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshDone(false);
    refreshBackend();
    setTimeout(() => {
      setRefreshing(false);
      setRefreshDone(true);
      setTimeout(() => setRefreshDone(false), 1800);
    }, 900);
  };

  const completed = allOrders.filter(o => o.status === 'Completed').length;
  const paidOrders = allOrders.filter(o => o.payStatus === 'Paid');
  const paidRevenue = paidOrders.reduce((s, o) => s + Number(o.amount || 0), 0);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayOrders = allOrders.filter(o => String(o.date || '').slice(0, 10) === todayKey);
  const todayRevenue = todayOrders.filter(o => o.payStatus === 'Paid').reduce((s, o) => s + Number(o.amount || 0), 0);
  const pendingApplications = allOrders.filter(o => ['Pending', 'Verified', 'Processing', 'Review Needed'].includes(o.status)).length;
  const rejectedApplications = allOrders.filter(o => {
    const state = `${o.status || ''} ${o.payStatus || ''}`.toLowerCase();
    return state.includes('reject') || state.includes('cancel') || state.includes('fail');
  }).length;
  const activeTasks = tasks.filter((task: any) => task.status !== 'done').length;
  const successRate = clampPercent((completed / Math.max(1, allOrders.length - rejectedApplications)) * 100);
  const conversionRate = clampPercent((paidOrders.length / Math.max(1, allOrders.length)) * 100);
  const averageTicket = paidOrders.length ? Math.round(paidRevenue / paidOrders.length) : 0;

  const revenueData = useMemo(() => buildRevenueChart(allOrders, chartRange), [allOrders, chartRange]);

  const stageMix = [
    { label: 'Pending', count: pendingApplications, color: 'var(--accent-gold)' },
    { label: 'Paid', count: paidOrders.length, color: 'var(--accent-primary)' },
    { label: 'Completed', count: completed, color: 'var(--status-success)' },
    { label: 'Rejected', count: rejectedApplications, color: 'var(--status-danger)' },
  ];
  const maxStage = Math.max(1, ...stageMix.map(s => s.count));

  const filteredOrders = useMemo(() => {
    return [...allOrders]
      .filter(order => {
        const query = queueSearch.trim().toLowerCase();
        const haystack = `${order.id} ${order.service} ${order.customer?.name || ''} ${order.customer?.phone || ''}`.toLowerCase();
        const queryMatch = !query || haystack.includes(query);
        const status = String(order.status || '').toLowerCase();
        const payment = String(order.payStatus || '').toLowerCase();
        const statusMatch =
          statusFilter === 'all' ||
          (statusFilter === 'paid' ? payment === 'paid' : status.includes(statusFilter));
        return queryMatch && statusMatch;
      })
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }, [allOrders, queueSearch, statusFilter]);

  const visibleOrders = filteredOrders.slice(0, 8);
  const priorityQueue = filteredOrders.filter(order => statusTone(order.status) !== 'success').slice(0, 5);

  const liveStatus = [
    {
      label: 'Backend Sync',
      status: backendSync.status === 'live' ? 'Live' : backendSync.status === 'syncing' ? 'Syncing' : backendSync.status === 'offline' ? 'Offline' : 'Demo',
      type: backendSync.status === 'live' ? 'success' : backendSync.status === 'offline' ? 'danger' : 'warning',
      icon: 'server',
    },
    { label: 'Database Records', status: allOrders.length ? `${allOrders.length} orders` : 'Ready', type: allOrders.length ? 'success' : 'warning', icon: 'database' },
    { label: 'Payment Gateway', status: paidOrders.length ? 'Capturing' : 'Ready', type: 'success', icon: 'credit-card' },
    { label: 'Open Follow-ups', status: `${activeTasks} tasks`, type: activeTasks ? 'info' : 'success', icon: 'check-square' },
  ];

  const todayFormatted = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="panel active" style={{ overflowY: 'auto', padding: '20px 24px 32px', gap: 18 }}>
      {/* 1. Personalized Welcome & Actions */}
      <PageHeader
        eyebrow="Suvidha Kendra · Lucknow"
        meta={
          <Badge type={backendSync.status === 'live' ? 'success' : backendSync.status === 'offline' ? 'danger' : 'warning'} dot>
            {backendSync.status === 'live' ? 'Live Production' : backendSync.status === 'offline' ? 'Offline' : 'Demo Mode'}
          </Badge>
        }
        title={`${getGreeting()}, Asif`}
        subtitle={`${todayFormatted} — Pipeline monitoring, revenue velocity, and citizen desk activity.`}
        actions={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleRefresh} disabled={refreshing}>
              <Icon name={refreshing ? 'loader-2' : refreshDone ? 'check' : 'refresh-cw'} size={14} className={refreshing ? 'spin' : ''} />
              {refreshing ? 'Syncing...' : refreshDone ? 'Synced' : 'Sync Data'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActivePanel?.('whatsapp')}>
              <Icon name="message-circle" size={14} style={{ color: 'var(--status-success)' }} /> WhatsApp Desk
            </button>
            <PaymentSimulator />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setActivePanel?.('orders')}>
              <Icon name="plus" size={14} /> New Application
            </button>
          </>
        }
      />

      {/* 2. Core KPI Strip */}
      <div className="kpi-grid">
        <KpiCard
          label="Total Collection"
          value={money(paidRevenue)}
          badge={`${paidOrders.length} Paid`}
          meta={`Today: ${money(todayRevenue)} collected`}
          icon="indian-rupee"
          tone="success"
          onClick={() => setActivePanel?.('finance')}
        />
        <KpiCard
          label="All Applications"
          value={allOrders.length}
          badge={`${completed} Done`}
          meta={`${successRate.toFixed(0)}% completion rate`}
          icon="shopping-bag"
          tone="brand"
          onClick={() => setActivePanel?.('orders')}
        />
        <KpiCard
          label="Pending Processing"
          value={pendingApplications}
          badge={pendingApplications > 0 ? 'Action Needed' : 'Clear'}
          meta="Awaiting verification or desk action"
          icon="clock-3"
          tone="warning"
          onClick={() => setActivePanel?.('kanban')}
        />
        <KpiCard
          label="Registered Citizens"
          value={customers.length}
          badge="Citizen CRM"
          meta={executiveSummary ? `${executiveSummary.workforce?.active || 0} active workforce` : 'Verified & active profiles'}
          icon="users"
          tone="info"
          onClick={() => setActivePanel?.('customer-db')}
        />
      </div>

      {/* 3. Main Operational Split */}
      <div className="dash-split-grid">
        {/* Left Column: Revenue Chart + Applications Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
          <SectionCard
            title="Revenue & Collection Velocity"
            subtitle="Cumulative collection across settled citizen applications"
            icon="trending-up"
            actions={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-success">{conversionRate.toFixed(1)}% Paid</span>
                <span className="badge badge-info">Avg {money(averageTicket)}</span>
                <SegmentedControl
                  value={chartRange}
                  onChange={v => setChartRange(v as any)}
                  options={[
                    { id: '7d', label: '7D' },
                    { id: '30d', label: '30D' },
                    { id: 'all', label: 'All' },
                  ]}
                />
              </div>
            }
          >
            <div style={{ height: 210, width: '100%' }}>
              {revenueData.length === 0 ? (
                <EmptyState
                  icon="line-chart"
                  title="No settled revenue yet"
                  description="Chart activates automatically once the first paid application is recorded."
                />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="opdsRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#125696" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#125696" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                      formatter={(v: any) => [money(v), 'Cumulative Revenue']}
                      contentStyle={{
                        background: 'var(--surface-card)',
                        border: '1px solid var(--border-default)',
                        borderRadius: 8,
                        fontSize: 12,
                        color: 'var(--text-primary)',
                        boxShadow: 'var(--shadow-md)',
                      }}
                    />
                    <Area type="monotone" dataKey="value" stroke="var(--accent-primary)" fill="url(#opdsRevenueGrad)" strokeWidth={2.25} dot={{ r: 3, fill: 'var(--accent-primary)' }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
              {stageMix.map(s => (
                <div key={s.label} style={{ background: 'var(--surface-subtle)', padding: '9px 11px', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{s.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: s.color, fontVariantNumeric: 'tabular-nums' }}>{s.count}</span>
                  </div>
                  <div className="progress">
                    <div className="progress-fill" style={{ width: `${Math.round((s.count / maxStage) * 100)}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Recent Citizen Applications"
            subtitle="Live stream from web portal and desk entries"
            icon="list-ordered"
            flush
            actions={
              <SegmentedControl
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'processing', label: 'Processing' },
                  { id: 'completed', label: 'Completed' },
                  { id: 'paid', label: 'Paid' },
                ]}
              />
            }
          >
            <div style={{ padding: '10px 16px', background: 'var(--surface-subtle)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon name="search" size={14} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Filter by order ID, citizen name, phone, or service..."
                value={queueSearch}
                onChange={e => setQueueSearch(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 12.5, color: 'var(--text-primary)' }}
              />
              {queueSearch && (
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => setQueueSearch('')}>Clear</button>
              )}
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Application</th>
                    <th>Citizen</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Amount</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <EmptyState
                          icon="inbox"
                          title="No matching applications"
                          description="Try clearing the search query or switching the status tab."
                        />
                      </td>
                    </tr>
                  ) : (
                    visibleOrders.map((order, idx) => (
                      <tr key={order.id || idx}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{order.service}</div>
                          <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                            {order.id} · {formatDate(order.date)}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{order.customer?.name || 'Walk-in Citizen'}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 1 }}>{order.customer?.phone || 'No phone'}</div>
                        </td>
                        <td><StatusBadge status={order.status || 'Pending'} /></td>
                        <td><StatusBadge status={order.payStatus || 'Pending'} dot={false} /></td>
                        <td style={{ fontWeight: 700, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                          {money(order.amount)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button type="button" className="btn btn-secondary btn-xs" onClick={() => setActivePanel?.('kanban')}>
                              Pipeline
                            </button>
                            <button type="button" className="btn btn-ghost btn-xs" onClick={() => setActivePanel?.('customer-db')}>
                              CRM
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div style={{
              padding: '11px 16px',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 12,
              color: 'var(--text-muted)',
            }}>
              <span>Showing {visibleOrders.length} of {filteredOrders.length} applications</span>
              <button type="button" className="btn btn-ghost btn-xs" onClick={() => setActivePanel?.('orders')}>
                Open All Applications <Icon name="arrow-right" size={12} />
              </button>
            </div>
          </SectionCard>
        </div>

        {/* Right Column: Priority Queue, Quick Shortcuts, Health & Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SectionCard
            title="Priority Action Queue"
            icon="alert-circle"
            actions={
              <button type="button" className="btn btn-ghost btn-xs" onClick={() => setActivePanel?.('documents')}>
                Verify Queue
              </button>
            }
          >
            {priorityQueue.length === 0 ? (
              <EmptyState icon="check-circle-2" title="Queue is clear" description="All active applications are progressing normally." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {priorityQueue.slice(0, 4).map(item => (
                  <div
                    key={item.id}
                    onClick={() => setActivePanel?.('kanban')}
                    style={{
                      background: 'var(--surface-subtle)',
                      padding: '10px 12px',
                      borderRadius: 9,
                      border: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.service}
                      </span>
                      <StatusBadge status={item.status} dot={false} />
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {item.customer?.name || 'Citizen'} · {item.id}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Quick Shortcuts" icon="compass">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Order Pipeline', icon: 'kanban', panel: 'kanban' },
                { label: 'Service Catalog', icon: 'grid-3x3', panel: 'services' },
                { label: 'Assign Desk', icon: 'user-check', panel: 'assignments' },
                { label: 'Analytics', icon: 'bar-chart-3', panel: 'analytics' },
              ].map(shortcut => (
                <button
                  key={shortcut.panel}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => setActivePanel?.(shortcut.panel)}
                >
                  <Icon name={shortcut.icon} size={14} style={{ color: 'var(--accent-primary)' }} />
                  {shortcut.label}
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="System Health" icon="shield-check">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {liveStatus.map((item, idx) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: idx < liveStatus.length - 1 ? 8 : 0,
                    borderBottom: idx < liveStatus.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    <Icon name={item.icon} size={14} style={{ color: 'var(--text-muted)' }} />
                    {item.label}
                  </div>
                  <Badge type={item.type}>{item.status}</Badge>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Live Activity Stream" icon="activity" flush>
            {activities.length === 0 ? (
              <EmptyState icon="inbox" title="No recent activity" description="New order and operator events appear here." />
            ) : (
              <div className="activity-feed">
                {activities.slice(0, 5).map((act, index) => (
                  <div key={index} className="activity-item">
                    <div
                      className="activity-icon"
                      style={{ background: act.bg || 'var(--accent-primary-soft)', color: act.color || 'var(--accent-primary)' }}
                    >
                      <Icon name={act.icon || 'activity'} size={13} />
                    </div>
                    <div>
                      <div className="activity-text" style={{ fontSize: 12.5, fontWeight: 500 }}>{act.text}</div>
                      <div className="activity-time">{act.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
};

export const WorkPanels = ({ activePanel }: any) => {
  const [showNewTask, setShowNewTask] = useState(false);

  return (
    <>
      {activePanel === 'tasks' && (
        <>
          <TasksPanel onNewTask={() => setShowNewTask(true)} />
          {showNewTask && <AddTaskModal onClose={() => setShowNewTask(false)} />}
        </>
      )}
      {activePanel === 'services' && <ServicesPanel />}
    </>
  );
};
