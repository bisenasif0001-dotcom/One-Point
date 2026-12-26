import {
  OPDS_SITE,
  apiFetch,
  applyUrl,
  escapeHtml,
  fetchLiveServices,
  formatMoney,
  getDisplayPrice,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
} from './website-core.js';

const PILLAR_INFO = {
  'Identity Cards': {
    num: '01',
    icon: 'idCard',
    accent: '#125696',
    image: 'assets/site/categories/identity-cards.jpg',
    scope: 'PAN · Aadhaar · Voter ID · UDID',
    preferredSlugs: ['new-pan', 'aadhaar-appointment-assistance', 'voter-id', 'aadhaar-pvc-card'],
  },
  'Govt Certificates': {
    num: '02',
    icon: 'fileText',
    accent: '#125696',
    image: 'assets/site/categories/govt-certificates.jpg',
    scope: 'Income · Caste · Domicile · Birth',
    preferredSlugs: ['income-certificate', 'caste-certificate', 'birth-certificate', 'domicile-certificate'],
  },
  'Passport & PCC': {
    num: '03',
    icon: 'globe',
    accent: '#125696',
    image: 'assets/site/categories/passport-pcc.jpg',
    scope: 'Fresh · Tatkaal · Renewal · PCC',
    preferredSlugs: ['passport-assistance', 'tatkal-passport', 'pcc-guidance', 'passport-renewal'],
  },
  'Driving & RTO': {
    num: '04',
    icon: 'car',
    accent: '#D2A12A',
    image: 'assets/site/categories/driving-rto.jpg',
    scope: 'DL · Learner · RC · HSRP · Challan',
    preferredSlugs: ['driving-license', 'learners-licence-online-application-support', 'rc-transfer-assistance', 'hsrp-number-plate-booking-assistance'],
  },
  'Ration & Welfare': {
    num: '05',
    icon: 'heart',
    accent: '#125696',
    image: 'assets/site/categories/ration-welfare.jpg',
    scope: 'Ration · Ayushman · Pension · PM Kisan',
    preferredSlugs: ['ration-card', 'ayushman-card', 'old-age-pension-application-assistance', 'pm-kisan'],
  },
  'Police & Legal': {
    num: '06',
    icon: 'shield',
    accent: '#125696',
    image: 'assets/site/categories/police-legal.jpg',
    scope: 'Verification · FIR · Cyber · Drafting',
    preferredSlugs: ['police-verification', 'online-fir-police-complaint', 'cyber-fraud-complaint-filing', 'legal-drafting'],
  },
  'Business, Tax & GST': {
    num: '07',
    icon: 'briefcase',
    accent: '#125696',
    image: 'assets/site/categories/business-tax-gst.jpg',
    scope: 'GST · ITR · MSME · FSSAI · Company',
    preferredSlugs: ['gst-registration', 'msme-registration', 'itr-filing-consultancy', 'fssai'],
  },
  'Education & Career': {
    num: '08',
    icon: 'graduationCap',
    accent: '#125696',
    image: 'assets/site/categories/education-career.jpg',
    scope: 'Exam Forms · Admissions · Scholarships',
    preferredSlugs: ['online-exam-forms', 'school-college-admission', 'scholarship-services', 'admit-card-result'],
  },
  'Print & Custom Studio': {
    num: '09',
    icon: 'printer',
    accent: '#D2A12A',
    image: 'assets/site/categories/print-custom-studio.jpg',
    scope: 'Photo Prints (Passport–13×19"), Photo Frames & PVC Cards',
    preferredSlugs: ['passport-photo', 'print-frame-combo', 'pvc-aadhaar-card', 'pvc-id-card'],
  },
};

function pickFeaturedForCategory(items, preferredSlugs = [], limit = 3) {
  const bySlug = new Map(items.map((s) => [s.slug, s]));
  const picked = [];
  const used = new Set();

  for (const slug of preferredSlugs) {
    const match = bySlug.get(slug);
    if (match && !used.has(match.slug)) {
      picked.push(match);
      used.add(match.slug);
      if (picked.length >= limit) return picked;
    }
  }

  const remaining = items
    .filter((s) => !used.has(s.slug))
    .sort((a, b) => {
      const score = (x) => (x.featured ? 4 : 0) + (x.popular ? 3 : 0) + (x.homepageVisibility ? 1 : 0);
      return score(b) - score(a) || String(a.name || '').localeCompare(String(b.name || ''));
    });

  for (const s of remaining) {
    picked.push(s);
    if (picked.length >= limit) break;
  }
  return picked;
}

const CX_STUDIO = 'Print & Custom Studio';

function cxCategoryHref(cat) {
  if (cat === 'Education & Career') return 'student-corner.html';
  if (cat === CX_STUDIO) return 'print-studio.html';
  return `services.html?category=${encodeURIComponent(cat)}`;
}

function cxHighlight(text, q) {
  const raw = String(text || '');
  if (!q) return escapeHtml(raw);
  const idx = raw.toLowerCase().indexOf(q);
  if (idx < 0) return escapeHtml(raw);
  return `${escapeHtml(raw.slice(0, idx))}<mark class="cx-hl">${escapeHtml(raw.slice(idx, idx + q.length))}</mark>${escapeHtml(raw.slice(idx + q.length))}`;
}

