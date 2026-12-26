import { useState, useEffect } from 'react';
import { Icon } from '../Shared';
import { useApp } from '../AppContext';
import { PageHeader } from '../components/ui';

const COLUMNS = [
  { id: 'lead',      title: 'New Leads',          color: 'var(--accent-primary)', bg: 'var(--accent-primary-soft)' },
  { id: 'interest',  title: 'Interested / Draft', color: 'var(--status-violet)',  bg: 'var(--status-violet-soft)' },
  { id: 'docs_pend', title: 'Docs Pending',       color: 'var(--accent-gold)',    bg: 'var(--accent-gold-soft)' },
  { id: 'pay_pend',  title: 'Payment Due',        color: 'var(--status-danger)',  bg: 'var(--status-danger-soft)' },
  { id: 'process',   title: 'Processing Desk',    color: 'var(--status-info)',    bg: 'var(--status-info-soft)' },
  { id: 'done',      title: 'Completed',          color: 'var(--status-success)', bg: 'var(--status-success-soft)' },
];

function statusToColumn(status = '') {
  const s = String(status || '').toLowerCase().trim();
  if (s === 'completed' || s === 'delivered' || s === 'done') return 'done';
  if (s === 'processing' || s === 'ready' || s === 'verification' || s === 'government_submission' || s === 'waiting' || s === 'in_progress') return 'process';
  if (s === 'documents pending' || s === 'docs pending' || s === 'documents_pending' || s === 'docs_pend') return 'docs_pend';
  if (s === 'payment pending' || s === 'payment_pending' || s === 'payment_due' || s === 'pay_pend' || s === 'payment') return 'pay_pend';
  if (s === 'interested' || s === 'draft' || s === 'interest') return 'interest';
  if (s === 'lead' || s === 'created' || s === 'pending' || s === 'new') return 'lead';
  return 'lead';
}

const priorityLabel = (amount: number) => amount >= 2000 ? 'P1' : amount >= 500 ? 'P2' : 'P3';
const workflowTitle = (workflow: any) => workflow?.statusLabel || workflow?.currentStage || workflow?.currentState || '';

const TOKEN = () => localStorage.getItem('opds_admin_token') || '';

