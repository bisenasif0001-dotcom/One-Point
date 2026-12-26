import {
  OPDS_SITE,
  applyUrl,
  escapeHtml,
  fetchLiveServices,
  formatMoney,
  getDisplayPrice,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
  whatsappLink,
} from './website-core.js';

const DEDICATED_PORTAL_CATEGORIES = ['Education & Career', 'Print & Custom Studio'];
const CITIZEN_DESKS = OPDS_SITE.activeCategories.filter(
  (c) => !DEDICATED_PORTAL_CATEGORIES.includes(c)
);

const CITIZEN_PRIORITY_SLUGS = new Map([
  'new-pan',
  'income-certificate',
  'caste-certificate',
  'domicile-certificate',
  'voter-id',
  'passport-assistance',
  'driving-license',
  'ration-card',
  'ayushman-card',
  'gst-registration',
  'aadhaar-pvc-card',
  'birth-certificate',
  'msme-registration',
  'itr-filing-consultancy',
  'police-verification',
  'tatkal-passport',
  'fssai',
  'e-epic-download',
  'pan-correction',
  'aadhaar-appointment-assistance',
  'learners-licence-online-application-support',
  'rc-transfer-assistance',
  'pm-kisan',
  'ews-certificate',
  'passport-renewal',
  'pcc-guidance',
  'company-registration',
  'trademark',
].map((slug, idx) => [slug, idx]));

const CATEGORY_META = {
  All: {
    num: 'ALL',
    icon: 'layers',
    title: 'Citizen & Business Services',
    scope: 'Verified PAN, Aadhaar, Certificates, Passport, RTO, Welfare, Police & GST facilitation in Lucknow with clear government & desk fee splits.',
    highlight: '7 Citizen & Business Desks · Live DB Sync',
  },
  'Identity Cards': {
    num: '01',
    icon: 'idCard',
    title: 'Identity Cards',
    scope: 'New PAN & correction, Aadhaar appointment & PVC card, Voter ID / e-EPIC, Family ID & UDID facilitation with pre-submission checks.',
    highlight: 'PAN · Aadhaar · Voter ID · UDID',
  },
  'Govt Certificates': {
    num: '02',
    icon: 'fileText',
    title: 'Govt Certificates',
    scope: 'Income, Caste, Domicile, Birth, Death & EWS certificate preparation with e-District document verification and live tracking.',
    highlight: 'Income · Caste · Domicile · Birth',
  },
  'Passport & PCC': {
    num: '03',
    icon: 'globe',
    title: 'Passport & PCC',
    scope: 'Fresh passport, Tatkaal, renewal, minor passport & Police Clearance Certificate (PCC) appointment and file preparation.',
    highlight: 'Fresh · Tatkaal · Renewal · PCC',
  },
  'Driving & RTO': {
    num: '04',
    icon: 'car',
    title: 'Driving & RTO',
    scope: 'Learner & Driving Licence, RC transfer, HSRP number plate booking, challan assistance and Parivahan portal services.',
    highlight: 'DL · Learner · RC · HSRP · Challan',
  },
  'Ration & Welfare': {
    num: '05',
    icon: 'heart',
    title: 'Ration & Welfare',
    scope: 'Ration card addition/correction, Ayushman Bharat Golden Card, pension applications, PM Kisan & state welfare schemes.',
    highlight: 'Ration · Ayushman · Pension · PM Kisan',
  },
  'Police & Legal': {
    num: '06',
    icon: 'shield',
    title: 'Police & Legal',
    scope: 'Character & tenant police verification, online complaint filing, cyber fraud reporting and legal affidavit drafting support.',
    highlight: 'Verification · FIR · Cyber · Drafting',
  },
  'Business, Tax & GST': {
    num: '07',
    icon: 'briefcase',
    title: 'Business, Tax & GST',
    scope: 'GST registration & filing, MSME Udyam, ITR consultancy, FSSAI licence, DSC Class 3, Shop Act and company setup.',
    highlight: 'GST · ITR · MSME · FSSAI · DSC',
  },
  'Education & Career': {
    num: '08',
    icon: 'graduationCap',
    title: 'Education & Career',
    scope: 'UP Board, CBSE, University & competitive exam forms, school/college admissions, UP & NSP scholarships, admit cards, student certificates & photo/signature resize.',
    highlight: 'Exam Forms · Admissions · Scholarships · Certificates',
  },
  'Print & Custom Studio': {
    num: '09',
    icon: 'printer',
    title: 'Print & Custom Studio',
    scope: 'Photo printing from Passport to 13×19 inch, custom photo & certificate framing, and durable PVC card printing in Lucknow.',
    highlight: 'Photo Prints · Frames · PVC Cards',
  },
};

