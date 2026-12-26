import {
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

let activeService = null;
let selectedVariant = null;
let liveQuote = null;
let paymentMethods = [
  { id: 'upi', label: 'UPI / QR (PhonePe, GPay, Paytm)' },
  { id: 'card', label: 'Debit / Credit Card' },
  { id: 'netbanking', label: 'NetBanking' },
];
let currentUser = null;
let stagedFiles = new Map(); // docName -> { file, fileName, base64 }
let createdBooking = null;
let uploadedDocs = [];
const checkoutIdempotencyKey = `web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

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
  const slug = params.get('slug') || '';
  const varSlug = params.get('variant') || '';

  const [services, methodsData] = await Promise.all([
    fetchLiveServices().catch(() => []),
    apiFetch('/api/payment-methods').catch(() => null),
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

  await refreshQuote();
  renderCheckoutForm();
})();
