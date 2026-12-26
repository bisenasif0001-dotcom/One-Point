import {
  applyUrl,
  escapeHtml,
  fetchLiveServices,
  getDisplayPrice,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
  whatsappLink,
} from './website-core.js';
import { renderPrintProductPreview } from './print-previews.js';

const PRINT_CATEGORY = 'Print & Custom Studio';

const PRINT_PAGE_ROUTES = {
  All: 'print-studio.html',
  'Photo Printing Services': 'photo-printing.html',
  'Photo Printing with Frames': 'photo-framing.html',
  'PVC Cards Printing': 'pvc-cards.html',
};

const PRINT_SECTION_ORDER = [
  'Photo Printing Services',
  'Photo Printing with Frames',
  'PVC Cards Printing',
];

const SECTION_META = {
  'Photo Printing Services': {
    num: '01',
    key: 'photo',
    icon: 'sparkles',
    image: 'assets/print-studio/cat-photo-printing.jpg',
    imageAlt: 'Photo printing studio desk with Epson photo printer, passport photo sheets, albums, and glossy prints',
    cardDesc: 'Passport photographs, mini prints, postcard prints and standard to oversized photo printing.',
    sectionDesc: 'Lab-grade glossy and matte photo printing in standard and oversized studio formats.',
    badge: 'Photo Printing',
    material: 'Glossy / Matte Photo Paper',
    unitHint: 'Depends on copy count & paper',
    kpiHint: 'Passport to 13×19"',
  },
  'Photo Printing with Frames': {
    num: '02',
    key: 'frame',
    icon: 'layers',
    image: 'assets/print-studio/cat-photo-framing.jpg',
    imageAlt: 'Custom photo framing workshop with wooden and matte frames, frame mouldings, and Epson SureColor printer',
    cardDesc: 'Custom photo frames, print-and-frame combos and certificate framing.',
    sectionDesc: 'Ready-to-hang photo frames, print and frame combos, and certificate printing and framing.',
    badge: 'Photo Framing',
    material: 'Wood / Matte Frame + Glazing',
    unitHint: 'Depends on frame size & moulding',
    kpiHint: 'Frames & combos',
  },
  'PVC Cards Printing': {
    num: '03',
    key: 'pvc',
    icon: 'idCard',
    image: 'assets/print-studio/cat-pvc-cards.jpg',
    imageAlt: 'Epson EcoTank PVC ID card printer printing waterproof CR80 student, corporate, and document cards on a studio desk',
    cardDesc: 'Waterproof CR80 PVC cards for personal, student, employee and business use.',
    sectionDesc: 'Waterproof CR80 smart-card-thickness PVC printing for personal, student and utility cards.',
    badge: 'PVC Cards',
    material: 'Waterproof CR80 (800μm) PVC',
    unitHint: 'Per card · bulk rates available',
    kpiHint: 'CR80 waterproof',
  },
};

const SEARCH_KEYWORDS = {
  'passport-photo': 'passport size photo 35x45mm exam visa glossy matte sheet',
  'mini-photo-print': 'mini photo 2x2 3x4 wallet collage small diary glossy matte',
  'postcard-photo-print': 'postcard 4x6 album glossy matte family photo print',
  'medium-photo-print': 'medium 5x7 6x8 portrait tabletop photo print',
  'premium-photo-print': 'premium 8x10 portrait ceremony studio photo print',
  'a5-photo-print': 'a5 5.8x8.3 borderless photo print sheet',
  'a4-photo-print': 'a4 8.3x11.7 full page portrait wall photo print',
  'a3-photo-print': 'a3 11.7x16.5 wide format poster photo print',
  'large-photo-print': 'large 10x12 12x18 gallery wall photo print',
  'extra-large-photo-print': 'extra large 13x19 super a3 oversized poster photo print',
  'photo-frame': 'photo frame wooden black wall tabletop a5 a4 a3 12x18 13x19',
  'print-frame-combo': 'print frame combo gifting a4 a3 12x18 13x19 custom size',
  'certificate-printing-framing': 'certificate degree award licence printing framing a4 a3 custom',
  'pvc-id-card': 'pvc id card employee staff personal corporate waterproof cr80 lanyard',
  'pvc-student-card': 'pvc student card school college university id waterproof cr80',
  'pvc-aadhaar-card': 'pvc aadhaar adhar uidai card waterproof cr80 reprint',
  'pvc-pan-card': 'pvc pan card income tax nsdl waterproof cr80 reprint',
  'pvc-voter-id': 'pvc voter id epic election card waterproof cr80 reprint',
  'pvc-driving-licence': 'pvc driving licence license dl rto parivahan card waterproof cr80',
  'pvc-business-card': 'pvc business visiting card qr nfc waterproof plastic cr80',
  'pvc-membership-card': 'pvc membership club gym library loyalty card waterproof cr80',
  'custom-pvc-card': 'custom personalized pvc card event pass parking permit qr cr80',
};