const MODEL_OPTIONS = [
  { id: 'all', label: 'All Fee Models' },
  { id: 'all_inclusive', label: 'All Inclusive' },
  { id: 'service_charge_plus_actual', label: 'Desk Fee + Actual Govt' },
  { id: 'starting_from', label: 'Scope Review Quote' },
];

const LIST_ICON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>';
const SLIDERS_ICON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="21" y2="21"/><line x1="4" x2="20" y1="14" y2="14"/><line x1="4" x2="20" y1="7" y2="7"/><circle cx="8" cy="7" r="2"/><circle cx="15" cy="14" r="2"/><circle cx="10" cy="21" r="2"/></svg>';

const PAGE_SIZE = 15;

function resolveCategoryParam(raw) {
  if (!raw) return 'All';
  const target = String(raw).trim().toLowerCase();
  const match = OPDS_SITE.activeCategories.find((c) => c.toLowerCase() === target);
  return match || 'All';
}

const VALID_MODELS = new Set(MODEL_OPTIONS.map((m) => m.id));
const VALID_SORTS = new Set(['popular', 'price-asc', 'price-desc', 'name']);

const params = new URLSearchParams(window.location.search);

const resolvedInitialCat = resolveCategoryParam(params.get('category'));
if (resolvedInitialCat === 'Print & Custom Studio' || resolvedInitialCat === 'Education & Career') {
  const forward = new URLSearchParams();
  if (params.get('sub')) forward.set('sub', params.get('sub'));
  if (params.get('q')) forward.set('q', params.get('q'));
  const qs = forward.toString();
  const dest = resolvedInitialCat === 'Print & Custom Studio' ? 'print-studio.html' : 'student-corner.html';
  window.location.replace(qs ? `${dest}?${qs}` : dest);
}

const state = {
  category: resolveCategoryParam(params.get('category')),
  subCategory: params.get('sub') ? String(params.get('sub')).trim() : 'All',
  model: VALID_MODELS.has(params.get('model')) ? params.get('model') : 'all',
  query: params.get('q') ? String(params.get('q')) : '',
  sort: VALID_SORTS.has(params.get('sort')) ? params.get('sort') : 'popular',
  popularOnly: params.get('popular') === '1',
  view: params.get('view') === 'list' ? 'list' : 'grid',
  visibleCount: PAGE_SIZE,
};

let allServices = [];

function getPricingModel(s) {
  return s?.pricingModel || s?.pricing?.model || 'all_inclusive';
}

function isScopeReview(s) {
  return getPricingModel(s) === 'starting_from';
}

function formatCardPrice(s) {
  const raw = getDisplayPrice(s);
  if (isScopeReview(s)) {
    const cleaned = String(raw).replace(/^From\s+/i, '').trim();
    return `From ${cleaned}`;
  }
  return raw;
}

function getCompactFeeLabel(s) {
  if (isScopeReview(s)) {
    return { text: 'Scope Quote', tone: 'gold' };
  }
  const gov = Number(s.governmentFee ?? s.pricing?.governmentFee ?? 0);
  if (gov > 0) {
    return { text: 'Govt + Desk', tone: 'blue' };
  }
  if (getPricingModel(s) === 'service_charge_plus_actual') {
    return { text: 'Desk + Govt', tone: 'amber' };
  }
  return { text: 'All Inclusive', tone: 'emerald' };
}

function getFallbackDescription(s) {
  if (s.description) return s.description;
  const cat = s.category || '';
  const name = s.name || 'Service';
  if (cat === 'Identity Cards') {
    return `Assisted ${name} application, document verification & acknowledgement tracking.`;
  }
  if (cat === 'Business, Tax & GST') {
    return `Guided ${name} filing, compliance check & acknowledgement delivery.`;
  }
  if (cat === 'Print & Custom Studio') {
    return `Studio-grade ${name} with proof preview and clear Lucknow desk pricing.`;
  }
  return `Assisted ${name} preparation with operator verification and live status tracking.`;
}

