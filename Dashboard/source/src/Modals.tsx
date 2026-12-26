import React, { useState } from 'react';
import { Icon } from './Shared';
import { useApp } from './AppContext';
import { ModalShell } from './components/ui';

const AVATAR_COLORS = ['#125696', '#b88314', '#16a34a', '#d97706', '#dc2626', '#0284c7'];

// ─────────────────────────────────────────────────────────────────────────────
// Add Customer Modal
// ─────────────────────────────────────────────────────────────────────────────
export const AddCustomerModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addCustomer } = useApp();
  const [form, setForm] = useState({
    name: '', phone: '', email: '', city: '',
    tier: 'New', color: AVATAR_COLORS[0],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Full name is required.';
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number.';
    if (!form.city.trim()) e.city = 'City is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const initials = form.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const id = `cust_${form.phone}`;
    addCustomer({
      id, initials, verified: false,
      joined: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      totalSpent: 0,
      ...form,
    });
    onClose();
  };

  const Field = ({ label, field, type = 'text', placeholder }: any) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        type={type}
        className="form-input"
        placeholder={placeholder}
        value={(form as any)[field]}
        onChange={e => { setForm(prev => ({ ...prev, [field]: e.target.value })); setErrors(prev => ({ ...prev, [field]: '' })); }}
      />
      {errors[field] && <span style={{ fontSize: 11.5, color: 'var(--status-danger)' }}>{errors[field]}</span>}
    </div>
  );

  return (
    <ModalShell
      title="Add New Citizen"
      subtitle="Create a citizen profile in CRM"
      icon="user-plus"
      width={480}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={handleSubmit}>
            <Icon name="user-plus" size={14} /> Add Citizen
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 10, background: 'var(--surface-subtle)', border: '1px solid var(--border-subtle)' }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%', background: form.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0,
          }}>
            {form.name ? form.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) : 'NA'}
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>{form.name || 'New Citizen Profile'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{form.phone || '10-digit mobile'} · {form.tier} Tier</div>
          </div>
        </div>

        <Field label="Full Name *" field="name" placeholder="e.g. Rahul Kumar" />
        <Field label="Mobile Number *" field="phone" placeholder="10-digit mobile number" />
        <div className="form-grid">
          <Field label="Email" field="email" type="email" placeholder="email@domain.com" />
          <Field label="City *" field="city" placeholder="e.g. Lucknow, UP" />
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Customer Tier</label>
            <select className="form-input" value={form.tier} onChange={e => setForm(prev => ({ ...prev, tier: e.target.value }))}>
              <option>New</option>
              <option>Standard</option>
              <option>Premium</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Avatar Color</label>
            <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', paddingTop: 6 }}>
              {AVATAR_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, color: c }))}
                  aria-label={`Select color ${c}`}
                  style={{
                    width: 24, height: 24, borderRadius: '50%', background: c, border: 'none',
                    outline: form.color === c ? '2px solid var(--accent-primary)' : 'none',
                    outlineOffset: 2,
                    transform: form.color === c ? 'scale(1.15)' : 'scale(1)',
                    transition: 'transform 0.15s',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Add Task Modal
// ─────────────────────────────────────────────────────────────────────────────
export const AddTaskModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addTask } = useApp();
  const [form, setForm] = useState({
    title: '', sub: '', priority: 'Medium', owner: 'AS', dueDate: '', type: 'warning',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const priorityToType: Record<string, string> = {
    High: 'danger', Medium: 'warning', Standard: 'info',
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Task title is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    addTask({
      title: form.title,
      sub: form.sub || 'No description',
      priority: form.priority,
      type: priorityToType[form.priority] || 'info',
      owner: form.owner,
      dueDate: form.dueDate,
    });
    onClose();
  };

  return (
    <ModalShell
      title="Create Task"
      subtitle="Add a follow-up item to the operations board"
      icon="check-square"
      width={460}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={handleSubmit}>
            <Icon name="plus" size={14} /> Create Task
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="form-group">
          <label className="form-label">Task Title *</label>
          <input
            className="form-input"
            placeholder="e.g. Verify Aadhaar docs for applicant"
            value={form.title}
            onChange={e => { setForm(prev => ({ ...prev, title: e.target.value })); setErrors({}); }}
            autoFocus
          />
          {errors.title && <span style={{ fontSize: 11.5, color: 'var(--status-danger)' }}>{errors.title}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Description / Linked Order</label>
          <textarea
            className="form-input"
            rows={2}
            placeholder="Short description or linked OPDS order ID..."
            value={form.sub}
            onChange={e => setForm(prev => ({ ...prev, sub: e.target.value }))}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="form-input" value={form.priority} onChange={e => setForm(prev => ({ ...prev, priority: e.target.value }))}>
              <option>High</option>
              <option>Medium</option>
              <option>Standard</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Assignee</label>
            <select className="form-input" value={form.owner} onChange={e => setForm(prev => ({ ...prev, owner: e.target.value }))}>
              <option value="AS">Asif Bisen (AS)</option>
              <option value="OP">Operator-2 (OP)</option>
              <option value="AI">Kabir AI (EMP-AI-108)</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Due Date</label>
          <input
            type="date"
            className="form-input"
            value={form.dueDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={e => setForm(prev => ({ ...prev, dueDate: e.target.value }))}
          />
        </div>
      </div>
    </ModalShell>
  );
};
