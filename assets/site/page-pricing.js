import {
  OPDS_SITE,
  applyUrl,
  escapeHtml,
  fetchLiveServices,
  formatMoney,
  getDisplayPrice,
  mountSiteShell,
  serviceDetailUrl,
} from './website-core.js';

let activeCat = 'All';
let query = '';
let allServices = [];

function renderTabs() {
  const host = document.getElementById('pricing-cat-tabs');
  if (!host) return;
  const cats = ['All', ...OPDS_SITE.activeCategories];
  host.innerHTML = cats.map((c) => `
    <button type="button" class="pill-tab ${activeCat === c ? 'active' : ''}" data-pcat="${escapeHtml(c)}">${escapeHtml(c)}</button>
  `).join('');
  host.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      activeCat = b.getAttribute('data-pcat');
      renderTabs();
      renderRows();
    });
  });
}

function renderRows() {
  const tbody = document.getElementById('pricing-tbody');
  if (!tbody) return;
  const q = query.trim().toLowerCase();
  const list = allServices.filter((s) => {
    if (activeCat !== 'All' && s.category !== activeCat) return false;
    if (q && !`${s.name} ${s.category} ${s.subCategory || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  tbody.innerHTML = list.length
    ? list.map((s) => {
        const gov = Number(s.governmentFee ?? s.pricing?.governmentFee ?? 0);
        const op = Number(s.serviceCharge ?? s.pricing?.serviceCharge ?? s.price ?? 0);
        return `
          <tr>
            <td>
              <a href="${serviceDetailUrl(s.slug)}" style="font-weight:600;color:var(--ink);">${escapeHtml(s.name)}</a>
              <div style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(s.pricing?.modelLabel || 'All Inclusive')}</div>
            </td>
            <td><span class="badge badge-neutral">${escapeHtml(s.category)}</span></td>
            <td class="mono">${gov > 0 ? formatMoney(gov) : '—'}</td>
            <td class="mono">${formatMoney(op)}</td>
            <td class="mono" style="font-weight:700;color:var(--accent);">${escapeHtml(getDisplayPrice(s))}</td>
            <td style="color:var(--ink-muted);font-size:12.5px;">${escapeHtml(s.duration || '1–3 days')}</td>
            <td>
              <div style="display:flex;gap:6px;">
                <a href="${serviceDetailUrl(s.slug)}" class="btn btn-secondary btn-sm">Details</a>
                <a href="${applyUrl(s.slug)}" class="btn btn-primary btn-sm">Apply</a>
              </div>
            </td>
          </tr>
        `;
      }).join('')
    : `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:24px;">No matching services found.</td></tr>`;
}

(async function initPricing() {
  await mountSiteShell('pricing');
  const search = document.getElementById('pricing-search');
  if (search) {
    search.addEventListener('input', () => {
      query = search.value;
      renderRows();
    });
  }
  try {
    allServices = await fetchLiveServices();
    renderTabs();
    renderRows();
  } catch (err) {
    document.getElementById('pricing-tbody').innerHTML = `<tr><td colspan="7" style="color:var(--danger);padding:20px;">${escapeHtml(err.message)}</td></tr>`;
  }
})();