function cxBuildModel(cat, services) {
  const items = services.filter((s) => s.category === cat);
  const meta = PILLAR_INFO[cat] || { num: '00', icon: 'fileText', image: '', scope: '' };
  return {
    cat,
    meta,
    items,
    deskText: `${cat} ${meta.scope}`.toLowerCase(),
  };
}

function renderCategories(services) {
  const host = document.getElementById('home-categories-grid');
  if (!host) return;

  const totalBadge = document.getElementById('desks-total-badge');
  if (totalBadge) totalBadge.textContent = `${services.length} LIVE SERVICES`;

  const desks = OPDS_SITE.activeCategories
    .filter((c) => c !== CX_STUDIO)
    .map((cat) => cxBuildModel(cat, services));

  const coreServiceCount = desks.reduce((sum, d) => sum + d.items.length, 0);
  const metaDesks = document.getElementById('cx-meta-desks');
  const metaTotal = document.getElementById('cx-meta-total');
  if (metaDesks) metaDesks.textContent = `${String(desks.length).padStart(2, '0')} Desks`;
  if (metaTotal) metaTotal.textContent = `${coreServiceCount} Services`;

  host.innerHTML = desks.map((d, idx) => {
    const { cat, meta, items } = d;
    const href = cxCategoryHref(cat);
    return `
      <a href="${href}" class="cat-bento-card" data-desk="${idx}" style="--i: ${idx};" aria-label="Explore ${escapeHtml(cat)} (${items.length} services)">
        <div class="cat-bento-media">
          <img src="${escapeHtml(meta.image)}" alt="${escapeHtml(cat)}" class="cat-bento-img" loading="lazy" decoding="async" />
        </div>
        <div class="cat-bento-body">
          <div class="cat-bento-head">
            <h3 class="cat-bento-title" data-role="title">${escapeHtml(cat)}</h3>
            <p class="cat-bento-scope" title="${escapeHtml(meta.scope)}" data-role="scope">${escapeHtml(meta.scope)}</p>
          </div>
          <div class="cat-bento-foot">
            <span class="cat-bento-count mono">
              <span class="cat-bento-count-dot" aria-hidden="true"></span>
              <span data-role="count-text">${items.length} services</span>
            </span>
            <span class="cat-bento-link">
              <span>Explore</span>
              ${iconSvg('arrowRight', 13)}
            </span>
          </div>
        </div>
      </a>
    `;
  }).join('');

  cxWireFilter(host, desks);
  cxWireReveal(host);
}

function renderHomePrintStudio(services) {
  const grid = document.getElementById('home-studio-grid');
  const totalBadge = document.getElementById('hp-studio-total-badge');
  if (!grid) return;

  const studioItems = services.filter((s) => s.category === CX_STUDIO);
  if (totalBadge) totalBadge.textContent = `${studioItems.length} STUDIO FORMATS`;

  const pillars = [
    {
      subCategory: 'Photo Printing Services',
      title: 'Photo Printing Services',
      href: 'photo-printing.html',
      image: 'assets/print-studio/cat-photo-printing.jpg',
      alt: 'Photo printing studio desk with Epson photo printer, passport photo sheets, albums, and glossy prints',
      spec: 'GLOSSY & MATTE · PASSPORT TO 13×19"',
      desc: 'Passport & visa photo sheets, 4×6 postcard prints, portrait A4/A3 sheets, and oversized 13×19" gallery enlargements.',
      tags: ['Passport 35×45mm', '4×6" & 5×7"', 'A4 / A3 / 13×19"'],
      cta: 'Explore Photo Prints',
    },
    {
      subCategory: 'Photo Printing with Frames',
      title: 'Photo Printing with Frames',
      href: 'photo-framing.html',
      image: 'assets/print-studio/cat-photo-framing.jpg',
      alt: 'Custom photo framing workshop with wooden and matte frames, frame mouldings, and Epson SureColor printer',
      spec: 'WOOD & MATTE FRAMES · READY TO HANG',
      desc: 'Custom walnut & matte-black wall frames, print-and-frame gifting combos, and archival degree & certificate framing.',
      tags: ['Photo Frames', 'Print + Frame Combo', 'Certificate Framing'],
      cta: 'Explore Framing',
    },
    {
      subCategory: 'PVC Cards Printing',
      title: 'PVC Cards Printing',
      href: 'pvc-cards.html',
      image: 'assets/print-studio/cat-pvc-cards.jpg',
      alt: 'Epson EcoTank PVC ID card printer printing waterproof CR80 student, corporate, and document cards on a studio desk',
      spec: 'WATERPROOF CR80 · 800μm SMART PVC',
      desc: 'Durable ATM-thickness waterproof PVC printing for student IDs, employee badges, QR business cards, and document reprints.',
      tags: ['ID & Student Cards', 'QR Business Cards', 'Document Reprints'],
      cta: 'Explore PVC Cards',
    },
  ];

  grid.innerHTML = pillars.map((p, idx) => {
    const count = studioItems.filter((s) => s.subCategory === p.subCategory).length;
    return `
      <a href="${p.href}" class="hp-ps-card" style="--i: ${idx};" aria-label="${escapeHtml(p.title)} (${count} formats)">
        <div class="hp-ps-card-media">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}" class="hp-ps-card-img" loading="lazy" decoding="async" />
        </div>
        <div class="hp-ps-card-body">
          <span class="hp-ps-card-spec mono">${escapeHtml(p.spec)}</span>
          <h3 class="hp-ps-card-title">${escapeHtml(p.title)}</h3>
          <p class="hp-ps-card-desc">${escapeHtml(p.desc)}</p>
          <div class="hp-ps-card-tags">
            ${p.tags.map((tag) => `<span class="hp-ps-card-tag">${escapeHtml(tag)}</span>`).join('')}
          </div>
          <div class="hp-ps-card-foot">
            <span class="hp-ps-card-count mono">${count} ${count === 1 ? 'format' : 'formats'}</span>
            <span class="hp-ps-card-link">
              <span>${escapeHtml(p.cta)}</span>
              ${iconSvg('arrowRight', 13)}
            </span>
          </div>
        </div>
      </a>
    `;
  }).join('');

  cxWireReveal(grid, '.hp-ps-card');
}