const SLUG_ORDER_MAP = new Map([
  'passport-photo',
  'mini-photo-print',
  'postcard-photo-print',
  'medium-photo-print',
  'premium-photo-print',
  'a5-photo-print',
  'a4-photo-print',
  'a3-photo-print',
  'large-photo-print',
  'extra-large-photo-print',
  'photo-frame',
  'print-frame-combo',
  'certificate-printing-framing',
  'pvc-id-card',
  'pvc-student-card',
  'pvc-aadhaar-card',
  'pvc-pan-card',
  'pvc-voter-id',
  'pvc-driving-licence',
  'pvc-business-card',
  'pvc-membership-card',
  'custom-pvc-card',
].map((slug, idx) => [slug, idx]));

const pageMain = document.querySelector('main[data-print-page]');
const lockedCategory = pageMain?.getAttribute('data-print-page') || 'all';
const isDedicatedPage = lockedCategory !== 'all' && PRINT_SECTION_ORDER.includes(lockedCategory);
const navKey = pageMain?.getAttribute('data-nav-key') || 'print-studio';

const params = new URLSearchParams(window.location.search);

function resolveSubParam(raw) {
  if (!raw) return 'All';
  const target = String(raw).trim().toLowerCase();
  const match = PRINT_SECTION_ORDER.find((s) => s.toLowerCase() === target);
  return match || 'All';
}

function normalizeSearch(str) {
  return String(str || '').toLowerCase().replace(/×/g, 'x').replace(/\s+/g, ' ').trim();
}

const state = {
  sub: isDedicatedPage ? lockedCategory : resolveSubParam(params.get('sub')),
  query: params.get('q') ? String(params.get('q')) : '',
};

let printServices = [];

function getOrderedGroups() {
  const presentExtras = Array.from(
    new Set(printServices.map((s) => s.subCategory).filter((sub) => sub && !PRINT_SECTION_ORDER.includes(sub)))
  ).sort();
  return [...PRINT_SECTION_ORDER.filter((sub) => printServices.some((s) => s.subCategory === sub)), ...presentExtras];
}

function syncUrl() {
  const next = new URLSearchParams();
  if (!isDedicatedPage && state.sub !== 'All') next.set('sub', state.sub);
  if (state.query.trim()) next.set('q', state.query.trim());

  const qs = next.toString();
  const basePath = window.location.pathname || PRINT_PAGE_ROUTES[isDedicatedPage ? lockedCategory : 'All'] || 'print-studio.html';
  window.history.replaceState(null, '', qs ? `${basePath}?${qs}` : basePath);

  if (isDedicatedPage) {
    document.title = `${lockedCategory} | One Point Print Studio`;
  } else if (state.sub !== 'All') {
    document.title = `${state.sub} | One Point Print Studio, Lucknow`;
  } else {
    document.title = 'Photo Printing, Framing & PVC Cards Studio | One Point Digital Services, Lucknow';
  }
}

