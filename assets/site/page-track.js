import {
  OPDS_SITE,
  mountSiteShell,
  apiFetch,
  iconSvg,
  escapeHtml,
  formatCurrency,
  statusTone,
  showToast,
  whatsappLink,
} from './website-core.js';

function renderTrackingError(message, trackingId) {
  const host = document.getElementById('track-result-root');
  if (!host) return;
  host.innerHTML = `
    <div class="card" style="padding:36px 24px;text-align:center;border-left:4px solid var(--status-danger);">
      <div style="color:var(--status-danger);margin-bottom:10px;">${iconSvg('alertCircle', 30)}</div>
      <div style="font-size:18px;font-weight:700;margin-bottom:6px;">Application Not Found</div>
      <p style="font-size:14px;color:var(--site-muted);max-width:520px;margin:0 auto 18px;">
        ${escapeHtml(message || `We could not find an application matching "${trackingId}". Please verify the Order ID from your receipt or WhatsApp confirmation.`)}
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <a href="/customer-account-overview.html" class="btn btn-secondary btn-sm">Sign In to Citizen Portal</a>
        <a href="${whatsappLink(`Hello One Point Digital Services, I need help checking application ID: ${trackingId}`)}" target="_blank" rel="noopener" class="btn btn-success btn-sm">Ask Desk on WhatsApp</a>
      </div>
    </div>
  `;
}

