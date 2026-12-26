// ─── Reusable Multi-Step Dynamic Workflow Engine ────────────────────────────
// Renders service-specific 4-step workflows:
//   Step 1: Service-specific fields & options (with conditional showIf logic)
//   Step 2: Service-specific document uploads (via DocumentManager)
//   Step 3: Contact & delivery/fulfillment details
//   Step 4: Full Application Preview, Declaration, Gateway & Confirm/Pay
//
// Includes automatic draft save/resume (localStorage), per-step validation,
// sticky live pricing summary, instructions banner, and FAQs accordion.

import { escapeHtml, iconSvg, showToast, whatsappLink } from '../website-core.js';
import { calculateServicePricing, formatInr, isFieldVisible } from './pricing-engine.js';

function draftStorageKey(slug) {
  return `opds_apply_draft_${String(slug || 'default').toLowerCase()}`;
}

export function clearWorkflowDraft(slug) {
  try { localStorage.removeItem(draftStorageKey(slug)); } catch { /* ignore */ }
}

function loadWorkflowDraft(slug) {
  try {
    const raw = localStorage.getItem(draftStorageKey(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveWorkflowDraft(slug, payload) {
  try {
    localStorage.setItem(draftStorageKey(slug), JSON.stringify({ ...payload, savedAt: Date.now() }));
  } catch { /* ignore quota errors */ }
}

export function buildWhatsAppOrderSummary({ service, pricing, customer, documentManager, formState = null }) {
  const files = documentManager ? documentManager.getSummaryNames() : [];
  const isCourier = formState?.delivery === 'courier' || (pricing.specPairs || []).some(([k, v]) => k === 'Fulfillment' && /courier/i.test(String(v)));
  const totalSuffix = isCourier ? ' (plus courier delivery as per PIN)' : '';
  const lines = [
    `Hello One Point Desk, I would like to proceed with *${service.name}*.`,
    '',
    '*Application Details:*',
    ...(pricing.specPairs || []).map(([k, v]) => `• ${k}: ${v}`),
    '',
    pricing.isFreeService
      ? '*Estimated Fee:* Free (₹0)'
      : pricing.isScopeReview
        ? `*Starting Estimate:* From ${formatInr(pricing.total)}${totalSuffix || ' (final quote after scope review)'}`
        : `*Estimated Total:* ${formatInr(pricing.total)}${totalSuffix}`,
  ];
  if (!pricing.hideGovtFee && pricing.officialFeeLabel) {
    lines.push(`*Official Govt Fee:* ${pricing.officialFeeLabel}`);
  }
  if (customer.name) lines.push(`*Name:* ${customer.name}`);
  if (customer.phone) lines.push(`*Mobile:* ${customer.phone}`);
  if (customer.email) lines.push(`*Email:* ${customer.email}`);
  if (customer.address) lines.push(`*Address:* ${customer.address}`);
  if (customer.notes) lines.push(`*Notes:* ${customer.notes}`);
  if (files.length) lines.push(`*Files Selected (will share here):* ${files.join(', ')}`);
  lines.push('', 'Please confirm next steps.');
  return lines.join('\n');
}

export function createWorkflowEngine({
  root,
  service,
  config,
  currentUser = null,
  isStaticHost = false,
  liveQuote = null,
  paymentMethods = [],
  documentManager,
  onSubmit,
  onStateChange,
}) {
  const draft = loadWorkflowDraft(service.slug);
  let hasRestoredDraft = Boolean(draft && (draft.formState || draft.customer));
  let currentStep = 0; // 0=Details, 1=Documents, 2=Contact, 3=Review

  const formState = {
    ...(config.defaults || {}),
    ...(draft?.formState || {}),
  };

  const customer = {
    name: currentUser?.name || draft?.customer?.name || '',
    phone: currentUser?.phone || draft?.customer?.phone || '',
    email: (currentUser?.email && !String(currentUser.email).includes('not-provided') ? currentUser.email : '') || draft?.customer?.email || '',
    address: currentUser?.address || draft?.customer?.address || '',
    notes: draft?.customer?.notes || '',
    gateway: draft?.customer?.gateway || 'razorpay',
    paymentMethod: draft?.customer?.paymentMethod || (paymentMethods[0]?.id || 'upi'),
    consent: false,
  };

  let latestQuote = liveQuote;
  let errorMessage = '';
  let isSubmitting = false;

  const stepLabels = Array.isArray(config.steps) && config.steps.length === 4
    ? config.steps
    : ['Service Details', 'Documents', 'Contact Details', 'Review & Confirm'];

  function persistDraft() {
    saveWorkflowDraft(service.slug, {
      formState,
      customer: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        notes: customer.notes,
        gateway: customer.gateway,
        paymentMethod: customer.paymentMethod,
      },
    });
    if (typeof onStateChange === 'function') onStateChange(formState, customer);
  }

  function getPricing() {
    return calculateServicePricing(service, config, formState, latestQuote);
  }

  function renderFieldControl(field) {
    const visible = isFieldVisible(field, formState);
    if (!visible) return '';
    const current = formState[field.key];
    const reqMark = field.required ? ' *' : '';

    if (field.type === 'pills' || field.type === 'radio') {
      return `
        <div class="ap-field" data-wf-field="${escapeHtml(field.key)}">
          <span class="ap-field-label">${escapeHtml(field.label)}${reqMark}</span>
          <div class="ap-pills" role="group" aria-label="${escapeHtml(field.label)}">
            ${(field.options || []).map((opt) => {
              const active = String(current) === String(opt.value);
              return `
                <button type="button" class="ap-pill ${active ? 'active' : ''}" data-wf-pick="${escapeHtml(field.key)}" data-wf-val="${escapeHtml(String(opt.value))}" aria-pressed="${active}">
                  <strong>${escapeHtml(opt.label)}</strong>
                  ${opt.sub ? `<span>${escapeHtml(opt.sub)}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (field.type === 'swatches') {
      return `
        <div class="ap-field" data-wf-field="${escapeHtml(field.key)}">
          <span class="ap-field-label">${escapeHtml(field.label)}${reqMark}</span>
          <div class="ap-swatches" role="group" aria-label="${escapeHtml(field.label)}">
            ${(field.options || []).map((opt) => {
              const active = String(current) === String(opt.value);
              return `
                <button type="button" class="ap-swatch-btn ${active ? 'active' : ''}" data-wf-pick="${escapeHtml(field.key)}" data-wf-val="${escapeHtml(String(opt.value))}" aria-pressed="${active}">
                  <span class="ap-swatch-chip" style="background:${escapeHtml(opt.swatch)};" aria-hidden="true"></span>
                  <span class="ap-swatch-copy">
                    <strong>${escapeHtml(opt.label)}</strong>
                    ${opt.sub ? `<small>${escapeHtml(opt.sub)}</small>` : ''}
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (field.type === 'select') {
      return `
        <div class="ap-field" data-wf-field="${escapeHtml(field.key)}">
          <label class="ap-field-label" for="wf-sel-${escapeHtml(field.key)}">${escapeHtml(field.label)}${reqMark}</label>
          <select id="wf-sel-${escapeHtml(field.key)}" class="form-select" data-wf-select="${escapeHtml(field.key)}">
            ${(field.options || []).map((opt) => {
              const val = typeof opt === 'object' ? opt.value : opt;
              const label = typeof opt === 'object' ? opt.label : opt;
              return `<option value="${escapeHtml(String(val))}" ${String(current) === String(val) ? 'selected' : ''}>${escapeHtml(String(label))}</option>`;
            }).join('')}
          </select>
        </div>
      `;
    }

    if (field.type === 'checkbox') {
      const checked = Boolean(current);
      return `
        <div class="ap-field" data-wf-field="${escapeHtml(field.key)}">
          <label class="ap-check-card ${checked ? 'active' : ''}" data-wf-check-lbl="${escapeHtml(field.key)}">
            <input type="checkbox" data-wf-check="${escapeHtml(field.key)}" ${checked ? 'checked' : ''}>
            <span>${escapeHtml(field.label)}</span>
          </label>
        </div>
      `;
    }

    if (field.type === 'qty') {
      const min = field.min || 1;
      const max = field.max || 100;
      const val = Math.max(min, Number(current) || min);
      const showBulk = field.bulkHint && field.bulkThreshold && val >= field.bulkThreshold;
      return `
        <div class="ap-field" data-wf-field="${escapeHtml(field.key)}">
          <span class="ap-field-label">${escapeHtml(field.label)}${reqMark}</span>
          <div class="ap-qty-row">
            <button type="button" class="ap-qty-btn" data-wf-qty="-1" data-wf-key="${escapeHtml(field.key)}" data-wf-min="${min}" data-wf-max="${max}" aria-label="Decrease quantity">−</button>
            <span class="ap-qty-val mono" data-wf-qty-val="${escapeHtml(field.key)}">${val}</span>
            <button type="button" class="ap-qty-btn" data-wf-qty="1" data-wf-key="${escapeHtml(field.key)}" data-wf-min="${min}" data-wf-max="${max}" aria-label="Increase quantity">+</button>
          </div>
          ${field.bulkHint ? `<div class="ap-bulk-note" data-wf-bulk="${escapeHtml(field.key)}" ${showBulk ? '' : 'hidden'}>${escapeHtml(field.bulkHint)}</div>` : ''}
        </div>
      `;
    }

    const inputType = field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text';
    return `
      <div class="ap-field" data-wf-field="${escapeHtml(field.key)}">
        <label class="ap-field-label" for="wf-in-${escapeHtml(field.key)}">${escapeHtml(field.label)}${reqMark}</label>
        <input id="wf-in-${escapeHtml(field.key)}" type="${inputType}" class="form-input" data-wf-input="${escapeHtml(field.key)}" placeholder="${escapeHtml(field.placeholder || '')}" value="${escapeHtml(String(current || ''))}">
      </div>
    `;
  }

  function renderStepBody(pricing) {
    if (currentStep === 0) {
      return `
        <div class="ap-section-block">
          <div class="ap-section-head">
            <h3>1. ${escapeHtml(stepLabels[0])}</h3>
            <span class="ap-section-sub">Est. ${escapeHtml(service.duration || 'Same day – 3 days')}</span>
          </div>
          ${Array.isArray(config.instructions) && config.instructions.length ? `
            <div class="ap-info-box">
              <strong>Before you begin:</strong>
              <ul>
                ${config.instructions.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          <div id="wf-fields-wrap" class="ap-fields-stack">
            ${(config.fields || []).map(renderFieldControl).join('')}
          </div>
        </div>
      `;
    }

    if (currentStep === 1) {
      return `
        <div class="ap-section-block">
          <div class="ap-section-head">
            <h3>2. ${escapeHtml(config.uploadHeading || stepLabels[1])}</h3>
            <span class="ap-section-sub">Max 5 MB per file</span>
          </div>
          ${config.uploadSub ? `<p class="ap-muted-p">${escapeHtml(config.uploadSub)}</p>` : ''}
          <div id="wf-doc-mount">${documentManager.renderHtml()}</div>
        </div>
      `;
    }

    if (currentStep === 2) {
      const needsDelivery = formState.delivery === 'delivery' || formState.delivery === 'courier';
      return `
        <div class="ap-section-block">
          <div class="ap-section-head">
            <h3>3. ${escapeHtml(config.contactHeading || stepLabels[2])}</h3>
            <span class="ap-section-sub">Used for tracking &amp; WhatsApp updates</span>
          </div>
          <div class="grid-2" style="gap:14px;">
            <div class="form-group">
              <label class="form-label" for="wf-c-name">${escapeHtml(config.nameLabel || 'Full Name *')}</label>
              <input id="wf-c-name" type="text" class="form-input" data-wf-cust="name" placeholder="e.g. Rajesh Verma" value="${escapeHtml(customer.name)}" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="wf-c-phone">Mobile / WhatsApp Number *</label>
              <input id="wf-c-phone" type="tel" class="form-input mono" data-wf-cust="phone" placeholder="9876543210" value="${escapeHtml(customer.phone)}" required pattern="[0-9]{10,13}">
            </div>
            <div class="form-group">
              <label class="form-label" for="wf-c-email">Email Address ${config.emailRequired ? '*' : '(Optional)'}</label>
              <input id="wf-c-email" type="email" class="form-input" data-wf-cust="email" placeholder="name@example.com" value="${escapeHtml(customer.email)}" ${config.emailRequired ? 'required' : ''}>
            </div>
            <div class="form-group">
              <label class="form-label" for="wf-c-address">${needsDelivery ? 'Delivery Address (with PIN Code) *' : 'Area / Address (Optional)'}</label>
              <input id="wf-c-address" type="text" class="form-input" data-wf-cust="address" placeholder="House no, landmark, city, PIN code" value="${escapeHtml(customer.address)}" ${needsDelivery ? 'required' : ''}>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="wf-c-notes">Special Instructions / Reference (Optional)</label>
            <textarea id="wf-c-notes" class="form-textarea" rows="2" data-wf-cust="notes" placeholder="Any specific note for our desk operator...">${escapeHtml(customer.notes)}</textarea>
          </div>
        </div>
      `;
    }

    // Step 3: Full Review & Confirm/Pay
    const files = documentManager ? documentManager.getSummaryNames() : [];
    const showGateway = !isStaticHost && !pricing.isScopeReview && !pricing.isFreeService;
    return `
      <div class="ap-section-block">
        <div class="ap-section-head">
          <h3>4. Review Application &amp; Confirm</h3>
          <span class="ap-section-sub">Check every detail before submitting</span>
        </div>

        <div class="ap-review-card">
          <div class="ap-review-head">
            <strong>Service Details</strong>
            <button type="button" class="ap-link-btn" data-wf-goto="0">Edit</button>
          </div>
          <div class="ap-review-grid">
            ${pricing.specPairs.length
              ? pricing.specPairs.map(([k, v]) => `<div class="ap-review-item"><span>${escapeHtml(k)}</span><strong>${escapeHtml(v)}</strong></div>`).join('')
              : `<div class="ap-review-item"><span>Service</span><strong>${escapeHtml(service.name)}</strong></div>`}
          </div>
        </div>

        <div class="ap-review-card">
          <div class="ap-review-head">
            <strong>Attached Documents (${files.length})</strong>
            <button type="button" class="ap-link-btn" data-wf-goto="1">Edit</button>
          </div>
          <div class="ap-review-text">
            ${files.length ? files.map((f) => `<span class="ap-spec-chip">${escapeHtml(f)}</span>`).join('') : '<span class="ap-section-sub">No files attached yet — you can upload later in Portal or share on WhatsApp.</span>'}
          </div>
        </div>

        <div class="ap-review-card">
          <div class="ap-review-head">
            <strong>Contact Details</strong>
            <button type="button" class="ap-link-btn" data-wf-goto="2">Edit</button>
          </div>
          <div class="ap-review-grid">
            <div class="ap-review-item"><span>Name</span><strong>${escapeHtml(customer.name || '—')}</strong></div>
            <div class="ap-review-item"><span>Mobile</span><strong class="mono">${escapeHtml(customer.phone || '—')}</strong></div>
            ${customer.email ? `<div class="ap-review-item"><span>Email</span><strong>${escapeHtml(customer.email)}</strong></div>` : ''}
            ${customer.address ? `<div class="ap-review-item"><span>Address</span><strong>${escapeHtml(customer.address)}</strong></div>` : ''}
            ${customer.notes ? `<div class="ap-review-item"><span>Notes</span><strong>${escapeHtml(customer.notes)}</strong></div>` : ''}
          </div>
        </div>

        ${showGateway ? `
          <div class="grid-2" style="gap:14px;">
            <div class="form-group">
              <label class="form-label" for="wf-c-gateway">Preferred Payment Gateway</label>
              <select id="wf-c-gateway" class="form-select" data-wf-cust="gateway">
                <option value="razorpay" ${customer.gateway === 'razorpay' ? 'selected' : ''}>Razorpay (UPI / Card / NetBanking)</option>
                <option value="phonepe" ${customer.gateway === 'phonepe' ? 'selected' : ''}>PhonePe Payment Gateway</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="wf-c-method">Payment Method</label>
              <select id="wf-c-method" class="form-select" data-wf-cust="paymentMethod">
                ${(paymentMethods.length ? paymentMethods : [{ id: 'upi', label: 'UPI / QR (PhonePe, GPay, Paytm)' }]).map((m) => `<option value="${escapeHtml(m.id)}" ${customer.paymentMethod === m.id ? 'selected' : ''}>${escapeHtml(m.label || m.name || m.id)}</option>`).join('')}
              </select>
            </div>
          </div>
        ` : ''}

        ${isStaticHost ? `
          <div class="ap-static-note">
            <strong>Direct WhatsApp Ordering:</strong> All selected details and pricing are ready. Clicking below generates your summary for instant confirmation with our Milan Tower desk.
          </div>
        ` : ''}

        <label class="ap-check-card ${customer.consent ? 'active' : ''}" data-wf-consent-lbl>
          <input type="checkbox" id="wf-consent" ${customer.consent ? 'checked' : ''}>
          <span>${escapeHtml(config.declaration || 'I confirm the details submitted are accurate.')} I accept the <a href="terms.html" style="color:var(--accent);font-weight:700;">Terms</a> &amp; <a href="refund-policy.html" style="color:var(--accent);font-weight:700;">Refund Policy</a>.</span>
        </label>
      </div>
    `;
  }

  function validateStep(stepIndex) {
    if (stepIndex === 0) {
      for (const field of config.fields || []) {
        if (!isFieldVisible(field, formState) || !field.required) continue;
        const val = String(formState[field.key] ?? '').trim();
        if (!val) {
          return `Please fill in "${field.label}" to continue.`;
        }
      }
      return '';
    }
    if (stepIndex === 1) {
      const check = documentManager.validateRequired();
      if (!check.valid) {
        return `Please upload required document(s): ${check.missing.join(', ')}`;
      }
      return '';
    }
    if (stepIndex === 2) {
      if (String(customer.name || '').trim().length < 2) return 'Please enter your full name (minimum 2 characters).';
      if (!/^[0-9]{10,13}$/.test(String(customer.phone || '').replace(/\s+/g, ''))) return 'Please enter a valid 10-digit mobile number.';
      if (config.emailRequired && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(customer.email || '').trim())) {
        return 'Please enter a valid email address.';
      }
      if (!config.emailRequired && customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(customer.email).trim())) {
        return 'Please enter a valid email address or leave it blank.';
      }
      if ((formState.delivery === 'delivery' || formState.delivery === 'courier') && String(customer.address || '').trim().length < 6) {
        return 'Please enter your delivery address with PIN code.';
      }
      return '';
    }
    if (stepIndex === 3) {
      if (!customer.consent) return 'Please confirm the declaration & accept Terms to submit.';
    }
    return '';
  }

  function renderSummaryInner(pricing) {
    return `
      <div class="ap-summary-eyebrow">${escapeHtml(config.summaryEyebrow || 'Order Summary')}</div>
      <div>
        <div class="ap-summary-title">${escapeHtml(service.name)}</div>
        <div class="ap-summary-sub">Est. Turnaround: ${escapeHtml(service.duration || 'Same day – 3 days')}</div>
      </div>

      ${pricing.specPairs.length ? `
        <div class="ap-spec-list">
          ${pricing.specPairs.map(([k, v]) => `<span class="ap-spec-chip"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>`).join('')}
        </div>
      ` : ''}

      <div class="ap-summary-divider">
        ${pricing.lines.map((l) => `
          <div class="fee-row">
            <span style="color:var(--ink-muted);">${escapeHtml(l.label)}</span>
            <span class="mono" style="font-weight:600;white-space:nowrap;">${escapeHtml(l.displayValue || formatInr(l.value))}</span>
          </div>
        `).join('')}
        <div class="fee-row ap-summary-total-row">
          <span>${pricing.isFreeService ? 'Payable Fee' : pricing.isScopeReview ? 'Starting Estimate' : 'Estimated Total'}</span>
          <span class="mono ap-summary-total">${pricing.isFreeService ? 'Free' : pricing.isScopeReview ? `From ${formatInr(pricing.total)}` : formatInr(pricing.total)}</span>
        </div>
      </div>

      <a id="wf-wa-quick" href="${whatsappLink(buildWhatsAppOrderSummary({ service, pricing, customer, documentManager, formState }))}" target="_blank" rel="noopener" class="btn btn-whatsapp" style="width:100%;">
        ${iconSvg('whatsapp', 15)} Need Help? WhatsApp Desk
      </a>

      ${config.disclaimer ? `<div class="compliance-note">${escapeHtml(config.disclaimer)}</div>` : ''}
    `;
  }

  function patchSummaryOnly() {
    const pricing = getPricing();
    const sumEl = document.getElementById('wf-summary-card');
    if (sumEl) sumEl.innerHTML = renderSummaryInner(pricing);
  }

  function primarySubmitLabel(pricing) {
    if (isSubmitting) return `${iconSvg('loader', 16, 'spin')} Submitting...`;
    if (isStaticHost || pricing.isFreeService) {
      return `${iconSvg('whatsapp', 16)} Send Request on WhatsApp ${pricing.isFreeService ? '(Free)' : `(${formatInr(pricing.total)})`}`;
    }
    if (pricing.isScopeReview) {
      return `Request Confirmed Quote (From ${formatInr(pricing.total)}) ${iconSvg('arrowRight', 16)}`;
    }
    return `Submit &amp; Proceed to Payment (${formatInr(pricing.total)}) ${iconSvg('arrowRight', 16)}`;
  }

  function render() {
    const pricing = getPricing();
    const detailsHref = config.detailsLinkHref || `service-detail.html?slug=${encodeURIComponent(service.slug)}`;
    const returnHere = encodeURIComponent(window.location.pathname + window.location.search);

    root.innerHTML = `
      <div class="apply-layout">
        <div class="ap-left-col">
          ${!currentUser && !isStaticHost ? `
            <div class="card ap-auth-bar">
              <div class="ap-auth-copy">
                <strong>Have a One Point account?</strong> Sign in to auto-fill details &amp; track in your Customer Portal.
              </div>
              <div style="display:flex;gap:8px;">
                <a href="login.html?returnUrl=${returnHere}" class="btn btn-secondary btn-sm">Sign In</a>
                <a href="signup.html?returnUrl=${returnHere}" class="btn btn-primary btn-sm">Create Account</a>
              </div>
            </div>
          ` : currentUser ? `
            <div class="card ap-auth-signed">
              <span>Signed in as ${escapeHtml(currentUser.name || currentUser.phone)} — linked to your Customer Portal.</span>
              <a href="${escapeHtml(detailsHref)}" class="btn btn-ghost btn-xs">Service Info</a>
            </div>
          ` : ''}

          ${hasRestoredDraft ? `
            <div class="ap-draft-bar">
              <span>Saved progress restored automatically on this device.</span>
              <button type="button" class="ap-link-btn" id="wf-clear-draft">Clear Draft</button>
            </div>
          ` : ''}

          <div class="card ap-form-card">
            <div class="ap-form-head">
              <span class="badge badge-brand">${escapeHtml(service.subCategory || service.category)}</span>
              <a href="${escapeHtml(detailsHref)}" class="ap-details-link">${escapeHtml(config.detailsLinkLabel || 'View service details')} &rarr;</a>
            </div>
            <h2 class="ap-service-heading">${escapeHtml(service.name)}</h2>

            <nav class="ap-steps ap-step-nav" aria-label="Application steps">
              ${stepLabels.map((lbl, idx) => {
                const stateCls = idx === currentStep ? 'is-active' : idx < currentStep ? 'is-done' : '';
                return `
                  <button type="button" class="ap-step ${stateCls}" data-wf-step-tab="${idx}" aria-current="${idx === currentStep ? 'step' : 'false'}">
                    <span class="ap-step-dot">${idx < currentStep ? iconSvg('check', 12) : idx + 1}</span>
                    <span>${escapeHtml(lbl)}</span>
                  </button>
                `;
              }).join('')}
            </nav>

            <div id="wf-step-body">${renderStepBody(pricing)}</div>

            ${errorMessage ? `<div class="ap-error-box" role="alert">${escapeHtml(errorMessage)}</div>` : ''}

            <div class="ap-nav-actions">
              ${currentStep > 0
                ? `<button type="button" class="btn btn-secondary" id="wf-prev-btn">${iconSvg('arrowLeft', 15)} Back</button>`
                : '<span></span>'}
              ${currentStep < 3
                ? `<button type="button" class="btn btn-primary btn-lg" id="wf-next-btn">Continue to ${escapeHtml(stepLabels[currentStep + 1])} ${iconSvg('arrowRight', 15)}</button>`
                : `<button type="button" class="btn btn-primary btn-lg" id="wf-submit-btn" ${isSubmitting ? 'disabled' : ''}>${primarySubmitLabel(pricing)}</button>`}
            </div>
          </div>

          ${Array.isArray(config.faqs) && config.faqs.length ? `
            <section class="card ap-faq-card">
              <h3>Frequently Asked Questions</h3>
              <div class="ap-faq-list">
                ${config.faqs.map((faq) => `
                  <details class="ap-faq-item">
                    <summary>${escapeHtml(faq.q)}</summary>
                    <p>${escapeHtml(faq.a)}</p>
                  </details>
                `).join('')}
              </div>
            </section>
          ` : ''}
        </div>

        <aside class="card sticky-card ap-summary-card" id="wf-summary-card">
          ${renderSummaryInner(pricing)}
        </aside>
      </div>
    `;

    bindEvents();
  }

  function rerenderFieldsPreserveFocus(changedKey) {
    const wrap = document.getElementById('wf-fields-wrap');
    if (wrap) {
      wrap.innerHTML = (config.fields || []).map(renderFieldControl).join('');
      bindFieldHandlers(wrap);
    }
    patchSummaryOnly();
    if (changedKey && wrap) {
      const target = wrap.querySelector(`[data-wf-pick="${changedKey}"].active`);
      if (target) target.focus?.();
    }
  }

  function bindFieldHandlers(scope) {
    scope.querySelectorAll('[data-wf-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-wf-pick');
        const val = btn.getAttribute('data-wf-val');
        const hadShowIf = (config.fields || []).some((f) => typeof f.showIf === 'function');
        formState[key] = val;
        errorMessage = '';
        persistDraft();
        if (hadShowIf) {
          rerenderFieldsPreserveFocus(key);
        } else {
          scope.querySelectorAll(`[data-wf-pick="${key}"]`).forEach((b) => {
            const active = b.getAttribute('data-wf-val') === val;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          patchSummaryOnly();
        }
      });
    });

    scope.querySelectorAll('[data-wf-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const key = sel.getAttribute('data-wf-select');
        formState[key] = sel.value;
        errorMessage = '';
        persistDraft();
        const hadShowIf = (config.fields || []).some((f) => typeof f.showIf === 'function');
        if (hadShowIf) rerenderFieldsPreserveFocus();
        else patchSummaryOnly();
      });
    });

    scope.querySelectorAll('[data-wf-input]').forEach((input) => {
      input.addEventListener('input', () => {
        const key = input.getAttribute('data-wf-input');
        formState[key] = input.value;
        errorMessage = '';
        persistDraft();
        patchSummaryOnly();
      });
    });

    scope.querySelectorAll('[data-wf-check]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.getAttribute('data-wf-check');
        formState[key] = chk.checked;
        const lbl = scope.querySelector(`[data-wf-check-lbl="${key}"]`);
        if (lbl) lbl.classList.toggle('active', chk.checked);
        persistDraft();
        patchSummaryOnly();
      });
    });

    scope.querySelectorAll('[data-wf-qty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-wf-key');
        const delta = Number(btn.getAttribute('data-wf-qty') || 0);
        const min = Number(btn.getAttribute('data-wf-min') || 1);
        const max = Number(btn.getAttribute('data-wf-max') || 100);
        const next = Math.max(min, Math.min(max, (Number(formState[key]) || min) + delta));
        formState[key] = next;
        const valEl = scope.querySelector(`[data-wf-qty-val="${key}"]`);
        if (valEl) valEl.textContent = String(next);
        const fieldDef = (config.fields || []).find((f) => f.key === key);
        const bulkEl = scope.querySelector(`[data-wf-bulk="${key}"]`);
        if (bulkEl && fieldDef?.bulkThreshold) {
          bulkEl.hidden = next < fieldDef.bulkThreshold;
        }
        persistDraft();
        patchSummaryOnly();
      });
    });
  }

  function bindEvents() {
    document.getElementById('wf-clear-draft')?.addEventListener('click', () => {
      clearWorkflowDraft(service.slug);
      hasRestoredDraft = false;
      Object.keys(formState).forEach((k) => delete formState[k]);
      Object.assign(formState, config.defaults || {});
      currentStep = 0;
      errorMessage = '';
      showToast('Saved draft cleared.', 'info');
      render();
    });

    root.querySelectorAll('[data-wf-step-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.getAttribute('data-wf-step-tab'));
        if (target < currentStep) {
          currentStep = target;
          errorMessage = '';
          render();
          return;
        }
        // Validate every step before jumping forward
        for (let s = currentStep; s < target; s += 1) {
          const err = validateStep(s);
          if (err) {
            currentStep = s;
            errorMessage = err;
            render();
            return;
          }
        }
        currentStep = target;
        errorMessage = '';
        render();
      });
    });

    root.querySelectorAll('[data-wf-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentStep = Number(btn.getAttribute('data-wf-goto') || 0);
        errorMessage = '';
        render();
      });
    });

    const fieldsWrap = document.getElementById('wf-fields-wrap');
    if (fieldsWrap) bindFieldHandlers(fieldsWrap);

    const docMount = document.getElementById('wf-doc-mount');
    if (docMount && documentManager) documentManager.bind(docMount);

    root.querySelectorAll('[data-wf-cust]').forEach((el) => {
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        const key = el.getAttribute('data-wf-cust');
        customer[key] = el.value;
        errorMessage = '';
        persistDraft();
        patchSummaryOnly();
      });
    });

    const consentEl = document.getElementById('wf-consent');
    if (consentEl) {
      consentEl.addEventListener('change', () => {
        customer.consent = consentEl.checked;
        const lbl = root.querySelector('[data-wf-consent-lbl]');
        if (lbl) lbl.classList.toggle('active', consentEl.checked);
        errorMessage = '';
      });
    }

    document.getElementById('wf-prev-btn')?.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep -= 1;
        errorMessage = '';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.getElementById('wf-next-btn')?.addEventListener('click', () => {
      const err = validateStep(currentStep);
      if (err) {
        errorMessage = err;
        render();
        return;
      }
      currentStep += 1;
      errorMessage = '';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('wf-submit-btn')?.addEventListener('click', async () => {
      const err = validateStep(3);
      if (err) {
        errorMessage = err;
        render();
        return;
      }
      isSubmitting = true;
      errorMessage = '';
      render();
      try {
        await onSubmit({
          formState: { ...formState },
          customer: { ...customer },
          pricing: getPricing(),
          clearDraft: () => clearWorkflowDraft(service.slug),
        });
      } catch (submitErr) {
        errorMessage = submitErr?.message || 'Could not submit request. Please try again.';
        isSubmitting = false;
        render();
      }
    });
  }

  return {
    render,
    setLiveQuote(q) {
      latestQuote = q;
      patchSummaryOnly();
    },
    getState() {
      return { formState: { ...formState }, customer: { ...customer }, pricing: getPricing() };
    },
  };
}