function getCategoryPool() {
  return state.category === 'All'
    ? allServices
    : allServices.filter((s) => s.category === state.category);
}

function syncUrl() {
  const next = new URLSearchParams();
  if (state.category !== 'All') next.set('category', state.category);
  if (state.subCategory !== 'All') next.set('sub', state.subCategory);
  if (state.model !== 'all') next.set('model', state.model);
  if (state.query.trim()) next.set('q', state.query.trim());
  if (state.sort !== 'popular') next.set('sort', state.sort);
  if (state.popularOnly) next.set('popular', '1');
  if (state.view === 'list') next.set('view', 'list');

  const qs = next.toString();
  const basePath = window.location.pathname || 'services.html';
  const targetUrl = qs ? `${basePath}?${qs}` : basePath;
  window.history.replaceState(null, '', targetUrl);

  document.title = state.category === 'All'
    ? 'All Citizen & Business Services | One Point Digital Services'
    : `${state.category} Services | One Point Digital Services`;
}

function renderHero() {
  const meta = CATEGORY_META[state.category] || CATEGORY_META.All;
  const pool = getCategoryPool();
  const popularCount = pool.filter((s) => s.popular || s.featured).length;

  const breadcrumbEl = document.getElementById('svc-breadcrumb');
  if (breadcrumbEl) {
    breadcrumbEl.innerHTML = state.category === 'All'
      ? '<a href="index.html">Home</a><span>/</span><span>Citizen Services</span>'
      : `<a href="index.html">Home</a><span>/</span><a href="services.html" id="svc-bc-all">Citizen Services</a><span>/</span><span>${escapeHtml(state.category)}</span>`;
    const bcAll = document.getElementById('svc-bc-all');
    if (bcAll) {
      bcAll.addEventListener('click', (e) => {
        e.preventDefault();
        selectCategory('All');
      });
    }
  }

  const deskLabel = document.getElementById('svc-hero-desk-label');
  if (deskLabel) {
    deskLabel.textContent = state.category === 'All'
      ? '7 CITIZEN & BUSINESS DESKS · LIVE CATALOG'
      : `DESK ${meta.num} · ${state.category.toUpperCase()}`;
  }

  const eyebrowCount = document.getElementById('svc-hero-eyebrow-count');
  if (eyebrowCount) {
    eyebrowCount.textContent = pool.length ? `${pool.length} ACTIVE SERVICES` : 'LIVE DB SYNC';
  }

  const emblem = document.getElementById('svc-hero-emblem');
  if (emblem) {
    emblem.innerHTML = iconSvg(meta.icon, 24);
  }

  const titleEl = document.getElementById('svc-hero-title');
  if (titleEl) {
    titleEl.textContent = meta.title;
  }

  const subEl = document.getElementById('svc-hero-sub');
  if (subEl) {
    subEl.textContent = meta.scope;
  }

  const trustCountEl = document.getElementById('svc-hero-trust-count');
  if (trustCountEl) {
    trustCountEl.textContent = pool.length
      ? `${pool.length} Verified Services`
      : 'Verified Citizen Catalog';
  }

  const trustSubEl = document.getElementById('svc-hero-trust-sub');
  if (trustSubEl) {
    trustSubEl.textContent = state.category === 'All'
      ? `Across ${CITIZEN_DESKS.length} Citizen & Business Desks · ${popularCount} most requested`
      : `${meta.highlight || state.category} · ${popularCount} most requested`;
  }

  const waMessage = state.category === 'All'
    ? 'Hello One Point Digital Services, I need help choosing a citizen or business service.'
    : `Hello One Point Digital Services, I need assistance with ${state.category} services.`;
  const bottomWa = document.getElementById('svc-bottom-wa');
  if (bottomWa) bottomWa.href = whatsappLink(waMessage);
}