function cxWireFilter(host, desks) {
  const input = document.getElementById('cx-filter');
  const clearBtn = document.getElementById('cx-filter-clear');
  const status = document.getElementById('cx-filter-status');
  const empty = document.getElementById('cx-empty');
  const emptyQ = document.getElementById('cx-empty-q');
  if (!input || input.dataset.cxBound) return;
  input.dataset.cxBound = '1';

  const cards = Array.from(host.querySelectorAll('.cat-bento-card'));

  const apply = () => {
    const q = input.value.trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = !q;
    let visibleDesks = 0;
    let matchedServices = 0;

    desks.forEach((d, idx) => {
      const card = cards[idx];
      if (!card) return;
      const countText = card.querySelector('[data-role="count-text"]');
      const title = card.querySelector('[data-role="title"]');
      const scope = card.querySelector('[data-role="scope"]');

      if (!q) {
        card.hidden = false;
        card.classList.remove('is-match');
        if (countText) countText.textContent = `${d.items.length} services`;
        if (title) title.innerHTML = escapeHtml(d.cat);
        if (scope) scope.innerHTML = escapeHtml(d.meta.scope);
        visibleDesks += 1;
        return;
      }

      const hits = d.items.filter((s) => String(s.name || '').toLowerCase().includes(q));
      const deskHit = d.deskText.includes(q);
      const show = hits.length > 0 || deskHit;
      card.hidden = !show;
      card.classList.toggle('is-match', show);
      if (!show) return;

      visibleDesks += 1;
      matchedServices += hits.length;
      if (countText) {
        countText.textContent = hits.length
          ? `${hits.length} ${hits.length === 1 ? 'match' : 'matches'}`
          : `${d.items.length} services`;
      }
      if (title) title.innerHTML = cxHighlight(d.cat, q);
      if (scope) scope.innerHTML = cxHighlight(d.meta.scope, q);
    });

    if (status) {
      status.textContent = q
        ? `${visibleDesks} ${visibleDesks === 1 ? 'desk' : 'desks'} · ${matchedServices} ${matchedServices === 1 ? 'service' : 'services'}`
        : '';
    }
    if (empty) {
      empty.hidden = !(q && visibleDesks === 0);
      if (emptyQ) emptyQ.textContent = input.value.trim();
    }
    host.classList.toggle('is-filtering', Boolean(q));
  };

  let t = 0;
  input.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(apply, 90);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      apply();
    }
  });
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      apply();
      input.focus();
    });
  }
  if (input.value) apply();
}

function cxWireReveal(host, selector = '.cat-bento-card') {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const targets = [...host.querySelectorAll(selector)];
  const pending = targets.filter((el) => el.getBoundingClientRect().top > window.innerHeight);
  if (!pending.length) return;
  pending.forEach((el) => el.classList.add('cx-reveal'));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  pending.forEach((el) => io.observe(el));
}

const ALL_POPULAR_SLUGS = [
  'new-pan',
  'voter-id',
  'online-exam-forms',
  'msme-registration',
  'driving-license',
  'gst-registration',
];

const POPULAR_ASSIST_META = {
  'new-pan': {
    title: 'PAN Card Form Assistance',
    tag: 'Form Filling Help',
    portal: 'Filed via NSDL / UTIITSL',
    desc: 'We help you fill Form 49A accurately, verify Aadhaar/DOB scans, submit online & track status.',
  },
  'voter-id': {
    title: 'Voter ID (Form 6) Support',
    tag: 'Assisted Filing',
    portal: 'Filed via Voters\u2019 Portal',
    desc: 'We assist with Form 6 entry, address & photo verification, online submission & e-EPIC download guidance.',
  },
  'online-exam-forms': {
    title: 'Online Exam Form Help',
    tag: 'Form Support',
    portal: 'Official Exam Portals',
    desc: 'UP Board, CBSE, University Semester, SSC, Railway, Police, CTET & TET form filling with photo/sign resize.',
  },
  'msme-registration': {
    title: 'MSME / Udyam Filing Help',
    tag: 'Filing Support',
    portal: 'Filed via Udyam Portal',
    desc: 'We help prepare Udyam registration details, NIC code selection & certificate download support.',
  },
  'driving-license': {
    title: 'Driving Licence Assistance',
    tag: 'RTO Form Help',
    portal: 'Filed via Parivahan',
    desc: 'We assist with Parivahan form entry, document prep & RTO appointment slot booking support.',
  },
  'gst-registration': {
    title: 'GST Registration Support',
    tag: 'Compliance Help',
    portal: 'Filed via GST Portal',
    desc: 'We help organize KYC/address proofs, prepare GSTIN application & track your ARN with desk follow-up.',
  },
};

