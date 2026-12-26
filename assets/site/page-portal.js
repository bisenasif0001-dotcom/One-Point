import {
  OPDS_SITE,
  apiFetch,
  applyUrl,
  escapeHtml,
  fetchCurrentUser,
  fetchLiveServices,
  formatMoney,
  getDisplayPrice,
  iconSvg,
  mountSiteShell,
  normalizeWorkflowLabel,
  serviceDetailUrl,
  showToast,
  statusTone,
  whatsappLink,
} from './website-core.js';
import { getLang, setLang, t } from './i18n.js';

let portalState = {
  user: null,
  profile: null,
  orders: [],
  documents: [],
  invoices: [],
  tickets: [],
  notifications: [],
  conversations: [],
  services: [],
  activeTab: 'overview',
  uploadOrderId: '',
  orderSearch: '',
  orderStatusFilter: 'All',
  trackResult: null,
  newAppCat: 'All',
  newAppSearch: '',
};

const PORTAL_TABS = [
  { id: 'overview', key: 'portal.overview', fallback: 'Overview', icon: 'layoutGrid' },
  { id: 'orders', key: 'portal.applications', fallback: 'My Applications', icon: 'fileText' },
  { id: 'new-application', key: 'portal.newApp', fallback: 'New Application', icon: 'plusCircle' },
  { id: 'tracking', key: 'portal.tracking', fallback: 'Application Tracking', icon: 'activity' },
  { id: 'documents', key: 'portal.documents', fallback: 'Document Management', icon: 'folder' },
  { id: 'payments', key: 'portal.payments', fallback: 'Payment History', icon: 'creditCard' },
  { id: 'invoices', key: 'portal.receipts', fallback: 'Download Receipts', icon: 'download' },
  { id: 'notifications', key: 'portal.notifications', fallback: 'Notifications', icon: 'bell' },
  { id: 'whatsapp', key: 'portal.whatsapp', fallback: 'WhatsApp Support', icon: 'whatsapp' },
  { id: 'tickets', key: 'portal.support', fallback: 'Help & Support', icon: 'ticket' },
  { id: 'profile', key: 'portal.settings', fallback: 'Profile & Settings', icon: 'user' },
];

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const str = String(reader.result || '');
      const comma = str.indexOf(',');
      resolve(comma >= 0 ? str.slice(comma + 1) : str);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function renderAuthPrompt() {
  const root = document.getElementById('portal-root');
  if (!root) return;
  const nextUrl = encodeURIComponent(window.location.pathname + window.location.search);
  root.innerHTML = `
    <div class="card" style="max-width:540px;margin:28px auto;padding:38px 28px;text-align:center;">
      <span class="badge badge-brand">Customer Portal</span>
      <h1 style="font-size:26px;font-weight:800;margin:14px 0 8px;">Sign In to Access Your Account</h1>
      <p style="font-size:14px;color:var(--ink-muted);margin-bottom:22px;line-height:1.6;">
        View all submitted applications, track pipeline milestones, upload KYC documents, download GST invoices, and view live WhatsApp/SMS notifications.
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <a href="/login.html?returnUrl=${nextUrl}" class="btn btn-primary btn-lg">
          ${iconSvg('lock', 15)} Sign In with OTP / Password
        </a>
        <a href="/signup.html?returnUrl=${nextUrl}" class="btn btn-secondary btn-lg">Create Free Account</a>
      </div>
      <div style="margin-top:16px;font-size:13px;">
        <a href="/track-application" style="color:var(--accent);font-weight:600;">Or track an application directly by Order ID &rarr;</a>
      </div>
    </div>
  `;
}

function tabBadgeCount(id) {
  if (id === 'orders') return portalState.orders.length || '';
  if (id === 'documents') return portalState.documents.length || '';
  if (id === 'invoices') return portalState.invoices.length || '';
  if (id === 'notifications') return portalState.notifications.length || '';
  if (id === 'tickets') return portalState.tickets.length || '';
  return '';
}

const PORTAL_NAV_GROUPS = [
  { label: 'Applications', ids: ['overview', 'orders', 'new-application', 'tracking'] },
  { label: 'Documents & Payments', ids: ['documents', 'payments', 'invoices'] },
  { label: 'Help & Account', ids: ['notifications', 'whatsapp', 'tickets', 'profile'] },
];

function isOrderPaid(o) {
  return ['paid', 'captured', 'success'].includes(String(o?.paymentStatus || '').toLowerCase());
}

function friendlyPaymentLabel(status) {
  const s = String(status || '').toLowerCase();
  if (['paid', 'captured', 'success'].includes(s)) return 'Paid';
  if (s.includes('fail')) return 'Payment Failed';
  if (s.includes('refund')) return 'Refunded';
  return 'Payment Pending';
}

function userInitials(name) {
  const parts = String(name || 'Citizen').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || 'C') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function timeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const JOURNEY_STAGES = ['Submitted', 'Payment', 'Review', 'Processing', 'Completed'];

function orderJourney(o) {
  const label = normalizeWorkflowLabel(o.workflow?.currentState || o.statusLabel || o.status);
  const paid = isOrderPaid(o);
  const amount = formatMoney(o.total || o.amount);
  if (label === 'Rejected' || label === 'Cancelled') {
    return { label, stage: -1, tone: 'danger', next: `This application was ${label.toLowerCase()}. Contact support if you need help.` };
  }
  if (label === 'Completed') {
    return { label, stage: 5, tone: 'success', next: 'All done! Your receipt is available under Download Receipts.' };
  }
  if (!paid) {
    return { label, stage: 1, tone: 'warning', next: `Complete the payment of ${amount} so our team can start working on it.` };
  }
  if (label === 'Documents Required') {
    return { label, stage: 2, tone: 'warning', next: 'Please upload the requested documents to continue.' };
  }
  if (label === 'Processing' || label === 'Waiting') {
    return { label, stage: 3, tone: 'brand', next: 'Submitted to the department. We will notify you on every update.' };
  }
  return { label, stage: 2, tone: 'brand', next: 'Our desk is verifying your details. No action needed right now.' };
}