function selectCategory(cat, shouldScroll = false) {
  if (cat === 'Print & Custom Studio') {
    window.location.href = 'print-studio.html';
    return;
  }
  if (cat === 'Education & Career') {
    window.location.href = 'student-corner.html';
    return;
  }
  state.category = CITIZEN_DESKS.includes(cat) ? cat : 'All';
  state.subCategory = 'All';
  state.visibleCount = PAGE_SIZE;
  syncUrl();
  renderAll();
  if (shouldScroll && window.scrollY > 240) {
    const target = document.getElementById('svc-workspace');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderCategoryNavs() {
  const railHost = document.getElementById('svc-cat-list');
  const mobileHost = document.getElementById('svc-mobile-cats');
  const totalEl = document.getElementById('svc-rail-total');
  if (totalEl) totalEl.textContent = String(allServices.length);

  const cats = ['All', ...CITIZEN_DESKS];

  if (railHost) {
    railHost.innerHTML = cats.map((cat) => {
      const meta = CATEGORY_META[cat] || CATEGORY_META.All;
      const count = cat === 'All'
        ? allServices.length
        : allServices.filter((s) => s.category === cat).length;
      const isActive = state.category === cat;
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          class="svccat-cat-btn ${isActive ? 'active' : ''}"
          data-cat="${escapeHtml(cat)}"
        >
          <span class="svccat-cat-btn-left">
            <span class="svccat-cat-icon" aria-hidden="true">${iconSvg(meta.icon, 14)}</span>
            <span class="svccat-cat-name">${cat === 'All' ? 'All Citizen Desks' : escapeHtml(cat)}</span>
          </span>
          <span class="svccat-cat-count mono">${count}</span>
        </button>
      `;
    }).join('');

    railHost.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => selectCategory(btn.getAttribute('data-cat') || 'All', true));
    });
  }

  if (mobileHost) {
    mobileHost.innerHTML = cats.map((cat) => {
      const meta = CATEGORY_META[cat] || CATEGORY_META.All;
      const count = cat === 'All'
        ? allServices.length
        : allServices.filter((s) => s.category === cat).length;
      const isActive = state.category === cat;
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          class="svccat-mcat-pill ${isActive ? 'active' : ''}"
          data-cat="${escapeHtml(cat)}"
        >
          <span aria-hidden="true">${iconSvg(meta.icon, 14)}</span>
          <span>${cat === 'All' ? 'All Citizen Desks' : escapeHtml(cat)}</span>
          <span class="svccat-mcat-count mono">${count}</span>
        </button>
      `;
    }).join('');

    mobileHost.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => selectCategory(btn.getAttribute('data-cat') || 'All'));
    });

    const activePill = mobileHost.querySelector('.svccat-mcat-pill.active');
    if (activePill && typeof activePill.scrollIntoView === 'function') {
      activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }
}

function renderModelFilters() {
  const pool = getCategoryPool();
  const railModelHost = document.getElementById('svc-model-list');
  const mobileModelSel = document.getElementById('svc-mobile-model');
  const popToggle = document.getElementById('svc-popular-toggle');
  const popCountEl = document.getElementById('svc-popular-count');
  const mobilePopToggle = document.getElementById('svc-mobile-popular');
  const filterBadge = document.getElementById('svc-mobile-filter-badge');

  if (railModelHost) {
    railModelHost.innerHTML = MODEL_OPTIONS.map((opt) => {
      const count = opt.id === 'all'
        ? pool.length
        : pool.filter((s) => getPricingModel(s) === opt.id).length;
      const isActive = state.model === opt.id;
      return `
        <button
          type="button"
          class="svccat-model-btn ${isActive ? 'active' : ''}"
          data-model="${opt.id}"
          aria-pressed="${isActive}"
        >
          <span>${escapeHtml(opt.label)}</span>
          <span class="svccat-model-count mono">${count}</span>
        </button>
      `;
    }).join('');

    railModelHost.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.model = btn.getAttribute('data-model') || 'all';
        state.visibleCount = PAGE_SIZE;
        syncUrl();
        renderModelFilters();
        renderGrid();
      });
    });
  }

  if (mobileModelSel) {
    mobileModelSel.value = state.model;
  }

  const popularCount = pool.filter((s) => s.popular || s.featured).length;
  if (popCountEl) {
    popCountEl.textContent = `${popularCount} highlighted`;
  }
  if (popToggle) {
    popToggle.classList.toggle('active', state.popularOnly);
    popToggle.setAttribute('aria-pressed', String(state.popularOnly));
  }
  if (mobilePopToggle) {
    mobilePopToggle.classList.toggle('active', state.popularOnly);
    mobilePopToggle.setAttribute('aria-pressed', String(state.popularOnly));
  }

  if (filterBadge) {
    const activeExtras = (state.model !== 'all' ? 1 : 0) + (state.popularOnly ? 1 : 0);
    filterBadge.hidden = activeExtras === 0;
    filterBadge.textContent = String(activeExtras);
  }
}

