import {
  IS_STATIC_HOST,
  OPDS_SITE,
  apiFetch,
  applyUrl,
  escapeHtml,
  fetchCurrentUser,
  fetchLiveServices,
  fetchServiceDetail,
  formatMoney,
  getDisplayPrice,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
  showToast,
  whatsappLink,
} from './website-core.js';
import { resolveServiceConfig } from './engine/service-registry.js';
import { createDocumentManager } from './engine/document-manager.js';
import { createWorkflowEngine, buildWhatsAppOrderSummary } from './engine/workflow-engine.js';
import { formatInr } from './engine/pricing-engine.js';

let activeService = null;
let selectedVariant = null;
let activeConfig = null;
let liveQuote = null;
let paymentMethods = [
  { id: 'upi', label: 'UPI / QR (PhonePe, GPay, Paytm)' },
  { id: 'card', label: 'Debit / Credit Card' },
  { id: 'netbanking', label: 'NetBanking' },
];
let currentUser = null;
let documentManager = null;
let workflowEngine = null;
let createdBooking = null;
let uploadedDocs = [];
const checkoutIdempotencyKey = `web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

function applyHeroForConfig(service, config) {
  const crumb = document.getElementById('apply-breadcrumb');
  const eyebrow = document.getElementById('apply-hero-eyebrow');
  const title = document.getElementById('apply-hero-title');
  const sub = document.getElementById('apply-hero-sub');

  if (crumb) {
    const parent = config.breadcrumbParent || { label: 'Services', href: 'services.html' };
    crumb.innerHTML = `<a href="index.html">Home</a><span>/</span><a href="${escapeHtml(parent.href)}">${escapeHtml(parent.label)}</a><span>/</span><span>${escapeHtml(service.name)}</span>`;
  }
  if (eyebrow) {
    eyebrow.textContent = config.heroEyebrow || service.category;
    eyebrow.hidden = false;
  }
  if (title) {
    title.textContent = config.heroTitle || service.name;
  }
  if (sub) {
    sub.textContent = config.heroSub || '';
    sub.hidden = !config.heroSub;
  }
  document.title = `${config.heroTitle || service.name} | One Point Digital Services`;
}

async function refreshQuote() {
  const item = selectedVariant || activeService;
  if (!item || IS_STATIC_HOST) return null;
  const model = item.pricingModel || item.pricing?.model || 'all_inclusive';
  if (model === 'starting_from' || Number(item.price || 0) === 0) {
    liveQuote = null;
    return null;
  }
  try {
    liveQuote = await apiFetch('/api/checkout-quote', {
      method: 'POST',
      body: {
        orderType: 'service',
        items: [{ slug: item.slug, type: 'service', quantity: 1 }],
      },
    });
  } catch {
    liveQuote = null;
  }
  return liveQuote;
}

function renderMissingService(services) {
  const root = document.getElementById('apply-root');
  if (!root) return;
  const picks = services.filter((s) => s.popular || s.featured).concat(services).slice(0, 6);
  root.innerHTML = `
    <div class="card" style="padding:36px 26px;max-width:780px;margin:0 auto;text-align:center;">
      <span class="badge badge-gold">Step 01 · Choose Service</span>
      <h2 style="font-size:26px;font-weight:800;margin:12px 0 8px;">Select a Service to Start</h2>
      <p style="font-size:14px;color:var(--ink-muted);margin-bottom:22px;">Pick one of our popular services below or browse the complete catalog.</p>
      <div class="grid-2" style="text-align:left;margin-bottom:22px;">
        ${picks.map((s) => `
          <a href="${applyUrl(s.slug)}" class="card card-interactive" style="padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="font-weight:600;font-size:14px;">${escapeHtml(s.name)}</div>
              <div style="font-size:12px;color:var(--ink-muted);">${escapeHtml(s.category)} · ${escapeHtml(s.duration || '1–3 days')}</div>
            </div>
            <span class="badge badge-brand mono">${escapeHtml(getDisplayPrice(s))}</span>
          </a>
        `).join('')}
      </div>
      <a href="services.html" class="btn btn-primary">Explore Full Service Catalog ${iconSvg('arrowRight', 15)}</a>
    </div>
  `;
}

function renderStaticOrScopeConfirmation({ service, config, pricing, customer, ticketId = '' }) {
  const root = document.getElementById('apply-root');
  if (!root) return;
  const waHref = whatsappLink(buildWhatsAppOrderSummary({ service, pricing, customer, documentManager }));
  const badgeText = pricing.isFreeService
    ? 'Assistance Request Ready'
    : pricing.isScopeReview
      ? 'Quote Review Requested'
      : 'Order Summary Ready';
  const parentHref = config?.breadcrumbParent?.href || 'services.html';
  const parentLabel = config?.breadcrumbParent?.label || 'Services';

  root.innerHTML = `
    <div class="card" style="padding:32px;max-width:720px;margin:0 auto;border-left:4px solid var(--emerald);display:flex;flex-direction:column;gap:16px;">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <span class="badge badge-success">${escapeHtml(badgeText)}</span>
        <span class="badge badge-brand">${escapeHtml(service.name)}</span>
        ${ticketId ? `<span class="badge badge-gold mono">${escapeHtml(ticketId)}</span>` : ''}
      </div>
      <div>
        <h2 style="font-size:24px;font-weight:800;margin-bottom:6px;">Thank you, ${escapeHtml(customer.name || 'Citizen')}!</h2>
        <p style="font-size:14px;color:var(--ink-muted);line-height:1.6;margin:0;">
          Your customized <strong>${escapeHtml(service.name)}</strong> request is ready. Tap below to send your complete summary to our Milan Tower desk on WhatsApp along with any remaining documents.
        </p>
      </div>
      ${pricing.specPairs.length ? `
        <div class="ap-spec-list">
          ${pricing.specPairs.map(([k, v]) => `<span class="ap-spec-chip"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>`).join('')}
        </div>
      ` : ''}
      <div style="padding:12px 14px;border-radius:var(--radius-sm);background:var(--surface-subtle);border:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <span style="font-size:13.5px;font-weight:600;color:var(--ink-2);">${pricing.isFreeService ? 'Estimated Fee' : pricing.isScopeReview ? 'Starting Estimate' : 'Estimated Total'}</span>
        <strong class="mono ap-summary-total">${pricing.isFreeService ? 'Free (₹0)' : pricing.isScopeReview ? `From ${formatInr(pricing.total)}` : formatInr(pricing.total)}</strong>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="${waHref}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg">${iconSvg('whatsapp', 16)} Send Request on WhatsApp</a>
        <a href="${escapeHtml(parentHref)}" class="btn btn-secondary">Back to ${escapeHtml(parentLabel)}</a>
        <a href="services.html" class="btn btn-ghost">Browse All Services</a>
      </div>
    </div>
  `;
  showToast('Request summary ready — send on WhatsApp!', 'success');
}

function buildStructuredNotes(pricing, customer, config) {
  const parts = [`[${config.workflow || activeService.category}]`];
  if (pricing.specPairs.length) {
    parts.push(pricing.specPairs.map(([k, v]) => `${k}: ${v}`).join(' | '));
  }
  parts.push(`Estimate: ${pricing.isFreeService ? 'Free' : formatInr(pricing.total)}`);
  if (customer.notes) parts.push(`Customer Notes: ${customer.notes}`);
  return parts.join('\n');
}

async function handleWorkflowSubmit({ formState, customer, pricing, clearDraft }) {
  const targetItem = selectedVariant || activeService;
  const isStaticOrNoPay = IS_STATIC_HOST || pricing.isScopeReview || pricing.isFreeService;

  if (isStaticOrNoPay) {
    let ticketId = '';
    if (!IS_STATIC_HOST && currentUser && pricing.isScopeReview) {
      try {
        const waText = buildWhatsAppOrderSummary({ service: targetItem, pricing, customer, documentManager });
        const res = await apiFetch('/api/customer/tickets', {
          method: 'POST',
          body: { subject: `Quote Request: ${targetItem.name}`, message: waText },
        });
        ticketId = res.ticketId || '';
      } catch {
        // gracefully fall back to WhatsApp confirmation
      }
    }
    clearDraft();
    renderStaticOrScopeConfirmation({ service: targetItem, config: activeConfig, pricing, customer, ticketId });
    return;
  }

  const structuredNotes = buildStructuredNotes(pricing, customer, activeConfig);
  const payload = {
    customer: {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email.trim(),
      address: customer.address.trim(),
    },
    applicantMode: 'self',
    paymentMethod: customer.paymentMethod || 'upi',
    notes: structuredNotes,
    applicationData: {
      workflow: activeConfig.workflow,
      serviceSlug: targetItem.slug,
      fields: formState,
      specs: pricing.specPairs,
      estimateTotal: pricing.total,
    },
    gateway: customer.gateway || 'razorpay',
    items: [{ slug: targetItem.slug, type: 'service', quantity: Number(pricing.quantity || 1) }],
    idempotencyKey: checkoutIdempotencyKey,
  };

  const result = await apiFetch('/api/service-bookings', { method: 'POST', body: payload });
  if (result?.session?.token) {
    localStorage.setItem('opds_customer_session', result.session.token);
  }

  createdBooking = result;
  const orderId = result?.order?.orderId;

  if (orderId && documentManager && documentManager.getStagedEntries().length) {
    uploadedDocs = await documentManager.uploadAll(orderId, apiFetch);
  }

  clearDraft();
  showToast(`Application submitted! Tracking ID: ${orderId}`, 'success');
  renderConfirmationView();
}

function renderConfirmationView() {
  const root = document.getElementById('apply-root');
  if (!root || !createdBooking) return;

  const order = createdBooking.order || {};
  const payment = createdBooking.payment || {};
  const docNames = documentManager?.slots?.length
    ? documentManager.slots.map((s) => s.label)
    : ['Supporting Document'];

  const isPaid = String(payment.status || '').toLowerCase() === 'captured' || String(order.paymentStatus || '').toLowerCase() === 'paid';
  const hasRazorpay = Boolean(window.Razorpay && payment.keyId && payment.gatewayOrderId && !isPaid);
  const phonePeUrl = payment.redirectUrl || payment.checkoutUrl || '';

  root.innerHTML = `
    <div class="apply-layout">
      <div style="display:flex;flex-direction:column;gap:18px;">
        <div class="card" style="padding:26px;border-left:4px solid var(--emerald);">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="badge badge-success">Application Created</span>
            <span class="badge badge-brand mono">${escapeHtml(order.orderId || 'OPDS')}</span>
            <span class="badge ${isPaid ? 'badge-success' : 'badge-warning'}">Payment: ${escapeHtml(isPaid ? 'Paid' : (payment.status || 'Pending'))}</span>
          </div>
          <h2 style="font-size:24px;font-weight:800;margin-bottom:6px;">Your Request is Logged in One Point Service OS</h2>
          <p style="font-size:14px;color:var(--ink-muted);margin-bottom:18px;">
            Desk operators can see your customized request immediately. Complete online payment (if pending) and upload any remaining documents.
          </p>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${hasRazorpay ? `
              <button type="button" id="pay-now-btn" class="btn btn-primary">
                ${iconSvg('creditCard', 15)} Pay ${formatMoney(order.total)} with Razorpay
              </button>
            ` : phonePeUrl && !isPaid ? `
              <a href="${escapeHtml(phonePeUrl)}" class="btn btn-primary">${iconSvg('creditCard', 15)} Complete PhonePe Payment</a>
            ` : (!isPaid ? `
              <button type="button" id="retry-pay-btn" class="btn btn-secondary">${iconSvg('creditCard', 15)} Retry Payment Gateway</button>
            ` : '')}
            <a href="track-application.html?id=${encodeURIComponent(order.orderId || '')}" class="btn btn-secondary">
              Track Live Status ${iconSvg('arrowRight', 14)}
            </a>
            <a href="customer-account-overview.html" class="btn btn-ghost">Open Customer Portal</a>
          </div>
        </div>

        <div class="card" style="padding:24px;">
          <h3 style="font-size:17px;font-weight:700;margin-bottom:4px;">Upload Additional Documents</h3>
          <p style="font-size:13px;color:var(--ink-muted);margin-bottom:16px;">PDF, JPG, PNG up to 3 MB per file.</p>

          <form id="doc-upload-form" style="display:flex;flex-direction:column;gap:14px;">
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="doc-type-select">Document Name *</label>
                <select id="doc-type-select" class="form-select" required>
                  ${docNames.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
                  <option value="Other Supporting Document">Other Supporting Document</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="doc-file-input">File (PDF / JPG / PNG) *</label>
                <input id="doc-file-input" type="file" class="form-input" accept=".pdf,.jpg,.jpeg,.png" style="padding:7px 10px;" required>
              </div>
            </div>
            <div id="doc-upload-msg" style="font-size:13px;"></div>
            <div><button type="submit" id="doc-upload-btn" class="btn btn-primary btn-sm">${iconSvg('upload', 14)} Upload Document</button></div>
          </form>

          <div id="uploaded-docs-list" style="margin-top:18px;">
            ${uploadedDocs.length ? `
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--ink-muted);margin-bottom:8px;">Uploaded (${uploadedDocs.length})</div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${uploadedDocs.map((d) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;background:var(--surface-subtle);border:1px solid var(--border);border-radius:8px;font-size:13px;">
                    <span><strong>${escapeHtml(d.doc_type || d.docType || 'Doc')}</strong> · ${escapeHtml(d.file_name || d.fileName || '')}</span>
                    <span class="badge badge-success">Uploaded</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <aside class="card sticky-card" style="padding:22px;display:flex;flex-direction:column;gap:12px;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--accent);">Confirmation Summary</div>
        <div class="fee-row"><span style="color:var(--ink-muted);">Tracking ID</span><strong class="mono">${escapeHtml(order.orderId)}</strong></div>
        <div class="fee-row"><span style="color:var(--ink-muted);">Service</span><strong>${escapeHtml((selectedVariant || activeService)?.name)}</strong></div>
        <div class="fee-row"><span style="color:var(--ink-muted);">Payable</span><strong class="mono">${formatMoney(order.total)}</strong></div>
        <a href="${whatsappLink(`Hello One Point Desk, I submitted Order #${order.orderId} for ${(selectedVariant || activeService)?.name}.`)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm" style="width:100%;">
          ${iconSvg('whatsapp', 14)} WhatsApp Desk Support
        </a>
      </aside>
    </div>
  `;

  document.getElementById('pay-now-btn')?.addEventListener('click', () => launchRazorpay(order, payment));
  document.getElementById('retry-pay-btn')?.addEventListener('click', async () => {
    try {
      const retryRes = await apiFetch('/api/payments/retry', {
        method: 'POST',
        body: { orderId: order.orderId, gateway: payment.gateway || 'razorpay' },
      });
      createdBooking.payment = retryRes.payment || retryRes;
      if (createdBooking.payment?.gatewayOrderId && window.Razorpay) {
        launchRazorpay(order, createdBooking.payment);
      } else if (createdBooking.payment?.redirectUrl) {
        window.location.href = createdBooking.payment.redirectUrl;
      } else {
        showToast('Gateway session refreshed.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Online payment gateway requires live credentials; you can pay at the desk.', 'warning');
    }
  });

  document.getElementById('doc-upload-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectEl = document.getElementById('doc-type-select');
    const fileEl = document.getElementById('doc-file-input');
    const msgEl = document.getElementById('doc-upload-msg');
    const btn = document.getElementById('doc-upload-btn');
    const file = fileEl?.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      if (msgEl) msgEl.innerHTML = `<span style="color:var(--danger);font-weight:600;">Max file size is 3 MB.</span>`;
      return;
    }
    btn.disabled = true;
    btn.innerHTML = `${iconSvg('loader', 14, 'spin')} Uploading...`;
    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const str = String(reader.result || '');
          const idx = str.indexOf(',');
          resolve(idx >= 0 ? str.slice(idx + 1) : str);
        };
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
      const res = await apiFetch('/api/orders/document-files', {
        method: 'POST',
        body: { orderId: order.orderId, docType: selectEl.value, fileName: file.name, fileData: base64 },
      });
      uploadedDocs = Array.isArray(res.documents) ? res.documents : [...uploadedDocs, { doc_type: selectEl.value, file_name: file.name }];
      if (fileEl) fileEl.value = '';
      showToast('Document uploaded!', 'success');
      renderConfirmationView();
    } catch (err) {
      if (msgEl) msgEl.innerHTML = `<span style="color:var(--danger);font-weight:600;">${escapeHtml(err.message || 'Upload failed')}</span>`;
    } finally {
      btn.disabled = false;
    }
  });
}

function launchRazorpay(order, payment) {
  if (!window.Razorpay || !payment.keyId || !payment.gatewayOrderId) {
    showToast('Razorpay keys not configured locally — please pay via Lucknow desk or UPI.', 'warning');
    return;
  }
  const rzp = new window.Razorpay({
    key: payment.keyId,
    amount: payment.amountPaise || Number(order.total || 0) * 100,
    currency: 'INR',
    name: OPDS_SITE.brandName,
    description: activeService?.name || order.orderId,
    order_id: payment.gatewayOrderId,
    handler: async (response) => {
      try {
        await apiFetch('/api/payments/verify', {
          method: 'POST',
          body: {
            gateway: 'razorpay',
            orderId: order.orderId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          },
        });
        createdBooking.payment = { ...payment, status: 'captured' };
        showToast('Payment verified via server!', 'success');
        renderConfirmationView();
      } catch (err) {
        showToast(err.message || 'Payment verification failed.', 'danger');
      }
    },
  });
  rzp.open();
}

(async function initApplyPage() {
  await mountSiteShell('services');
  currentUser = await fetchCurrentUser();
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || params.get('service') || '';
  const varSlug = params.get('variant') || '';

  const [services, methodsData] = await Promise.all([
    fetchLiveServices().catch(() => []),
    IS_STATIC_HOST ? Promise.resolve(null) : apiFetch('/api/payment-methods').catch(() => null),
  ]);

  if (Array.isArray(methodsData?.methods) && methodsData.methods.length) {
    paymentMethods = methodsData.methods;
  }

  if (slug) {
    try {
      const detail = await fetchServiceDetail(slug);
      activeService = detail?.service || null;
    } catch {
      activeService = services.find((s) => s.slug === slug) || null;
    }
  }

  if (!activeService) {
    renderMissingService(services);
    return;
  }

  if (varSlug && Array.isArray(activeService.variants)) {
    selectedVariant = activeService.variants.find((v) => v.slug === varSlug) || null;
  }

  if (currentUser) {
    try {
      const pRes = await apiFetch('/api/customer/profile');
      if (pRes?.customer) currentUser = { ...currentUser, ...pRes.customer };
    } catch { /* ignore */ }
  }

  const targetService = selectedVariant || activeService;
  activeConfig = resolveServiceConfig(targetService, params);
  applyHeroForConfig(targetService, activeConfig);

  await refreshQuote();

  documentManager = createDocumentManager({
    slots: activeConfig.uploadSlots || [],
    accept: activeConfig.uploadAccept || '.pdf,image/*',
    maxMb: 5,
    onChange: () => workflowEngine?.setLiveQuote(liveQuote),
  });

  const root = document.getElementById('apply-root');
  if (!root) return;

  workflowEngine = createWorkflowEngine({
    root,
    service: targetService,
    config: activeConfig,
    currentUser,
    isStaticHost: IS_STATIC_HOST,
    liveQuote,
    paymentMethods,
    documentManager,
    onSubmit: handleWorkflowSubmit,
  });

  workflowEngine.render();
})();