function renderJourneyHtml(stage) {
  if (stage < 0) return '';
  return `
    <ol class="pt-journey" aria-label="Application progress">
      ${JOURNEY_STAGES.map((name, i) => {
        const state = i < stage ? 'done' : i === stage ? 'active' : '';
        return `<li class="pt-journey-step ${state}"><span class="pt-journey-dot">${i < stage ? iconSvg('check', 11) : i + 1}</span><span class="pt-journey-label">${name}</span></li>`;
      }).join('')}
    </ol>
  `;
}

function renderNavButton(item, activeTab) {
  const count = tabBadgeCount(item.id);
  return `
    <button type="button" class="portal-nav-btn ${activeTab === item.id ? 'active' : ''}" data-portal-tab="${item.id}" ${activeTab === item.id ? 'aria-current="page"' : ''}>
      <span class="portal-nav-btn-main">
        <span class="portal-nav-icon">${iconSvg(item.icon, 15)}</span>
        <span>${escapeHtml(t(item.key, item.fallback))}</span>
      </span>
      ${count !== '' ? `<span class="portal-nav-count">${count}</span>` : ''}
    </button>
  `;
}

function renderPortal() {
  const root = document.getElementById('portal-root');
  if (!root || !portalState.user) return;
  const { user, activeTab, orders } = portalState;
  const hasEmail = user.email && !String(user.email).includes('not-provided');
  const pendingCount = orders.filter((o) => !isOrderPaid(o)).length;

  root.innerHTML = `
    <section class="pt-hero">
      <div class="pt-hero-glow" aria-hidden="true"></div>
      <div class="pt-hero-id">
        <span class="pt-avatar" aria-hidden="true">${escapeHtml(userInitials(user.name))}</span>
        <div>
          <span class="pt-hero-badge">${iconSvg('shield', 12)} Verified Citizen Workspace</span>
          <h1 class="pt-hero-title">${timeGreeting()}, ${escapeHtml(user.name || 'Citizen')}</h1>
          <div class="pt-hero-meta">
            ${user.phone ? `<span>${iconSvg('phone', 12)} ${escapeHtml(user.phone)}</span>` : ''}
            ${hasEmail ? `<span>${iconSvg('mail', 12)} ${escapeHtml(user.email)}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="pt-hero-actions">
        <button type="button" class="pt-btn pt-btn--gold" data-portal-tab="new-application">${iconSvg('plusCircle', 15)} New Application</button>
        <button type="button" class="pt-btn pt-btn--glass" data-portal-tab="tracking">${iconSvg('activity', 15)} Track Status</button>
        <button type="button" id="portal-logout-btn" class="pt-btn pt-btn--text" title="Sign out">${iconSvg('logOut', 15)} <span>Sign Out</span></button>
      </div>
      ${pendingCount ? `<div class="pt-hero-hint">${iconSvg('bell', 13)} ${pendingCount} application${pendingCount > 1 ? 's need' : ' needs'} your attention</div>` : ''}
    </section>

    <div class="portal-layout">
      <aside class="portal-nav" aria-label="Customer Portal Modules">
        ${PORTAL_NAV_GROUPS.map((group) => `
          <div class="portal-nav-group">${escapeHtml(group.label)}</div>
          ${group.ids.map((id) => PORTAL_TABS.find((x) => x.id === id)).filter(Boolean).map((item) => renderNavButton(item, activeTab)).join('')}
        `).join('')}
        <a class="portal-nav-help" href="${whatsappLink()}" target="_blank" rel="noopener">
          <span class="portal-nav-help-icon">${iconSvg('whatsapp', 16)}</span>
          <span><strong>Need help?</strong><small>Chat with our desk</small></span>
        </a>
      </aside>

      <div class="portal-main">
        ${renderTabBody()}
      </div>
    </div>
  `;

  root.querySelectorAll('[data-portal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-portal-tab') || 'overview';
      portalState.activeTab = next;
      window.history.replaceState({}, '', `${window.location.pathname}#${next}`);
      renderPortal();
    });
  });

  document.getElementById('portal-logout-btn')?.addEventListener('click', async () => {
    try { await apiFetch('/api/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    localStorage.removeItem('opds_customer_session');
    window.location.href = '/login.html';
  });

  bindTabHandlers();
}

function renderOrdersTableHtml(orders) {
  if (!orders.length) {
    return `<div style="padding:28px;text-align:center;color:var(--ink-muted);">No matching applications found. <button type="button" class="btn btn-link" style="border:none;background:none;color:var(--accent);font-weight:600;" data-portal-tab="new-application">Start a new application &rarr;</button></div>`;
  }
  return `
    <div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>Order ID</th><th>Service</th><th>Amount</th><th>Workflow Status</th><th>Payment</th><th>Actions</th></tr></thead>
        <tbody>
          ${orders.map((o) => {
            const wfLabel = normalizeWorkflowLabel(o.workflow?.currentState || o.statusLabel || o.status);
            const isPaid = String(o.paymentStatus || '').toLowerCase() === 'paid' || String(o.paymentStatus || '').toLowerCase() === 'captured';
            return `
              <tr>
                <td class="mono"><strong>${escapeHtml(o.orderId)}</strong></td>
                <td>${escapeHtml(o.serviceName || o.items?.[0]?.name || 'Digital Service')}</td>
                <td class="mono"><strong>${formatMoney(o.total || o.amount)}</strong></td>
                <td><span class="badge badge-${statusTone(wfLabel)}">${escapeHtml(wfLabel)}</span></td>
                <td><span class="badge badge-${statusTone(friendlyPaymentLabel(o.paymentStatus))}">${escapeHtml(friendlyPaymentLabel(o.paymentStatus))}</span></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-secondary btn-sm" data-track-order="${escapeHtml(o.orderId)}" style="padding:4px 10px;font-size:12px;">Track</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-upload-for="${escapeHtml(o.orderId)}" style="padding:4px 10px;font-size:12px;">Upload Doc</button>
                    ${!isPaid ? `<button type="button" class="btn btn-primary btn-sm" data-retry-order="${escapeHtml(o.orderId)}" style="padding:4px 10px;font-size:12px;">Retry Pay</button>` : ''}
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderTabBody() {
  const { activeTab, orders, documents, invoices, tickets, notifications, conversations } = portalState;
  const paidOrders = orders.filter((o) => ['paid', 'captured'].includes(String(o.paymentStatus || '').toLowerCase()));
  const totalSpent = paidOrders.reduce((s, o) => s + Number(o.total || o.amount || 0), 0);
  const completedCount = orders.filter((o) => normalizeWorkflowLabel(o.workflow?.currentState || o.status) === 'Completed').length;
  const activeOrders = orders.length - completedCount;

  if (activeTab === 'overview') {
    const unpaid = orders.filter((o) => !isOrderPaid(o));
    const unpaidTotal = unpaid.reduce((s, o) => s + Number(o.total || o.amount || 0), 0);
    const stats = [
      { label: 'Total Applications', value: orders.length, icon: 'layers', tone: 'blue', tab: 'orders', hint: 'View all' },
      { label: 'In Progress', value: activeOrders, icon: 'activity', tone: 'indigo', tab: 'tracking', hint: 'Track now' },
      { label: 'Completed', value: completedCount, icon: 'checkCircle', tone: 'green', tab: 'invoices', hint: 'Receipts' },
      { label: 'Total Paid', value: formatMoney(totalSpent), icon: 'creditCard', tone: 'gold', tab: 'payments', hint: 'History' },
    ];
    const quick = [
      { tab: 'new-application', icon: 'plusCircle', title: 'Apply for a Service', sub: 'PAN, Certificates, Exam forms & more' },
      { tab: 'tracking', icon: 'activity', title: 'Track Application', sub: 'Live status of every request' },
      { tab: 'documents', icon: 'upload', title: 'Upload Documents', sub: 'Securely share KYC files' },
      { tab: 'invoices', icon: 'download', title: 'Download Receipts', sub: 'GST invoices & payment proofs' },
    ];
    const recent = orders.slice(0, 5);
    return `
      <div class="pt-stats">
        ${stats.map((s) => `
          <button type="button" class="pt-stat pt-stat--${s.tone}" data-portal-tab="${s.tab}">
            <span class="pt-stat-icon">${iconSvg(s.icon, 18)}</span>
            <span class="pt-stat-label">${s.label}</span>
            <span class="pt-stat-value">${s.value}</span>
            <span class="pt-stat-hint">${s.hint} ${iconSvg('arrowRight', 12)}</span>
          </button>
        `).join('')}
      </div>

      ${unpaid.length ? `
        <div class="pt-alert" role="status">
          <span class="pt-alert-icon">${iconSvg('alertCircle', 20)}</span>
          <div class="pt-alert-copy">
            <strong>${unpaid.length} application${unpaid.length > 1 ? 's are' : ' is'} waiting for payment</strong>
            <span>Pay ${formatMoney(unpaidTotal)} to start processing. Your application is saved — nothing is lost.</span>
          </div>
          ${unpaid.length === 1
            ? `<button type="button" class="pt-btn pt-btn--primary" data-retry-order="${escapeHtml(unpaid[0].orderId)}">${iconSvg('creditCard', 14)} Pay ${formatMoney(unpaid[0].total || unpaid[0].amount)} Now</button>`
            : `<button type="button" class="pt-btn pt-btn--primary" data-portal-tab="payments">${iconSvg('creditCard', 14)} Review Payments</button>`}
        </div>
      ` : ''}

      <div class="pt-quick">
        ${quick.map((q) => `
          <button type="button" class="pt-quick-tile" data-portal-tab="${q.tab}">
            <span class="pt-quick-icon">${iconSvg(q.icon, 18)}</span>
            <span class="pt-quick-copy"><strong>${q.title}</strong><small>${q.sub}</small></span>
            <span class="pt-quick-arrow">${iconSvg('arrowRight', 14)}</span>
          </button>
        `).join('')}
      </div>

      <section class="pt-panel">
        <header class="pt-panel-head">
          <div>
            <h2 class="pt-panel-title">Your Recent Applications</h2>
            <p class="pt-panel-sub">See where each request stands and what to do next.</p>
          </div>
          ${orders.length ? `<button type="button" class="pt-btn pt-btn--outline" data-portal-tab="orders">View All (${orders.length}) ${iconSvg('arrowRight', 13)}</button>` : ''}
        </header>

        ${recent.length ? `
          <div class="pt-app-list">
            ${recent.map((o) => {
              const j = orderJourney(o);
              const paid = isOrderPaid(o);
              const payLabel = friendlyPaymentLabel(o.paymentStatus);
              return `
                <article class="pt-app">
                  <div class="pt-app-top">
                    <div class="pt-app-id">
                      <span class="pt-app-icon">${iconSvg('fileText', 18)}</span>
                      <div>
                        <h3 class="pt-app-name">${escapeHtml(o.serviceName || o.items?.[0]?.name || 'Digital Service')}</h3>
                        <button type="button" class="pt-app-order" data-copy-id="${escapeHtml(o.orderId)}" title="Copy Order ID">${escapeHtml(o.orderId)} ${iconSvg('copy', 11)}</button>
                      </div>
                    </div>
                    <div class="pt-app-meta">
                      <span class="pt-app-amount">${formatMoney(o.total || o.amount)}</span>
                      <span class="badge badge-${statusTone(payLabel)}">${escapeHtml(payLabel)}</span>
                    </div>
                  </div>
                  ${renderJourneyHtml(j.stage)}
                  <div class="pt-app-foot">
                    <p class="pt-app-next pt-app-next--${j.tone}">${iconSvg(j.tone === 'success' ? 'checkCircle' : j.tone === 'danger' ? 'alertCircle' : 'sparkles', 14)} <span><strong>Next step:</strong> ${escapeHtml(j.next)}</span></p>
                    <div class="pt-app-actions">
                      ${!paid && j.stage >= 0 ? `<button type="button" class="pt-btn pt-btn--primary pt-btn--sm" data-retry-order="${escapeHtml(o.orderId)}">${iconSvg('creditCard', 13)} Pay Now</button>` : ''}
                      <button type="button" class="pt-btn pt-btn--outline pt-btn--sm" data-track-order="${escapeHtml(o.orderId)}">${iconSvg('activity', 13)} Track</button>
                      <button type="button" class="pt-btn pt-btn--ghost pt-btn--sm" data-upload-for="${escapeHtml(o.orderId)}">${iconSvg('upload', 13)} Upload Doc</button>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="pt-empty">
            <span class="pt-empty-icon">${iconSvg('sparkles', 26)}</span>
            <h3>No applications yet</h3>
            <p>Start your first service request in under 2 minutes. We guide you through every document.</p>
            <button type="button" class="pt-btn pt-btn--primary" data-portal-tab="new-application">${iconSvg('plusCircle', 14)} Start New Application</button>
          </div>
        `}
      </section>

      <section class="pt-help">
        <div class="pt-help-copy">
          <strong>Stuck somewhere? We're here to help.</strong>
          <span>${escapeHtml(OPDS_SITE.hours || 'Mon – Sat, 9:00 AM – 8:00 PM')} · ${escapeHtml(OPDS_SITE.address || '')}</span>
        </div>
        <div class="pt-help-actions">
          <a class="pt-btn pt-btn--whatsapp" href="${whatsappLink()}" target="_blank" rel="noopener">${iconSvg('whatsapp', 15)} WhatsApp Us</a>
          <a class="pt-btn pt-btn--outline" href="${OPDS_SITE.phoneHref}">${iconSvg('phone', 14)} Call Desk</a>
        </div>
      </section>
    `;
  }

  if (activeTab === 'orders') {
    const statuses = ['All', 'Submitted', 'Payment Pending', 'Documents Required', 'Under Review', 'Processing', 'Completed', 'Cancelled'];
    const q = portalState.orderSearch.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      const label = normalizeWorkflowLabel(o.workflow?.currentState || o.statusLabel || o.status);
      if (portalState.orderStatusFilter !== 'All' && label !== portalState.orderStatusFilter) return false;
      if (q && !`${o.orderId} ${o.serviceName || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return `
      <div class="card" style="padding:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <h2 style="font-size:19px;font-weight:700;">My Applications</h2>
            <p style="font-size:13px;color:var(--ink-muted);">Live workflow state synchronized directly with Service OS Order Pipeline.</p>
          </div>
          <input id="portal-order-search" type="search" class="form-input" value="${escapeHtml(portalState.orderSearch)}" placeholder="Filter by Order ID or service..." style="width:240px;">
        </div>
        <div class="pill-tabs" style="margin-bottom:16px;">
          ${statuses.map((st) => `<button type="button" class="pill-tab ${portalState.orderStatusFilter === st ? 'active' : ''}" data-order-filter="${escapeHtml(st)}">${escapeHtml(st)}</button>`).join('')}
        </div>
        ${renderOrdersTableHtml(filtered)}
      </div>
    `;
  }

  if (activeTab === 'new-application') {
    const q = portalState.newAppSearch.trim().toLowerCase();
    const cats = ['All', ...OPDS_SITE.activeCategories];
    const items = portalState.services.filter((s) =>
      (portalState.newAppCat === 'All' || s.category === portalState.newAppCat) &&
      (!q || `${s.name} ${s.category} ${s.subCategory || ''}`.toLowerCase().includes(q))
    ).slice(0, 18);

    return `
      <div class="card" style="padding:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <h2 style="font-size:19px;font-weight:700;">Start a New Application</h2>
            <p style="font-size:13px;color:var(--ink-muted);">Select any live service from our centralized catalog.</p>
          </div>
          <input id="portal-newapp-search" type="search" class="form-input" value="${escapeHtml(portalState.newAppSearch)}" placeholder="Search service..." style="width:240px;">
        </div>
        <div class="pill-tabs" style="margin-bottom:16px;">
          ${cats.map((c) => `<button type="button" class="pill-tab ${portalState.newAppCat === c ? 'active' : ''}" data-newapp-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
        </div>
        <div class="grid-3">
          ${items.map((s) => `
            <div class="card svc-card" style="background:var(--surface-subtle);">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-neutral">${escapeHtml(s.category)}</span>
                <span class="mono" style="font-weight:700;color:var(--accent);">${escapeHtml(getDisplayPrice(s))}</span>
              </div>
              <div style="font-size:15px;font-weight:700;">${escapeHtml(s.name)}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:auto;">
                <a href="${serviceDetailUrl(s.slug)}" class="btn btn-secondary btn-sm">Details</a>
                <a href="${applyUrl(s.slug)}" class="btn btn-primary btn-sm">Apply</a>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (activeTab === 'tracking') {
    const tr = portalState.trackResult;
    return `
      <div class="card" style="padding:22px;">
        <h2 style="font-size:19px;font-weight:700;margin-bottom:6px;">Live Application Tracking</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:14px;">Pick one of your orders or enter any OPDS Tracking ID.</p>
        <form id="portal-track-form" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;">
          ${orders.length ? `
            <select id="portal-track-select" class="form-select" style="max-width:280px;">
              <option value="">-- Pick Your Order --</option>
              ${orders.map((o) => `<option value="${escapeHtml(o.orderId)}">${escapeHtml(o.orderId)} · ${escapeHtml(o.serviceName || 'Service')}</option>`).join('')}
            </select>
          ` : ''}
          <input id="portal-track-id" class="form-input mono" placeholder="Or type OPDS-..." style="max-width:260px;" value="${escapeHtml(tr?.order?.orderId || '')}" required>
          <button type="submit" class="btn btn-primary btn-sm">Inspect Status</button>
        </form>
        ${tr ? `
          <div style="padding:18px;border-radius:12px;background:var(--surface-subtle);border:1px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <strong class="mono" style="font-size:16px;">${escapeHtml(tr.order?.orderId)} — ${escapeHtml(tr.items?.[0]?.name || 'Service')}</strong>
              <span class="badge badge-brand">${escapeHtml(tr.application?.displayStatus || tr.order?.statusLabel || 'Active')}</span>
            </div>
            ${Array.isArray(tr.timeline) ? `
              <div class="tracker-steps">
                ${tr.timeline.map((step) => {
                  const st = String(step.state || step.status || '').toLowerCase();
                  const cls = st.includes('done') || st.includes('complete') ? 'done' : st.includes('active') ? 'active' : '';
                  return `<div class="tracker-step ${cls}"><div style="font-size:12px;font-weight:700;">${escapeHtml(step.label || step.stage)}</div><div style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(step.detail || step.statusLabel || '')}</div></div>`;
                }).join('')}
              </div>
            ` : ''}
            <div style="margin-top:12px;"><a href="/track-application.html?id=${encodeURIComponent(tr.order?.orderId)}" class="btn btn-secondary btn-sm">Open Full Public Tracker &rarr;</a></div>
          </div>
        ` : `<div style="font-size:13.5px;color:var(--ink-muted);">Select an order above to inspect its full processing pipeline.</div>`}
      </div>
    `;
  }

  if (activeTab === 'documents') {
    return `
      ${orders.length ? `
        <div class="card" style="padding:22px;">
          <h2 style="font-size:18px;font-weight:700;margin-bottom:10px;">Upload Document to Application</h2>
          <form id="portal-doc-upload-form" style="display:flex;flex-direction:column;gap:12px;">
            <div class="grid-3">
              <div class="form-group">
                <label class="form-label" for="p-order-id">Application</label>
                <select id="p-order-id" class="form-select" required>
                  ${orders.map((o) => `<option value="${escapeHtml(o.orderId)}" ${portalState.uploadOrderId === o.orderId ? 'selected' : ''}>${escapeHtml(o.orderId)} · ${escapeHtml(o.serviceName || 'Service')}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="p-doc-type">Document Type</label>
                <input id="p-doc-type" class="form-input" placeholder="e.g. Aadhaar Card / Photo" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="p-doc-file">File (PDF / JPG / PNG ≤ 3MB)</label>
                <input id="p-doc-file" type="file" class="form-input" accept=".pdf,.jpg,.jpeg,.png" style="padding:7px 10px;" required>
              </div>
            </div>
            <div><button type="submit" id="p-doc-submit" class="btn btn-primary btn-sm">${iconSvg('upload', 14)} Upload Securely</button></div>
          </form>
        </div>
      ` : ''}

      <div class="card" style="padding:22px;">
        <h2 style="font-size:18px;font-weight:700;margin-bottom:4px;">Private Document Locker</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">15-minute signed downloads &amp; privacy hide/deletion requests.</p>
        ${documents.length ? `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Document</th><th>File Name</th><th>Order ID</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                ${documents.map((d) => `
                  <tr>
                    <td><strong>${escapeHtml(d.doc_type || d.docType || 'Document')}</strong></td>
                    <td style="color:var(--ink-muted);">${escapeHtml(d.file_name || d.fileName || '')}</td>
                    <td class="mono">${escapeHtml(d.order_id || d.orderId || '')}</td>
                    <td><span class="badge badge-${Number(d.verified) === 1 ? 'success' : 'warning'}">${Number(d.verified) === 1 ? 'Verified' : (d.verification_status || 'Pending Review')}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;">
                        <button type="button" class="btn btn-secondary btn-sm" data-sign-doc="${escapeHtml(d.id)}" style="padding:4px 10px;font-size:12px;">${iconSvg('download', 12)} View</button>
                        <button type="button" class="btn btn-ghost btn-sm" data-hide-doc="${escapeHtml(d.id)}" style="padding:4px 10px;font-size:12px;color:var(--danger);">Request Delete</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div style="padding:26px;text-align:center;color:var(--ink-muted);">No documents uploaded yet.</div>`}
      </div>
    `;
  }

  if (activeTab === 'payments') {
    return `
      <div class="card" style="padding:22px;">
        <h2 style="font-size:19px;font-weight:700;margin-bottom:4px;">Payment History</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">Server-verified payment records across your applications.</p>
        ${orders.length ? `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Order ID</th><th>Service</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${orders.map((o) => {
                  const isPaid = ['paid', 'captured'].includes(String(o.paymentStatus || '').toLowerCase());
                  return `
                    <tr>
                      <td class="mono"><strong>${escapeHtml(o.orderId)}</strong></td>
                      <td>${escapeHtml(o.serviceName || 'Digital Service')}</td>
                      <td class="mono"><strong>${formatMoney(o.total || o.amount)}</strong></td>
                      <td><span class="badge badge-${statusTone(friendlyPaymentLabel(o.paymentStatus))}">${escapeHtml(friendlyPaymentLabel(o.paymentStatus))}</span></td>
                      <td>
                        ${isPaid
                          ? `<button type="button" class="btn btn-secondary btn-sm" data-portal-tab="invoices" style="padding:4px 10px;font-size:12px;">View Receipt</button>`
                          : `<button type="button" class="btn btn-primary btn-sm" data-retry-order="${escapeHtml(o.orderId)}" style="padding:4px 10px;font-size:12px;">Retry Payment</button>`}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div style="padding:26px;text-align:center;color:var(--ink-muted);">No payment history available yet.</div>`}
      </div>
    `;
  }

  if (activeTab === 'invoices') {
    return `
      <div class="card" style="padding:22px;">
        <h2 style="font-size:19px;font-weight:700;margin-bottom:4px;">Download GST Receipts &amp; Invoices</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">Official PDF receipts issued on verified payment settlement.</p>
        ${invoices.length ? `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Invoice No</th><th>Order ID</th><th>Total</th><th>Issued Date</th><th>PDF Receipt</th></tr></thead>
              <tbody>
                ${invoices.map((inv) => {
                  const invNo = inv.invoice_no || inv.invoiceNo;
                  return `
                    <tr>
                      <td class="mono"><strong>${escapeHtml(invNo)}</strong></td>
                      <td class="mono">${escapeHtml(inv.order_code || inv.orderId || '')}</td>
                      <td class="mono"><strong>${formatMoney(inv.total || inv.amount || (Number(inv.total_paise || 0) / 100))}</strong></td>
                      <td>${inv.created_at ? escapeHtml(new Date(inv.created_at).toLocaleDateString('en-IN')) : '—'}</td>
                      <td><a href="/api/invoices/${encodeURIComponent(invNo)}.pdf" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="padding:4px 10px;font-size:12px;">${iconSvg('download', 12)} Download PDF</a></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div style="padding:26px;text-align:center;color:var(--ink-muted);">Invoices appear automatically after payment capture.</div>`}
      </div>
    `;
  }

  if (activeTab === 'notifications') {
    return `
      <div class="card" style="padding:22px;">
        <h2 style="font-size:19px;font-weight:700;margin-bottom:4px;">Notifications &amp; Dispatch Log</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">Order, payment, and verification alerts linked to your mobile/email.</p>
        ${notifications.length ? `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${notifications.map((n) => `
              <div style="padding:13px 15px;border-radius:11px;background:var(--surface-subtle);border:1px solid var(--border);display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
                <div>
                  <div style="display:flex;gap:7px;align-items:center;margin-bottom:5px;flex-wrap:wrap;">
                    <span class="badge badge-brand">${escapeHtml(String(n.channel || 'system').toUpperCase())}</span>
                    <span class="badge badge-neutral mono">${escapeHtml(n.event)}</span>
                    ${n.orderId ? `<a href="/track-application.html?id=${encodeURIComponent(n.orderId)}" class="mono" style="font-size:12px;color:var(--accent);font-weight:700;">#${escapeHtml(n.orderId)}</a>` : ''}
                  </div>
                  <div style="font-size:13.5px;color:var(--ink);">${escapeHtml(n.message)}</div>
                </div>
                <span style="font-size:12px;color:var(--ink-muted);white-space:nowrap;">${escapeHtml(n.createdAt || '')}</span>
              </div>
            `).join('')}
          </div>
        ` : `<div style="padding:26px;text-align:center;color:var(--ink-muted);">No notifications recorded yet.</div>`}
      </div>
    `;
  }

  if (activeTab === 'whatsapp') {
    return `
      <div class="card" style="padding:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
          <div>
            <h2 style="font-size:19px;font-weight:700;">WhatsApp Helpdesk &amp; Conversations</h2>
            <p style="font-size:13px;color:var(--ink-muted);">Direct helpline: ${OPDS_SITE.phoneDisplay} · Milan Tower, Kursi Road, Lucknow</p>
          </div>
          <a href="${whatsappLink(`Hello One Point Desk, I am ${portalState.user.name} (${portalState.user.phone}). I need help with my portal account.`)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">
            ${iconSvg('whatsapp', 14)} Start WhatsApp Chat
          </a>
        </div>
        ${conversations.length ? `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${conversations.map((c) => `
              <div style="padding:13px;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${escapeHtml(c.channelType || c.channel || 'WhatsApp')} · ${escapeHtml(c.subject || 'Desk Conversation')}</strong>
                  <span class="badge badge-${statusTone(c.operationalStatus || c.status)}">${escapeHtml(c.operationalStatus || c.status || 'Active')}</span>
                </div>
                <div style="font-size:12.5px;color:var(--ink-muted);margin-top:4px;">${escapeHtml(c.lastMessagePreview || c.summary || '')}</div>
              </div>
            `).join('')}
          </div>
        ` : `<div style="padding:24px;text-align:center;color:var(--ink-muted);">Click &ldquo;Start WhatsApp Chat&rdquo; above to connect immediately with our desk team.</div>`}
      </div>
    `;
  }

  if (activeTab === 'tickets') {
    return `
      <div class="grid-2" style="align-items:start;">
        <div class="card" style="padding:22px;">
          <h2 style="font-size:18px;font-weight:700;margin-bottom:6px;">Raise a Support Ticket</h2>
          <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">Sent straight to One Point Admin Support Desk.</p>
          <form id="portal-ticket-form" style="display:flex;flex-direction:column;gap:12px;">
            <div class="form-group">
              <label class="form-label" for="tk-subject">Subject *</label>
              <input id="tk-subject" class="form-input" placeholder="e.g. Status update request" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="tk-order">Related Order ID (Optional)</label>
              <select id="tk-order" class="form-select">
                <option value="">General Inquiry</option>
                ${orders.map((o) => `<option value="${escapeHtml(o.orderId)}">${escapeHtml(o.orderId)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="tk-message">Message *</label>
              <textarea id="tk-message" class="form-textarea" rows="4" placeholder="Describe your query..." required></textarea>
            </div>
            <button type="submit" id="tk-submit-btn" class="btn btn-primary btn-sm">Submit Support Ticket</button>
          </form>
        </div>

        <div class="card" style="padding:22px;">
          <h2 style="font-size:18px;font-weight:700;margin-bottom:14px;">Support Ticket History</h2>
          ${tickets.length ? `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${tickets.map((tk) => `
                <div style="padding:12px;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                    <strong style="font-size:13.5px;">${escapeHtml(tk.subject)}</strong>
                    <span class="badge badge-${statusTone(tk.status)}">${escapeHtml(tk.status || 'Open')}</span>
                  </div>
                  <div style="font-size:12.5px;color:var(--ink-muted);">${escapeHtml(tk.message)}</div>
                  ${tk.reply ? `<div style="margin-top:8px;padding:8px 10px;border-radius:7px;background:var(--surface);border-left:3px solid var(--accent);font-size:12.5px;"><strong>Desk Reply:</strong> ${escapeHtml(tk.reply)}</div>` : ''}
                </div>
              `).join('')}
            </div>
          ` : `<div style="padding:24px;text-align:center;color:var(--ink-muted);">No tickets created yet.</div>`}
        </div>
      </div>
    `;
  }

  // Module 11: Profile & Settings
  const p = portalState.profile || portalState.user || {};
  return `
    <div class="grid-2" style="align-items:start;">
      <div class="card" style="padding:24px;">
        <h2 style="font-size:18px;font-weight:700;margin-bottom:4px;">Profile &amp; Contact Settings</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">Used to pre-fill application forms and notifications.</p>
        <form id="portal-profile-form" style="display:flex;flex-direction:column;gap:14px;">
          <div class="form-group">
            <label class="form-label" for="pr-name">Full Name</label>
            <input id="pr-name" class="form-input" value="${escapeHtml(p.name || '')}" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="pr-email">Email Address</label>
            <input id="pr-email" type="email" class="form-input" value="${escapeHtml(p.email && !String(p.email).includes('not-provided') ? p.email : '')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="pr-address">Address</label>
            <input id="pr-address" class="form-input" value="${escapeHtml(p.address || '')}" placeholder="Lucknow address">
          </div>
          <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">Save Profile Changes</button>
        </form>
      </div>

      <div class="card" style="padding:24px;">
        <h2 style="font-size:18px;font-weight:700;margin-bottom:4px;">Security &amp; Language Preference</h2>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">Update account password and interface language.</p>
        <div style="margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:13.5px;font-weight:600;">Portal Language</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="pill-tab ${getLang() === 'en' ? 'active' : ''}" data-set-lang="en">English</button>
            <button type="button" class="pill-tab ${getLang() === 'hi' ? 'active' : ''}" data-set-lang="hi">हिन्दी</button>
          </div>
        </div>
        <form id="portal-password-form" style="display:flex;flex-direction:column;gap:12px;">
          <div class="form-group">
            <label class="form-label" for="pw-current">Current Password (if already set)</label>
            <input id="pw-current" type="password" class="form-input" placeholder="Leave blank if creating first password">
          </div>
          <div class="form-group">
            <label class="form-label" for="pw-next">New Password (min 8 chars) *</label>
            <input id="pw-next" type="password" minlength="8" class="form-input" required>
          </div>
          <button type="submit" class="btn btn-secondary btn-sm" style="align-self:flex-start;">Update Password</button>
        </form>
      </div>
    </div>
  `;
}

function bindTabHandlers() {
  document.querySelectorAll('[data-order-filter]').forEach((b) => {
    b.addEventListener('click', () => {
      portalState.orderStatusFilter = b.getAttribute('data-order-filter');
      renderPortal();
    });
  });

  document.getElementById('portal-order-search')?.addEventListener('input', (e) => {
    portalState.orderSearch = e.target.value;
    renderPortal();
  });

  document.querySelectorAll('[data-newapp-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      portalState.newAppCat = b.getAttribute('data-newapp-cat');
      renderPortal();
    });
  });

  document.getElementById('portal-newapp-search')?.addEventListener('input', (e) => {
    portalState.newAppSearch = e.target.value;
    renderPortal();
  });

  document.querySelectorAll('[data-copy-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-id') || '';
      try {
        await navigator.clipboard.writeText(id);
        showToast(`Order ID ${id} copied.`, 'success');
      } catch {
        showToast(id, 'brand');
      }
    });
  });

  document.querySelectorAll('[data-upload-for]').forEach((btn) => {
    btn.addEventListener('click', () => {
      portalState.uploadOrderId = btn.getAttribute('data-upload-for') || '';
      portalState.activeTab = 'documents';
      renderPortal();
    });
  });

  document.querySelectorAll('[data-track-order]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-track-order');
      portalState.activeTab = 'tracking';
      renderPortal();
      try {
        portalState.trackResult = await apiFetch(`/api/applications/track/${encodeURIComponent(id)}`);
        renderPortal();
      } catch (err) {
        showToast(err.message || 'Unable to load tracking status.', 'danger');
      }
    });
  });

  document.querySelectorAll('[data-retry-order]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const orderId = btn.getAttribute('data-retry-order');
      try {
        const res = await apiFetch('/api/payments/retry', { method: 'POST', body: { orderId, gateway: 'razorpay' } });
        if (res.redirectUrl || res.payment?.redirectUrl) {
          window.location.href = res.redirectUrl || res.payment.redirectUrl;
        } else {
          showToast(`Payment session refreshed for ${orderId}.`, 'success');
        }
      } catch (err) {
        showToast(err.message || 'Please pay at Milan Tower desk or retry when gateway keys are configured.', 'warning');
      }
    });
  });

  const trackForm = document.getElementById('portal-track-form');
  const trackSel = document.getElementById('portal-track-select');
  const trackIn = document.getElementById('portal-track-id');
  if (trackSel && trackIn) {
    trackSel.addEventListener('change', () => { if (trackSel.value) trackIn.value = trackSel.value; });
  }
  trackForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = (trackIn?.value || '').trim();
    if (!id) return;
    try {
      portalState.trackResult = await apiFetch(`/api/applications/track/${encodeURIComponent(id)}`);
      renderPortal();
    } catch (err) {
      showToast(err.message || 'Order not found.', 'danger');
    }
  });

  document.querySelectorAll('[data-sign-doc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-sign-doc');
      try {
        const res = await apiFetch(`/api/customer/documents/sign?docId=${encodeURIComponent(id)}`);
        if (res?.downloadUrl) window.open(res.downloadUrl, '_blank', 'noopener');
      } catch (err) {
        showToast(err.message || 'Unable to sign download link.', 'danger');
      }
    });
  });

  document.querySelectorAll('[data-hide-doc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-hide-doc');
      if (!window.confirm('Hide this KYC document from active view and log a deletion governance request?')) return;
      try {
        await apiFetch(`/api/customer/documents/${encodeURIComponent(id)}/hide-request`, {
          method: 'POST',
          body: { reason: 'Customer requested removal via Portal' },
        });
        showToast('Document hidden & deletion request logged.', 'success');
        await loadPortalData();
        renderPortal();
      } catch (err) {
        showToast(err.message || 'Request failed.', 'danger');
      }
    });
  });

  document.getElementById('portal-doc-upload-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const orderId = document.getElementById('p-order-id').value;
    const docType = document.getElementById('p-doc-type').value.trim();
    const fileInput = document.getElementById('p-doc-file');
    const file = fileInput?.files?.[0];
    if (!file || file.size > 3 * 1024 * 1024) {
      showToast('Please select a PDF/JPG/PNG file under 3 MB.', 'danger');
      return;
    }
    try {
      const fileData = await fileToBase64(file);
      await apiFetch('/api/orders/document-files', {
        method: 'POST',
        body: { orderId, docType, fileName: file.name, fileData },
      });
      showToast('Document uploaded!', 'success');
      await loadPortalData();
      renderPortal();
    } catch (err) {
      showToast(err.message || 'Upload failed.', 'danger');
    }
  });

  document.getElementById('portal-ticket-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const subject = document.getElementById('tk-subject').value.trim();
    const orderId = document.getElementById('tk-order').value || null;
    const message = document.getElementById('tk-message').value.trim();
    try {
      await apiFetch('/api/customer/tickets', { method: 'POST', body: { subject, orderId, message } });
      showToast('Support ticket submitted!', 'success');
      await loadPortalData();
      renderPortal();
    } catch (err) {
      showToast(err.message || 'Failed to submit ticket.', 'danger');
    }
  });

  document.getElementById('portal-profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('pr-name').value.trim();
    const email = document.getElementById('pr-email').value.trim();
    const address = document.getElementById('pr-address').value.trim();
    try {
      await apiFetch('/api/customer/profile', { method: 'PATCH', body: { name, email, address } });
      showToast('Profile updated!', 'success');
      await loadPortalData();
      renderPortal();
    } catch (err) {
      showToast(err.message || 'Update failed.', 'danger');
    }
  });

  document.getElementById('portal-password-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById('pw-current').value;
    const newPassword = document.getElementById('pw-next').value;
    try {
      if (currentPassword) {
        await apiFetch('/api/customer/change-password', { method: 'POST', body: { currentPassword, newPassword } });
      } else {
        await apiFetch('/api/customer/create-password', { method: 'POST', body: { password: newPassword } });
      }
      showToast('Password updated successfully!', 'success');
      e.target.reset();
    } catch (err) {
      showToast(err.message || 'Unable to update password.', 'danger');
    }
  });

  document.querySelectorAll('[data-set-lang]').forEach((b) => {
    b.addEventListener('click', () => {
      setLang(b.getAttribute('data-set-lang'));
      renderPortal();
    });
  });
}