function renderSubCats() {
  const host = document.getElementById('svc-subcat-bar');
  if (!host) return;

  if (state.category === 'All') {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }

  const pool = getCategoryPool();
  const subCounts = new Map();
  pool.forEach((s) => {
    if (s.subCategory && s.subCategory !== state.category) {
      subCounts.set(s.subCategory, (subCounts.get(s.subCategory) || 0) + 1);
    }
  });
  const subs = Array.from(subCounts.keys()).sort();

  if (!subs.length) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }

  host.hidden = false;
  host.innerHTML = [
    `<button type="button" role="tab" aria-selected="${state.subCategory === 'All'}" class="svccat-sub-chip ${state.subCategory === 'All' ? 'active' : ''}" data-sub="All">All ${escapeHtml(state.category)} <span class="mono">${pool.length}</span></button>`,
    ...subs.map((sub) => `
      <button type="button" role="tab" aria-selected="${state.subCategory === sub}" class="svccat-sub-chip ${state.subCategory === sub ? 'active' : ''}" data-sub="${escapeHtml(sub)}">
        ${escapeHtml(sub)} <span class="mono">${subCounts.get(sub)}</span>
      </button>
    `),
  ].join('');

  host.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.subCategory = btn.getAttribute('data-sub') || 'All';
      state.visibleCount = PAGE_SIZE;
      syncUrl();
      renderSubCats();
      renderGrid();
    });
  });
}

function renderActiveChips() {
  const host = document.getElementById('svc-active-chips');
  if (!host) return;

  const chips = [];
  if (state.category !== 'All') {
    chips.push({ key: 'category', label: `Desk: ${state.category}` });
  }
  if (state.subCategory !== 'All') {
    chips.push({ key: 'sub', label: `Sub: ${state.subCategory}` });
  }
  if (state.model !== 'all') {
    const found = MODEL_OPTIONS.find((m) => m.id === state.model);
    chips.push({ key: 'model', label: found ? found.label : state.model });
  }
  if (state.popularOnly) {
    chips.push({ key: 'popular', label: 'Popular & Featured' });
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
      <button type="button" class="svccat-active-chip" data-clear-key="${c.key}">
        <span>${escapeHtml(c.label)}</span>
        <span aria-hidden="true">${iconSvg('x', 12)}</span>
      </button>
    `).join('')}
    <button type="button" class="svccat-reset-btn" id="svc-reset-all-btn">Reset all</button>
  `;

  host.querySelectorAll('[data-clear-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-clear-key');
      if (key === 'category') {
        state.category = 'All';
        state.subCategory = 'All';
      } else if (key === 'sub') {
        state.subCategory = 'All';
      } else if (key === 'model') {
        state.model = 'all';
      } else if (key === 'popular') {
        state.popularOnly = false;
      } else if (key === 'query') {
        state.query = '';
        const input = document.getElementById('svc-search');
        const clearBtn = document.getElementById('svc-search-clear');
        if (input) input.value = '';
        if (clearBtn) clearBtn.hidden = true;
      }
      state.visibleCount = PAGE_SIZE;
      syncUrl();
      renderAll();
    });
  });

  const resetBtn = document.getElementById('svc-reset-all-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetAllFilters);
  }
}

function resetAllFilters() {
  state.category = 'All';
  state.subCategory = 'All';
  state.model = 'all';
  state.query = '';
  state.popularOnly = false;
  state.sort = 'popular';
  state.visibleCount = PAGE_SIZE;

  const input = document.getElementById('svc-search');
  const clearBtn = document.getElementById('svc-search-clear');
  const sortSel = document.getElementById('svc-sort');
  if (input) input.value = '';
  if (clearBtn) clearBtn.hidden = true;
  if (sortSel) sortSel.value = 'popular';

  syncUrl();
  renderAll();
}