export const OrderPipelinePanel = () => {
  const { allOrders, updateOrderStatus } = useApp();
  const [orders, setOrders] = useState<any[]>([]);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [overColId, setOverColId] = useState<string | null>(null);
  const [openMoveMenuId, setOpenMoveMenuId] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const real = allOrders.map((o: any, i: number) => ({
      id: o.id || `ord_${i}`,
      title: o.service || 'Service Order',
      sub: `${o.customer?.name || 'Customer'} · ${o.customer?.phone || ''}`,
      status: statusToColumn(o.workflow?.currentState || o.status),
      amount: o.amount || 0,
      date: o.date || 'Today',
      orderId: o.id,
      workflow: o.workflow || null,
    }));
    setOrders(real);
  }, [allOrders]);

  const moveOrderToColumn = async (cardId: string, targetColId: string) => {
    setOpenMoveMenuId(null);
    const card = orders.find(o => o.id === cardId);
    if (!card || card.status === targetColId) return;

    const previousStatus = card.status;
    setOrders(prev => prev.map(o => o.id === cardId ? { ...o, status: targetColId } : o));

    const statusMap: Record<string, string> = {
      done: 'Completed',
      process: 'Processing',
      docs_pend: 'Documents Pending',
      pay_pend: 'Payment Pending',
      interest: 'Interested',
      lead: 'Lead',
    };
    const backendStatus = statusMap[targetColId] || 'Pending';

    if (card.orderId) {
      setSaving(cardId);
      try {
        if (updateOrderStatus) {
          await updateOrderStatus(card.orderId, backendStatus);
        } else {
          const csrf = document.cookie.split(';').find(c => c.trim().startsWith('opds_csrf='))?.split('=')[1] || '';
          await fetch('/api/admin/orders/status', {
            method: 'POST',
            headers: { 'X-Admin-Token': TOKEN(), 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
            body: JSON.stringify({ orderId: card.orderId, status: backendStatus, overrideReason: 'Admin Kanban move' }),
          });
        }
        setSavedId(cardId);
        setTimeout(() => setSavedId(null), 1500);
      } catch {
        setOrders(prev => prev.map(o => o.id === cardId ? { ...o, status: previousStatus } : o));
      } finally {
        setSaving(null);
      }
    }
  };

  const filteredOrders = orders.filter(o => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return o.title.toLowerCase().includes(q) || o.sub.toLowerCase().includes(q) || o.orderId.toLowerCase().includes(q);
  });

  const totalOrders = orders.length;
  const completedCount = orders.filter(o => o.status === 'done').length;
  const processingCount = orders.filter(o => ['pay_pend', 'process', 'docs_pend', 'interest'].includes(o.status)).length;

  return (
    <div
      className="panel active"
      onClick={() => setOpenMoveMenuId(null)}
      style={{ padding: '20px 24px', overflowY: 'hidden', height: '100%' }}
    >
      <PageHeader
        eyebrow="Visual Workflow"
        meta={
          saving ? (
            <span className="badge badge-warning">
              <Icon name="loader-2" size={11} className="spin" /> Syncing backend...
            </span>
          ) : null
        }
        title="Order Pipeline"
        subtitle={`${totalOrders} total · ${processingCount} active in pipeline · ${completedCount} completed · Drag cards or use Move`}
        actions={
          <div style={{ position: 'relative', width: 260 }}>
            <Icon name="search" size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Filter order or citizen..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 34, height: 36 }}
            />
          </div>
        }
      />

      {/* Kanban Board */}
      <div className="kanban-board" style={{ flex: 1, minHeight: 0 }}>
        {COLUMNS.map(col => {
          const colOrders = filteredOrders.filter(o => o.status === col.id);
          const colRevenue = colOrders.reduce((s, o) => s + Number(o.amount || 0), 0);
          const isDropActive = overColId === col.id;

          return (
            <div
              key={col.id}
              className="kanban-col"
              onDragOver={e => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (overColId !== col.id) setOverColId(col.id);
              }}
              onDragLeave={e => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                if (overColId === col.id) setOverColId(null);
              }}
              onDrop={e => {
                e.preventDefault();
                const cardId = e.dataTransfer.getData('text/plain') || draggedCardId;
                setOverColId(null);
                setDraggedCardId(null);
                if (cardId) moveOrderToColumn(cardId, col.id);
              }}
              style={{
                background: isDropActive ? 'var(--accent-primary-soft)' : 'var(--surface-subtle)',
                borderColor: isDropActive ? col.color : 'var(--border-subtle)',
                borderStyle: isDropActive ? 'dashed' : 'solid',
              }}
            >
              {/* Column Header */}
              <div style={{
                padding: '11px 13px',
                background: 'var(--surface-card)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.color, flexShrink: 0 }} />
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {col.title}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {colRevenue > 0 && (
                    <span className="mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                      ₹{colRevenue.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: col.color,
                    background: col.bg,
                    padding: '1px 7px',
                    borderRadius: 999,
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {colOrders.length}
                  </span>
                </div>
              </div>

              {/* Cards */}
              <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 120 }}>
                {colOrders.map(order => {
                  const p = priorityLabel(order.amount || 0);
                  const isBeingDragged = draggedCardId === order.id;
                  const isMenuOpen = openMoveMenuId === order.id;

                  return (
                    <div
                      key={order.id}
                      className="kanban-card"
                      draggable
                      onDragStart={e => {
                        e.dataTransfer.setData('text/plain', order.id);
                        e.dataTransfer.effectAllowed = 'move';
                        setDraggedCardId(order.id);
                      }}
                      onDragEnd={() => {
                        setDraggedCardId(null);
                        setOverColId(null);
                      }}
                      style={{
                        cursor: 'grab',
                        opacity: isBeingDragged ? 0.35 : 1,
                        borderColor: savedId === order.id ? 'var(--status-success)' : undefined,
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <span
                          className={`badge ${p === 'P1' ? 'badge-danger' : p === 'P2' ? 'badge-warning' : 'badge-info'}`}
                          style={{ padding: '1px 6px', fontSize: 10 }}
                        >
                          {p}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{order.date || 'Today'}</span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs"
                            style={{ padding: '2px 6px', fontSize: 10.5 }}
                            onClick={e => {
                              e.stopPropagation();
                              setOpenMoveMenuId(isMenuOpen ? null : order.id);
                            }}
                          >
                            Move <Icon name="chevron-down" size={11} />
                          </button>
                        </div>
                      </div>

                      {isMenuOpen && (
                        <div
                          onClick={e => e.stopPropagation()}
                          style={{
                            position: 'absolute',
                            top: 34,
                            right: 10,
                            zIndex: 100,
                            background: 'var(--surface-card)',
                            borderRadius: 10,
                            boxShadow: 'var(--shadow-lg)',
                            border: '1px solid var(--border-default)',
                            padding: 5,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                            minWidth: 168,
                          }}
                        >
                          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '4px 8px' }}>
                            Move to stage
                          </div>
                          {COLUMNS.map(target => (
                            <button
                              key={target.id}
                              type="button"
                              disabled={target.id === col.id}
                              onClick={() => moveOrderToColumn(order.id, target.id)}
                              style={{
                                border: 'none',
                                background: target.id === col.id ? 'var(--surface-subtle)' : 'transparent',
                                color: target.id === col.id ? 'var(--text-faint)' : 'var(--text-primary)',
                                textAlign: 'left',
                                padding: '6px 9px',
                                borderRadius: 6,
                                fontSize: 12,
                                fontWeight: target.id === col.id ? 400 : 600,
                                cursor: target.id === col.id ? 'default' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 7,
                              }}
                            >
                              <span style={{ width: 7, height: 7, borderRadius: '50%', background: target.color }} />
                              {target.title}
                            </button>
                          ))}
                        </div>
                      )}

                      <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.35 }}>
                        {order.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {order.sub}
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 4,
                        paddingTop: 7,
                        borderTop: '1px solid var(--border-subtle)',
                      }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: order.amount > 0 ? 'var(--status-success)' : 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                          {order.amount > 0 ? `₹${Number(order.amount).toLocaleString('en-IN')}` : 'Free / Inquiry'}
                        </span>
                        <span className="mono" style={{ fontSize: 10.5, color: 'var(--accent-primary)' }}>
                          {order.workflow ? workflowTitle(order.workflow) : order.orderId}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {colOrders.length === 0 && (
                  <div style={{
                    flex: 1,
                    minHeight: 120,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    textAlign: 'center',
                    color: isDropActive ? col.color : 'var(--text-faint)',
                    fontSize: 11.5,
                    border: `1.5px dashed ${isDropActive ? col.color : 'var(--border-default)'}`,
                    borderRadius: 9,
                  }}>
                    <Icon name="arrow-down" size={14} />
                    Drop order here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