function cleanDocLabel(doc) {
  const raw = String(doc || '').trim();
  const stripped = raw.length > 22 ? raw.replace(/\s*\([^)]*\)\s*/g, ' ').trim() : raw;
  const label = stripped || raw;
  return label.length > 24 ? `${label.slice(0, 22).trim()}\u2026` : label;
}

function getAssistTitle(s, assistMeta) {
  if (assistMeta?.title) return assistMeta.title;
  const name = String(s.name || 'Digital Service').trim();
  if (s.category === 'Print & Custom Studio') return name;
  if (/(assistance|support|guidance|filling|filing|help|consultancy)/i.test(name)) return name;
  return `${name} Assistance`;
}

function renderPopularServices(services) {
  const host = document.getElementById('home-popular-grid');
  const filterBar = document.getElementById('home-popular-filters');
  if (!host) return;

  const filterCats = ['All Popular', ...OPDS_SITE.activeCategories.filter((c) => services.some((s) => s.category === c))];
  let activeCat = 'All Popular';
  const bySlug = new Map(services.map((s) => [s.slug, s]));

  const drawCards = () => {
    const unique = [];
    const seen = new Set();

    if (activeCat === 'All Popular') {
      for (const slug of ALL_POPULAR_SLUGS) {
        const match = bySlug.get(slug);
        if (match && !seen.has(match.slug)) {
          seen.add(match.slug);
          unique.push(match);
        }
      }
      if (unique.length < 6) {
        const fallback = [
          ...services.filter((s) => s.featured || s.popular),
          ...services.filter((s) => s.homepageVisibility && !s.popular && !s.featured),
          ...services,
        ];
        for (const s of fallback) {
          if (seen.has(s.slug)) continue;
          seen.add(s.slug);
          unique.push(s);
          if (unique.length >= 6) break;
        }
      }
    } else {
      const pool = services.filter((s) => s.category === activeCat);
      const preferred = (PILLAR_INFO[activeCat]?.preferredSlugs || [])
        .map((slug) => bySlug.get(slug))
        .filter((s) => s && s.category === activeCat);
      const prioritized = [
        ...preferred,
        ...pool.filter((s) => s.featured || s.popular),
        ...pool.filter((s) => s.homepageVisibility && !s.popular && !s.featured),
        ...pool,
      ];
      for (const s of prioritized) {
        if (seen.has(s.slug)) continue;
        seen.add(s.slug);
        unique.push(s);
        if (unique.length >= 6) break;
      }
    }

    host.innerHTML = unique.map((s, idx) => {
      const model = s.pricingModel || s.pricing?.model || 'all_inclusive';
      const isScopeReview = model === 'starting_from';
      const isStudio = s.category === 'Print & Custom Studio';
      const assistMeta = POPULAR_ASSIST_META[s.slug];

      const tagLabel = assistMeta?.tag || (isStudio ? 'Custom Print Desk' : 'Assisted Support');
      const displayTitle = getAssistTitle(s, assistMeta);
      const portalLabel = assistMeta?.portal
        || (isStudio ? 'One Point Lucknow Studio' : 'Official Portal Filing');
      const desc = s.description || assistMeta?.desc || (
        isStudio
          ? `In-house design preview, print preparation & Lucknow desk pickup for ${s.name}.`
          : `We help you prepare documents, complete online form filling, and track status for ${s.name}.`
      );
      const noticeText = isStudio
        ? 'In-house design & print studio · Milan Tower, Lucknow'
        : 'Independent helpdesk · Final approval by official authority';

      const catIcon = PILLAR_INFO[s.category]?.icon || 'fileText';
      const allDocs = Array.isArray(s.requiredDocs) ? s.requiredDocs : [];
      const docs = allDocs.slice(0, 2);
      const extraDocs = Math.max(0, allDocs.length - 2);

      return `
        <article class="hp-pop-card">
          <div class="hp-pop-top">
            <div class="hp-pop-cat-group">
              ${activeCat === 'All Popular' ? `<span class="hp-pop-rank mono">#0${idx + 1}</span>` : ''}
              <span class="hp-pop-cat">
                ${iconSvg(catIcon, 12)}
                <span>${escapeHtml(s.category)}</span>
              </span>
            </div>
            <span class="hp-assist-pill">
              ${iconSvg('checkCircle', 12)}
              <span>${escapeHtml(tagLabel)}</span>
            </span>
          </div>

          <div class="hp-pop-body">
            <h3 class="hp-pop-title">
              <a href="${serviceDetailUrl(s.slug)}">${escapeHtml(displayTitle)}</a>
            </h3>
            <p class="hp-pop-desc">${escapeHtml(desc)}</p>
          </div>

          <div class="hp-pop-meta">
            <span class="hp-pop-dur">
              ${iconSvg('clock', 13)}
              <strong>${escapeHtml(s.duration || '1–3 days')}</strong>
            </span>
            <span class="hp-portal-tag">
              ${iconSvg('globe', 12)}
              <span>${escapeHtml(portalLabel)}</span>
            </span>
          </div>

          ${docs.length ? `
            <div class="hp-pop-docs">
              <span class="hp-docs-label">Docs:</span>
              ${docs.map((d) => `<span class="hp-doc-pill">${escapeHtml(cleanDocLabel(d))}</span>`).join('')}
              ${extraDocs > 0 ? `<span class="hp-doc-pill hp-doc-more mono">+${extraDocs} more</span>` : ''}
            </div>
          ` : '<div class="hp-pop-docs"></div>'}

          <div class="hp-pop-notice">
            ${iconSvg('shield', 12)}
            <span>${escapeHtml(noticeText)}</span>
          </div>

          <div class="hp-pop-actions">
            <a href="${serviceDetailUrl(s.slug)}" class="btn btn-secondary btn-sm">View Details</a>
            <a href="${applyUrl(s.slug)}" class="btn btn-primary btn-sm hp-pop-cta">
              <span>${isScopeReview ? 'Request Quote' : 'Get Assistance'}</span>
              ${iconSvg('arrowRight', 13)}
            </a>
          </div>
        </article>
      `;
    }).join('');
  };

  if (filterBar) {
    const drawPills = () => {
      filterBar.innerHTML = filterCats.map((cat) => `
        <button type="button" role="tab" aria-selected="${activeCat === cat}" class="hp-filter-pill ${activeCat === cat ? 'active' : ''}" data-pop-cat="${escapeHtml(cat)}">
          ${escapeHtml(cat)}
        </button>
      `).join('');

      filterBar.querySelectorAll('[data-pop-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.getAttribute('data-pop-cat') || 'All Popular';
          drawPills();
          drawCards();
        });
      });
    };
    drawPills();
  }

  drawCards();
}

function wireWorkbench(services) {
  const tabBtns = document.querySelectorAll('[data-wb-tab]');
  const panels = {
    fee: document.getElementById('wb-panel-fee'),
    track: document.getElementById('wb-panel-track'),
    status: document.getElementById('wb-panel-status'),
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-wb-tab');
      tabBtns.forEach((b) => {
        const active = b.getAttribute('data-wb-tab') === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      Object.entries(panels).forEach(([k, el]) => {
        if (el) el.hidden = k !== target;
      });
    });
  });

  // Fee Explorer inside Hero Workbench
  const pillsEl = document.getElementById('wb-fee-pills');
  const boxEl = document.getElementById('wb-fee-box');
  if (pillsEl && boxEl && services.length) {
    const picks = ['new-pan', 'income-certificate', 'gst-registration', 'passport-assistance']
      .map((slug) => services.find((s) => s.slug === slug))
      .filter(Boolean);
    const finalPicks = picks.length ? picks : services.slice(0, 4);

    const showBreakdown = (svc) => {
      const gov = Number(svc.governmentFee ?? svc.pricing?.governmentFee ?? 0);
      const op = Number(svc.serviceCharge ?? svc.pricing?.serviceCharge ?? svc.price ?? 0);
      const total = Number(svc.price ?? (gov + op));
      const govPct = total > 0 && gov > 0 ? Math.min(92, Math.max(8, Math.round((gov / total) * 100))) : 0;
      const opPct = govPct > 0 ? 100 - govPct : 100;

      pillsEl.querySelectorAll('button').forEach((b) => {
        const isOn = b.getAttribute('data-wb-slug') === svc.slug;
        b.className = isOn ? 'wb-pill active' : 'wb-pill';
      });

      boxEl.innerHTML = `
        <div class="wb-ledger-head">
          <strong class="wb-ledger-title">${escapeHtml(svc.name)}</strong>
          <span class="wb-duration-pill">${escapeHtml(svc.duration || '1–3 days')}</span>
        </div>
        <div class="wb-split-bar" aria-hidden="true">
          ${govPct > 0 ? `<span class="wb-split-gov" style="width:${govPct}%"></span>` : ''}
          <span class="wb-split-op" style="width:${opPct}%"></span>
        </div>
        <div class="wb-ledger-row">
          <span class="wb-ledger-key"><i class="wb-dot wb-dot-gov" aria-hidden="true"></i>Official Government / Portal Fee</span>
          <span class="mono wb-ledger-val">${gov > 0 ? formatMoney(gov) : 'Included / As Actual'}</span>
        </div>
        <div class="wb-ledger-row">
          <span class="wb-ledger-key"><i class="wb-dot wb-dot-op" aria-hidden="true"></i>One Point Service Charge</span>
          <span class="mono wb-ledger-val">${formatMoney(op)}</span>
        </div>
        <div class="wb-ledger-total">
          <div>
            <div class="wb-total-label">Customer Payable Preview</div>
            <div class="wb-total-sub">All-inclusive · Instant digital receipt</div>
          </div>
          <span class="mono wb-total-price">${escapeHtml(getDisplayPrice(svc))}</span>
        </div>
        <div class="wb-ledger-actions">
          <a href="${serviceDetailUrl(svc.slug)}" class="btn wb-btn-secondary">View Checklist</a>
          <a href="${applyUrl(svc.slug)}" class="btn wb-btn-primary">Apply Online &rarr;</a>
        </div>
      `;
    };

    pillsEl.innerHTML = finalPicks.map((s) => `
      <button type="button" class="wb-pill" data-wb-slug="${escapeHtml(s.slug)}">
        <span class="wb-pill-name">${escapeHtml(s.name)}</span>
        <span class="wb-pill-price mono">${escapeHtml(getDisplayPrice(s))}</span>
      </button>
    `).join('');
    pillsEl.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        const svc = finalPicks.find((x) => x.slug === b.getAttribute('data-wb-slug'));
        if (svc) showBreakdown(svc);
      });
    });
    showBreakdown(finalPicks[0]);
  }

  // Quick Track inside Workbench
  const wbForm = document.getElementById('wb-track-form');
  const wbInput = document.getElementById('wb-track-input');
  const wbRes = document.getElementById('wb-track-preview');
  if (wbForm && wbInput && wbRes) {
    wbForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = wbInput.value.trim();
      if (!id) return;
      wbRes.innerHTML = '<span class="wb-loading">Checking live order status...</span>';
      try {
        const data = await apiFetch(`/api/applications/track/${encodeURIComponent(id)}`);
        const app = data.application || data;
        wbRes.innerHTML = `
          <div class="wb-track-hit">
            <div class="wb-track-hit-head">
              <strong class="mono">${escapeHtml(app.orderId || id)}</strong>
              <span class="wb-track-badge">${escapeHtml(app.statusLabel || app.status || 'Active')}</span>
            </div>
            <div class="wb-track-service">${escapeHtml(app.serviceName || 'Citizen Service')}</div>
            <a href="track-application.html?id=${encodeURIComponent(app.orderId || id)}" class="btn wb-btn-primary" style="width:100%;">Open Full Tracker Timeline &rarr;</a>
          </div>
        `;
      } catch (err) {
        wbRes.innerHTML = `<span class="wb-track-err">${escapeHtml(err.message || 'Application ID not found.')}</span>`;
      }
    });
  }
}

function wireCommandSearch(services) {
  const form = document.getElementById('hero-search-form');
  const input = document.getElementById('hero-search-input');
  const drop = document.getElementById('hero-search-dropdown');
  if (!input || !drop) return;

  const renderMatches = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) {
      drop.hidden = true;
      return;
    }
    const matches = services
      .filter((s) => `${s.name} ${s.category} ${s.subCategory || ''} ${s.slug}`.toLowerCase().includes(q))
      .slice(0, 7);

    drop.innerHTML = matches.length
      ? matches.map((s) => `
          <a href="${serviceDetailUrl(s.slug)}" class="search-result-item">
            <div>
              <div class="search-result-title">${escapeHtml(s.name)}</div>
              <div class="search-result-meta">${escapeHtml(s.category)} · ${escapeHtml(s.duration || '1–3 days')}</div>
            </div>
            <span class="mono search-result-price">${escapeHtml(getDisplayPrice(s))}</span>
          </a>
        `).join('')
      : `<div class="search-empty">No matching service for &ldquo;${escapeHtml(query)}&rdquo; — <a href="services.html?q=${encodeURIComponent(query)}">Browse full catalog &rarr;</a></div>`;
    drop.hidden = false;
  };

  input.addEventListener('input', () => renderMatches(input.value));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#hero-search-form')) drop.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
    }
  });
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = `services.html?q=${encodeURIComponent(input.value.trim())}`;
    });
  }
}

function wireFaqAccordion() {
  document.querySelectorAll('#home-faq-list .hp-faq-q, #home-faq-list .faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.hp-faq-item, .faq-item');
      if (!item) return;
      const nextOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(nextOpen));
    });
  });
}

async function hydrateSystemTelemetry(services) {
  const countEl = document.getElementById('hero-service-count');
  const obsCountEl = document.getElementById('obs-service-count');
  const obsVariantEl = document.getElementById('obs-variant-count');
  if (countEl) countEl.textContent = `${services.length}+`;
  if (obsCountEl) obsCountEl.textContent = `${services.length} Live Services`;
  if (obsVariantEl) obsVariantEl.textContent = `Synchronized across ${OPDS_SITE.activeCategories.length} Specialized Desks`;

  try {
    const [health, methods] = await Promise.all([
      apiFetch('/api/health').catch(() => null),
      apiFetch('/api/payment-methods').catch(() => null),
    ]);
    const wbStatus = document.getElementById('wb-status-box');
    const obsGw = document.getElementById('obs-gateway-status');
    const gateways = Array.isArray(methods?.gateways)
      ? methods.gateways.map((g) => `${g.label || g.id} (${g.configured ? 'Live' : 'Standby'})`).join(' · ')
      : 'Razorpay & PhonePe Integrated';

    if (obsGw) obsGw.textContent = gateways;
    if (wbStatus) {
      wbStatus.innerHTML = `
        <div class="wb-status-row">
          <span class="wb-status-key">Platform API</span>
          <strong class="wb-status-ok"><span class="live-dot"></span>${health?.ok ? 'Operational' : 'Online'}</strong>
        </div>
        <div class="wb-status-row">
          <span class="wb-status-key">Catalog Synced</span>
          <strong class="wb-status-val mono">${services.length} Active Services</strong>
        </div>
        <div class="wb-status-row">
          <span class="wb-status-key">Payment Providers</span>
          <strong class="wb-status-val">${escapeHtml(gateways)}</strong>
        </div>
        <div class="wb-status-row">
          <span class="wb-status-key">Desk Hours</span>
          <strong class="wb-status-val">${OPDS_SITE.hours}</strong>
        </div>
      `;
    }
  } catch {
    // ignore background telemetry failures
  }

  const obsForm = document.getElementById('obs-track-form');
  const obsInput = document.getElementById('obs-track-input');
  const obsResult = document.getElementById('obs-track-result');
  if (obsForm && obsInput && obsResult) {
    obsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = obsInput.value.trim();
      if (!id) return;
      obsResult.innerHTML = '<span style="color:#DFB853;">Looking up live status...</span>';
      try {
        const data = await apiFetch(`/api/applications/track/${encodeURIComponent(id)}`);
        const app = data.application || data.order || data;
        const serviceName = data.items?.[0]?.name || app.serviceName || 'Application';
        obsResult.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);margin-top:4px;">
            <div>
              <strong class="mono" style="color:#fff;">${escapeHtml(app.orderId || id)}</strong>
              <span style="color:#D2A12A;margin-left:6px;font-weight:700;">${escapeHtml(app.displayStatus || app.statusLabel || app.status || 'Active')}</span>
              <div style="font-size:11.5px;color:rgba(226,232,240,0.75);">${escapeHtml(serviceName)}</div>
            </div>
            <a href="track-application.html?id=${encodeURIComponent(app.orderId || id)}" style="color:#DFB853;font-weight:700;font-size:12px;">Timeline &rarr;</a>
          </div>
        `;
      } catch (err) {
        obsResult.innerHTML = `<span style="color:#DFB853;">${escapeHtml(err.message || 'Order ID not found.')}</span>`;
      }
    });
  }
}