function getFilteredServices() {
  const q = state.query.trim().toLowerCase();
  const list = allServices.filter((s) => {
    if (state.category !== 'All' && s.category !== state.category) return false;
    if (state.subCategory !== 'All' && s.subCategory !== state.subCategory) return false;
    if (state.model !== 'all' && getPricingModel(s) !== state.model) return false;
    if (state.popularOnly && !s.popular && !s.featured) return false;
    if (q) {
      const docsText = Array.isArray(s.requiredDocs) ? s.requiredDocs.join(' ') : '';
      const haystack = `${s.name} ${s.category} ${s.subCategory || ''} ${s.slug} ${s.description || ''} ${docsText}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === 'name') {
    list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  } else if (state.sort === 'price-asc') {
    list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0) || String(a.name || '').localeCompare(String(b.name || '')));
  } else if (state.sort === 'price-desc') {
    list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0) || String(a.name || '').localeCompare(String(b.name || '')));
  } else {
    list.sort((a, b) => {
      const aPrio = CITIZEN_PRIORITY_SLUGS.has(a.slug) ? CITIZEN_PRIORITY_SLUGS.get(a.slug) : Number.MAX_SAFE_INTEGER;
      const bPrio = CITIZEN_PRIORITY_SLUGS.has(b.slug) ? CITIZEN_PRIORITY_SLUGS.get(b.slug) : Number.MAX_SAFE_INTEGER;
      if (aPrio !== bPrio) return aPrio - bPrio;
      const score = (x) => (x.featured ? 3 : 0) + (x.popular ? 2 : 0) + (x.homepageVisibility ? 1 : 0);
      return score(b) - score(a) || String(a.name || '').localeCompare(String(b.name || ''));
    });
  }

  return list;
}

function renderCard(s) {
  const fee = getCompactFeeLabel(s);
  const scopeReview = isScopeReview(s);
  const docs = Array.isArray(s.requiredDocs) ? s.requiredDocs : [];
  const tagLabel = state.category === 'All'
    ? s.category
    : (s.subCategory && s.subCategory !== s.category ? s.subCategory : s.category);
  const docsSummary = docs.length
    ? `${docs.length} ${docs.length === 1 ? 'doc' : 'docs'} required`
    : 'Checklist on detail';
  const docsTitle = docs.length ? `Required: ${docs.join(', ')}` : 'View document checklist on detail page';
  const waHref = whatsappLink(`Hello One Point Desk, I need help with ${s.name}.`);

  return `
    <article class="svccat-card">
      <div class="svccat-card-top">
        <div class="svccat-card-kicker">
          <span class="svccat-tag" title="${escapeHtml(tagLabel)}">${escapeHtml(tagLabel)}</span>
          ${s.popular || s.featured ? '<span class="svccat-pop-chip">Popular</span>' : ''}
        </div>
        <div class="svccat-price-col">
          <span class="svccat-price mono">${escapeHtml(formatCardPrice(s))}</span>
          <span class="svccat-fee-sub svccat-fee-sub-${fee.tone}">${escapeHtml(fee.text)}</span>
        </div>
      </div>

      <div class="svccat-card-body">
        <h3 class="svccat-card-title">
          <a href="${serviceDetailUrl(s.slug)}">${escapeHtml(s.name)}</a>
        </h3>
        <p class="svccat-card-desc">${escapeHtml(getFallbackDescription(s))}</p>
      </div>

      <div class="svccat-meta-line">
        <span class="svccat-meta-item">
          ${iconSvg('clock', 13)}
          <span>${escapeHtml(s.duration || '1–3 days')}</span>
        </span>
        <span class="svccat-meta-item svccat-meta-docs" title="${escapeHtml(docsTitle)}">
          ${iconSvg('fileText', 13)}
          <span>${escapeHtml(docsSummary)}</span>
        </span>
      </div>

      <div class="svccat-card-actions">
        <a href="${serviceDetailUrl(s.slug)}" class="btn btn-secondary btn-sm">View Details</a>
        <a href="${applyUrl(s.slug)}" class="btn btn-primary btn-sm">${scopeReview ? 'Request Quote' : 'Apply Now'}</a>
        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="svccat-card-wa" aria-label="Ask on WhatsApp about ${escapeHtml(s.name)}" title="Ask on WhatsApp">
          ${iconSvg('whatsapp', 15)}
        </a>
      </div>
    </article>
  `;
}

function renderGrid() {
  const grid = document.getElementById('svc-grid');
  const countEl = document.getElementById('svc-count-label');
  const pagEl = document.getElementById('svc-pagination');
  if (!grid) return;

  const filtered = getFilteredServices();
  const shown = Math.min(state.visibleCount, filtered.length);
  const scopeLabel = state.category === 'All' ? `across ${CITIZEN_DESKS.length} citizen desks` : `in ${state.category}`;

  if (countEl) {
    countEl.innerHTML = filtered.length
      ? `Showing <strong class="mono">${shown}</strong> of <strong class="mono">${filtered.length}</strong> active services ${escapeHtml(scopeLabel)}`
      : `No matching services found ${escapeHtml(scopeLabel)}`;
  }

  renderActiveChips();

  grid.classList.toggle('is-list', state.view === 'list');

  const slice = filtered.slice(0, state.visibleCount);
  if (slice.length) {
    grid.innerHTML = slice.map(renderCard).join('');
  } else {
    const waText = state.query.trim()
      ? `Hello One Point Digital Services, I searched for "${state.query.trim()}" in ${state.category} and need assistance.`
      : `Hello One Point Digital Services, I need assistance finding a service under ${state.category}.`;
    grid.innerHTML = `
      <div class="svccat-empty">
        <div class="svccat-empty-icon" aria-hidden="true">${iconSvg('search', 24)}</div>
        <h3>No matching services found</h3>
        <p>Try clearing one of your active filters, searching by a shorter keyword, or chatting with our Lucknow verification desk directly.</p>
        <div class="svccat-empty-actions">
          <button type="button" class="btn btn-primary btn-sm" id="svc-empty-reset">Clear All Filters</button>
          <a href="${whatsappLink(waText)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Ask Desk on WhatsApp</a>
        </div>
      </div>
    `;
    const emptyReset = document.getElementById('svc-empty-reset');
    if (emptyReset) emptyReset.addEventListener('click', resetAllFilters);
  }

  if (pagEl) {
    if (filtered.length > state.visibleCount) {
      const remaining = filtered.length - state.visibleCount;
      const pct = Math.round((shown / filtered.length) * 100);
      pagEl.innerHTML = `
        <div class="svccat-pag-wrap">
          <div class="svccat-pag-progress">
            <span class="svccat-pag-text mono">Viewed ${shown} of ${filtered.length} (${pct}%)</span>
            <div class="svccat-pag-bar"><span style="width:${pct}%"></span></div>
          </div>
          <button type="button" id="svc-load-more" class="btn btn-secondary">
            Show More Services (${remaining} remaining)
          </button>
        </div>
      `;
      const moreBtn = document.getElementById('svc-load-more');
      if (moreBtn) {
        moreBtn.addEventListener('click', () => {
          state.visibleCount += PAGE_SIZE;
          renderGrid();
        });
      }
    } else if (filtered.length > 0) {
      pagEl.innerHTML = `<span class="svccat-end-note mono">All ${filtered.length} matching services displayed</span>`;
    } else {
      pagEl.innerHTML = '';
    }
  }
}

function renderAll() {
  renderHero();
  renderCategoryNavs();
  renderModelFilters();
  renderSubCats();
  renderGrid();
}

function bindControls() {
  const searchIconEl = document.getElementById('svc-search-icon');
  const searchClearEl = document.getElementById('svc-search-clear');
  const searchInput = document.getElementById('svc-search');
  const sortSel = document.getElementById('svc-sort');
  const popToggle = document.getElementById('svc-popular-toggle');
  const mobilePopToggle = document.getElementById('svc-mobile-popular');
  const mobileModelSel = document.getElementById('svc-mobile-model');
  const mobileFilterBtn = document.getElementById('svc-mobile-filter-btn');
  const mobileFilterIcon = document.getElementById('svc-mobile-filter-icon');
  const mobileFiltersDrawer = document.getElementById('svc-mobile-filters');
  const viewBtns = document.querySelectorAll('.svccat-view-btn');

  if (searchIconEl) searchIconEl.innerHTML = iconSvg('search', 16);
  if (searchClearEl) searchClearEl.innerHTML = iconSvg('x', 14);
  if (mobileFilterIcon) mobileFilterIcon.innerHTML = SLIDERS_ICON_SVG;

  viewBtns.forEach((btn) => {
    const mode = btn.getAttribute('data-view');
    btn.innerHTML = mode === 'list' ? LIST_ICON_SVG : iconSvg('layoutGrid', 15);
    const active = state.view === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.addEventListener('click', () => {
      state.view = mode === 'list' ? 'list' : 'grid';
      viewBtns.forEach((b) => {
        const isOn = b.getAttribute('data-view') === state.view;
        b.classList.toggle('active', isOn);
        b.setAttribute('aria-pressed', String(isOn));
      });
      syncUrl();
      renderGrid();
    });
  });

  if (searchInput) {
    searchInput.value = state.query;
    if (searchClearEl) searchClearEl.hidden = !state.query.trim();

    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      state.visibleCount = PAGE_SIZE;
      if (searchClearEl) searchClearEl.hidden = !state.query.trim();
      syncUrl();
      renderGrid();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        searchInput.value = '';
        state.query = '';
        state.visibleCount = PAGE_SIZE;
        if (searchClearEl) searchClearEl.hidden = true;
        syncUrl();
        renderGrid();
      }
    });
  }

  if (searchClearEl && searchInput) {
    searchClearEl.addEventListener('click', () => {
      searchInput.value = '';
      state.query = '';
      state.visibleCount = PAGE_SIZE;
      searchClearEl.hidden = true;
      searchInput.focus();
      syncUrl();
      renderGrid();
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

  if (sortSel) {
    sortSel.value = state.sort;
    sortSel.addEventListener('change', () => {
      state.sort = VALID_SORTS.has(sortSel.value) ? sortSel.value : 'popular';
      syncUrl();
      renderGrid();
    });
  }

  const togglePopular = () => {
    state.popularOnly = !state.popularOnly;
    state.visibleCount = PAGE_SIZE;
    syncUrl();
    renderModelFilters();
    renderGrid();
  };
  if (popToggle) popToggle.addEventListener('click', togglePopular);
  if (mobilePopToggle) mobilePopToggle.addEventListener('click', togglePopular);

  if (mobileModelSel) {
    mobileModelSel.value = state.model;
    mobileModelSel.addEventListener('change', () => {
      state.model = VALID_MODELS.has(mobileModelSel.value) ? mobileModelSel.value : 'all';
      state.visibleCount = PAGE_SIZE;
      syncUrl();
      renderModelFilters();
      renderGrid();
    });
  }

  if (mobileFilterBtn && mobileFiltersDrawer) {
    mobileFilterBtn.addEventListener('click', () => {
      const willOpen = mobileFiltersDrawer.hidden;
      mobileFiltersDrawer.hidden = !willOpen;
      mobileFilterBtn.setAttribute('aria-expanded', String(willOpen));
      mobileFilterBtn.classList.toggle('open', willOpen);
    });
  }

  document.querySelectorAll('[data-quick-query]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-quick-query') || '';
      state.category = 'All';
      state.subCategory = 'All';
      state.query = q;
      state.visibleCount = PAGE_SIZE;
      if (searchInput) searchInput.value = q;
      if (searchClearEl) searchClearEl.hidden = !q.trim();
      syncUrl();
      renderAll();
      const ws = document.getElementById('svc-workspace');
      if (ws && window.scrollY < 140) {
        ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

(async function initServices() {
  await mountSiteShell('services');
  bindControls();
  renderHero();
  syncUrl();

  try {
    const liveCatalog = await fetchLiveServices();
    allServices = liveCatalog.filter((s) => CITIZEN_DESKS.includes(s.category));

    const studentCountEl = document.getElementById('svc-cross-student-count');
    if (studentCountEl) {
      const count = liveCatalog.filter((s) => s.category === 'Education & Career').length;
      if (count > 0) studentCountEl.textContent = String(count);
    }
    const printCountEl = document.getElementById('svc-cross-print-count');
    if (printCountEl) {
      const count = liveCatalog.filter((s) => s.category === 'Print & Custom Studio').length;
      if (count > 0) printCountEl.textContent = String(count);
    }

    renderAll();
  } catch (err) {
    const grid = document.getElementById('svc-grid');
    if (grid) {
      grid.innerHTML = `
        <div class="svccat-empty">
          <div class="svccat-empty-icon" aria-hidden="true">${iconSvg('alertCircle', 24)}</div>
          <h3>Unable to load live catalog</h3>
          <p>${escapeHtml(err.message || 'Please check your connection and try refreshing the page.')}</p>
          <div class="svccat-empty-actions">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.location.reload()">Retry</button>
          </div>
        </div>
      `;
    }
  }
})();
