import {
  applyUrl,
  escapeHtml,
  fetchLiveServices,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
  whatsappLink,
} from './website-core.js';

const STUDENT_CATEGORY = 'Education & Career';

const STUDENT_SECTIONS = [
  'Online Exam Forms',
  'Admission Forms',
  'Scholarship Forms',
  'Admit Card & Results',
  'Student Certificates',
  'Photo & Signature Resize',
];

const MOST_SELLING_SLUGS = [
  'online-exam-forms',
  'school-college-admission',
  'scholarship-services',
  'admit-card-result',
  'photo-signature-document-resizing',
  'student-printing-project-work',
];

const SECTION_META = {
  'Online Exam Forms': {
    num: '01',
    icon: 'fileText',
    badge: 'Exam Desk',
    portal: 'Board / NTA / SSC',
    bannerDesc: 'Board, university semester, back paper, improvement & competitive exam form filing with error checks.',
  },
  'Admission Forms': {
    num: '02',
    icon: 'graduationCap',
    badge: 'Admission Help',
    portal: 'UG / PG / ITI / NIOS',
    bannerDesc: 'School, UG/PG college, ITI, Polytechnic, NIOS & private university admissions plus online counselling.',
  },
  'Scholarship Forms': {
    num: '03',
    icon: 'sparkles',
    badge: 'Scholarship Desk',
    portal: 'UP & NSP Portals',
    bannerDesc: 'Pre-Matric, Post-Matric, NSP scholarship filing, renewal, NPCI/correction & education loan help.',
  },
  'Admit Card & Results': {
    num: '04',
    icon: 'checkCircle',
    badge: 'Exam Printout',
    portal: 'Instant Portal Fetch',
    bannerDesc: 'Board, university & entrance admit cards, scorecards and crisp laser result printouts.',
  },
  'Student Certificates': {
    num: '05',
    icon: 'shield',
    badge: 'Academic Docs',
    portal: 'University / DigiLocker',
    bannerDesc: 'Migration, TC, Character, Provisional, Degree, Duplicate Marksheet plus ABC & APAAR ID creation.',
  },
  'Photo & Signature Resize': {
    num: '06',
    icon: 'layers',
    badge: 'Upload & Print Prep',
    portal: 'Spec-Checked Studio',
    bannerDesc: 'Exam-spec photo & signature resize, background cleanup, PDF compression, assignments & spiral binding.',
  },
};

const IMPORTANT_STUDENT_LINKS = [
  { name: 'NTA Exams (NEET / JEE / CUET)', sub: 'nta.ac.in · National Testing Agency', url: 'https://www.nta.ac.in/', helpSlug: 'online-exam-forms' },
  { name: 'UPMSP (UP Board 10th & 12th)', sub: 'upmsp.edu.in · Forms, Admit & Results', url: 'https://upmsp.edu.in/', helpSlug: 'admit-card-result' },
  { name: 'UP Scholarship Portal', sub: 'scholarship.up.gov.in · Pre & Post Matric', url: 'https://scholarship.up.gov.in/', helpSlug: 'scholarship-services' },
  { name: 'National Scholarship Portal (NSP)', sub: 'scholarships.gov.in · Central Schemes', url: 'https://scholarships.gov.in/', helpSlug: 'scholarship-services' },
  { name: 'SSC Official Portal', sub: 'ssc.gov.in · OTR, CGL, CHSL, GD, MTS', url: 'https://ssc.gov.in/', helpSlug: 'online-exam-forms' },
  { name: 'DigiLocker & ABC ID', sub: 'digilocker.gov.in · ABC Credits & Docs', url: 'https://www.digilocker.gov.in/', helpSlug: 'digilocker-abc-id-assistance' },
  { name: 'APAAR ID Student Portal', sub: 'apaar.education.gov.in · One Nation ID', url: 'https://apaar.education.gov.in/', helpSlug: 'apaar-id-assistance' },
  { name: 'NIOS Open Schooling', sub: 'sdmis.nios.ac.in · 10th & 12th Admission', url: 'https://sdmis.nios.ac.in/', helpSlug: 'nios-open-school-admission' },
  { name: 'Lucknow University Portal', sub: 'lkouniv.ac.in · UDRC, Reg & Exam Forms', url: 'https://www.lkouniv.ac.in/', helpSlug: 'university-registration-enrollment' },
];

