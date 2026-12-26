import { useState, useEffect } from 'react';
import { Icon } from '../Shared';
import { adminTokenHeader } from '../security/adminSession';
import { PageHeader, KpiCard, SectionCard, SegmentedControl, EmptyState, StatusBadge } from '../components/ui';

const money = (v: any) => `₹${Number(v / 100 || 0).toLocaleString('en-IN')}`;

const priorityTone: Record<string, string> = {
  critical: 'var(--status-danger)',
  high: 'var(--accent-gold)',
  normal: 'var(--accent-primary)',
  low: 'var(--text-muted)',
};

const AssignmentCard = ({ a, staff, onUpdate }: any) => {
  const [updating, setUpdating] = useState(false);

  const nextStatus: Record<string, string> = {
    assigned: 'accepted',
    accepted: 'working',
    working: 'done',
  };

  const nextLabel: Record<string, string> = {
    assigned: 'Accept Task',
    accepted: 'Start Working',
    working: 'Mark Complete',
  };

  const handleUpdate = async (newStatus: string) => {
    setUpdating(true);
    await onUpdate(a.id, newStatus);
    setUpdating(false);
  };

  const staffMember = staff.find((s: any) => s.id === a.staff_id);

  return (
    <div
      className="card"
      style={{
        padding: 15,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        borderLeft: `3px solid ${priorityTone[a.priority] || 'var(--accent-primary)'}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
            <span className={`badge ${a.priority === 'critical' ? 'badge-danger' : a.priority === 'high' ? 'badge-warning' : 'badge-info'}`}>
              {a.priority}
            </span>
            <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.order_id}</span>
          </div>
          <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text-primary)' }}>{a.customer_name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            {a.customer_phone} · {a.order_type} · {money(a.total_paise)}
          </div>
        </div>
        <StatusBadge status={a.status.charAt(0).toUpperCase() + a.status.slice(1)} />
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 10px',
        background: 'var(--surface-subtle)',
        borderRadius: 8,
        border: '1px solid var(--border-subtle)',
      }}>
        <div className="cust-avatar" style={{ width: 28, height: 28, background: 'var(--accent-primary)', fontSize: 10.5 }}>
          {(staffMember?.name || a.staff_name || 'S').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>{a.staff_name}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.staff_phone} · {a.staff_role}</div>
        </div>
      </div>

      {a.notes && (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '6px 9px', background: 'var(--surface-subtle)', borderRadius: 6 }}>
          {a.notes}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          {new Date(a.assigned_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </span>
        {nextStatus[a.status] && (
          <button
            type="button"
            className="btn btn-primary btn-xs"
            disabled={updating}
            onClick={() => handleUpdate(nextStatus[a.status])}
          >
            {updating && <Icon name="loader-2" size={12} className="spin" />}
            {nextLabel[a.status]}
          </button>
        )}
      </div>
    </div>
  );
};

const IncomingQueueCard = ({ order, staff, onAssign }: any) => {
  const [selectedStaff, setSelectedStaff] = useState('');
  const [assigning, setAssigning] = useState(false);

  const handleAssign = async () => {
    if (!selectedStaff) return;
    setAssigning(true);
    await onAssign(order.order_id, Number(selectedStaff));
    setAssigning(false);
  };

  const availableStaff = staff.filter((s: any) => s.available);

  return (
    <div
      className="card"
      style={{
        padding: 14,
        borderLeft: '3px solid var(--accent-gold)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div>
          <span className="badge badge-warning" style={{ marginBottom: 5 }}>Needs Assignment</span>
          <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--text-primary)' }}>{order.customer_name || 'Customer'}</div>
          <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
            {order.order_id} · {money(order.total_paise)}
          </div>
        </div>
        <Icon name="alert-circle" size={18} style={{ color: 'var(--accent-gold)' }} />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <select
          className="form-input"
          style={{ flex: 1, height: 34, padding: '5px 9px', fontSize: 12 }}
          value={selectedStaff}
          onChange={e => setSelectedStaff(e.target.value)}
        >
          <option value="">Select Operator...</option>
          {availableStaff.map((s: any) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.currentLoad}/{s.max_tasks} tasks)
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!selectedStaff || assigning}
          onClick={handleAssign}
        >
          {assigning ? <Icon name="loader-2" size={13} className="spin" /> : 'Assign'}
        </button>
      </div>
    </div>
  );
};

const StaffLoadBar = ({ staff }: any) => {
  const ratio = Math.min(100, (staff.currentLoad / Math.max(1, staff.max_tasks)) * 100);
  const barColor = staff.currentLoad >= staff.max_tasks
    ? 'var(--status-danger)'
    : staff.currentLoad >= staff.max_tasks * 0.8
      ? 'var(--accent-gold)'
      : 'var(--status-success)';

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '10px 12px',
      background: 'var(--surface-subtle)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 9,
    }}>
      <div className="cust-avatar" style={{ width: 30, height: 30, background: staff.available ? 'var(--status-success)' : 'var(--status-danger)', fontSize: 10.5 }}>
        {staff.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{staff.name}</span>
          <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{staff.currentLoad}/{staff.max_tasks}</span>
        </div>
        <div className="progress">
          <div className="progress-fill" style={{ width: `${ratio}%`, background: barColor }} />
        </div>
      </div>
      <span className={`badge ${staff.available ? 'badge-success' : 'badge-danger'}`}>
        {staff.available ? 'Ready' : 'Full'}
      </span>
    </div>
  );
};

export const AssignmentPanel = () => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);
  const [autoAssigning, setAutoAssigning] = useState(false);

  const headers = { ...adminTokenHeader(), 'Content-Type': 'application/json' };

  async function load() {
    setLoading(true);
    try {
      const [aRes, qRes, sRes] = await Promise.all([
        fetch('/api/admin/assignments', { headers }),
        fetch('/api/admin/assignments/queue', { headers }),
        fetch('/api/admin/staff', { headers }),
      ]);
      if (aRes.ok) setAssignments((await aRes.json()).assignments || []);
      if (qRes.ok) setQueue((await qRes.json()).queue || []);
      if (sRes.ok) setStaff((await sRes.json()).staff || []);
    } catch { /* offline */ }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleUpdateStatus(assignmentId: number, status: string) {
    await fetch(`/api/admin/assignments/${assignmentId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status }),
    });
    await load();
  }

  async function handleManualAssign(orderId: string, staffId: number) {
    await fetch('/api/admin/assignments', {
      method: 'POST',
      headers,
      body: JSON.stringify({ orderId, staffId, priority: 'normal' }),
    });
    await load();
  }

  async function handleAutoAssignAll() {
    setAutoAssigning(true);
    for (const order of queue) {
      await fetch('/api/bot/check', {
        method: 'POST',
        headers,
        body: JSON.stringify({ orderId: order.order_id }),
      });
    }
    await load();
    setAutoAssigning(false);
  }

  const filtered = assignments.filter(a => {
    if (filter === 'active') return ['assigned', 'accepted', 'working'].includes(a.status);
    if (filter === 'done') return ['done', 'cancelled'].includes(a.status);
    return true;
  });

  const activeCount = assignments.filter(a => ['assigned', 'accepted', 'working'].includes(a.status)).length;
  const doneCount = assignments.filter(a => a.status === 'done').length;
  const availableStaffCount = staff.filter((s: any) => s.available).length;

  return (
    <div className="panel active" style={{ overflowY: 'auto', padding: '20px 24px 32px', gap: 18 }}>
      <PageHeader
        eyebrow="Workforce Dispatch"
        title="Desk Assignments & Load Control"
        subtitle={`${activeCount} active assignments · ${queue.length} waiting in queue · ${availableStaffCount} operators ready`}
        actions={
          <>
            <button
              type="button"
              className="btn btn-amber btn-sm"
              disabled={autoAssigning || queue.length === 0}
              onClick={handleAutoAssignAll}
            >
              <Icon name={autoAssigning ? 'loader-2' : 'zap'} size={13} className={autoAssigning ? 'spin' : ''} />
              Auto-Assign ({queue.length})
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={load}>
              <Icon name={loading ? 'loader-2' : 'refresh-cw'} size={13} className={loading ? 'spin' : ''} />
              Refresh
            </button>
          </>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Active Tasks" value={activeCount} icon="user-check" tone="brand" />
        <KpiCard label="Waiting Queue" value={queue.length} icon="inbox" tone="warning" />
        <KpiCard label="Completed" value={doneCount} icon="check-circle-2" tone="success" />
        <KpiCard label="Ready Operators" value={availableStaffCount} meta={`of ${staff.length} staff`} icon="users" tone="info" />
      </div>

      <div className="dash-split-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {queue.length > 0 && (
            <SectionCard
              title="Incoming Queue — Needs Assignment"
              icon="inbox"
              actions={<span className="badge badge-warning">{queue.length} waiting</span>}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
                {queue.map((order: any) => (
                  <IncomingQueueCard key={order.id} order={order} staff={staff} onAssign={handleManualAssign} />
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard
            title="Desk Assignments"
            icon="clipboard-list"
            actions={
              <SegmentedControl
                value={filter}
                onChange={setFilter}
                options={[
                  { id: 'active', label: 'Active', count: activeCount },
                  { id: 'done', label: 'Done', count: doneCount },
                  { id: 'all', label: 'All', count: assignments.length },
                ]}
              />
            }
          >
            {loading ? (
              <EmptyState icon="loader-2" title="Loading assignments..." />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon="check-circle-2"
                title="No assignments in this view"
                description={filter === 'active' ? 'All active tasks have been completed.' : 'No assignment records found.'}
              />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 12 }}>
                {filtered.map((a: any) => (
                  <AssignmentCard key={a.id} a={a} staff={staff} onUpdate={handleUpdateStatus} />
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        <SectionCard title="Operator Capacity" subtitle="Live task load per agent" icon="users">
          {staff.length === 0 ? (
            <EmptyState icon="users" title="No staff profiles" description="Add operators from the Staff & Workforce panel." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {staff.map((s: any) => (
                <StaffLoadBar key={s.id} staff={s} />
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
};