function hydrateStaticIcons() {
  const map = [
    ['psc-hero-wa-icon', 'whatsapp', 16],
    ['psc-hero-arrow-icon', 'arrowRight', 15],
    ['psc-bottom-wa-icon', 'whatsapp', 16],
    ['psc-bottom-phone-icon', 'phone', 15],
    ['psc-bottom-pin-icon', 'mapPin', 15],
  ];
  for (const [id, icon, size] of map) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = iconSvg(icon, size);
  }
}

function renderHero() {
  const groups = getOrderedGroups();
  const scopedList = isDedicatedPage
    ? printServices.filter((s) => s.subCategory === lockedCategory)
    : printServices;

  const infoServices = document.getElementById('ps-info-services');
  if (infoServices && printServices.length) {
    infoServices.textContent = `${printServices.length} Studio Services`;
  }
  const infoCategories = document.getElementById('ps-info-categories');
  if (infoCategories && groups.length) {
    infoCategories.textContent = `${groups.length} Service Categories`;
  }
  const allCountEl = document.getElementById('ps-all-count');
  if (allCountEl && printServices.length) {
    allCountEl.textContent = String(printServices.length);
  }

  // Dedicated sub-page hero elements (/photo-printing, /photo-framing, /pvc-cards)
  const meta = isDedicatedPage ? SECTION_META[lockedCategory] : null;
  const emblem = document.getElementById('ps-hero-emblem');
  if (emblem) emblem.innerHTML = iconSvg(meta?.icon || 'printer', 24);

  const heroCount = document.getElementById('ps-hero-count');
  if (heroCount) {
    heroCount.textContent = isDedicatedPage
      ? `${scopedList.length} ${lockedCategory === 'Photo Printing Services' ? 'PHOTO SIZES' : lockedCategory === 'Photo Printing with Frames' ? 'FRAMING OPTIONS' : 'CARD TYPES'}`
      : `${printServices.length} STUDIO SERVICES`;
  }

  const kpis = document.getElementById('ps-hero-kpis');
  if (kpis && isDedicatedPage) {
    const popularCount = scopedList.filter((s) => s.popular || s.featured).length;
    kpis.innerHTML = `
      <div class="svccat-kpi">
        <span class="svccat-kpi-label">Options</span>
        <strong class="svccat-kpi-val mono">${scopedList.length}</strong>
        <span class="svccat-kpi-hint">${popularCount} popular items</span>
      </div>
      <div class="svccat-kpi">
        <span class="svccat-kpi-label">Finish</span>
        <strong class="svccat-kpi-val mono">${escapeHtml(meta?.badge || 'In-House')}</strong>
        <span class="svccat-kpi-hint">${escapeHtml(meta?.kpiHint || 'Studio grade')}</span>
      </div>
      <div class="svccat-kpi">
        <span class="svccat-kpi-label">Turnaround</span>
        <strong class="svccat-kpi-val mono">Same Day</strong>
        <span class="svccat-kpi-hint">Desk pickup ready</span>
      </div>
    `;
  }

  const waMsg = isDedicatedPage
    ? `Hello One Point Print Studio, I want to send files and get a quote for ${lockedCategory}.`
    : 'Hello One Point Print Studio, I want to send my photo/PDF and get a quote for Photo Printing, Framing, or PVC Cards.';
  const waHref = whatsappLink(waMsg);
  ['ps-hero-wa', 'ps-bottom-wa'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = waHref;
  });
}

