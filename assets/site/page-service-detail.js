import {
  OPDS_SITE,
  applyUrl,
  escapeHtml,
  fetchServiceDetail,
  formatMoney,
  getDisplayPrice,
  getServiceRichContent,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
  whatsappLink,
} from './website-core.js';

function resolveSlug() {
  const m = window.location.pathname.match(/^\/services\/([a-z0-9-]+)\/?$/i);
  if (m && m[1]) return decodeURIComponent(m[1]);
  const params = new URLSearchParams(window.location.search);
  return params.get('slug') || '';
}

function renderServiceDetail(detail) {
  const root = document.getElementById('service-detail-root');
  if (!root || !detail?.service) return;

  const svc = detail.service;
  const related = Array.isArray(detail.related) ? detail.related : [];
  const rich = getServiceRichContent(svc);
  const labels = rich.labels || {};
  const breadcrumbs = Array.isArray(rich.breadcrumbs) && rich.breadcrumbs.length
    ? rich.breadcrumbs
    : [
        { label: 'Home', href: '/' },
        { label: 'Services', href: 'services.html' },
        { label: svc.category, href: `services.html?category=${encodeURIComponent(svc.category)}` },
        { label: svc.name, href: '' },
      ];
  const variants = Array.isArray(svc.variants) ? svc.variants : [];
  let activeVariant = null;

  const renderPage = () => {
    const targetItem = activeVariant || svc;
    const gov = Number(targetItem.governmentFee ?? targetItem.pricing?.governmentFee ?? 0);
    const op = Number(targetItem.operatorFee ?? targetItem.serviceCharge ?? targetItem.pricing?.serviceCharge ?? targetItem.price ?? 0);
    const gstRate = Number(targetItem.gstRate ?? targetItem.pricing?.gstRate ?? 0);
    const isStartingFrom = (targetItem.pricingModel || targetItem.pricing?.model) === 'starting_from';
    const rawPriceLabel = getDisplayPrice(targetItem);
    const totalLabel = isStartingFrom && !/^From\s+/i.test(rawPriceLabel)
      ? `From ${rawPriceLabel}`
      : rawPriceLabel;
    const applyHref = applyUrl(svc.slug, activeVariant ? activeVariant.slug : '');

    document.title = `${svc.name} (${totalLabel}) | ${OPDS_SITE.brandName}`;

    root.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <div class="breadcrumb">
            ${breadcrumbs.map((bc, i) => `
              ${i > 0 ? '<span>/</span>' : ''}
              ${bc.href ? `<a href="${escapeHtml(bc.href)}">${escapeHtml(bc.label)}</a>` : `<span>${escapeHtml(bc.label)}</span>`}
            `).join('')}
          </div>

          <div style="display:grid;grid-template-columns:${svc.imageUrl ? '1.3fr 0.7fr' : '1fr'};gap:24px;align-items:center;">
            <div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                <span class="badge badge-brand">${escapeHtml(svc.category)}</span>
                ${svc.subCategory && svc.subCategory !== svc.category ? `<span class="badge badge-neutral">${escapeHtml(svc.subCategory)}</span>` : ''}
                ${svc.variant ? `<span class="badge badge-neutral">${escapeHtml(svc.variant)}</span>` : ''}
                ${svc.popular ? '<span class="badge badge-gold">Popular</span>' : ''}
                <span class="badge badge-success">${iconSvg('clock', 12)} Est. ${escapeHtml(targetItem.duration || svc.duration || '1–3 days')}</span>
              </div>
              <h1 style="font-size:clamp(28px,3.6vw,42px);font-weight:800;margin-bottom:12px;">${escapeHtml(svc.name)}</h1>
              <p style="font-size:16px;color:var(--ink-2);max-width:740px;line-height:1.62;">${escapeHtml(rich.overview)}</p>
            </div>
            ${svc.imageUrl ? `
              <div class="card" style="overflow:hidden;border-radius:16px;aspect-ratio:16/9;">
                <img src="${escapeHtml(svc.imageUrl)}" alt="${escapeHtml(svc.name)}" style="width:100%;height:100%;object-fit:cover;">
              </div>
            ` : ''}
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container detail-layout">
          <div style="display:flex;flex-direction:column;gap:22px;min-width:0;">
            ${variants.length ? `
              <div class="card" style="padding:22px;">
                <h2 style="font-size:18px;font-weight:700;margin-bottom:12px;">Available Options</h2>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
                  <button type="button" class="card ${!activeVariant ? 'card-interactive' : ''}" data-var-pick="" style="padding:14px;text-align:left;${!activeVariant ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
                    <div style="font-size:13.5px;font-weight:700;">${escapeHtml(svc.variant || 'Standard')}</div>
                    <div class="mono" style="font-size:15px;font-weight:800;color:var(--accent);margin-top:4px;">${escapeHtml(getDisplayPrice(svc))}</div>
                  </button>
                  ${variants.map((v) => `
                    <button type="button" class="card card-interactive" data-var-pick="${escapeHtml(v.slug)}" style="padding:14px;text-align:left;${activeVariant?.slug === v.slug ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
                      <div style="font-size:13.5px;font-weight:700;">${escapeHtml(v.name)}</div>
                      <div class="mono" style="font-size:15px;font-weight:800;color:var(--accent);margin-top:4px;">${escapeHtml(getDisplayPrice(v))}</div>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="card" style="padding:24px;">
              <h2 style="font-size:19px;font-weight:700;margin-bottom:14px;">${escapeHtml(labels.benefitsTitle || 'Key Benefits')}</h2>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
                ${rich.benefits.map((b) => `
                  <div style="display:flex;gap:10px;align-items:flex-start;padding:12px;background:var(--surface-subtle);border-radius:10px;border:1px solid var(--border);">
                    <span style="color:var(--emerald);flex-shrink:0;margin-top:2px;">${iconSvg('checkCircle', 16)}</span>
                    <span style="font-size:13.5px;color:var(--ink-2);line-height:1.5;">${escapeHtml(b)}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="grid-2">
              <div class="card" style="padding:22px;">
                <h2 style="font-size:18px;font-weight:700;margin-bottom:12px;">${escapeHtml(labels.eligibilityTitle || 'Eligibility Criteria')}</h2>
                <ul style="display:flex;flex-direction:column;gap:9px;padding-left:18px;font-size:13.5px;color:var(--ink-2);line-height:1.5;">
                  ${rich.eligibility.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}
                </ul>
              </div>

              <div class="card" style="padding:22px;">
                <h2 style="font-size:18px;font-weight:700;margin-bottom:12px;">${escapeHtml(labels.docsTitle || 'Required Documents Checklist')}</h2>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${rich.docs.map((d) => `
                    <div style="display:flex;align-items:center;gap:9px;padding:8px 11px;border-radius:8px;background:var(--surface-subtle);border:1px solid var(--border);font-size:13px;">
                      <span style="color:var(--accent);display:inline-flex;flex-shrink:0;">${iconSvg('fileText', 14)}</span>
                      <span>${escapeHtml(d)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="card" style="padding:24px;">
              <h2 style="font-size:19px;font-weight:700;margin-bottom:14px;">${escapeHtml(labels.processTitle || 'Application Process')}</h2>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;">
                ${rich.processSteps.map((st, idx) => `
                  <div style="padding:14px;border-radius:11px;background:var(--surface-subtle);border:1px solid var(--border);">
                    <div class="mono" style="font-size:11.5px;font-weight:700;color:var(--accent);margin-bottom:4px;">STEP 0${idx + 1}</div>
                    <div style="font-size:14px;font-weight:700;margin-bottom:4px;">${escapeHtml(st.title || st)}</div>
                    ${st.detail ? `<div style="font-size:12.5px;color:var(--ink-muted);line-height:1.45;">${escapeHtml(st.detail)}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="card" style="padding:24px;">
              <h2 style="font-size:19px;font-weight:700;margin-bottom:12px;">${escapeHtml(labels.instructionsTitle || 'Important Instructions')}</h2>
              <ul style="display:flex;flex-direction:column;gap:9px;padding-left:18px;font-size:13.5px;color:var(--ink-2);line-height:1.5;">
                ${rich.instructions.map((ins) => `<li>${escapeHtml(ins)}</li>`).join('')}
              </ul>
            </div>

            <div class="card" style="padding:24px;">
              <h2 style="font-size:19px;font-weight:700;margin-bottom:14px;">${escapeHtml(labels.faqTitle || 'Service FAQs')}</h2>
              <div class="faq-list">
                ${rich.faqs.map((f, i) => `
                  <div class="faq-item ${i === 0 ? 'open' : ''}">
                    <button type="button" class="faq-q">${escapeHtml(f.q)}<span>+</span></button>
                    <div class="faq-a">${escapeHtml(f.a)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Sticky Service-Aware Fee & Order Sidebar -->
          <aside class="card sticky-card" style="padding:24px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
              <span style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted);">${escapeHtml(labels.pricingEyebrow || 'Transparent Fee Breakdown')}</span>
              <span class="badge badge-brand">${escapeHtml(targetItem.pricing?.modelLabel || 'All Inclusive')}</span>
            </div>

            <div class="mono" style="font-size:32px;font-weight:800;color:var(--ink);margin-bottom:4px;">${escapeHtml(totalLabel)}</div>
            <div style="font-size:12.5px;color:var(--ink-muted);margin-bottom:18px;">Est. Turnaround: ${escapeHtml(targetItem.duration || svc.duration || '1–3 days')}</div>

            <div style="border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:10px 0;margin-bottom:16px;">
              ${labels.showGovFeeRow === false ? `
                <div class="fee-row">
                  <span style="color:var(--ink-muted);">${escapeHtml(labels.specRowLabel || 'Format / Spec')}</span>
                  <span style="font-weight:600;text-align:right;">${escapeHtml(activeVariant?.name || labels.specRowValue || svc.subCategory || 'Standard')}</span>
                </div>
                <div class="fee-row">
                  <span style="color:var(--ink-muted);">${escapeHtml(labels.chargeRowLabel || 'Studio Desk Rate')}</span>
                  <span class="mono" style="font-weight:600;">${formatMoney(op)}</span>
                </div>
              ` : `
                <div class="fee-row">
                  <span style="color:var(--ink-muted);">${escapeHtml(labels.govFeeLabel || 'Official Government / Portal Fee')}</span>
                  <span class="mono" style="font-weight:600;">${gov > 0 ? formatMoney(gov) : 'As per official portal'}</span>
                </div>
                <div class="fee-row">
                  <span style="color:var(--ink-muted);">${escapeHtml(labels.chargeRowLabel || 'One Point Service Charge')}</span>
                  <span class="mono" style="font-weight:600;">${formatMoney(op)}</span>
                </div>
              `}
              ${gstRate > 0 ? `
                <div class="fee-row">
                  <span style="color:var(--ink-muted);">GST (${gstRate}%)</span>
                  <span class="mono" style="font-weight:600;">Included / Extra</span>
                </div>
              ` : ''}
              <div class="fee-row" style="font-weight:700;font-size:14px;">
                <span>${isStartingFrom ? 'Starting Payable' : 'Total Payable'}</span>
                <span class="mono" style="color:var(--accent);">${escapeHtml(totalLabel)}</span>
              </div>
            </div>

            <p style="font-size:12.5px;color:var(--ink-2);line-height:1.5;margin-bottom:14px;">
              ${escapeHtml(rich.priceNote || 'Transparent pricing synced with One Point Desk, Lucknow.')}
            </p>

            <div style="display:flex;flex-direction:column;gap:9px;margin-bottom:16px;">
              <a href="${applyHref}" class="btn btn-primary btn-lg" style="width:100%;">
                ${escapeHtml(labels.primaryCta || 'Apply Now')} ${iconSvg('arrowRight', 15)}
              </a>
              <a href="${whatsappLink(rich.waMessage || `Hello One Point Desk, I need help with ${svc.name}.`)}" target="_blank" rel="noopener" class="btn btn-whatsapp" style="width:100%;">
                ${iconSvg('whatsapp', 15)} ${escapeHtml(labels.waCta || 'Ask Specialist on WhatsApp')}
              </a>
            </div>

            <div class="compliance-note">
              <strong>${escapeHtml(labels.noticeTitle || 'Transparency Notice')}:</strong> ${escapeHtml(labels.noticeBody || 'Official government fees are separated from One Point facilitation charges.')}
            </div>
          </aside>
        </div>
      </section>

      ${related.length ? `
        <section class="section section-muted">
          <div class="container">
            <div class="section-head">
              <div>
                <div class="section-eyebrow">More In ${escapeHtml(svc.subCategory || svc.category)}</div>
                <h2 class="section-title">Related Services</h2>
              </div>
              <a href="${escapeHtml(labels.browseRelatedHref || `services.html?category=${encodeURIComponent(svc.category)}`)}" class="btn btn-secondary btn-sm">${escapeHtml(labels.browseRelatedLabel || 'Browse Category')}</a>
            </div>
            <div class="grid-3">
              ${related.map((r) => `
                <div class="card card-interactive svc-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span class="badge badge-neutral">${escapeHtml(r.variant || r.subCategory || r.category)}</span>
                    <span class="mono" style="font-weight:700;color:var(--accent);">${escapeHtml(getDisplayPrice(r))}</span>
                  </div>
                  <h3 style="font-size:16px;font-weight:700;">${escapeHtml(r.name)}</h3>
                  <div style="font-size:12.5px;color:var(--ink-muted);">Est. ${escapeHtml(r.duration || '1–3 days')}</div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto;">
                    <a href="${serviceDetailUrl(r.slug)}" class="btn btn-secondary btn-sm">Details</a>
                    <a href="${applyUrl(r.slug)}" class="btn btn-primary btn-sm">${escapeHtml(labels.relatedCtaLabel || 'Apply')}</a>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}
    `;

    root.querySelectorAll('[data-var-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const varSlug = btn.getAttribute('data-var-pick');
        activeVariant = varSlug ? variants.find((v) => v.slug === varSlug) || null : null;
        renderPage();
      });
    });

    root.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => btn.closest('.faq-item')?.classList.toggle('open'));
    });
  };

  renderPage();
}

(async function initServiceDetail() {
  const slug = resolveSlug();
  const root = document.getElementById('service-detail-root');
  if (!slug) {
    window.location.replace('services.html');
    return;
  }
  try {
    const detail = await fetchServiceDetail(slug);
    const rich = detail?.service ? getServiceRichContent(detail.service) : null;
    await mountSiteShell(rich?.navActiveKey || 'services');
    renderServiceDetail(detail);
  } catch (err) {
    await mountSiteShell('services');
    if (root) {
      root.innerHTML = `
        <section class="section">
          <div class="container">
            <div class="card" style="padding:34px;text-align:center;">
              <h1 style="font-size:24px;font-weight:800;margin-bottom:8px;">Service Not Found</h1>
              <p style="color:var(--ink-muted);margin-bottom:18px;">${escapeHtml(err.message || 'This service may have been updated or deactivated.')}</p>
              <a href="services.html" class="btn btn-primary">Explore All Active Services</a>
            </div>
          </div>
        </section>
      `;
    }
  }
})();