async function loadPortalData() {
  const [ordersRes, docsRes, invRes, ticketsRes, notifRes, convRes, profileRes, svcList] = await Promise.all([
    apiFetch('/api/customer/orders').catch(() => ({ orders: [] })),
    apiFetch('/api/customer/documents').catch(() => ({ documents: [] })),
    apiFetch('/api/customer/invoices').catch(() => ({ invoices: [] })),
    apiFetch('/api/customer/tickets').catch(() => ({ tickets: [] })),
    apiFetch('/api/customer/notifications').catch(() => ({ notifications: [] })),
    apiFetch('/api/customer/conversations').catch(() => ({ conversations: [] })),
    apiFetch('/api/customer/profile').catch(() => ({ customer: null })),
    fetchLiveServices().catch(() => []),
  ]);

  portalState.orders = Array.isArray(ordersRes?.orders) ? ordersRes.orders : [];
  portalState.documents = Array.isArray(docsRes?.documents) ? docsRes.documents : [];
  portalState.invoices = Array.isArray(invRes?.invoices) ? invRes.invoices : [];
  portalState.tickets = Array.isArray(ticketsRes?.tickets) ? ticketsRes.tickets : [];
  portalState.notifications = Array.isArray(notifRes?.notifications) ? notifRes.notifications : [];
  portalState.conversations = Array.isArray(convRes?.conversations) ? convRes.conversations : [];
  portalState.profile = profileRes?.customer || portalState.user;
  portalState.services = svcList;
}

(async function initPortalPage() {
  await mountSiteShell('portal');
  const user = await fetchCurrentUser();

  const metaTab = document.querySelector('meta[name="opds-portal-tab"]')?.getAttribute('content');
  const urlTab = new URLSearchParams(window.location.search).get('tab');
  const hashTab = window.location.hash ? window.location.hash.slice(1) : '';
  const validIds = new Set(PORTAL_TABS.map((x) => x.id));
  portalState.activeTab = [hashTab, urlTab, metaTab].find((tId) => tId && validIds.has(tId)) || 'overview';

  if (!user) {
    renderAuthPrompt();
    return;
  }

  portalState.user = user;
  await loadPortalData();
  renderPortal();
})();