function renderTrackingResult(data) {
  const host = document.getElementById('track-result-root');
  if (!host) return;

  const order = data.order || {};
  const application = data.application || {};
  const payment = data.payment || {};
  const items = Array.isArray(data.items) ? data.items : [];
  const timeline = Array.isArray(data.timeline) ? data.timeline : [];
  const checklist = Array.isArray(data.documentChecklist) ? data.documentChecklist : [];
  const deliverables = Array.isArray(data.deliverables) ? data.deliverables : [];
  const feed = Array.isArray(data.activityFeed) ? data.activityFeed : [];
  const docs = data.documents || {};

  const serviceTitle = items[0]?.name || 'Service Application';
  const stageTone = statusTone(application.displayStatus || order.statusLabel);
  const payTone = statusTone(payment.statusLabel || payment.status);
  const nextStepText = typeof data.whatHappensNext === 'string'
    ? data.whatHappensNext
    : (data.whatHappensNext?.summary || data.whatHappensNext?.description || '');

  host.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:18px;">
      <!-- Status Hero Card -->
      <div class="card" style="padding:24px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;padding-bottom:16px;border-bottom:1px solid var(--site-border);">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="badge badge-brand mono">${escapeHtml(order.orderId)}</span>
              <span class="badge badge-${stageTone}">${escapeHtml(application.displayStatus || order.statusLabel || 'In Queue')}</span>
              <span class="badge badge-${payTone}">Payment: ${escapeHtml(payment.statusLabel || 'Pending')}</span>
            </div>
            <h2 style="font-size:22px;font-weight:800;color:var(--site-text);">${escapeHtml(serviceTitle)}</h2>
            <div style="font-size:13px;color:var(--site-muted);margin-top:4px;">
              ${data.customer?.name ? `Applicant: <strong>${escapeHtml(data.customer.name)}</strong>` : ''}
              ${data.customer?.phoneLast4 ? ` (····${escapeHtml(data.customer.phoneLast4)})` : ''}
              ${order.createdAt ? ` · Submitted ${escapeHtml(new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}` : ''}
            </div>
          </div>

          <div style="text-align:right;">
            <div style="font-size:12px;color:var(--site-muted);">Order Total</div>
            <div style="font-size:24px;font-weight:800;color:var(--brand-navy);">${formatCurrency(order.total)}</div>
            <div style="display:flex;gap:8px;margin-top:8px;justify-content:flex-end;flex-wrap:wrap;">
              <button type="button" id="copy-track-link" class="btn btn-ghost btn-xs">${iconSvg('copy', 12)} Copy Link</button>
              <button type="button" id="print-track-slip" class="btn btn-secondary btn-xs">${iconSvg('printer', 12)} Print Slip</button>
            </div>
          </div>
        </div>

        ${nextStepText ? `
          <div style="margin-top:16px;padding:12px 14px;border-radius:10px;background:var(--brand-navy-soft);border:1px solid var(--brand-navy-border);font-size:13.5px;color:var(--site-text-secondary);">
            <strong style="color:var(--brand-navy);">What Happens Next:</strong> ${escapeHtml(nextStepText)}
          </div>
        ` : ''}

        <!-- Timeline -->
        ${timeline.length ? `
          <div style="margin-top:18px;">
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--site-muted);margin-bottom:10px;">Live Processing Milestones</div>
            <div class="tracker-steps">
              ${timeline.map((step) => {
                const st = String(step.state || step.status || '').toLowerCase();
                const cls = st.includes('done') || st.includes('complete') ? 'done' : st.includes('active') || st.includes('current') ? 'active' : '';
                return `
                  <div class="tracker-step ${cls}">
                    <div style="font-size:11.5px;font-weight:700;color:${cls === 'done' ? 'var(--status-success)' : cls === 'active' ? 'var(--brand-navy)' : 'var(--site-muted)'};margin-bottom:4px;">
                      ${escapeHtml(step.label || step.title || step.stage || 'Stage')}
                    </div>
                    <div style="font-size:12px;color:var(--site-text-secondary);line-height:1.4;">
                      ${escapeHtml(step.detail || step.description || step.statusLabel || (cls === 'done' ? 'Completed' : cls === 'active' ? 'In progress' : 'Upcoming'))}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Lower Split: Documents + Deliverables & Desk Support -->
      <div class="grid-2">
        <div class="card" style="padding:22px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h3 style="font-size:16px;font-weight:700;">Document Checklist &amp; Verification</h3>
            <span class="badge badge-neutral">${Number(docs.uploadedCount || 0)}/${checklist.length || Number(docs.uploadedCount || 0)} Uploaded${Number(docs.verifiedCount || 0) > 0 ? ` · ${Number(docs.verifiedCount)} Verified` : ''}</span>
          </div>
          ${checklist.length ? `
            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
              ${checklist.map((doc) => {
                const done = Boolean(doc.uploaded || doc.verified || String(doc.status || '').toLowerCase() === 'uploaded');
                return `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-radius:8px;background:var(--site-subtle);border:1px solid var(--site-border);font-size:13px;">
                    <span>${escapeHtml(doc.label || doc.name || doc.docType || doc)}</span>
                    <span class="badge ${done ? 'badge-success' : 'badge-warning'}">${done ? 'Uploaded' : (doc.status || 'Required')}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `<p style="font-size:13px;color:var(--site-muted);margin-bottom:16px;">Documents uploaded: ${Number(docs.uploadedCount || 0)}</p>`}

          <a href="/customer-account-overview.html" class="btn btn-primary btn-sm">
            ${iconSvg('upload', 14)} Upload Missing Documents in Portal
          </a>
        </div>

        <div class="card" style="padding:22px;display:flex;flex-direction:column;gap:14px;">
          <h3 style="font-size:16px;font-weight:700;">Deliverables &amp; Desk Support</h3>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${deliverables.map((d) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:8px;background:var(--site-subtle);border:1px solid var(--site-border);font-size:13px;gap:10px;">
                <div>
                  <div style="font-weight:600;">${escapeHtml(d.title)}</div>
                  <div style="font-size:11.5px;color:var(--site-muted);">${escapeHtml(d.status)}</div>
                </div>
                ${d.available && d.downloadUrl ? `
                  <a href="${escapeHtml(d.downloadUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-xs">${iconSvg('download', 12)} Download</a>
                ` : `<span class="badge badge-neutral">${escapeHtml(d.badge || 'Pending')}</span>`}
              </div>
            `).join('')}
          </div>

          ${feed.length ? `
            <div style="padding-top:10px;border-top:1px solid var(--site-border);">
              <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:var(--site-muted);margin-bottom:8px;">Recent Updates</div>
              <div style="display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:var(--site-text-secondary);">
                ${feed.slice(0, 4).map((ev) => `<div>• ${escapeHtml(ev.message || ev.title || ev.label || ev)}</div>`).join('')}
              </div>
            </div>
          ` : ''}

          <div style="padding-top:10px;border-top:1px solid var(--site-border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span style="font-size:12px;color:var(--site-muted);">${OPDS_SITE.address}</span>
            <a href="${escapeHtml(data.supportContext?.whatsappUrl || whatsappLink(`Help with order ${order.orderId}`))}" target="_blank" rel="noopener" class="btn btn-success btn-xs">
              ${iconSvg('whatsapp', 13)} WhatsApp Desk Support
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  const copyBtn = document.getElementById('copy-track-link');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const shareUrl = `${window.location.origin}/track-application.html?id=${encodeURIComponent(order.orderId)}`;
      navigator.clipboard?.writeText(shareUrl).then(() => showToast('Tracking link copied!', 'success')).catch(() => {});
    });
  }
  const printBtn = document.getElementById('print-track-slip');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }
}

async function lookupTracking(id) {
  const clean = id.trim();
  if (!clean) return;
  const host = document.getElementById('track-result-root');
  if (host) {
    host.innerHTML = `<div class="card" style="padding:36px;text-align:center;color:var(--site-muted);">${iconSvg('loader', 22, 'spin')} <span style="margin-left:8px;">Checking live status for ${escapeHtml(clean)}...</span></div>`;
  }
  try {
    const data = await apiFetch(`/api/applications/track/${encodeURIComponent(clean)}`);
    renderTrackingResult(data);
  } catch (err) {
    renderTrackingError(err.message, clean);
  }
}

async function initTrackPage() {
  await mountSiteShell('track');
  const iconHost = document.getElementById('track-search-icon');
  if (iconHost) iconHost.innerHTML = iconSvg('search', 18);

  const form = document.getElementById('track-search-form');
  const input = document.getElementById('track-id-input');
  const params = new URLSearchParams(window.location.search);
  const initialId = params.get('id') || params.get('orderId') || '';

  if (input && initialId) {
    input.value = initialId;
    lookupTracking(initialId);
  }

  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nextId = input.value.trim();
      if (!nextId) return;
      const nextUrl = `/track-application.html?id=${encodeURIComponent(nextId)}`;
      window.history.replaceState({}, '', nextUrl);
      lookupTracking(nextId);
    });
  }
}

initTrackPage();