const SLUG_ORDER_MAP = new Map([
  'online-exam-forms',
  'examination-fee-payment-assistance',
  'application-form-correction',
  'school-college-admission',
  'university-registration-enrollment',
  'online-counselling-choice-filling',
  'nios-open-school-admission',
  'scholarship-services',
  'education-loan-application-assistance',
  'admit-card-result',
  'migration-certificate-application',
  'transfer-certificate-assistance',
  'character-certificate-application',
  'provisional-certificate',
  'degree-certificate-application',
  'duplicate-marksheet-application',
  'digilocker-abc-id-assistance',
  'apaar-id-assistance',
  'photo-signature-document-resizing',
  'student-printing-project-work',
  'student-resume-biodata',
].map((slug, idx) => [slug, idx]));

const params = new URLSearchParams(window.location.search);

function resolveSubParam(raw) {
  if (!raw) return 'All';
  const target = String(raw).trim().toLowerCase();
  const match = STUDENT_SECTIONS.find((s) => s.toLowerCase() === target);
  return match || 'All';
}

const state = {
  sub: resolveSubParam(params.get('sub')),
  query: params.get('q') ? String(params.get('q')) : '',
};

let studentServices = [];

function getOrderedSections() {
  const extras = Array.from(
    new Set(studentServices.map((s) => s.subCategory).filter((sub) => sub && !STUDENT_SECTIONS.includes(sub)))
  ).sort();
  return [...STUDENT_SECTIONS.filter((sub) => studentServices.some((s) => s.subCategory === sub)), ...extras];
}

function syncUrl() {
  const next = new URLSearchParams();
  if (state.sub !== 'All') next.set('sub', state.sub);
  if (state.query.trim()) next.set('q', state.query.trim());

  const qs = next.toString();
  const basePath = window.location.pathname || 'student-corner.html';
  window.history.replaceState(null, '', qs ? `${basePath}?${qs}` : basePath);

  document.title = state.sub === 'All'
    ? 'Student Corner — Exam Forms, Admissions, Scholarships & Certificates | One Point Digital Services'
    : `${state.sub} | Student Corner — One Point Digital Services`;
}

function renderHero() {
  const emblem = document.getElementById('sc-hero-emblem');
  if (emblem) emblem.innerHTML = iconSvg('graduationCap', 24);

  const heroCount = document.getElementById('sc-hero-count');
  if (heroCount) heroCount.textContent = `${studentServices.length} STUDENT SERVICES`;

  const groups = getOrderedSections();
  const popularCount = studentServices.filter((s) => s.popular || s.featured).length;
  const kpis = document.getElementById('sc-hero-kpis');
  if (kpis) {
    kpis.innerHTML = `
      <div class="svccat-kpi">
        <span class="svccat-kpi-label">Student Services</span>
        <strong class="svccat-kpi-val mono">${studentServices.length}</strong>
        <span class="svccat-kpi-hint">${popularCount} most selling</span>
      </div>
      <div class="svccat-kpi">
        <span class="svccat-kpi-label">Categories</span>
        <strong class="svccat-kpi-val mono">${groups.length || 6}</strong>
        <span class="svccat-kpi-hint">+ Important links</span>
      </div>
      <div class="svccat-kpi">
        <span class="svccat-kpi-label">Turnaround</span>
        <strong class="svccat-kpi-val mono">Same Day</strong>
        <span class="svccat-kpi-hint">Spec-checked filing</span>
      </div>
    `;
  }

  const waMsg = state.sub === 'All'
    ? 'Hello One Point Student Desk, I need help with exam forms, admissions, scholarships or certificates.'
    : `Hello One Point Student Desk, I need assistance with ${state.sub}.`;
  const waHref = whatsappLink(waMsg);
  ['sc-hero-wa', 'sc-bottom-wa', 'sc-links-wa'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = waHref;
  });
}

