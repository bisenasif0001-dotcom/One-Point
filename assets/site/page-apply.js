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
import { resolveServiceBlueprint } from './service-intake-blueprints.js';

let activeService = null;
let activeBlueprint = null;
let blueprintState = {};
let selectedVariant = null;
let liveQuote = null;
let paymentMethods = [
  { id: 'upi', label: 'UPI / QR (PhonePe, GPay, Paytm)' },
  { id: 'card', label: 'Debit / Credit Card' },
  { id: 'netbanking', label: 'NetBanking' },
];
let currentUser = null;
let stagedFiles = new Map(); // docName -> { fileName, base64, previewUrl, isImage, sizeText }
let createdBooking = null;
let uploadedDocs = [];
const checkoutIdempotencyKey = `web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function buildBlueprintWhatsAppMessage(calc, customer = {}) {
  const lines = [
    `Hello One Point Studio, I would like to place an order for *${activeService.name}*.`,
    '',
    '*Order Specifications:*',
    ...(calc.specPairs || []).map(([k, v]) => `• ${k}: ${v}`),
    '',
    `*Estimated Total:* ${formatMoney(calc.total)}`,
  ];
  if (customer.name) lines.push(`*Name:* ${customer.name}`);
  if (customer.phone) lines.push(`*Mobile:* ${customer.phone}`);
  if (customer.email) lines.push(`*Email:* ${customer.email}`);
  if (customer.address) lines.push(`*Delivery Address:* ${customer.address}`);
  if (customer.notes) lines.push(`*Notes:* ${customer.notes}`);
  if (stagedFiles.size) {
    lines.push(`*Files Selected (will share here):* ${Array.from(stagedFiles.values()).map((f) => f.fileName).join(', ')}`);
  }
  lines.push('', 'Please confirm final timing & payment link.');
  return lines.join('\n');
}

function buildBlueprintStructuredNotes(calc, userNotes = '') {
  const specBlock = (calc.specPairs || []).map(([k, v]) => `${k}: ${v}`).join(' | ');
  const estLine = `Studio Estimate: ${formatMoney(calc.total)}`;
  const parts = [`[Studio Order] ${specBlock}`, estLine];
  if (userNotes) parts.push(`Customer Notes: ${userNotes}`);
  return parts.join('\n');
}

function applyHeroForBlueprint() {
  if (!activeBlueprint || !activeService) return;
  const crumb = document.getElementById('apply-breadcrumb');
  const eyebrow = document.getElementById('apply-hero-eyebrow');
  const title = document.getElementById('apply-hero-title');
  const sub = document.getElementById('apply-hero-sub');

  if (crumb) {
    const parent = activeBlueprint.breadcrumbParent || { label: 'Services', href: 'services.html' };
    crumb.innerHTML = `<a href="index.html">Home</a><span>/</span><a href="${escapeHtml(parent.href)}">${escapeHtml(parent.label)}</a><span>/</span><span>${escapeHtml(activeService.name)}</span>`;
  }
  if (eyebrow) {
    eyebrow.textContent = activeBlueprint.heroEyebrow || activeService.category;
    eyebrow.hidden = false;
  }
  if (title) {
    title.textContent = activeBlueprint.heroTitle || activeService.name;
  }
  if (sub) {
    sub.textContent = activeBlueprint.heroSub || '';
    sub.hidden = !activeBlueprint.heroSub;
  }
  document.title = `${activeBlueprint.heroTitle || activeService.name} | One Point Print Studio`;
}

function renderBlueprintField(field) {
  const current = blueprintState[field.key];
  if (field.type === 'pills') {
    return `
      <div class="ap-field" data-ap-field="${escapeHtml(field.key)}">
        <span class="ap-field-label">${escapeHtml(field.label)}</span>
        <div class="ap-pills" role="group" aria-label="${escapeHtml(field.label)}">
          ${field.options.map((opt) => {
            const active = String(current) === String(opt.value);
            return `
              <button type="button" class="ap-pill ${active ? 'active' : ''}" data-bp-key="${escapeHtml(field.key)}" data-bp-val="${escapeHtml(String(opt.value))}" aria-pressed="${active}">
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
      <div class="ap-field" data-ap-field="${escapeHtml(field.key)}">
        <span class="ap-field-label">${escapeHtml(field.label)}</span>
        <div class="ap-swatches" role="group" aria-label="${escapeHtml(field.label)}">
          ${field.options.map((opt) => {
            const active = String(current) === String(opt.value);
            return `
              <button type="button" class="ap-swatch-btn ${active ? 'active' : ''}" data-bp-key="${escapeHtml(field.key)}" data-bp-val="${escapeHtml(String(opt.value))}" aria-pressed="${active}">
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
  if (field.type === 'text') {
    return `
      <div class="ap-field" data-ap-field="${escapeHtml(field.key)}">
        <label class="ap-field-label" for="bp-txt-${escapeHtml(field.key)}">${escapeHtml(field.label)}</label>
        <input id="bp-txt-${escapeHtml(field.key)}" type="text" class="form-input" data-bp-text="${escapeHtml(field.key)}" placeholder="${escapeHtml(field.placeholder || '')}" value="${escapeHtml(String(current || ''))}">
      </div>
    `;
  }
  if (field.type === 'select') {
    return `
      <div class="ap-field" data-ap-field="${escapeHtml(field.key)}">
        <label class="ap-field-label" for="bp-sel-${escapeHtml(field.key)}">${escapeHtml(field.label)}</label>
        <select id="bp-sel-${escapeHtml(field.key)}" class="form-select" data-bp-select="${escapeHtml(field.key)}">
          ${field.options.map((opt) => {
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
      <div class="ap-field" data-ap-field="${escapeHtml(field.key)}">
        <label class="ap-check-card ${checked ? 'active' : ''}" data-bp-check-label="${escapeHtml(field.key)}">
          <input type="checkbox" data-bp-check="${escapeHtml(field.key)}" ${checked ? 'checked' : ''}>
          <span>${escapeHtml(field.label)}</span>
        </label>
      </div>
    `;
  }
  if (field.type === 'qty') {
    const val = Math.max(field.min || 1, Number(current) || 1);
    const showBulk = field.bulkHint && ((field.key === 'qty' && activeBlueprint.id.startsWith('print-framing') && val >= 3) || val >= 10);
    return `
      <div class="ap-field" data-ap-field="${escapeHtml(field.key)}">
        <span class="ap-field-label">${escapeHtml(field.label)}</span>
        <div class="ap-qty-row">
          <button type="button" class="ap-qty-btn" data-bp-qty-delta="-1" data-bp-key="${escapeHtml(field.key)}" data-bp-min="${field.min || 1}" data-bp-max="${field.max || 100}" aria-label="Decrease quantity">−</button>
          <span class="ap-qty-val mono" data-bp-qty-val="${escapeHtml(field.key)}">${val}</span>
          <button type="button" class="ap-qty-btn" data-bp-qty-delta="1" data-bp-key="${escapeHtml(field.key)}" data-bp-min="${field.min || 1}" data-bp-max="${field.max || 100}" aria-label="Increase quantity">+</button>
        </div>
        ${field.bulkHint ? `<div class="ap-bulk-note" data-bp-bulk="${escapeHtml(field.key)}" ${showBulk ? '' : 'hidden'}>${escapeHtml(field.bulkHint)}</div>` : ''}
      </div>
    `;
  }
  return '';
}

function renderBlueprintUploadSlots() {
  const slots = activeBlueprint.uploadSlots || [];
  const accept = activeBlueprint.uploadAccept || 'image/*,.pdf';
  return slots.map((slot, idx) => {
    const staged = stagedFiles.get(slot.label);
    return `
      <div class="ap-upload-card ${staged ? 'has-file' : ''}" data-slot-card="${idx}">
        <div class="ap-upload-main">
          <div class="ap-upload-thumb">
            ${staged?.isImage && staged.previewUrl
              ? `<img src="${escapeHtml(staged.previewUrl)}" alt="${escapeHtml(staged.fileName)}">`
              : iconSvg(staged ? 'fileText' : 'upload', 22)}
          </div>
          <div class="ap-upload-meta">
            <strong>${escapeHtml(slot.label)}</strong>
            <span>${staged ? `${escapeHtml(staged.fileName)} · ${escapeHtml(staged.sizeText)}` : escapeHtml(slot.hint || 'JPG, PNG or PDF up to 5 MB')}</span>
          </div>
        </div>
        <div class="ap-upload-actions">
          <label class="ap-upload-pick" for="bp-file-${idx}">
            ${iconSvg('upload', 13)}
            <span>${staged ? 'Change' : 'Choose File'}</span>
            <input type="file" id="bp-file-${idx}" data-bp-upload="${escapeHtml(slot.label)}" data-slot-idx="${idx}" accept="${escapeHtml(accept)}" hidden>
          </label>
          ${staged ? `<button type="button" class="ap-upload-remove" data-bp-remove-upload="${escapeHtml(slot.label)}" title="Remove file" aria-label="Remove file">×</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function updateBlueprintSummaryDom() {
  if (!activeBlueprint || !activeService) return;
  const calc = activeBlueprint.calculate(blueprintState);
  const linesEl = document.getElementById('ap-summary-lines');
  const specsEl = document.getElementById('ap-summary-specs');
  const totalEl = document.getElementById('ap-summary-total');
  const waQuickBtn = document.getElementById('ap-summary-wa-btn');
  const submitBtn = document.getElementById('booking-submit-btn');
  const addrWrap = document.getElementById('bk-address-wrap');
  const addrInput = document.getElementById('bk-address');

  if (linesEl) {
    linesEl.innerHTML = calc.lines.map((l) => `
      <div class="fee-row">
        <span style="color:var(--ink-muted);">${escapeHtml(l.label)}</span>
        <span class="mono" style="font-weight:600;white-space:nowrap;">${formatMoney(l.value)}</span>
      </div>
    `).join('');
  }
  if (specsEl) {
    specsEl.innerHTML = calc.specPairs.map(([k, v]) => `
      <span class="ap-spec-chip"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>
    `).join('');
  }
  if (totalEl) totalEl.textContent = formatMoney(calc.total);
  if (waQuickBtn) {
    const cust = {
      name: document.getElementById('bk-name')?.value?.trim() || '',
      phone: document.getElementById('bk-phone')?.value?.trim() || '',
      email: document.getElementById('bk-email')?.value?.trim() || '',
      address: document.getElementById('bk-address')?.value?.trim() || '',
      notes: document.getElementById('bk-notes')?.value?.trim() || '',
    };
    waQuickBtn.href = whatsappLink(buildBlueprintWhatsAppMessage(calc, cust));
  }
  if (submitBtn && !submitBtn.disabled) {
    submitBtn.innerHTML = IS_STATIC_HOST
      ? `${iconSvg('whatsapp', 16)} Confirm Order &amp; Send on WhatsApp (${formatMoney(calc.total)})`
      : `Confirm Studio Order — ${formatMoney(calc.total)} ${iconSvg('arrowRight', 16)}`;
  }

  const needsDelivery = blueprintState.delivery === 'delivery';
  if (addrWrap) addrWrap.hidden = !needsDelivery;
  if (addrInput) addrInput.required = needsDelivery;
}

function renderBlueprintCheckoutForm() {
  const root = document.getElementById('apply-root');
  if (!root || !activeService || !activeBlueprint) return;

  const calc = activeBlueprint.calculate(blueprintState);
  const detailsHref = activeBlueprint.detailsLinkHref || serviceDetailUrl(activeService.slug);
  const detailsLabel = activeBlueprint.detailsLinkLabel || 'View service details';
  const returnHere = encodeURIComponent(window.location.pathname + window.location.search);
  const needsDelivery = blueprintState.delivery === 'delivery';

  root.innerHTML = `
    <div class="apply-layout">
      <div style="display:flex;flex-direction:column;gap:18px;">
        ${!currentUser && !IS_STATIC_HOST ? `
          <div class="card" style="padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--surface-subtle);">
            <div style="font-size:13px;color:var(--ink-2);">
              <strong>Have a One Point account?</strong> Sign in to auto-fill contact info &amp; track in your Portal.
            </div>
            <div style="display:flex;gap:8px;">
              <a href="login.html?returnUrl=${returnHere}" class="btn btn-secondary btn-sm">Sign In</a>
              <a href="signup.html?returnUrl=${returnHere}" class="btn btn-primary btn-sm">Create Account</a>
            </div>
          </div>
        ` : currentUser ? `
          <div class="card" style="padding:13px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--emerald-soft);border-color:var(--emerald-border);">
            <div style="font-size:13px;font-weight:600;color:var(--emerald);">
              Signed in as ${escapeHtml(currentUser.name || currentUser.phone)} — order links automatically to your Portal.
            </div>
            <a href="${escapeHtml(detailsHref)}" class="btn btn-ghost btn-xs">Details</a>
          </div>
        ` : ''}

        <form id="booking-form" class="card" style="padding:26px;display:flex;flex-direction:column;gap:20px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <span class="badge badge-brand">${escapeHtml(activeService.subCategory || activeService.category)}</span>
              <a href="${escapeHtml(detailsHref)}" style="font-size:12.5px;font-weight:600;color:var(--accent);">${escapeHtml(detailsLabel)} &rarr;</a>
            </div>
            <h2 style="font-size:23px;font-weight:800;">${escapeHtml(activeService.name)}</h2>
          </div>

          <div class="ap-steps" aria-label="Order steps">
            ${(activeBlueprint.steps || ['1. Options', '2. Upload', '3. Confirm']).map((step, i) => `
              <div class="ap-step ${i === 0 ? 'is-active' : ''}">
                <span class="ap-step-dot">${i + 1}</span>
                <span>${escapeHtml(step.replace(/^\d+\.\s*/, ''))}</span>
              </div>
            `).join('')}
          </div>

          <div class="ap-section-block">
            <div class="ap-section-head">
              <h3>${escapeHtml(activeBlueprint.steps?.[0] || '1. Customize Order')}</h3>
              <span class="ap-section-sub">Est. ${escapeHtml(activeService.duration || 'Same day')}</span>
            </div>
            ${activeBlueprint.fields.map(renderBlueprintField).join('')}
          </div>

          <div class="ap-section-block">
            <div class="ap-section-head">
              <h3>${escapeHtml(activeBlueprint.uploadHeading || '2. Upload Photo / File')}</h3>
              <span class="ap-section-sub">Optional now · Max 5 MB</span>
            </div>
            ${activeBlueprint.uploadSub ? `<p style="margin:0;font-size:12.5px;color:var(--ink-muted);">${escapeHtml(activeBlueprint.uploadSub)}</p>` : ''}
            <div class="ap-upload-grid" id="ap-upload-grid">
              ${renderBlueprintUploadSlots()}
            </div>
          </div>

          <div class="ap-section-block">
            <div class="ap-section-head">
              <h3>${escapeHtml(activeBlueprint.contactHeading || '3. Your Contact & Delivery')}</h3>
            </div>
            <div class="grid-2" style="gap:14px;">
              <div class="form-group">
                <label class="form-label" for="bk-name">${escapeHtml(activeBlueprint.nameLabel || 'Your Full Name *')}</label>
                <input id="bk-name" name="name" class="form-input" placeholder="e.g. Rajesh Verma" value="${escapeHtml(currentUser?.name || '')}" required minlength="2">
              </div>
              <div class="form-group">
                <label class="form-label" for="bk-phone">Mobile / WhatsApp Number *</label>
                <input id="bk-phone" name="phone" class="form-input mono" type="tel" placeholder="9876543210" value="${escapeHtml(currentUser?.phone || '')}" required pattern="[0-9]{10,13}">
              </div>
              <div class="form-group">
                <label class="form-label" for="bk-email">Email Address (Optional)</label>
                <input id="bk-email" name="email" class="form-input" type="email" placeholder="name@example.com" value="${escapeHtml(currentUser?.email && !String(currentUser.email).includes('not-provided') ? currentUser.email : '')}">
              </div>
              <div class="form-group">
                <label class="form-label" for="bk-gateway">Preferred Payment Mode</label>
                <select id="bk-gateway" name="gateway" class="form-select">
                  <option value="razorpay">UPI / Card / NetBanking (Razorpay)</option>
                  <option value="phonepe">PhonePe Payment Gateway</option>
                </select>
              </div>
            </div>
            <div class="form-group" id="bk-address-wrap" ${needsDelivery ? '' : 'hidden'}>
              <label class="form-label" for="bk-address">Lucknow Delivery Address *</label>
              <input id="bk-address" name="address" class="form-input" placeholder="House no, landmark, area, PIN code" value="${escapeHtml(currentUser?.address || '')}" ${needsDelivery ? 'required' : ''}>
            </div>
            <div class="form-group">
              <label class="form-label" for="bk-notes">Special Instructions (Optional)</label>
              <textarea id="bk-notes" name="notes" class="form-textarea" rows="2" placeholder="e.g. Brighten slightly, gift wrapping, preferred pickup time..."></textarea>
            </div>
            <label style="display:flex;gap:9px;align-items:flex-start;font-size:12.5px;color:var(--ink-2);cursor:pointer;">
              <input type="checkbox" id="bk-consent" required style="margin-top:3px;">
              <span>I confirm the order options above and accept the <a href="terms.html" style="color:var(--accent);font-weight:600;">Terms</a> &amp; <a href="refund-policy.html" style="color:var(--accent);font-weight:600;">Refund Policy</a>.</span>
            </label>
          </div>

          <div id="booking-error-box" style="display:none;padding:11px 14px;border-radius:9px;background:var(--danger-soft);border:1px solid var(--danger-border);color:var(--danger);font-size:13px;font-weight:600;"></div>

          ${IS_STATIC_HOST ? `
            <div class="ap-static-note">
              <strong>Fast Direct Ordering:</strong> Your selected options and live estimate are ready! Click below to generate your order summary and send it directly to our Milan Tower desk on WhatsApp.
            </div>
          ` : ''}

          <button type="submit" id="booking-submit-btn" class="btn btn-primary btn-lg" style="width:100%;">
            ${IS_STATIC_HOST
              ? `${iconSvg('whatsapp', 16)} Confirm Order &amp; Send on WhatsApp (${formatMoney(calc.total)})`
              : `Confirm Studio Order — ${formatMoney(calc.total)} ${iconSvg('arrowRight', 16)}`}
          </button>
        </form>
      </div>

      <!-- Sticky Studio Order Summary -->
      <aside class="card sticky-card" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--accent);">${escapeHtml(activeBlueprint.summaryEyebrow || 'Studio Order Summary')}</div>
        <div>
          <div style="font-size:18px;font-weight:800;">${escapeHtml(activeService.name)}</div>
          <div style="font-size:12.5px;color:var(--ink-muted);">Est. Turnaround: ${escapeHtml(activeService.duration || 'Same day')}</div>
        </div>

        <div class="ap-spec-list" id="ap-summary-specs">
          ${calc.specPairs.map(([k, v]) => `<span class="ap-spec-chip"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>`).join('')}
        </div>

        <div style="border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:8px 0;">
          <div id="ap-summary-lines">
            ${calc.lines.map((l) => `
              <div class="fee-row">
                <span style="color:var(--ink-muted);">${escapeHtml(l.label)}</span>
                <span class="mono" style="font-weight:600;white-space:nowrap;">${formatMoney(l.value)}</span>
              </div>
            `).join('')}
          </div>
          <div class="fee-row" style="font-weight:800;font-size:15px;padding-top:10px;margin-top:4px;border-top:1px dashed var(--border-strong);">
            <span>Estimated Total</span>
            <span class="mono ap-summary-total" id="ap-summary-total">${formatMoney(calc.total)}</span>
          </div>
        </div>

        <a id="ap-summary-wa-btn" href="${whatsappLink(buildBlueprintWhatsAppMessage(calc, currentUser || {}))}" target="_blank" rel="noopener" class="btn btn-whatsapp" style="width:100%;">
          ${iconSvg('whatsapp', 15)} Order Directly on WhatsApp
        </a>

        <div class="compliance-note">
          Final print crop &amp; color check is done at <strong>Milan Tower, Kursi Road, Lucknow</strong> before printing. You pay only after confirmation.
        </div>
      </aside>
    </div>
  `;

  bindBlueprintHandlers(root);
}

function bindBlueprintUploadHandlers(container) {
  container.querySelectorAll('[data-bp-upload]').forEach((input) => {
    input.addEventListener('change', async () => {
      const slotLabel = input.getAttribute('data-bp-upload');
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name} exceeds 5 MB limit.`, 'danger');
        input.value = '';
        return;
      }
      try {
        const prev = stagedFiles.get(slotLabel);
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        const isImage = file.type.startsWith('image/');
        const previewUrl = isImage ? URL.createObjectURL(file) : '';
        const base64 = await fileToBase64(file);
        stagedFiles.set(slotLabel, {
          fileName: file.name,
          base64,
          previewUrl,
          isImage,
          sizeText: formatFileSize(file.size),
        });
        const grid = document.getElementById('ap-upload-grid');
        if (grid) {
          grid.innerHTML = renderBlueprintUploadSlots();
          bindBlueprintUploadHandlers(grid);
        }
        updateBlueprintSummaryDom();
        showToast(`${slotLabel} added.`, 'success');
      } catch {
        showToast('Could not read selected file.', 'danger');
      }
    });
  });

  container.querySelectorAll('[data-bp-remove-upload]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slotLabel = btn.getAttribute('data-bp-remove-upload');
      const prev = stagedFiles.get(slotLabel);
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      stagedFiles.delete(slotLabel);
      const grid = document.getElementById('ap-upload-grid');
      if (grid) {
        grid.innerHTML = renderBlueprintUploadSlots();
        bindBlueprintUploadHandlers(grid);
      }
      updateBlueprintSummaryDom();
    });
  });
}

function bindBlueprintHandlers(root) {
  root.querySelectorAll('[data-bp-key][data-bp-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-bp-key');
      const val = btn.getAttribute('data-bp-val');
      blueprintState[key] = val;
      root.querySelectorAll(`[data-bp-key="${key}"][data-bp-val]`).forEach((b) => {
        const isActive = b.getAttribute('data-bp-val') === val;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      updateBlueprintSummaryDom();
    });
  });

  root.querySelectorAll('[data-bp-text]').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.getAttribute('data-bp-text');
      blueprintState[key] = input.value;
      updateBlueprintSummaryDom();
    });
  });

  root.querySelectorAll('[data-bp-select]').forEach((sel) => {
    sel.addEventListener('change', () => {
      const key = sel.getAttribute('data-bp-select');
      blueprintState[key] = sel.value;
      updateBlueprintSummaryDom();
    });
  });

  root.querySelectorAll('[data-bp-check]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const key = chk.getAttribute('data-bp-check');
      blueprintState[key] = chk.checked;
      const lbl = root.querySelector(`[data-bp-check-label="${key}"]`);
      if (lbl) lbl.classList.toggle('active', chk.checked);
      updateBlueprintSummaryDom();
    });
  });

  root.querySelectorAll('[data-bp-qty-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-bp-key');
      const delta = Number(btn.getAttribute('data-bp-qty-delta') || 0);
      const min = Number(btn.getAttribute('data-bp-min') || 1);
      const max = Number(btn.getAttribute('data-bp-max') || 100);
      const next = Math.max(min, Math.min(max, (Number(blueprintState[key]) || min) + delta));
      blueprintState[key] = next;
      const valEl = root.querySelector(`[data-bp-qty-val="${key}"]`);
      if (valEl) valEl.textContent = String(next);
      const bulkEl = root.querySelector(`[data-bp-bulk="${key}"]`);
      if (bulkEl) {
        const showBulk = (activeBlueprint.id.startsWith('print-framing') && next >= 3) || next >= 10;
        bulkEl.hidden = !showBulk;
      }
      updateBlueprintSummaryDom();
    });
  });

  ['bk-name', 'bk-phone', 'bk-email', 'bk-address', 'bk-notes'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => updateBlueprintSummaryDom());
  });

  bindBlueprintUploadHandlers(root);
  document.getElementById('booking-form')?.addEventListener('submit', handleBookingSubmit);
}

function renderBlueprintStaticConfirmation(calc, customer) {
  const root = document.getElementById('apply-root');
  if (!root) return;
  const waHref = whatsappLink(buildBlueprintWhatsAppMessage(calc, customer));
  root.innerHTML = `
    <div class="card" style="padding:32px;max-width:700px;margin:0 auto;border-left:4px solid var(--emerald);display:flex;flex-direction:column;gap:16px;">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <span class="badge badge-success">Studio Order Ready</span>
        <span class="badge badge-brand">${escapeHtml(activeService.name)}</span>
      </div>
      <div>
        <h2 style="font-size:24px;font-weight:800;margin-bottom:6px;">Thank you, ${escapeHtml(customer.name || 'Guest')}!</h2>
        <p style="font-size:14px;color:var(--ink-muted);line-height:1.6;margin:0;">
          Your customized studio order summary is ready. Tap below to send it to our Milan Tower desk on WhatsApp along with your photo/file (if not already attached).
        </p>
      </div>
      <div class="ap-spec-list">
        ${calc.specPairs.map(([k, v]) => `<span class="ap-spec-chip"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>`).join('')}
      </div>
      <div style="padding:12px 14px;border-radius:var(--radius-sm);background:var(--surface-subtle);border:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <span style="font-size:13.5px;font-weight:600;color:var(--ink-2);">Estimated Studio Total</span>
        <strong class="mono ap-summary-total">${formatMoney(calc.total)}</strong>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="${waHref}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg">${iconSvg('whatsapp', 16)} Send Order on WhatsApp</a>
        <a href="${escapeHtml(activeBlueprint.breadcrumbParent?.href || 'print-studio.html')}" class="btn btn-secondary">Back to Studio</a>
        <a href="services.html" class="btn btn-ghost">Browse All Services</a>
      </div>
    </div>
  `;
  showToast('Studio order summary ready — send on WhatsApp!', 'success');
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const str = String(reader.result || '');
      const comma = str.indexOf(',');
      resolve(comma >= 0 ? str.slice(comma + 1) : str);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

async function refreshQuote() {
  const item = selectedVariant || activeService;
  if (!item) return;
  const model = item.pricingModel || item.pricing?.model || 'all_inclusive';
  if (model === 'starting_from') {
    liveQuote = null;
    return;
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
}

function renderMissingService(services) {
  const root = document.getElementById('apply-root');
  if (!root) return;
  const picks = services.filter((s) => s.popular || s.featured).concat(services).slice(0, 6);
  root.innerHTML = `
    <div class="card" style="padding:36px 26px;max-width:780px;margin:0 auto;text-align:center;">
      <span class="badge badge-gold">Step 01 · Choose Service</span>
      <h2 style="font-size:26px;font-weight:800;margin:12px 0 8px;">Select a Service to Start</h2>
      <p style="font-size:14px;color:var(--ink-muted);margin-bottom:22px;">Pick one of our popular filings below or browse the complete catalog.</p>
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

function renderCheckoutForm() {
  const root = document.getElementById('apply-root');
  if (!root || !activeService) return;

  const targetItem = selectedVariant || activeService;
  const variants = Array.isArray(activeService.variants) ? activeService.variants : [];
  const docs = (Array.isArray(targetItem.requiredDocs) && targetItem.requiredDocs.length)
    ? targetItem.requiredDocs
    : (Array.isArray(activeService.requiredDocs) && activeService.requiredDocs.length ? activeService.requiredDocs : ['Identity Proof (Aadhaar / PAN)', 'Passport Photo']);

  const govFee = Number(targetItem.governmentFee ?? targetItem.pricing?.governmentFee ?? 0);
  const serviceFee = Number(targetItem.operatorFee ?? targetItem.serviceCharge ?? targetItem.pricing?.serviceCharge ?? targetItem.price ?? 0);
  const subtotal = liveQuote ? Number(liveQuote.subtotal || 0) : Number(targetItem.price || 0);
  const tax = liveQuote ? Number(liveQuote.tax || 0) : 0;
  const totalAmount = liveQuote ? Number(liveQuote.total || 0) : Number(targetItem.price || 0);
  const isScopeReview = (targetItem.pricingModel || targetItem.pricing?.model) === 'starting_from';
  const returnHere = encodeURIComponent(window.location.pathname + window.location.search);

  root.innerHTML = `
    <div class="apply-layout">
      <div style="display:flex;flex-direction:column;gap:20px;">
        <!-- Auth Banner -->
        ${!currentUser ? `
          <div class="card" style="padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--surface-subtle);">
            <div style="font-size:13.5px;color:var(--ink-2);">
              <strong>Have a One Point account?</strong> Sign in to auto-fill profile details and sync directly to your Customer Portal.
            </div>
            <div style="display:flex;gap:8px;">
              <a href="login.html?returnUrl=${returnHere}" class="btn btn-secondary btn-sm">Sign In</a>
              <a href="signup.html?returnUrl=${returnHere}" class="btn btn-primary btn-sm">Create Account</a>
            </div>
          </div>
        ` : `
          <div class="card" style="padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--emerald-soft);border-color:var(--emerald-border);">
            <div style="font-size:13.5px;font-weight:600;color:var(--emerald);">
              Signed in as ${escapeHtml(currentUser.name || currentUser.phone)} — application will link automatically to your Customer Portal.
            </div>
            <a href="${serviceDetailUrl(activeService.slug)}" class="btn btn-ghost btn-xs">Service Info</a>
          </div>
        `}

        <form id="booking-form" class="card" style="padding:26px;display:flex;flex-direction:column;gap:20px;">
          <!-- Step 1: Service & Variant -->
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <span class="badge badge-brand">${escapeHtml(activeService.category)}</span>
              <a href="${serviceDetailUrl(activeService.slug)}" style="font-size:12.5px;font-weight:600;color:var(--accent);">Read eligibility &amp; instructions &rarr;</a>
            </div>
            <h2 style="font-size:24px;font-weight:800;">${escapeHtml(activeService.name)}</h2>
          </div>

          ${variants.length ? `
            <div class="form-group">
              <label class="form-label" for="bk-variant">Select Variant / Speed *</label>
              <select id="bk-variant" class="form-select">
                <option value="">${escapeHtml(activeService.variant || 'Standard')} (${escapeHtml(getDisplayPrice(activeService))})</option>
                ${variants.map((v) => `<option value="${escapeHtml(v.slug)}" ${selectedVariant?.slug === v.slug ? 'selected' : ''}>${escapeHtml(v.name)} (${escapeHtml(getDisplayPrice(v))})</option>`).join('')}
              </select>
            </div>
          ` : ''}

          <!-- Step 2: Applicant Info -->
          <div>
            <h3 style="font-size:16px;font-weight:700;margin-bottom:12px;">1. Applicant Details</h3>
            <div class="grid-2" style="gap:14px;">
              <div class="form-group">
                <label class="form-label" for="bk-name">Applicant Full Name *</label>
                <input id="bk-name" name="name" class="form-input" placeholder="e.g. Rajesh Verma" value="${escapeHtml(currentUser?.name || '')}" required minlength="2">
              </div>
              <div class="form-group">
                <label class="form-label" for="bk-phone">Mobile Number (10 digits) *</label>
                <input id="bk-phone" name="phone" class="form-input mono" type="tel" placeholder="9876543210" value="${escapeHtml(currentUser?.phone || '')}" required pattern="[0-9]{10,13}">
              </div>
              <div class="form-group">
                <label class="form-label" for="bk-email">Email Address *</label>
                <input id="bk-email" name="email" class="form-input" type="email" placeholder="name@example.com" value="${escapeHtml(currentUser?.email && !String(currentUser.email).includes('not-provided') ? currentUser.email : '')}" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="bk-mode">Applying For</label>
                <select id="bk-mode" name="applicantMode" class="form-select">
                  <option value="self">Self (Own Application)</option>
                  <option value="other">Family Member / Business Client</option>
                </select>
              </div>
            </div>
            <div class="form-group" style="margin-top:12px;">
              <label class="form-label" for="bk-address">Residential / Correspondence Address</label>
              <input id="bk-address" name="address" class="form-input" placeholder="House no, locality, city, PIN code" value="${escapeHtml(currentUser?.address || '')}">
            </div>
          </div>

          <!-- Step 3: Optional Document Pre-Attach -->
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
              <h3 style="font-size:16px;font-weight:700;">2. Attach Documents (PDF/JPG/PNG, max 3 MB)</h3>
              <span style="font-size:12px;color:var(--ink-muted);">Optional now — can upload later in Portal</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${docs.map((docName, idx) => {
                const staged = stagedFiles.get(docName);
                return `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);">
                    <div style="font-size:13px;font-weight:600;">${escapeHtml(docName)}</div>
                    <div style="display:flex;align-items:center;gap:8px;">
                      ${staged ? `<span class="badge badge-success">${escapeHtml(staged.fileName)}</span>` : ''}
                      <input type="file" data-stage-doc="${escapeHtml(docName)}" id="stage-file-${idx}" accept=".pdf,.jpg,.jpeg,.png" style="font-size:12px;max-width:210px;">
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Step 4: Payment & Consent -->
          <div>
            <h3 style="font-size:16px;font-weight:700;margin-bottom:12px;">3. Payment Gateway &amp; Consent</h3>
            <div class="grid-2" style="gap:14px;">
              <div class="form-group">
                <label class="form-label" for="bk-gateway">Preferred Payment Gateway</label>
                <select id="bk-gateway" name="gateway" class="form-select">
                  <option value="razorpay">Razorpay (UPI / Card / NetBanking)</option>
                  <option value="phonepe">PhonePe Payment Gateway</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="bk-method">Payment Method</label>
                <select id="bk-method" name="paymentMethod" class="form-select">
                  ${paymentMethods.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label || m.name || m.id)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-group" style="margin-top:12px;">
              <label class="form-label" for="bk-notes">Special Instructions / Reference (Optional)</label>
              <textarea id="bk-notes" name="notes" class="form-textarea" rows="2" placeholder="Any specific notes for our desk operator..."></textarea>
            </div>
            <label style="display:flex;gap:9px;align-items:flex-start;margin-top:12px;font-size:12.5px;color:var(--ink-2);cursor:pointer;">
              <input type="checkbox" id="bk-consent" required style="margin-top:3px;">
              <span>I confirm submitted information is true and accept the <a href="terms.html" style="color:var(--accent);font-weight:600;">Terms</a> &amp; <a href="refund-policy.html" style="color:var(--accent);font-weight:600;">Refund Policy</a>.</span>
            </label>
          </div>

          <div id="booking-error-box" style="display:none;padding:11px 14px;border-radius:9px;background:var(--danger-soft);border:1px solid var(--danger-border);color:var(--danger);font-size:13px;font-weight:600;"></div>

          ${isScopeReview ? `
            <div class="compliance-note">
              <strong>Scope Review &amp; Custom Quote:</strong> Because <em>${escapeHtml(targetItem.name)}</em> starts from ${formatMoney(targetItem.price || 0)} depending on entity type or filing scope, payment opens only after our specialist confirms your exact quote.
            </div>
          ` : ''}

          <button type="submit" id="booking-submit-btn" class="btn btn-primary btn-lg" style="width:100%;">
            ${isScopeReview
              ? `Request Confirmed Quote (${escapeHtml(getDisplayPrice(targetItem))}) ${iconSvg('arrowRight', 16)}`
              : `Review Complete — Submit &amp; Pay ${formatMoney(totalAmount)} ${iconSvg('arrowRight', 16)}`}
          </button>
        </form>
      </div>

      <!-- Sticky Fee Summary -->
      <aside class="card sticky-card" style="padding:24px;display:flex;flex-direction:column;gap:14px;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--accent);">${isScopeReview ? 'Scope Quote Estimate' : 'Checkout Quote (Server Live)'}</div>
        <div>
          <div style="font-size:17px;font-weight:800;">${escapeHtml(targetItem.name)}</div>
          <div style="font-size:12.5px;color:var(--ink-muted);">Est. Turnaround: ${escapeHtml(targetItem.duration || activeService.duration || '1–3 days')}</div>
        </div>

        <div style="border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:8px 0;">
          <div class="fee-row">
            <span style="color:var(--ink-muted);">Official Government / Portal Fee</span>
            <span class="mono" style="font-weight:600;">${govFee > 0 ? formatMoney(govFee) : '₹0 / As Actual'}</span>
          </div>
          <div class="fee-row">
            <span style="color:var(--ink-muted);">One Point Service Charge</span>
            <span class="mono" style="font-weight:600;">${isScopeReview ? `From ${formatMoney(serviceFee)}` : formatMoney(serviceFee)}</span>
          </div>
          ${!isScopeReview ? `
            <div class="fee-row">
              <span style="color:var(--ink-muted);">Subtotal</span>
              <span class="mono" style="font-weight:600;">${formatMoney(subtotal)}</span>
            </div>
            <div class="fee-row">
              <span style="color:var(--ink-muted);">GST / Tax</span>
              <span class="mono" style="font-weight:600;">${formatMoney(tax)}</span>
            </div>
          ` : ''}
          <div class="fee-row" style="font-weight:800;font-size:15px;">
            <span>${isScopeReview ? 'Starting Package Estimate' : 'Total Payable'}</span>
            <span class="mono" style="color:var(--accent);font-size:20px;">${isScopeReview ? escapeHtml(getDisplayPrice(targetItem)) : formatMoney(totalAmount)}</span>
          </div>
        </div>

        <div class="compliance-note">
          Duplicate payment protection is active for this session. Final payment status is confirmed exclusively by server gateway signature verification.
        </div>
      </aside>
    </div>
  `;

  const varSel = document.getElementById('bk-variant');
  if (varSel) {
    varSel.addEventListener('change', async () => {
      const slug = varSel.value;
      selectedVariant = slug ? variants.find((v) => v.slug === slug) || null : null;
      await refreshQuote();
      renderCheckoutForm();
    });
  }

  root.querySelectorAll('[data-stage-doc]').forEach((input) => {
    input.addEventListener('change', async () => {
      const docName = input.getAttribute('data-stage-doc');
      const file = input.files?.[0];
      if (!file) {
        stagedFiles.delete(docName);
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        showToast(`${file.name} exceeds 3 MB limit.`, 'danger');
        input.value = '';
        return;
      }
      try {
        const base64 = await fileToBase64(file);
        stagedFiles.set(docName, { fileName: file.name, base64 });
        showToast(`${docName} ready for upload.`, 'success');
      } catch {
        showToast('Could not read file.', 'danger');
      }
    });
  });

  document.getElementById('booking-form')?.addEventListener('submit', handleBookingSubmit);
}

async function handleBookingSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const errBox = document.getElementById('booking-error-box');
  const submitBtn = document.getElementById('booking-submit-btn');
  if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
  if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = `${iconSvg('loader', 16, 'spin')} Creating Application...`; }

  const targetItem = selectedVariant || activeService;
  const isScopeReview = (targetItem.pricingModel || targetItem.pricing?.model) === 'starting_from';

  if (activeBlueprint) {
    const fd = new FormData(form);
    const calc = activeBlueprint.calculate(blueprintState);
    const customer = {
      name: String(fd.get('name') || '').trim(),
      phone: String(fd.get('phone') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      address: blueprintState.delivery === 'delivery' ? String(fd.get('address') || '').trim() : '',
      notes: String(fd.get('notes') || '').trim(),
    };
    const structuredNotes = buildBlueprintStructuredNotes(calc, customer.notes);

    if (IS_STATIC_HOST || isScopeReview) {
      renderBlueprintStaticConfirmation(calc, customer);
      return;
    }

    try {
      const payload = {
        customer: {
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          address: customer.address,
        },
        applicantMode: 'self',
        paymentMethod: 'upi',
        notes: structuredNotes,
        gateway: String(fd.get('gateway') || 'razorpay'),
        items: [{ slug: targetItem.slug, type: 'service', quantity: Number(blueprintState.qty || 1) }],
        idempotencyKey: checkoutIdempotencyKey,
      };

      const result = await apiFetch('/api/service-bookings', { method: 'POST', body: payload });
      if (result?.session?.token) {
        localStorage.setItem('opds_customer_session', result.session.token);
      }

      createdBooking = result;
      const orderId = result?.order?.orderId;

      if (orderId && stagedFiles.size) {
        for (const [docType, fileObj] of stagedFiles.entries()) {
          try {
            const up = await apiFetch('/api/orders/document-files', {
              method: 'POST',
              body: { orderId, docType, fileName: fileObj.fileName, fileData: fileObj.base64 },
            });
            if (Array.isArray(up.documents)) uploadedDocs = up.documents;
          } catch {
            // user can still upload on confirmation screen
          }
        }
      }

      showToast(`Studio order submitted! Tracking ID: ${orderId}`, 'success');
      renderConfirmationView();
      return;
    } catch (err) {
      if (errBox) {
        errBox.innerHTML = `${escapeHtml(err.message || 'Unable to submit booking.')} — <a href="${whatsappLink(buildBlueprintWhatsAppMessage(calc, customer))}" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:700;">send directly on WhatsApp instead</a>.`;
        errBox.style.display = 'block';
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        updateBlueprintSummaryDom();
      }
      return;
    }
  }

  if (isScopeReview) {
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const address = String(fd.get('address') || '').trim();
    const notes = String(fd.get('notes') || '').trim();
    const waText = `Hello One Point Desk, please confirm final quote for *${targetItem.name}* (${getDisplayPrice(targetItem)}).\nApplicant: ${name} (${phone}, ${email})\nAddress: ${address || 'Lucknow'}\nNotes: ${notes || 'Standard scope'}`;
    let ticketId = '';
    if (currentUser) {
      try {
        const res = await apiFetch('/api/customer/tickets', {
          method: 'POST',
          body: {
            subject: `Quote Request: ${targetItem.name}`,
            message: `${waText}`,
          },
        });
        ticketId = res.ticketId || '';
      } catch {
        // fallback cleanly to WhatsApp confirmation view
      }
    }
    const root = document.getElementById('apply-root');
    if (root) {
      root.innerHTML = `
        <div class="card" style="padding:34px;max-width:680px;margin:0 auto;border-left:4px solid var(--gold);">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">
            <span class="badge badge-gold">Quote Review Requested</span>
            ${ticketId ? `<span class="badge badge-brand mono">${escapeHtml(ticketId)}</span>` : ''}
          </div>
          <h2 style="font-size:24px;font-weight:800;margin-bottom:8px;">Thank you, ${escapeHtml(name)}!</h2>
          <p style="font-size:14px;color:var(--ink-2);line-height:1.6;margin-bottom:18px;">
            Because <strong>${escapeHtml(targetItem.name)}</strong> uses variable scope pricing (${escapeHtml(getDisplayPrice(targetItem))}), our specialist desk will confirm your exact official + service fee breakdown before collecting online payment.
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="${whatsappLink(waText)}" target="_blank" rel="noopener" class="btn btn-whatsapp">${iconSvg('whatsapp', 15)} Send Details on WhatsApp</a>
            <a href="${serviceDetailUrl(activeService.slug)}" class="btn btn-secondary">Back to Service Details</a>
            <a href="services.html" class="btn btn-ghost">Browse All Services</a>
          </div>
        </div>
      `;
    }
    showToast('Quote review request ready!', 'success');
    return;
  }

  try {
    const fd = new FormData(form);
    const payload = {
      customer: {
        name: String(fd.get('name') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        address: String(fd.get('address') || '').trim(),
      },
      applicantMode: String(fd.get('applicantMode') || 'self'),
      paymentMethod: String(fd.get('paymentMethod') || 'upi'),
      notes: String(fd.get('notes') || '').trim(),
      gateway: String(fd.get('gateway') || 'razorpay'),
      items: [{ slug: targetItem.slug, type: 'service', quantity: 1 }],
      idempotencyKey: checkoutIdempotencyKey,
    };

    const result = await apiFetch('/api/service-bookings', { method: 'POST', body: payload });
    if (result?.session?.token) {
      localStorage.setItem('opds_customer_session', result.session.token);
    }

    createdBooking = result;
    const orderId = result?.order?.orderId;

    // Upload any pre-staged documents directly into central order_documents
    if (orderId && stagedFiles.size) {
      for (const [docType, fileObj] of stagedFiles.entries()) {
        try {
          const up = await apiFetch('/api/orders/document-files', {
            method: 'POST',
            body: { orderId, docType, fileName: fileObj.fileName, fileData: fileObj.base64 },
          });
          if (Array.isArray(up.documents)) uploadedDocs = up.documents;
        } catch {
          // user can still upload on confirmation screen
        }
      }
    }

    showToast(`Application submitted! Tracking ID: ${orderId}`, 'success');
    renderConfirmationView();
  } catch (err) {
    if (errBox) {
      errBox.textContent = err.message || 'Unable to submit booking. Please check your details.';
      errBox.style.display = 'block';
    }
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Review Complete — Submit & Pay ${iconSvg('arrowRight', 16)}`;
    }
  }
}

function renderConfirmationView() {
  const root = document.getElementById('apply-root');
  if (!root || !createdBooking) return;

  const order = createdBooking.order || {};
  const payment = createdBooking.payment || {};
  const docs = Array.isArray(activeService?.requiredDocs) && activeService.requiredDocs.length
    ? activeService.requiredDocs
    : ['Aadhaar Card', 'Passport Photo', 'Supporting Document'];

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
          <h2 style="font-size:24px;font-weight:800;margin-bottom:6px;">Your Application is Logged in Service OS</h2>
          <p style="font-size:14px;color:var(--ink-muted);margin-bottom:18px;">
            Desk operators can see this record immediately. Complete online payment (if pending) and ensure all required documents are uploaded.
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
                  ${docs.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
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

  const uploadForm = document.getElementById('doc-upload-form');
  if (uploadForm) {
    uploadForm.addEventListener('submit', async (e) => {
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
        const fileData = await fileToBase64(file);
        const res = await apiFetch('/api/orders/document-files', {
          method: 'POST',
          body: { orderId: order.orderId, docType: selectEl.value, fileName: file.name, fileData },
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

  activeBlueprint = resolveServiceBlueprint(activeService, params);
  if (activeBlueprint) {
    blueprintState = { ...activeBlueprint.defaults };
    applyHeroForBlueprint();
    renderBlueprintCheckoutForm();
    return;
  }

  await refreshQuote();
  renderCheckoutForm();
})();
