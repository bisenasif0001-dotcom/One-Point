import React, { useEffect } from 'react';
import { Icon } from '../../Shared';

export type Tone = 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const TONE_MAP: Record<Tone, { color: string; bg: string; border: string }> = {
  brand: { color: 'var(--accent-primary)', bg: 'var(--accent-primary-soft)', border: 'var(--accent-primary-border)' },
  success: { color: 'var(--status-success)', bg: 'var(--status-success-soft)', border: 'var(--status-success-border)' },
  warning: { color: 'var(--accent-gold)', bg: 'var(--accent-gold-soft)', border: 'var(--accent-gold-border)' },
  danger: { color: 'var(--status-danger)', bg: 'var(--status-danger-soft)', border: 'var(--status-danger-border)' },
  info: { color: 'var(--status-info)', bg: 'var(--status-info-soft)', border: 'var(--status-info-border)' },
  neutral: { color: 'var(--text-secondary)', bg: 'var(--surface-subtle)', border: 'var(--border-subtle)' },
};

export const PageHeader = ({
  eyebrow,
  title,
  subtitle,
  actions,
  meta,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
}) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      flexWrap: 'wrap',
      gap: 14,
      paddingBottom: 4,
      flexShrink: 0,
    }}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
      {(eyebrow || meta) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {eyebrow && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--accent-primary)',
                background: 'var(--accent-primary-soft)',
                border: '1px solid var(--accent-primary-border)',
                padding: '2px 8px',
                borderRadius: 6,
              }}
            >
              {eyebrow}
            </span>
          )}
          {meta}
        </div>
      )}
      <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.025em', lineHeight: 1.25 }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.45 }}>
          {subtitle}
        </p>
      )}
    </div>
    {actions && (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {actions}
      </div>
    )}
  </div>
);

export const KpiCard = ({
  label,
  value,
  meta,
  badge,
  icon,
  tone = 'brand',
  onClick,
}: {
  label: string;
  value: string | number;
  meta?: string;
  badge?: string;
  icon: string;
  tone?: Tone;
  onClick?: () => void;
}) => {
  const palette = TONE_MAP[tone];
  return (
    <div
      className={`kpi-card ${onClick ? 'is-clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      <div className="kpi-card-top">
        <div className="kpi-icon-box" style={{ background: palette.bg, color: palette.color, border: `1px solid ${palette.border}` }}>
          <Icon name={icon} size={17} />
        </div>
        {badge && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: palette.color,
              background: palette.bg,
              border: `1px solid ${palette.border}`,
              padding: '2px 8px',
              borderRadius: 999,
            }}
          >
            {badge}
          </span>
        )}
      </div>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
        {meta && <div className="kpi-meta">{meta}</div>}
      </div>
    </div>
  );
};

export const SectionCard = ({
  title,
  subtitle,
  icon,
  actions,
  flush = false,
  children,
  className = '',
  style,
}: {
  title?: string;
  subtitle?: string;
  icon?: string;
  actions?: React.ReactNode;
  flush?: boolean;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) => (
  <div className={`card ${className}`.trim()} style={style}>
    {(title || subtitle || actions) && (
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
          {icon && (
            <div style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'var(--accent-primary-soft)',
              color: 'var(--accent-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Icon name={icon} size={15} />
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            {title && <div className="card-title">{title}</div>}
            {subtitle && <div className="card-sub">{subtitle}</div>}
          </div>
        </div>
        {actions && <div className="card-actions">{actions}</div>}
      </div>
    )}
    <div className={flush ? 'card-body-flush' : 'card-body'}>{children}</div>
  </div>
);

export const SegmentedControl = ({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string; count?: number }[];
  value: string;
  onChange: (id: string) => void;
}) => (
  <div className="segmented-tabs" role="tablist">
    {options.map(opt => (
      <button
        key={opt.id}
        type="button"
        role="tab"
        aria-selected={value === opt.id}
        className={`segmented-tab ${value === opt.id ? 'active' : ''}`}
        onClick={() => onChange(opt.id)}
      >
        <span>{opt.label}</span>
        {opt.count !== undefined && (
          <span style={{
            fontSize: 10.5,
            padding: '1px 6px',
            borderRadius: 999,
            background: value === opt.id ? 'var(--accent-primary-soft)' : 'var(--surface-hover)',
            color: value === opt.id ? 'var(--accent-primary)' : 'var(--text-muted)',
          }}>
            {opt.count}
          </span>
        )}
      </button>
    ))}
  </div>
);

export const EmptyState = ({
  icon = 'inbox',
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) => (
  <div className="empty-state">
    <div className="empty-state-icon">
      <Icon name={icon} size={20} />
    </div>
    <div className="empty-state-title">{title}</div>
    {description && <div className="empty-state-desc">{description}</div>}
    {action && <div style={{ marginTop: 8 }}>{action}</div>}
  </div>
);

export const StatusBadge = ({ status, dot = true }: { status?: string; dot?: boolean }) => {
  const s = String(status || 'Pending').toLowerCase();
  let cls = 'badge-info';
  if (s.includes('complete') || s.includes('paid') || s.includes('done') || s.includes('verified') || s.includes('active') || s.includes('success') || s.includes('live') || s.includes('approved')) {
    cls = 'badge-success';
  } else if (s.includes('reject') || s.includes('fail') || s.includes('cancel') || s.includes('offline') || s.includes('critical')) {
    cls = 'badge-danger';
  } else if (s.includes('pend') || s.includes('review') || s.includes('wait') || s.includes('warn') || s.includes('due')) {
    cls = 'badge-warning';
  }
  return (
    <span className={`badge ${cls}`}>
      {dot && <span className="badge-dot" />}
      {status || 'Pending'}
    </span>
  );
};

export const ModalShell = ({
  title,
  subtitle,
  icon,
  width = 500,
  onClose,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  width?: number;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{ width, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}
      >
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            {icon && (
              <div style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Icon name={icon} size={17} />
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</div>
              {subtitle && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{subtitle}</div>}
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="x" size={16} />
          </button>
        </div>

        <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
          {children}
        </div>

        {footer && (
          <div style={{
            padding: '14px 20px',
            borderTop: '1px solid var(--border-subtle)',
            background: 'var(--surface-subtle)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