function wireInteractiveJourney() {
  const track = document.getElementById('hp-journey-track');
  if (!track) return;

  const cards = Array.from(track.querySelectorAll('[data-journey-step]'));
  const railFill = document.getElementById('hp-journey-rail-fill');
  const pillEl = document.getElementById('hp-ji-stage-pill');
  const etaEl = document.getElementById('hp-ji-eta');
  const titleEl = document.getElementById('hp-ji-title');
  const descEl = document.getElementById('hp-ji-desc');
  const chipsEl = document.getElementById('hp-ji-chips');
  const telValEl = document.getElementById('hp-ji-tel-val');
  const telSubEl = document.getElementById('hp-ji-tel-sub');
  const ctaEl = document.getElementById('hp-ji-cta');
  const ctaTextEl = document.getElementById('hp-ji-cta-text');
  const prevBtn = document.getElementById('hp-ji-prev');
  const nextBtn = document.getElementById('hp-ji-next');
  const tourBtn = document.getElementById('hp-journey-tour-btn');

  const STAGES = [
    {
      pill: 'STAGE 01 OF 06 · LIVE CATALOG',
      eta: 'Avg. 1 min',
      title: 'Choose a Service & Compare Exact Fees',
      desc: 'Explore 155+ citizen, student, and Print Studio services synced directly with our Lucknow desk catalog. Every page shows official statutory fees vs. desk service charges and required documents upfront.',
      chips: ['9 Specialized Desks', 'Upfront Govt + Desk Fee Split', 'Pre-Verified Document Checklist'],
      telVal: '155+ Verified Services · 9 Desks',
      telSub: 'Synced live with One Point Service OS catalog',
      ctaText: 'Browse All Services',
      ctaHref: 'services.html',
    },
    {
      pill: 'STAGE 02 OF 06 · SMART INTAKE',
      eta: 'Avg. 2 mins',
      title: 'Submit Applicant Details or Auto-Fill via OTP',
      desc: 'Enter your details once or sign in with 10-digit Mobile OTP / Password to auto-populate your saved name, address, and contact info — zero repetitive typing across multiple applications.',
      chips: ['Instant Mobile OTP Login', 'Saved Profile Auto-Fill', 'Zero Duplicate Form Entry'],
      telVal: '~2 Min Smart Intake · OTP Ready',
      telSub: 'Auto-creates your private customer tracking account',
      ctaText: 'Sign In via Mobile OTP',
      ctaHref: 'login.html',
    },
    {
      pill: 'STAGE 03 OF 06 · SIGNED VAULT',
      eta: 'Instant Upload',
      title: 'Upload Required Scans into Your Private Vault',
      desc: 'Attach clear PDF, JPG, or PNG scans while applying — or upload them later from your Customer Portal. Our desk specialists pre-check legibility and spec-resize photos/signatures before portal filing.',
      chips: ['Encrypted Document Custody', 'Pre-Filing Legibility Check', 'Upload Now or Later'],
      telVal: 'TLS-Encrypted Customer Vault',
      telSub: 'Accessible only to you & your assigned desk operator',
      ctaText: 'Open Customer Vault',
      ctaHref: 'customer-account-vault.html',
    },
    {
      pill: 'STAGE 04 OF 06 · VERIFIED CHECKOUT',
      eta: 'Instant Receipt',
      title: 'Server-Verified Checkout via Razorpay & PhonePe',
      desc: 'Complete payment securely via UPI, cards, or net banking with HMAC server-side signature verification. Your itemized GST payment receipt is generated immediately with zero card storage.',
      chips: ['Razorpay + PhonePe Standby', 'Server Signature Verified', 'Instant PDF GST Receipt'],
      telVal: 'Zero Card Storage · Instant Invoice',
      telSub: 'Every transaction reconciled with official order ID',
      ctaText: 'Inspect Fee Matrix',
      ctaHref: 'pricing.html',
    },
    {
      pill: 'STAGE 05 OF 06 · LIVE SLA PIPELINE',
      eta: 'Real-Time Alerts',
      title: 'Follow Every Desk Milestone Live with Your OPDS ID',
      desc: 'Track your application through Document Verification, Specialist Filing, and Portal Approval using your unique OPDS Tracking ID — with automatic WhatsApp milestone alerts at every transition.',
      chips: ['Unique OPDS Tracking ID', 'Operator-Verified Filing', 'WhatsApp Stage Alerts'],
      telVal: 'OPDS-2026-XXXX · Live Timeline',
      telSub: 'Real-time status visible 24/7 on web & portal',
      ctaText: 'Track an Application',
      ctaHref: 'track-application.html',
    },
    {
      pill: 'STAGE 06 OF 06 · DIGITAL + DESK DELIVERY',
      eta: 'Same Day – 3 Days',
      title: 'Download Verified PDFs or Collect Prints at Lucknow Desk',
      desc: 'Receive your final government acknowledgment, e-certificate, and invoice right inside your portal — or collect lab-printed photos, luxury frames, and CR80 PVC cards from Milan Tower, Kursi Road.',
      chips: ['Verified PDF Downloads', 'Same-Day Studio Pickup', 'Milan Tower, Kursi Road Desk'],
      telVal: 'Digital Vault + In-Store Pickup',
      telSub: 'Complete archive saved in your Order History',
      ctaText: 'Explore Print Studio',
      ctaHref: 'print-studio.html',
    },
  ];

  let activeIdx = 0;
  let tourTimer = null;

  function renderStage(idx) {
    activeIdx = ((idx % STAGES.length) + STAGES.length) % STAGES.length;
    const s = STAGES[activeIdx];

    cards.forEach((card, i) => {
      const isAct = i === activeIdx;
      const isDone = i < activeIdx;
      card.classList.toggle('active', isAct);
      card.classList.toggle('is-done', isDone);
      card.setAttribute('aria-selected', String(isAct));
    });

    if (railFill) {
      railFill.style.width = `${((activeIdx + 1) / STAGES.length) * 100}%`;
    }
    if (pillEl) pillEl.textContent = s.pill;
    if (etaEl) etaEl.textContent = s.eta;
    if (titleEl) titleEl.textContent = s.title;
    if (descEl) descEl.textContent = s.desc;
    if (chipsEl) {
      chipsEl.innerHTML = s.chips.map((c) => `<span class="hp-ji-chip">✓ ${escapeHtml(c)}</span>`).join('');
    }
    if (telValEl) telValEl.textContent = s.telVal;
    if (telSubEl) telSubEl.textContent = s.telSub;
    if (ctaEl) ctaEl.href = s.ctaHref;
    if (ctaTextEl) ctaTextEl.textContent = s.ctaText;
  }

  function stopTour() {
    if (!tourTimer) return;
    clearInterval(tourTimer);
    tourTimer = null;
    if (tourBtn) {
      tourBtn.setAttribute('aria-pressed', 'false');
      tourBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>Play Walkthrough</span>';
    }
  }

  function toggleTour() {
    if (tourTimer) {
      stopTour();
      return;
    }
    if (tourBtn) {
      tourBtn.setAttribute('aria-pressed', 'true');
      tourBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>Pause Tour</span>';
    }
    renderStage(activeIdx + 1);
    tourTimer = setInterval(() => renderStage(activeIdx + 1), 3200);
  }

  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      stopTour();
      renderStage(i);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stopTour();
        const next = (i + 1) % STAGES.length;
        renderStage(next);
        cards[next].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopTour();
        const prev = (i - 1 + STAGES.length) % STAGES.length;
        renderStage(prev);
        cards[prev].focus();
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      stopTour();
      renderStage(activeIdx - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      stopTour();
      renderStage(activeIdx + 1);
    });
  }
  if (tourBtn) {
    tourBtn.addEventListener('click', toggleTour);
  }

  renderStage(0);
}

(async function initHome() {
  await mountSiteShell('home');
  wireFaqAccordion();
  wireInteractiveJourney();
  try {
    const services = await fetchLiveServices();
    renderCategories(services);
    renderHomePrintStudio(services);
    renderPopularServices(services);
    wireCommandSearch(services);
    wireWorkbench(services);
    hydrateSystemTelemetry(services);
  } catch (err) {
    const grid = document.getElementById('home-categories-grid');
    if (grid) grid.innerHTML = `<div class="card" style="padding:22px;">Unable to load live catalog: ${escapeHtml(err.message)}</div>`;
  }
})();