function selectCategory(sub, shouldScroll = false) {
  state.sub = sub;
  syncUrl();
  renderAll();
  if (shouldScroll) {
    const target = document.getElementById('sc-workspace');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderTabs() {
  const host = document.getElementById('sc-cat-tabs');
  if (!host) return;

  const groups = getOrderedSections();
  host.innerHTML = [
    `<button type="button" role="tab" aria-selected="${state.sub === 'All'}" class="ps-cat-tab ${state.sub === 'All' ? 'active' : ''}" data-sc-tab="All"><span>All Student</span><span class="ps-cat-tab-count mono">${studentServices.length}</span></button>`,
    ...groups.map((sec) => {
      const meta = SECTION_META[sec] || { num: '00' };
      const count = studentServices.filter((s) => s.subCategory === sec).length;
      const active = state.sub === sec;
      return `<button type="button" role="tab" aria-selected="${active}" class="ps-cat-tab ${active ? 'active' : ''}" data-sc-tab="${escapeHtml(sec)}"><span class="sc-tab-num mono">${escapeHtml(meta.num)}</span><span>${escapeHtml(sec)}</span><span class="ps-cat-tab-count mono">${count}</span></button>`;
    }),
    `<a href="#important-student-links" class="ps-cat-tab sc-links-tab"><span class="sc-tab-num mono">07</span><span>Important Student Links</span></a>`,
  ].join('');

  host.querySelectorAll('[data-sc-tab]').forEach((btn) => {
    btn.addEventListener('click', () => selectCategory(btn.getAttribute('data-sc-tab') || 'All'));
  });
}

function renderActiveChips() {
  const host = document.getElementById('sc-active-chips');
  if (!host) return;
  const chips = [];
  if (state.sub !== 'All') chips.push({ key: 'sub', label: state.sub });
  if (state.query.trim()) chips.push({ key: 'query', label: `"${state.query.trim()}"` });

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
    <button type="button" class="svccat-reset-btn" id="sc-reset-btn">Show all ${studentServices.length}</button>
  `;

  host.querySelectorAll('[data-clear-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-clear-key');
      if (key === 'sub') state.sub = 'All';
      if (key === 'query') {
        state.query = '';
        const input = document.getElementById('sc-search');
        const clearBtn = document.getElementById('sc-search-clear');
        if (input) input.value = '';
        if (clearBtn) clearBtn.hidden = true;
      }
      syncUrl();
      renderAll();
    });
  });

  const resetBtn = document.getElementById('sc-reset-btn');
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);
}

function resetFilters() {
  state.sub = 'All';
  state.query = '';
  const input = document.getElementById('sc-search');
  const clearBtn = document.getElementById('sc-search-clear');
  if (input) input.value = '';
  if (clearBtn) clearBtn.hidden = true;
  syncUrl();
  renderAll();
}

function sortStudentList(list) {
  return [...list].sort((a, b) => {
    const ia = SLUG_ORDER_MAP.has(a.slug) ? SLUG_ORDER_MAP.get(a.slug) : 999;
    const ib = SLUG_ORDER_MAP.has(b.slug) ? SLUG_ORDER_MAP.get(b.slug) : 999;
    return ia - ib || String(a.name || '').localeCompare(String(b.name || ''));
  });
}

function renderCard(s, rankNum = null) {
  const meta = SECTION_META[s.subCategory] || { badge: 'Student Help', portal: 'Student Desk' };
  const scopeSpec = s.variant && s.variant !== 'Standard' ? s.variant : (s.subCategory || 'Student Service');
  const isQuote = (s.pricingModel || s.pricing?.model) === 'starting_from';
  const docs = Array.isArray(s.requiredDocs) ? s.requiredDocs.slice(0, 2) : [];
  const extraDocs = Array.isArray(s.requiredDocs) ? Math.max(0, s.requiredDocs.length - 2) : 0;
  const waMsg = `Hello One Point Student Desk, I need help with "${s.name}".`;

  return `
    <article class="ps-card ${rankNum ? 'sc-featured-card' : ''}">
      <div class="ps-card-top">
        <div class="ps-card-badges">
          ${rankNum ? `<span class="sc-rank-badge mono">#0${rankNum}</span>` : ''}
          <span class="ps-card-tag">${escapeHtml(meta.badge)}</span>
        </div>
        <span class="ps-spec-pill mono">${escapeHtml(scopeSpec)}</span>
      </div>

      <div class="ps-card-body">
        <h3 class="ps-card-title">
          <a href="${serviceDetailUrl(s.slug)}">${escapeHtml(s.name)}</a>
        </h3>
        <p class="ps-card-desc">${escapeHtml(s.description || `Assisted ${s.name} form filling & document support.`)}</p>
      </div>

      <div class="ps-card-meta">
        <span class="ps-card-dur">
          ${iconSvg('clock', 13)}
          <strong>${escapeHtml(s.duration || 'Same day')}</strong>
        </span>
        <span class="sc-portal-pill">${escapeHtml(meta.portal)}</span>
      </div>

      ${docs.length ? `
        <div class="sc-docs-row">
          ${docs.map((d) => `<span class="svccat-doc-pill">${escapeHtml(String(d).slice(0, 26))}</span>`).join('')}
          ${extraDocs > 0 ? `<span class="svccat-doc-pill svccat-doc-more mono">+${extraDocs} more</span>` : ''}
        </div>
      ` : ''}

      <div class="ps-card-actions">
        <a href="${serviceDetailUrl(s.slug)}" class="btn btn-secondary btn-sm">View Details</a>
        <a href="${applyUrl(s.slug)}" class="btn btn-primary btn-sm ps-order-btn">${isQuote ? 'Request Quote' : 'Get Assistance'}</a>
        <a
          href="${whatsappLink(waMsg)}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-sm ps-wa-icon-btn"
          title="WhatsApp for ${escapeHtml(s.name)}"
          aria-label="WhatsApp for ${escapeHtml(s.name)}"
        >
          ${iconSvg('whatsapp', 15)}
        </a>
      </div>
    </article>
  `;
}

function renderFeatured() {
  const host = document.getElementById('sc-featured-wrap');
  if (!host) return;

  if (state.sub !== 'All' || state.query.trim()) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }

  const bySlug = new Map(studentServices.map((s) => [s.slug, s]));
  const picks = MOST_SELLING_SLUGS.map((slug) => bySlug.get(slug)).filter(Boolean);
  if (!picks.length) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }

  host.hidden = false;
  host.innerHTML = `
    <div class="sc-featured-panel">
      <div class="ps-group-head">
        <div class="ps-group-title-wrap">
          <span class="ps-group-icon sc-gold-icon" aria-hidden="true">${iconSvg('sparkles', 20)}</span>
          <div>
            <div class="ps-group-eyebrow mono">MOST SELLING · TOP 6 STUDENT SERVICES</div>
            <h2 class="ps-group-title">Most Requested Student Services</h2>
            <p class="ps-group-sub">Our 6 highest-demand student filing, admission, scholarship, result, resizing &amp; project printing services.</p>
          </div>
        </div>
        <a href="${whatsappLink('Hello One Point Student Desk, I need help with student exam/admission/scholarship forms.')}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
          ${iconSvg('whatsapp', 14)} <span>Student Desk Chat</span>
        </a>
      </div>
      <div class="ps-grid">
        ${picks.map((s, idx) => renderCard(s, idx + 1)).join('')}
      </div>
    </div>
  `;
}

function renderSections() {
  const host = document.getElementById('sc-sections');
  const countEl = document.getElementById('sc-count-label');
  if (!host) return;

  const q = state.query.trim().toLowerCase();
  const filtered = sortStudentList(
    studentServices.filter((s) => {
      if (state.sub !== 'All' && s.subCategory !== state.sub) return false;
      if (q) {
        const docs = Array.isArray(s.requiredDocs) ? s.requiredDocs.join(' ') : '';
        const hay = `${s.name} ${s.variant || ''} ${s.subCategory || ''} ${s.description || ''} ${docs} ${s.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
  );

  if (countEl) {
    const scope = state.sub === 'All' ? `across ${getOrderedSections().length} student categories` : `in ${state.sub}`;
    countEl.innerHTML = filtered.length
      ? `Showing <strong class="mono">${filtered.length}</strong> student services ${escapeHtml(scope)}`
      : `No matching student services ${escapeHtml(scope)}`;
  }

  renderActiveChips();

  if (!filtered.length) {
    const waText = state.query.trim()
      ? `Hello One Point Student Desk, I searched for "${state.query.trim()}" and need form assistance.`
      : 'Hello One Point Student Desk, I need student form or certificate assistance.';
    host.innerHTML = `
      <div class="svccat-empty">
        <div class="svccat-empty-icon" aria-hidden="true">${iconSvg('graduationCap', 24)}</div>
        <h3>No matching student service found</h3>
        <p>Clear filters or message our Student Desk on WhatsApp for direct form-filling help.</p>
        <div class="svccat-empty-actions">
          <button type="button" class="btn btn-primary btn-sm" id="sc-empty-reset">Show All Student Services</button>
          <a href="${whatsappLink(waText)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">WhatsApp Student Desk</a>
        </div>
      </div>
    `;
    const emptyReset = document.getElementById('sc-empty-reset');
    if (emptyReset) emptyReset.addEventListener('click', resetFilters);
    return;
  }

  const activeGroups = state.sub === 'All'
    ? getOrderedSections().filter((g) => filtered.some((s) => s.subCategory === g))
    : [state.sub];

  host.innerHTML = activeGroups.map((group) => {
    const items = filtered.filter((s) => s.subCategory === group);
    if (!items.length) return '';
    const meta = SECTION_META[group] || { num: '00', icon: 'graduationCap', bannerDesc: group };
    return `
      <section class="ps-group" aria-label="${escapeHtml(group)}">
        <header class="ps-group-head">
          <div class="ps-group-title-wrap">
            <span class="ps-group-icon" aria-hidden="true">${iconSvg(meta.icon, 20)}</span>
            <div>
              <div class="ps-group-eyebrow mono">CATEGORY ${escapeHtml(meta.num)} · ${items.length} SERVICES</div>
              <h2 class="ps-group-title">${escapeHtml(group)}</h2>
              <p class="ps-group-sub">${escapeHtml(meta.bannerDesc)}</p>
            </div>
          </div>
          <a href="${whatsappLink(`Hello One Point Student Desk, I need help with ${group}.`)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
            ${iconSvg('whatsapp', 14)} <span>Ask Desk</span>
          </a>
        </header>

        <div class="ps-grid">
          ${items.map((s) => renderCard(s)).join('')}
        </div>
      </section>
    `;
  }).join('');
}

function renderImportantLinks() {
  const host = document.getElementById('sc-links-grid');
  if (!host) return;
  host.innerHTML = IMPORTANT_STUDENT_LINKS.map((item) => `
    <div class="sc-link-card">
      <div class="sc-link-top">
        <span class="sc-link-icon" aria-hidden="true">${iconSvg('globe', 16)}</span>
        <span class="sc-link-badge mono">OFFICIAL PORTAL</span>
      </div>
      <h3 class="sc-link-title">${escapeHtml(item.name)}</h3>
      <p class="sc-link-sub">${escapeHtml(item.sub)}</p>
      <div class="sc-link-actions">
        <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
          Visit Portal ${iconSvg('arrowRight', 13)}
        </a>
        <a href="${serviceDetailUrl(item.helpSlug)}" class="btn btn-primary btn-sm ps-order-btn">
          Get Filing Help
        </a>
      </div>
    </div>
  `).join('');
}

function renderAll() {
  renderHero();
  renderTabs();
  renderFeatured();
  renderSections();
  renderImportantLinks();
}

function bindControls() {
  const searchIconEl = document.getElementById('sc-search-icon');
  const searchClearEl = document.getElementById('sc-search-clear');
  const searchInput = document.getElementById('sc-search');

  if (searchIconEl) searchIconEl.innerHTML = iconSvg('search', 16);
  if (searchClearEl) searchClearEl.innerHTML = iconSvg('x', 14);

  if (searchInput) {
    searchInput.value = state.query;
    if (searchClearEl) searchClearEl.hidden = !state.query.trim();

    searchInput.addEventListener('input', () => {
      state.query = searchInput.value;
      if (searchClearEl) searchClearEl.hidden = !state.query.trim();
      syncUrl();
      renderFeatured();
      renderSections();
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        resetFilters();
      }
    });
  }

  if (searchClearEl && searchInput) {
    searchClearEl.addEventListener('click', () => {
      state.query = '';
      searchInput.value = '';
      searchClearEl.hidden = true;
      searchInput.focus();
      syncUrl();
      renderFeatured();
      renderSections();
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

(async function initStudentCorner() {
  await mountSiteShell('student-corner');
  bindControls();
  renderHero();
  renderImportantLinks();
  syncUrl();

  try {
    const live = await fetchLiveServices();
    studentServices = live.filter((s) => s.category === STUDENT_CATEGORY);
    renderAll();
    syncUrl();
  } catch (err) {
    const host = document.getElementById('sc-sections');
    if (host) {
      host.innerHTML = `
        <div class="svccat-empty">
          <div class="svccat-empty-icon" aria-hidden="true">${iconSvg('alertCircle', 24)}</div>
          <h3>Unable to load Student Corner catalog</h3>
          <p>${escapeHtml(err.message || 'Please refresh the page to retry.')}</p>
          <div class="svccat-empty-actions">
            <button type="button" class="btn btn-primary btn-sm" onclick="window.location.reload()">Retry</button>
          </div>
        </div>
      `;
    }
  }
})();