function selectCategoryFilter(nextSub, scrollToCatalog = false) {
  if (isDedicatedPage) return;
  state.sub = nextSub;
  syncUrl();
  renderCategoryCards();
  renderSections();
  if (scrollToCatalog) {
    const target = document.getElementById('ps-workspace');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderCategoryCards() {
  const host = document.getElementById('ps-category-cards');
  const allBtn = document.getElementById('ps-all-toggle');
  if (allBtn) {
    const isAll = state.sub === 'All';
    allBtn.classList.toggle('active', isAll);
    allBtn.setAttribute('aria-pressed', String(isAll));
  }
  if (!host || isDedicatedPage) return;

  const groups = getOrderedGroups();
  host.innerHTML = groups.map((sub) => {
    const m = SECTION_META[sub] || {
      num: '00',
      key: 'photo',
      icon: 'printer',
      image: 'assets/print-studio/cat-photo-printing.jpg',
      imageAlt: sub,
      cardDesc: sub,
    };
    const count = printServices.filter((s) => s.subCategory === sub).length;
    const isSelected = state.sub === sub;

    return `
      <button
        type="button"
        role="tab"
        aria-selected="${isSelected}"
        class="psc-cat-card psc-cat-card-${m.key} ${isSelected ? 'active' : ''}"
        data-select-cat="${escapeHtml(sub)}"
      >
        <div class="psc-cat-media">
          <img
            src="${escapeHtml(m.image)}"
            alt="${escapeHtml(m.imageAlt)}"
            width="640"
            height="360"
            loading="lazy"
            class="psc-cat-img"
          >
          <span class="psc-cat-num mono">CATEGORY ${escapeHtml(m.num)}</span>
          <span class="psc-cat-count mono">${count} ${count === 1 ? 'Service' : 'Services'}</span>
        </div>

        <div class="psc-cat-body">
          <div class="psc-cat-title-row">
            <span class="psc-cat-icon" aria-hidden="true">${iconSvg(m.icon, 16)}</span>
            <h3 class="psc-cat-title">${escapeHtml(sub)}</h3>
          </div>
          <p class="psc-cat-desc">${escapeHtml(m.cardDesc)}</p>
          <div class="psc-cat-foot">
            <span class="psc-cat-state">
              ${isSelected ? 'Showing Category · Click to view all' : `Filter ${count} Services`}
            </span>
            <span class="psc-cat-arrow" aria-hidden="true">${iconSvg('arrowRight', 14)}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');

  host.querySelectorAll('[data-select-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = btn.getAttribute('data-select-cat') || 'All';
      const next = state.sub === picked ? 'All' : picked;
      selectCategoryFilter(next, next !== 'All');
    });
  });
}

function renderDedicatedTabs() {
  const host = document.getElementById('ps-cat-tabs');
  if (!host || !isDedicatedPage) return;
  const tabs = ['All', ...getOrderedGroups()];

  host.innerHTML = tabs.map((tab) => {
    const count = tab === 'All'
      ? printServices.length
      : printServices.filter((s) => s.subCategory === tab).length;
    const isActive = tab === lockedCategory;
    const href = PRINT_PAGE_ROUTES[tab] || 'print-studio.html';
    return `
      <a
        href="${href}"
        class="ps-cat-tab ${isActive ? 'active' : ''}"
        ${isActive ? 'aria-current="page"' : ''}
      >
        <span>${tab === 'All' ? 'All Studio' : escapeHtml(tab)}</span>
        <span class="ps-cat-tab-count mono">${count}</span>
      </a>
    `;
  }).join('');
}

function renderActiveChips() {
  const host = document.getElementById('ps-active-chips');
  if (!host) return;

  const chips = [];
  if (!isDedicatedPage && state.sub !== 'All') {
    chips.push({ key: 'sub', label: state.sub });
  }
  if (state.query.trim()) {
    chips.push({ key: 'query', label: `"${state.query.trim()}"` });
  }

  if (!chips.length) {
    host.innerHTML = '';
    return;
  }

  host.innerHTML = `
    ${chips.map((c) => `
      <button type="button" class="psc-filter-chip" data-clear-filter="${c.key}">
        <span>${escapeHtml(c.label)}</span>
        <span aria-hidden="true">${iconSvg('x', 12)}</span>
      </button>
    `).join('')}
    <button type="button" class="psc-reset-link" id="ps-reset-all-btn">Reset All</button>
  `;

  host.querySelectorAll('[data-clear-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-clear-filter');
      if (key === 'sub') {
        selectCategoryFilter('All', false);
      } else if (key === 'query') {
        clearSearchOnly();
      }
    });
  });

  const resetBtn = document.getElementById('ps-reset-all-btn');
  if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
}

function clearSearchOnly() {
  state.query = '';
  const input = document.getElementById('ps-search');
  const clearBtn = document.getElementById('ps-search-clear');
  if (input) input.value = '';
  if (clearBtn) clearBtn.hidden = true;
  syncUrl();
  renderSections();
}

function resetAllFilters() {
  state.query = '';
  if (!isDedicatedPage) state.sub = 'All';
  const input = document.getElementById('ps-search');
  const clearBtn = document.getElementById('ps-search-clear');
  if (input) input.value = '';
  if (clearBtn) clearBtn.hidden = true;
  syncUrl();
  renderCategoryCards();
  renderSections();
}

function sortPrintList(list) {
  return [...list].sort((a, b) => {
    const ia = SLUG_ORDER_MAP.has(a.slug) ? SLUG_ORDER_MAP.get(a.slug) : 999;
    const ib = SLUG_ORDER_MAP.has(b.slug) ? SLUG_ORDER_MAP.get(b.slug) : 999;
    return ia - ib || String(a.name || '').localeCompare(String(b.name || ''));
  });
}

function matchesSearch(service, normalizedQuery) {
  if (!normalizedQuery) return true;
  const meta = SECTION_META[service.subCategory] || {};
  const extraKw = SEARCH_KEYWORDS[service.slug] || '';
  const hay = normalizeSearch(
    `${service.name} ${service.variant || ''} ${service.subCategory || ''} ${service.description || ''} ${service.slug} ${meta.material || ''} ${extraKw}`
  );
  const terms = normalizedQuery.split(' ').filter(Boolean);
  return terms.every((term) => hay.includes(term));
}

function formatStudioPricing(s) {
  const numPrice = Number(s.price ?? s.pricing?.payableAmount ?? 0);
  if (!Number.isFinite(numPrice) || numPrice <= 0) {
    return { isQuoteOnly: true, display: 'Request Custom Quote', sub: 'Confirm size & quantity' };
  }
  const raw = getDisplayPrice(s);
  const model = s.pricingModel || s.pricing?.model || 'starting_from';
  const meta = SECTION_META[s.subCategory] || {};
  if (model === 'starting_from') {
    const cleaned = String(raw).replace(/^From\s+/i, '').trim();
    return {
      isQuoteOnly: false,
      display: `From ${cleaned}`,
      sub: meta.unitHint || 'Final quote by size & quantity',
    };
  }
  return {
    isQuoteOnly: false,
    display: raw,
    sub: 'Verified studio desk rate',
  };
}

function renderProductCard(s) {
  const meta = SECTION_META[s.subCategory] || {
    badge: 'Studio Print',
    material: 'In-House Studio Print',
    key: 'photo',
  };
  const spec = s.variant && s.variant !== 'Standard' ? s.variant : (s.subCategory || 'Studio Format');
  const priceInfo = formatStudioPricing(s);
  const detailHref = serviceDetailUrl(s.slug);
  const orderHref = applyUrl(s.slug);
  const waMsg = `Hello One Point Print Studio, I want a quote / order for "${s.name}" (${spec}).`;

  return `
    <article class="psc-card psc-card-${meta.key}" data-service-slug="${escapeHtml(s.slug)}">
      <a href="${detailHref}" class="psc-card-visual-link" aria-label="View details for ${escapeHtml(s.name)}">
        ${renderPrintProductPreview(s)}
      </a>

      <div class="psc-card-content">
        <div class="psc-card-badges">
          <span class="psc-cat-badge">${escapeHtml(meta.badge)}</span>
          ${s.popular ? '<span class="psc-pop-badge">Popular</span>' : ''}
        </div>

        <h3 class="psc-card-title">
          <a href="${detailHref}">${escapeHtml(s.name)}</a>
        </h3>

        <div class="psc-card-format mono">${escapeHtml(spec)}</div>

        <p class="psc-card-desc">${escapeHtml(s.description || `${s.name} (${spec}) printed in-house with proof preview.`)}</p>

        <dl class="psc-card-specs">
          <div class="psc-spec-row">
            <dt>Material</dt>
            <dd>${escapeHtml(meta.material)}</dd>
          </div>
          <div class="psc-spec-row">
            <dt>Turnaround</dt>
            <dd>${escapeHtml(s.duration || 'Same day')}</dd>
          </div>
        </dl>

        <div class="psc-card-price-row">
          <span class="psc-price-val ${priceInfo.isQuoteOnly ? 'is-quote' : 'mono'}">${escapeHtml(priceInfo.display)}</span>
          <span class="psc-price-sub">${escapeHtml(priceInfo.sub)}</span>
        </div>

        <div class="psc-card-actions">
          <a href="${orderHref}" class="psc-btn-order">Get Quote / Order</a>
          <a href="${detailHref}" class="psc-btn-details">View Details</a>
          <a
            href="${whatsappLink(waMsg)}"
            target="_blank"
            rel="noopener noreferrer"
            class="psc-btn-wa-icon"
            title="Send file on WhatsApp for ${escapeHtml(s.name)}"
            aria-label="Send file on WhatsApp for ${escapeHtml(s.name)}"
          >
            ${iconSvg('whatsapp', 16)}
          </a>
        </div>
      </div>
    </article>
  `;
}

function renderSections() {
  const host = document.getElementById('ps-sections');
  const countEl = document.getElementById('ps-count-label');
  if (!host) return;

  const q = normalizeSearch(state.query);
  const targetSub = isDedicatedPage ? lockedCategory : state.sub;

  const filtered = sortPrintList(
    printServices.filter((s) => {
      if (targetSub !== 'All' && s.subCategory !== targetSub) return false;
      return matchesSearch(s, q);
    })
  );

  if (countEl) {
    const scope = targetSub === 'All'
      ? `across ${getOrderedGroups().length || 3} print studio categories`
      : `in ${targetSub}`;
    countEl.innerHTML = filtered.length
      ? `Showing <strong class="mono">${filtered.length}</strong> of <strong class="mono">${targetSub === 'All' ? printServices.length : printServices.filter((s) => s.subCategory === targetSub).length}</strong> services ${escapeHtml(scope)}`
      : `No matching services found ${escapeHtml(scope)}`;
  }

  renderActiveChips();

  if (!filtered.length) {
    const allMatchesCount = targetSub !== 'All' && q
      ? printServices.filter((s) => matchesSearch(s, q)).length
      : 0;
    const waText = state.query.trim()
      ? `Hello One Point Print Studio, I searched for "${state.query.trim()}" — can you help with this custom print order?`
      : `Hello One Point Print Studio, I need custom printing assistance under ${targetSub}.`;

    host.innerHTML = `
      <div class="psc-empty">
        <div class="psc-empty-icon" aria-hidden="true">${iconSvg('printer', 24)}</div>
        <h3>No matching print service found</h3>
        <p>
          ${allMatchesCount > 0
            ? `We found ${allMatchesCount} matching ${allMatchesCount === 1 ? 'service' : 'services'} in other Print Studio categories.`
            : 'Try another size or keyword (such as 4x6, A4, frame, or PVC), or send your exact requirement directly on WhatsApp.'}
        </p>
        <div class="psc-empty-actions">
          ${allMatchesCount > 0
            ? `<button type="button" class="psc-btn-primary" id="ps-search-all-cats">Show ${allMatchesCount} Matches in All Categories</button>`
            : `<button type="button" class="psc-btn-primary" id="ps-empty-reset">Reset All Filters</button>`
          }
          <a href="${whatsappLink(waText)}" target="_blank" rel="noopener noreferrer" class="psc-btn-secondary">WhatsApp Print Studio</a>
        </div>
      </div>
    `;
    const resetBtn = document.getElementById('ps-empty-reset');
    if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
    const searchAllBtn = document.getElementById('ps-search-all-cats');
    if (searchAllBtn) searchAllBtn.addEventListener('click', () => selectCategoryFilter('All', false));
    return;
  }

  if (isDedicatedPage) {
    host.innerHTML = `<div class="psc-product-grid">${filtered.map(renderProductCard).join('')}</div>`;
    return;
  }

  const activeGroups = targetSub === 'All'
    ? getOrderedGroups().filter((g) => filtered.some((s) => s.subCategory === g))
    : [targetSub];

  host.innerHTML = activeGroups.map((group) => {
    const items = filtered.filter((s) => s.subCategory === group);
    if (!items.length) return '';
    const meta = SECTION_META[group] || { num: '00', key: 'photo', icon: 'printer', sectionDesc: group };
    const pageHref = PRINT_PAGE_ROUTES[group] || 'print-studio.html';

    return `
      <section class="psc-group psc-group-${meta.key}" aria-label="${escapeHtml(group)}">
        <header class="psc-group-head">
          <div class="psc-group-lead">
            <span class="psc-group-icon" aria-hidden="true">${iconSvg(meta.icon, 20)}</span>
            <div>
              <div class="psc-group-meta mono">
                <span>CATEGORY ${escapeHtml(meta.num)}</span>
                <span aria-hidden="true">·</span>
                <span>${items.length} ${items.length === 1 ? 'SERVICE' : 'SERVICES'}</span>
              </div>
              <h2 class="psc-group-title">${escapeHtml(group)}</h2>
              <p class="psc-group-sub">${escapeHtml(meta.sectionDesc)}</p>
            </div>
          </div>

          <a href="${pageHref}" class="psc-group-link">
            <span>Open ${escapeHtml(meta.badge)} Page</span>
            ${iconSvg('arrowRight', 13)}
          </a>
        </header>

        <div class="psc-product-grid">
          ${items.map(renderProductCard).join('')}
        </div>
      </section>
    `;
  }).join('');
}

function renderAll() {
  renderHero();
  renderCategoryCards();
  renderDedicatedTabs();
  renderSections();
}

function bindControls() {
  hydrateStaticIcons();

  const searchIconEl = document.getElementById('ps-search-icon');
  const searchClearEl = document.getElementById('ps-search-clear');
  const searchInput = document.getElementById('ps-search');
  const allToggle = document.getElementById('ps-all-toggle');

  if (searchIconEl) searchIconEl.innerHTML = iconSvg('search', 16);
  if (searchClearEl) searchClearEl.innerHTML = iconSvg('x', 14);

  if (allToggle && !isDedicatedPage) {
    allToggle.addEventListener('click', () => selectCategoryFilter('All', false));
  }

  if (searchInput) {
    searchInput.value = state.query;
    if (searchClearEl) searchClearEl.hidden = !state.query.trim();

    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      if (searchClearEl) searchClearEl.hidden = !state.query.trim();
      syncUrl();
      renderSections();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        clearSearchOnly();
      }
    });
  }

  if (searchClearEl && searchInput) {
    searchClearEl.addEventListener('click', () => {
      clearSearchOnly();
      searchInput.focus();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  });
}

(async function initPrintStudio() {
  await mountSiteShell(navKey);
  bindControls();
  renderHero();
  syncUrl();

  try {
    const live = await fetchLiveServices();
    printServices = live.filter((s) => s.category === PRINT_CATEGORY);
    renderAll();
    syncUrl();
  } catch (err) {
    const host = document.getElementById('ps-sections');
    if (host) {
      host.innerHTML = `
        <div class="psc-empty">
          <div class="psc-empty-icon" aria-hidden="true">${iconSvg('alertCircle', 24)}</div>
          <h3>Unable to load Print Studio catalog</h3>
          <p>${escapeHtml(err.message || 'Please refresh the page to retry.')}</p>
          <div class="psc-empty-actions">
            <button type="button" class="psc-btn-primary" onclick="window.location.reload()">Retry</button>
          </div>
        </div>
      `;
    }
  }
})();
