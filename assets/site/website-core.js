/* ════════════════════════════════════════════════════════════════════════════
   ONE POINT DIGITAL SERVICES — SHARED WEBSITE CORE
   Enterprise Multi-Page Shell, Mega Menu, Telemetry & Service Rich Content
   ════════════════════════════════════════════════════════════════════════════ */

import { getLang, setLang, t, applyTranslations } from './i18n.js';
import { buildServiceRichContent } from './service-content.js';

export const OPDS_SITE = {
  brandName: 'One Point Digital Services',
  shortName: 'One Point',
  tagline: 'Digital Services & Suvidha Kendra · Lucknow',
  address: 'Milan Tower, Kursi Road, Lucknow',
  phoneDisplay: '+91 9473946181',
  phoneHref: 'tel:+919473946181',
  whatsappNumber: '919473946181',
  email: 'support@bisenonepoint.com',
  hours: 'Mon – Sat, 9:00 AM – 8:00 PM',
  activeCategories: [
    'Identity Cards',
    'Govt Certificates',
    'Passport & PCC',
    'Driving & RTO',
    'Ration & Welfare',
    'Police & Legal',
    'Business, Tax & GST',
    'Education & Career',
    'Print & Custom Studio',
  ],
};

const ICONS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  idCard: '<rect width="20" height="14" x="2" y="5" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4"/><path d="M14 14h4"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  fileText: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  mapPin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  graduationCap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  landmark: '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  creditCard: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect width="12" height="8" x="6" y="14"/>',
  layoutGrid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  alertCircle: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  plusCircle: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
  activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
};

export function iconSvg(name, size = 16, cls = '') {
  const path = ICONS[name] || ICONS.fileText;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${path}</svg>`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatMoney(amount) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return '₹0';
  const hasDec = Math.abs(num % 1) > 0.005;
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: hasDec ? 2 : 0, maximumFractionDigits: hasDec ? 2 : 0 })}`;
}

export function formatCurrency(amount) {
  return formatMoney(amount);
}

export function getDisplayPrice(item) {
  if (!item) return '₹0';
  const raw = item.displayPrice || item.pricing?.displayPrice;
  if (raw) return String(raw).replace(/Rs\.\s*/g, '₹');
  return formatMoney(item.price ?? item.pricing?.payableAmount ?? 0);
}

export const IS_STATIC_HOST = typeof window !== 'undefined' && /\.github\.io$/i.test(window.location.hostname || '');

export function serviceDetailUrl(slug) {
  return `service-detail.html?slug=${encodeURIComponent(slug || '')}`;
}

export function applyUrl(slug, variant = '') {
  const params = new URLSearchParams();
  if (slug) params.set('slug', slug);
  if (variant) params.set('variant', variant);
  return `apply.html?${params.toString()}`;
}

export function whatsappLink(text) {
  const query = encodeURIComponent(text || 'Hello One Point Digital Services, I need assistance with a service.');
  return `https://wa.me/${OPDS_SITE.whatsappNumber}?text=${query}`;
}

// ─── Theme Persistence ──────────────────────────────────────────────────────
export function initTheme() {
  const saved = localStorage.getItem('opds_site_theme') || localStorage.getItem('opds_theme') || 'light';
  const theme = saved === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  return theme;
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('opds_site_theme', next);
  return next;
}

// ─── CSRF + Session-Aware API Client ────────────────────────────────────────
let cachedCsrf = '';

async function getCsrfToken(force = false) {
  if (cachedCsrf && !force) return cachedCsrf;
  const res = await fetch('/api/csrf', { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (data.csrfToken) cachedCsrf = data.csrfToken;
  return cachedCsrf;
}

export async function apiFetch(url, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };
  const sessionToken = localStorage.getItem('opds_customer_session') || '';
  if (sessionToken && !headers['X-Session-Token']) {
    headers['X-Session-Token'] = sessionToken;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    const csrf = await getCsrfToken();
    if (csrf) headers['X-CSRF-Token'] = csrf;
    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      options = { ...options, body: JSON.stringify(options.body) };
    }
  }

  const fetchOpts = { credentials: 'include', ...options, method, headers };
  if (method === 'GET' || method === 'HEAD') fetchOpts.cache = 'no-store';
  const res = await fetch(url, fetchOpts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// ─── Live Catalog & Service Detail Helpers ──────────────────────────────────
let catalogPromise = null;

async function loadStaticCatalogList() {
  const res = await fetch('assets/site/static-catalog.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Static catalog unavailable');
  const data = await res.json();
  const list = Array.isArray(data?.services) ? data.services : [];
  return list.filter(
    (item) => item && item.active !== false && OPDS_SITE.activeCategories.includes(item.category)
  );
}

export async function fetchLiveServices() {
  if (!catalogPromise) {
    const loader = IS_STATIC_HOST
      ? loadStaticCatalogList()
      : apiFetch('/api/products')
          .then((data) => {
            const list = Array.isArray(data?.services) ? data.services : [];
            return list.filter(
              (item) => item && item.active !== false && OPDS_SITE.activeCategories.includes(item.category)
            );
          })
          .catch(() => loadStaticCatalogList());

    catalogPromise = loader.catch((err) => {
      catalogPromise = null;
      throw err;
    });
  }
  return catalogPromise;
}

export async function fetchServiceDetail(slug) {
  if (!slug) throw new Error('Service slug is required');
  if (typeof window !== 'undefined' && window.__OPDS_INITIAL_SERVICE__?.service?.slug === slug) {
    return window.__OPDS_INITIAL_SERVICE__;
  }
  if (!IS_STATIC_HOST) {
    try {
      return await apiFetch(`/api/services/${encodeURIComponent(slug)}`);
    } catch {
      // Fall back to static catalog
    }
  }
  const all = await fetchLiveServices();
  const svc = all.find((s) => s.slug === slug);
  if (!svc) throw new Error('Service not found');
  const related = all.filter((s) => s.category === svc.category && s.slug !== svc.slug).slice(0, 6);
  return { service: svc, related };
}

export async function fetchCurrentUser() {
  if (IS_STATIC_HOST) return null;
  try {
    const data = await apiFetch('/api/auth/me');
    return data?.user || null;
  } catch {
    return null;
  }
}

export function statusTone(status) {
  const s = String(status || '').toLowerCase();
  if (s.includes('complete') || s.includes('paid') || s.includes('verified') || s.includes('success') || s.includes('done') || s.includes('deliver') || s.includes('resolved')) {
    return 'success';
  }
  if (s.includes('reject') || s.includes('fail') || s.includes('cancel')) {
    return 'danger';
  }
  if (s.includes('pending') || s.includes('wait') || s.includes('review') || s.includes('created') || s.includes('doc')) {
    return 'warning';
  }
  return 'brand';
}

export function normalizeWorkflowLabel(status) {
  const s = String(status || 'submitted').toLowerCase().trim().replace(/[\s-]+/g, '_');
  const map = {
    created: 'Submitted',
    lead: 'Submitted',
    draft: 'Draft',
    payment: 'Payment Pending',
    payment_pending: 'Payment Pending',
    payment_failed: 'Payment Pending',
    documents_pending: 'Documents Required',
    docs_pending: 'Documents Required',
    verification: 'Verification Pending',
    under_review: 'Under Review',
    ready: 'Under Review',
    processing: 'Processing',
    government_submission: 'Processing',
    waiting: 'Waiting',
    completed: 'Completed',
    delivered: 'Completed',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    canceled: 'Cancelled',
  };
  return map[s] || String(status || 'Submitted').replace(/_/g, ' ');
}

export function showToast(message, tone = 'brand') {
  let wrap = document.getElementById('opds-toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'opds-toast-wrap';
    wrap.className = 'site-toast-wrap';
    document.body.appendChild(wrap);
  }
  const el = document.createElement('div');
  el.className = `site-toast ${tone}`;
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

// ─── Structured Rich Content Builder (Fallback when custom DB text is empty) ──
export function getServiceRichContent(service) {
  return buildServiceRichContent(service);
}

// ─── Category Metadata for Mega Menu ────────────────────────────────────────
const PILLAR_META = {
  'Identity Cards': { icon: 'idCard', sub: 'PAN, Aadhaar, Voter ID & UDID', image: 'assets/site/categories/identity-cards.jpg' },
  'Govt Certificates': { icon: 'fileText', sub: 'Income, Caste, Domicile, Birth & Death', image: 'assets/site/categories/govt-certificates.jpg' },
  'Passport & PCC': { icon: 'globe', sub: 'Fresh, Tatkaal, Renewal & PCC', image: 'assets/site/categories/passport-pcc.jpg' },
  'Driving & RTO': { icon: 'car', sub: 'DL, Learner, RC Transfer & HSRP', image: 'assets/site/categories/driving-rto.jpg' },
  'Ration & Welfare': { icon: 'heart', sub: 'Ration Card, Ayushman, Pension & CSC', image: 'assets/site/categories/ration-welfare.jpg' },
  'Police & Legal': { icon: 'shield', sub: 'Verification, FIR, Cyber & Drafting', image: 'assets/site/categories/police-legal.jpg' },
  'Business, Tax & GST': { icon: 'briefcase', sub: 'GST, ITR, MSME, FSSAI & Company', image: 'assets/site/categories/business-tax-gst.jpg' },
  'Education & Career': { icon: 'graduationCap', sub: 'Exam Forms, Admissions, Scholarships & Certificates', image: 'assets/site/categories/education-career.jpg' },
  'Print & Custom Studio': { icon: 'printer', sub: 'Photo Prints, Frames & PVC Cards', image: 'assets/print-studio/cat-photo-printing.jpg' },
};

function formatMegaPricePill(s) {
  const raw = Number(s?.price || 0);
  if (!raw || Number.isNaN(raw)) return '';
  const prefix = s?.pricingModel === 'starting_from' ? 'From ' : '';
  return `<span class="mega-svc-price">${prefix}₹${raw.toLocaleString('en-IN')}</span>`;
}

function renderMegaServiceCards(list, fallbackDuration = '1–3 days', showCatTag = false) {
  if (!list.length) {
    return `<div class="mega-search-empty">No matching services found. Try another keyword like <strong>PAN</strong>, <strong>Passport</strong>, <strong>Income</strong>, or <strong>Frame</strong>.</div>`;
  }
  return list.map(s => `
    <a href="${serviceDetailUrl(s.slug)}" class="mega-svc-link">
      <div class="mega-svc-body">
        <div class="mega-svc-name">${escapeHtml(s.name)}</div>
        <div class="mega-svc-meta">
          ${formatMegaPricePill(s)}
          <span>${escapeHtml(showCatTag ? (s.subCategory || s.category || fallbackDuration) : (s.variant && s.category === 'Print & Custom Studio' ? s.variant : (s.duration || fallbackDuration)))}</span>
          ${(s.popular || s.featured) ? '<span class="mega-svc-pop">Popular</span>' : ''}
        </div>
      </div>
      <span class="mega-svc-arrow">${iconSvg('arrowRight', 14)}</span>
    </a>
  `).join('');
}

function wireMegaSearch(megaEl, searchPool, defaultHtml, fallbackDuration) {
  const input = megaEl.querySelector('.mega-search-input');
  const clearBtn = megaEl.querySelector('.mega-search-clear');
  const grid = megaEl.querySelector('.mega-svc-grid');
  if (!input || !grid) return;

  const applyFilter = () => {
    const q = input.value.trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = !q;
    if (!q) {
      grid.innerHTML = defaultHtml;
      return;
    }
    const matches = searchPool
      .filter(s => `${s.name || ''} ${s.category || ''} ${s.subCategory || ''} ${s.variant || ''} ${s.slug || ''}`.toLowerCase().includes(q))
      .sort((a, b) => {
        const aName = String(a.name || '').toLowerCase();
        const bName = String(b.name || '').toLowerCase();
        const aScore = aName.startsWith(q) ? 0 : aName.includes(q) ? 1 : 2;
        const bScore = bName.startsWith(q) ? 0 : bName.includes(q) ? 1 : 2;
        if (aScore !== bScore) return aScore - bScore;
        return aName.localeCompare(bName);
      })
      .slice(0, 8);
    grid.innerHTML = renderMegaServiceCards(matches, fallbackDuration, true);
  };

  input.addEventListener('click', (e) => e.stopPropagation());
  input.addEventListener('input', applyFilter);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const firstLink = grid.querySelector('a.mega-svc-link');
      if (firstLink) {
        e.preventDefault();
        window.location.href = firstLink.getAttribute('href');
      }
    }
  });
  if (clearBtn) {
    clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      input.value = '';
      applyFilter();
      input.focus();
    });
  }
}

const HEADER_PROMOTED_CATEGORIES = ['Education & Career', 'Print & Custom Studio'];
const MEGA_MENU_CATEGORIES = OPDS_SITE.activeCategories.filter(
  (c) => !HEADER_PROMOTED_CATEGORIES.includes(c)
);

const MEGA_PREFERRED_SLUGS = {
  'Identity Cards': [
    'new-pan', 'pan-correction', 'voter-id', 'aadhaar-appointment-assistance',
    'aadhaar-pvc-card', 'e-epic-download', 'pan-aadhaar-link', 'card-reprint',
  ],
  'Govt Certificates': [
    'income-certificate', 'caste-certificate', 'domicile-certificate', 'birth-certificate',
    'ews-certificate', 'death-certificate', 'marriage-certificate', 'ncl-certificate',
  ],
  'Passport & PCC': [
    'passport-assistance', 'tatkal-passport', 'passport-renewal', 'pcc-guidance',
    'minor-passport', 'passport-correction',
  ],
  'Driving & RTO': [
    'driving-license', 'learners-licence-online-application-support', 'driving-licence-renewal-support',
    'rc-transfer-assistance', 'hsrp-number-plate-booking-assistance', 'traffic-e-challan-payment-assistance',
    'rc-download-vehicle-details-assistance', 'international-driving-permit-assistance',
  ],
  'Ration & Welfare': [
    'ration-card', 'ayushman-card', 'pm-kisan', 'old-age-pension-application-assistance',
    'widow-pension-application-assistance', 'e-shram-card', 'labour-card', 'family-id',
  ],
  'Police & Legal': [
    'police-verification', 'tenant-police-verification', 'domestic-staff-police-verification',
    'online-fir-police-complaint', 'cyber-fraud-complaint-filing', 'lost-document-report', 'legal-drafting',
  ],
  'Business, Tax & GST': [
    'gst-registration', 'msme-registration', 'itr-filing-consultancy', 'fssai',
    'digital-signature', 'shop-license', 'trademark', 'company-registration',
  ],
};

function renderMegaMenuPanel(services, activeCategory = MEGA_MENU_CATEGORIES[0]) {
  const megaEl = document.getElementById('opds-mega-menu');
  if (!megaEl) return;

  const selectedCategory = MEGA_MENU_CATEGORIES.includes(activeCategory)
    ? activeCategory
    : MEGA_MENU_CATEGORIES[0];

  const catServices = services.filter(s => s.category === selectedCategory);
  const preferredOrder = MEGA_PREFERRED_SLUGS[selectedCategory] || [];
  const preferredMap = new Map(preferredOrder.map((slug, idx) => [slug, idx]));

  const sortedCatServices = [...catServices].sort((a, b) => {
    const aIdx = preferredMap.has(a.slug) ? preferredMap.get(a.slug) : Number.MAX_SAFE_INTEGER;
    const bIdx = preferredMap.has(b.slug) ? preferredMap.get(b.slug) : Number.MAX_SAFE_INTEGER;
    if (aIdx !== bIdx) return aIdx - bIdx;
    const aPop = (a.popular || a.featured) ? 0 : 1;
    const bPop = (b.popular || b.featured) ? 0 : 1;
    if (aPop !== bPop) return aPop - bPop;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  const featured = sortedCatServices.slice(0, 8);
  const citizenPool = services.filter(s => MEGA_MENU_CATEGORIES.includes(s.category));
  const citizenTotal = citizenPool.length;
  const activeMeta = PILLAR_META[selectedCategory] || { icon: 'fileText', sub: '', image: 'assets/site/categories/identity-cards.jpg' };
  const categoryBrowseUrl = `services.html?category=${encodeURIComponent(selectedCategory)}`;
  const defaultCardsHtml = renderMegaServiceCards(featured, '1–3 days', false);

  megaEl.dataset.activeCategory = selectedCategory;
  megaEl.innerHTML = `
    <div class="mega-col-left">
      <div class="mega-col-title">Citizen Desks</div>
      <div class="mega-cat-list">
        ${MEGA_MENU_CATEGORIES.map(cat => {
          const count = services.filter(s => s.category === cat).length;
          const m = PILLAR_META[cat] || { icon: 'fileText', sub: '' };
          const catHref = `services.html?category=${encodeURIComponent(cat)}`;
          return `
            <a href="${catHref}" class="mega-cat-btn ${cat === selectedCategory ? 'active' : ''}" data-mega-cat="${escapeHtml(cat)}">
              <span class="mega-cat-btn-main">
                <span class="mega-cat-icon">${iconSvg(m.icon, 14)}</span>
                <span class="mega-cat-label">${escapeHtml(cat)}</span>
              </span>
              <span class="mega-cat-count">${count}</span>
            </a>
          `;
        }).join('')}
      </div>
      <div class="mega-left-footer">
        <a href="services.html" class="mega-cat-btn">
          <span>Browse All ${citizenTotal} Services</span>
          ${iconSvg('arrowRight', 13)}
        </a>
        <a href="categories.html" class="mega-cat-btn">
          <span>Explore Categories</span>
          ${iconSvg('arrowRight', 13)}
        </a>
      </div>
    </div>

    <div class="mega-col-mid">
      <div class="mega-search-wrap">
        <span class="mega-search-icon" aria-hidden="true">${iconSvg('search', 14)}</span>
        <input type="search" class="mega-search-input" placeholder="Quick search ${citizenTotal || 112} services (PAN, Passport, Income, GST)..." aria-label="Search citizen services">
        <button type="button" class="mega-search-clear" hidden aria-label="Clear search">×</button>
      </div>

      <div class="mega-mid-head">
        <div class="mega-col-title">
          <span>${escapeHtml(selectedCategory)}</span>
          ${activeMeta.sub ? `<span class="mega-mid-sub">· ${escapeHtml(activeMeta.sub)}</span>` : ''}
        </div>
        <a href="${categoryBrowseUrl}" class="mega-view-all">
          View all ${catServices.length} ${iconSvg('arrowRight', 12)}
        </a>
      </div>
      <div class="mega-svc-grid">${defaultCardsHtml}</div>
      <div class="mega-mid-note">
        ${iconSvg('shield', 13)}
        <span>Independent citizen filing &amp; document assistance — visit <a href="pricing.html" style="color:var(--accent);font-weight:600;">Fee Matrix</a> for itemized govt &amp; desk fees.</span>
      </div>
    </div>

    <div class="mega-desk-card">
      <div>
        <div class="mega-desk-banner">
          <img src="${escapeHtml(activeMeta.image || 'assets/site/categories/identity-cards.jpg')}" alt="${escapeHtml(selectedCategory)}" loading="lazy">
          <div class="mega-desk-pill">
            <span class="mega-desk-dot"></span>
            <span>Live Desk · Lucknow</span>
          </div>
        </div>
        <h4 class="mega-desk-title">${escapeHtml(selectedCategory)} Desk</h4>
        <p class="mega-desk-sub">
          Visit ${escapeHtml(OPDS_SITE.address)} or confirm required documents on WhatsApp before you apply.
        </p>
        <ul class="mega-desk-list">
          <li>${iconSvg('checkCircle', 13)} <span>Pre-verified document checklist</span></li>
          <li>${iconSvg('checkCircle', 13)} <span>Upfront govt + service fee split</span></li>
          <li>${iconSvg('checkCircle', 13)} <span>WhatsApp status &amp; receipt support</span></li>
        </ul>
      </div>

      <div class="mega-desk-hours">
        <strong>${escapeHtml(OPDS_SITE.phoneDisplay)}</strong>
        <span>${escapeHtml(OPDS_SITE.hours)}</span>
      </div>

      <div class="mega-desk-actions">
        <a href="pricing.html" class="btn btn-secondary btn-sm" style="background:rgba(255,255,255,0.09);border-color:rgba(255,255,255,0.18);color:#fff;">
          Fee Breakdown Matrix ${iconSvg('arrowRight', 13)}
        </a>
        <a href="${whatsappLink(`Hello One Point Desk, I need help with ${selectedCategory} services.`)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm mega-btn-wa" style="justify-content:center;">
          ${iconSvg('whatsapp', 14)} WhatsApp Desk
        </a>
      </div>
    </div>
  `;

  wireMegaSearch(megaEl, citizenPool, defaultCardsHtml, '1–3 days');

  megaEl.querySelectorAll('[data-mega-cat]').forEach(link => {
    const activateCategory = () => {
      const nextCat = link.getAttribute('data-mega-cat');
      if (nextCat && nextCat !== megaEl.dataset.activeCategory) {
        renderMegaMenuPanel(services, nextCat);
      }
    };
    link.addEventListener('mouseenter', activateCategory);
    link.addEventListener('focus', activateCategory);
  });
}

const STUDENT_MEGA_TRACKS = [
  {
    name: 'Online Exam Forms',
    icon: 'fileText',
    sub: 'Board, University, SSC, Railway, Police & TET',
    highlights: ['UP Board & CBSE', 'University Semester & Back Paper', 'SSC · Railway · Police · Banking', 'CTET · TET · NTA Competitive Exams'],
  },
  {
    name: 'Admission Forms',
    icon: 'graduationCap',
    sub: 'UG, PG, ITI, Polytechnic, B.Ed & NIOS',
    highlights: ['BA · BSc · BCom · LLB · B.Ed', 'ITI · Polytechnic · Diploma', 'Online Counselling & Choice Filling', 'NIOS / Open School Admissions'],
  },
  {
    name: 'Scholarship Forms',
    icon: 'sparkles',
    sub: 'UP & NSP Scholarship, Renewal & Loan Help',
    highlights: ['UP Pre & Post Matric Scholarship', 'NSP Central Schemes', 'Renewal, NPCI & Correction', 'Education Loan Application Help'],
  },
  {
    name: 'Admit Card & Results',
    icon: 'checkCircle',
    sub: 'Board, University & Entrance Printout',
    highlights: ['Board & University Results', 'Entrance Exam Scorecards', 'Admit Card & Hall Ticket Fetch', 'Instant Clean Laser Printout'],
  },
  {
    name: 'Student Certificates',
    icon: 'shield',
    sub: 'Migration, TC, Degree, ABC & APAAR ID',
    highlights: [],
  },
  {
    name: 'Photo & Signature Resize',
    icon: 'layers',
    sub: 'Upload Prep, Resume & Project Printing',
    highlights: ['Exam-Spec Photo & Sign Resize', 'JPG to PDF & File Compression', 'Assignments, Practicals & Spiral Binding', 'ATS Student Resume & Biodata'],
  },
  {
    name: 'Important Student Links',
    icon: 'globe',
    sub: 'Official NTA, UPMSP, NSP & DigiLocker Portals',
    isPortals: true,
    highlights: [],
  },
];

const STUDENT_MEGA_PORTALS = [
  { name: 'NTA Exams (NEET / JEE / CUET)', domain: 'nta.ac.in', url: 'https://www.nta.ac.in/' },
  { name: 'UPMSP (UP Board 10th & 12th)', domain: 'upmsp.edu.in', url: 'https://upmsp.edu.in/' },
  { name: 'UP Scholarship Portal', domain: 'scholarship.up.gov.in', url: 'https://scholarship.up.gov.in/' },
  { name: 'National Scholarship (NSP)', domain: 'scholarships.gov.in', url: 'https://scholarships.gov.in/' },
  { name: 'SSC Official Portal', domain: 'ssc.gov.in', url: 'https://ssc.gov.in/' },
  { name: 'DigiLocker & ABC ID', domain: 'digilocker.gov.in', url: 'https://www.digilocker.gov.in/' },
  { name: 'APAAR ID Student Portal', domain: 'apaar.education.gov.in', url: 'https://apaar.education.gov.in/' },
  { name: 'Lucknow University Portal', domain: 'lkouniv.ac.in', url: 'https://www.lkouniv.ac.in/' },
];

const STUDENT_SLUG_ORDER = new Map([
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

function renderStudentMegaMenuPanel(services, activeTrack = STUDENT_MEGA_TRACKS[0].name) {
  const megaEl = document.getElementById('opds-student-menu');
  if (!megaEl) return;

  const trackMeta = STUDENT_MEGA_TRACKS.find(t => t.name === activeTrack) || STUDENT_MEGA_TRACKS[0];
  const selectedTrack = trackMeta.name;
  const studentServices = services.filter(s => s.category === 'Education & Career');

  const trackServices = studentServices
    .filter(s => (s.subCategory || '') === selectedTrack)
    .sort((a, b) => {
      const aIdx = STUDENT_SLUG_ORDER.has(a.slug) ? STUDENT_SLUG_ORDER.get(a.slug) : Number.MAX_SAFE_INTEGER;
      const bIdx = STUDENT_SLUG_ORDER.has(b.slug) ? STUDENT_SLUG_ORDER.get(b.slug) : Number.MAX_SAFE_INTEGER;
      if (aIdx !== bIdx) return aIdx - bIdx;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });

  const featured = trackServices.slice(0, 8);
  const trackUrl = trackMeta.isPortals
    ? 'student-corner.html#important-student-links'
    : `student-corner.html?sub=${encodeURIComponent(selectedTrack)}`;

  const defaultStudentCardsHtml = trackMeta.isPortals
    ? STUDENT_MEGA_PORTALS.map(p => `
        <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener" class="mega-svc-link mega-svc-link-spotlight">
          <div class="mega-svc-body">
            <div class="mega-svc-name">${escapeHtml(p.name)}</div>
            <div class="mega-svc-meta">
              <span>${escapeHtml(p.domain)}</span>
              <span class="mega-svc-pop">Official</span>
            </div>
          </div>
          <span class="mega-svc-arrow">${iconSvg('arrowRight', 14)}</span>
        </a>
      `).join('')
    : renderMegaServiceCards(featured, 'Same day', false);

  megaEl.dataset.activeTrack = selectedTrack;
  megaEl.innerHTML = `
    <div class="mega-col-left">
      <div class="mega-col-title">Student Tracks</div>
      <div class="mega-cat-list">
        ${STUDENT_MEGA_TRACKS.map(track => {
          const count = track.isPortals
            ? STUDENT_MEGA_PORTALS.length
            : studentServices.filter(s => (s.subCategory || '') === track.name).length;
          const tHref = track.isPortals
            ? 'student-corner.html#important-student-links'
            : `student-corner.html?sub=${encodeURIComponent(track.name)}`;
          return `
            <a href="${tHref}" class="mega-cat-btn ${track.name === selectedTrack ? 'active' : ''}" data-student-track="${escapeHtml(track.name)}">
              <span class="mega-cat-btn-main">
                <span class="mega-cat-icon">${iconSvg(track.icon, 14)}</span>
                <span class="mega-cat-label">${escapeHtml(track.name)}</span>
              </span>
              <span class="mega-cat-count">${count}</span>
            </a>
          `;
        }).join('')}
      </div>
      <div class="mega-left-footer">
        <a href="student-corner.html" class="mega-cat-btn">
          <span>All Student Corner (${studentServices.length || 21})</span>
          ${iconSvg('arrowRight', 13)}
        </a>
        <a href="student-corner.html#important-student-links" class="mega-cat-btn">
          <span>Official Student Portals</span>
          ${iconSvg('arrowRight', 13)}
        </a>
      </div>
    </div>

    <div class="mega-col-mid">
      <div class="mega-search-wrap">
        <span class="mega-search-icon" aria-hidden="true">${iconSvg('search', 14)}</span>
        <input type="search" class="mega-search-input" placeholder="Quick search ${studentServices.length || 21} student services (Exam, Scholarship, ABC ID)..." aria-label="Search student services">
        <button type="button" class="mega-search-clear" hidden aria-label="Clear search">×</button>
      </div>

      <div class="mega-mid-head">
        <div class="mega-col-title">
          <span>${escapeHtml(selectedTrack)}</span>
          <span class="mega-mid-sub">· ${escapeHtml(trackMeta.sub)}</span>
        </div>
        <a href="${trackUrl}" class="mega-view-all">
          ${trackMeta.isPortals ? 'All Portals' : `Open Track (${trackServices.length})`} ${iconSvg('arrowRight', 12)}
        </a>
      </div>

      <div class="mega-svc-grid">${defaultStudentCardsHtml}</div>

      ${!trackMeta.isPortals && trackServices.length <= 4 && trackMeta.highlights.length ? `
        <div class="mega-coverage-box">
          <div class="mega-coverage-title">Included in ${escapeHtml(selectedTrack)}</div>
          <div class="mega-coverage-chips">
            ${trackMeta.highlights.map(item => `<span class="mega-coverage-chip">${escapeHtml(item)}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="mega-mid-note">
        ${iconSvg('shield', 13)}
        <span>Error-free student form filing with spec-checked photo/signature uploads &amp; instant acknowledgment PDF.</span>
      </div>
    </div>

    <div class="mega-desk-card">
      <div>
        <div class="mega-desk-banner">
          <img src="assets/site/categories/education-career.jpg" alt="Student Corner &amp; Education Desk" loading="lazy">
          <div class="mega-desk-pill">
            <span class="mega-desk-dot"></span>
            <span>Student Desk · Lucknow</span>
          </div>
        </div>
        <h4 class="mega-desk-title">Exam &amp; Scholarship Help</h4>
        <p class="mega-desk-sub">
          Visit ${escapeHtml(OPDS_SITE.address)} or share your exam details on WhatsApp before the deadline.
        </p>
        <ul class="mega-desk-list">
          <li>${iconSvg('checkCircle', 13)} <span>Spec-checked photo &amp; sign resize</span></li>
          <li>${iconSvg('checkCircle', 13)} <span>Deadline-safe online form filing</span></li>
          <li>${iconSvg('checkCircle', 13)} <span>Instant acknowledgment &amp; receipt PDF</span></li>
        </ul>
      </div>

      <div class="mega-desk-hours">
        <strong>${escapeHtml(OPDS_SITE.phoneDisplay)}</strong>
        <span>${escapeHtml(OPDS_SITE.hours)}</span>
      </div>

      <div class="mega-desk-actions">
        <a href="student-corner.html" class="btn btn-secondary btn-sm" style="background:rgba(255,255,255,0.09);border-color:rgba(255,255,255,0.18);color:#fff;">
          Open Student Corner ${iconSvg('arrowRight', 13)}
        </a>
        <a href="${whatsappLink('Hello One Point Student Desk, I need help with an exam form, admission, or scholarship.')}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm mega-btn-wa" style="justify-content:center;">
          ${iconSvg('whatsapp', 14)} WhatsApp Student Desk
        </a>
      </div>
    </div>
  `;

  wireMegaSearch(megaEl, studentServices, defaultStudentCardsHtml, 'Same day');

  megaEl.querySelectorAll('[data-student-track]').forEach(link => {
    const activateTrack = () => {
      const nextTrack = link.getAttribute('data-student-track');
      if (nextTrack && nextTrack !== megaEl.dataset.activeTrack) {
        renderStudentMegaMenuPanel(services, nextTrack);
      }
    };
    link.addEventListener('mouseenter', activateTrack);
    link.addEventListener('focus', activateTrack);
  });
}

const PRINT_MEGA_LINES = [
  {
    name: 'Photo Printing Services',
    icon: 'sparkles',
    route: 'photo-printing.html',
    image: 'assets/print-studio/cat-photo-printing.jpg',
    spotlightTitle: 'Same-Day Photo Lab',
    spotlightCta: 'Open Photo Prints',
    sub: 'Passport to 13×19", A5, A4 & A3',
    slugOrder: [
      'passport-photo', 'mini-photo-print', 'postcard-photo-print', 'medium-photo-print',
      'premium-photo-print', 'a5-photo-print', 'a4-photo-print', 'a3-photo-print',
      'large-photo-print', 'extra-large-photo-print',
    ],
    highlights: [],
  },
  {
    name: 'Photo Printing with Frames',
    icon: 'layers',
    route: 'photo-framing.html',
    image: 'assets/print-studio/cat-photo-framing.jpg',
    spotlightTitle: '7-Frame Atelier (A5–A1)',
    spotlightCta: 'Open Live Frame Studio',
    sub: '7 Luxury Mouldings · A5 to A1 Sizes',
    slugOrder: ['photo-frame', 'print-frame-combo', 'certificate-printing-framing'],
    highlights: [
      'A5 · A4 · A3 · 12×18" · 13×19" · A2 · A1',
      '7 Signature Luxury Mouldings',
      'Live On-Device Photo Try-On',
      '4-Layer Museum Glass Build',
    ],
  },
  {
    name: 'PVC Cards Printing',
    icon: 'idCard',
    route: 'pvc-cards.html',
    image: 'assets/print-studio/cat-pvc-cards.jpg',
    spotlightTitle: 'Waterproof CR80 PVC Lab',
    spotlightCta: 'Explore PVC Cards',
    sub: 'ID, Student, Aadhaar, PAN, Voter, DL & Business',
    slugOrder: [
      'pvc-id-card', 'pvc-student-card', 'pvc-aadhaar-card', 'pvc-pan-card',
      'pvc-voter-id', 'pvc-driving-licence', 'pvc-business-card', 'pvc-membership-card', 'custom-pvc-card',
    ],
    highlights: [],
  },
];

function renderPrintMegaMenuPanel(services, activeLine = PRINT_MEGA_LINES[0].name) {
  const megaEl = document.getElementById('opds-print-menu');
  if (!megaEl) return;

  const lineMeta = PRINT_MEGA_LINES.find(l => l.name === activeLine) || PRINT_MEGA_LINES[0];
  const selectedLine = lineMeta.name;
  const printServices = services.filter(s => s.category === 'Print & Custom Studio');
  const orderMap = new Map(lineMeta.slugOrder.map((slug, idx) => [slug, idx]));

  const lineServices = printServices
    .filter(s => (s.subCategory || '') === selectedLine)
    .sort((a, b) => {
      const aIdx = orderMap.has(a.slug) ? orderMap.get(a.slug) : Number.MAX_SAFE_INTEGER;
      const bIdx = orderMap.has(b.slug) ? orderMap.get(b.slug) : Number.MAX_SAFE_INTEGER;
      if (aIdx !== bIdx) return aIdx - bIdx;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });

  const featured = lineServices.slice(0, 8);
  const customFrameCard = selectedLine === 'Photo Printing with Frames'
    ? `
      <a href="photo-framing.html#pf-live-studio" class="mega-svc-link mega-svc-link-spotlight">
        <div class="mega-svc-body">
          <div class="mega-svc-name">Live Frame Try-On Studio</div>
          <div class="mega-svc-meta">
            <span class="mega-svc-price">7 Frames</span>
            <span>A5 to A1 · Upload Photo</span>
            <span class="mega-svc-pop">New</span>
          </div>
        </div>
        <span class="mega-svc-arrow">${iconSvg('arrowRight', 14)}</span>
      </a>
    `
    : '';
  const defaultPrintCardsHtml = renderMegaServiceCards(featured, 'Same day', false) + customFrameCard;

  megaEl.dataset.activeLine = selectedLine;
  megaEl.innerHTML = `
    <div class="mega-col-left">
      <div class="mega-col-title">Print Studio Lines</div>
      <div class="mega-cat-list">
        ${PRINT_MEGA_LINES.map(line => {
          const count = printServices.filter(s => (s.subCategory || '') === line.name).length;
          return `
            <a href="${line.route}" class="mega-cat-btn ${line.name === selectedLine ? 'active' : ''}" data-print-line="${escapeHtml(line.name)}">
              <span class="mega-cat-btn-main">
                <span class="mega-cat-icon">${iconSvg(line.icon, 14)}</span>
                <span class="mega-cat-label">${escapeHtml(line.name)}</span>
              </span>
              <span class="mega-cat-count">${count}</span>
            </a>
          `;
        }).join('')}
      </div>

      <div class="mega-left-highlights">
        <div class="mega-left-highlight-item">${iconSvg('checkCircle', 13)} <span>Same-Day Lab Pickup</span></div>
        <div class="mega-left-highlight-item">${iconSvg('checkCircle', 13)} <span>Glossy / Matte &amp; CR80 PVC</span></div>
        <div class="mega-left-highlight-item">${iconSvg('checkCircle', 13)} <span>7 Luxury Frames (A5–A1)</span></div>
      </div>

      <div class="mega-left-footer">
        <a href="print-studio.html" class="mega-cat-btn">
          <span>All Print Studio (${printServices.length || 22})</span>
          ${iconSvg('arrowRight', 13)}
        </a>
        <a href="${whatsappLink('Hello One Point Print Studio, I want a bulk or custom print quote.')}" target="_blank" rel="noopener" class="mega-cat-btn">
          <span>Bulk / Custom Order</span>
          ${iconSvg('arrowRight', 13)}
        </a>
      </div>
    </div>

    <div class="mega-col-mid">
      <div class="mega-search-wrap">
        <span class="mega-search-icon" aria-hidden="true">${iconSvg('search', 14)}</span>
        <input type="search" class="mega-search-input" placeholder="Quick search ${printServices.length || 22} print formats (Passport, A4, Frame, PVC)..." aria-label="Search print studio services">
        <button type="button" class="mega-search-clear" hidden aria-label="Clear search">×</button>
      </div>

      <div class="mega-mid-head">
        <div class="mega-col-title">
          <span>${escapeHtml(selectedLine)}</span>
          <span class="mega-mid-sub">· ${escapeHtml(lineMeta.sub)}</span>
        </div>
        <a href="${lineMeta.route}" class="mega-view-all">
          Open Page (${lineServices.length}) ${iconSvg('arrowRight', 12)}
        </a>
      </div>

      <div class="mega-svc-grid">${defaultPrintCardsHtml}</div>

      ${lineServices.length <= 4 && lineMeta.highlights.length ? `
        <div class="mega-coverage-box">
          <div class="mega-coverage-title">Available Sizes &amp; Finishes</div>
          <div class="mega-coverage-chips">
            ${lineMeta.highlights.map(item => `<span class="mega-coverage-chip">${escapeHtml(item)}</span>`).join('')}
          </div>
        </div>
      ` : ''}

      <div class="mega-mid-note">
        ${iconSvg('printer', 13)}
        <span>In-house lab printing, framing &amp; waterproof CR80 PVC cards at Milan Tower — counter pickup free; home/courier delivery charges extra.</span>
      </div>
    </div>

    <div class="mega-desk-card">
      <div>
        <div class="mega-desk-banner">
          <img src="${escapeHtml(lineMeta.image || 'assets/print-studio/cat-photo-printing.jpg')}" alt="${escapeHtml(selectedLine)}" loading="lazy">
          <div class="mega-desk-pill">
            <span class="mega-desk-dot"></span>
            <span>Print Lab · Lucknow</span>
          </div>
        </div>
        <h4 class="mega-desk-title">${escapeHtml(lineMeta.spotlightTitle || 'Same-Day Studio Prints')}</h4>
        <p class="mega-desk-sub">
          Send your photo, certificate, or ID file on WhatsApp for instant lab printing &amp; desk pickup.
        </p>
        <ul class="mega-desk-list">
          <li>${iconSvg('checkCircle', 13)} <span>Lab-grade glossy &amp; matte paper</span></li>
          <li>${iconSvg('checkCircle', 13)} <span>7 luxury frames from A5 up to A1</span></li>
          <li>${iconSvg('checkCircle', 13)} <span>Bulk school &amp; office PVC ID cards</span></li>
        </ul>
      </div>

      <div class="mega-desk-hours">
        <strong>${escapeHtml(OPDS_SITE.phoneDisplay)}</strong>
        <span>${escapeHtml(OPDS_SITE.hours)}</span>
      </div>

      <div class="mega-desk-actions">
        <a href="${lineMeta.route}" class="btn btn-secondary btn-sm" style="background:rgba(255,255,255,0.09);border-color:rgba(255,255,255,0.18);color:#fff;">
          ${escapeHtml(lineMeta.spotlightCta || 'Open Print Studio')} ${iconSvg('arrowRight', 13)}
        </a>
        <a href="${whatsappLink(`Hello One Point Print Studio, I want to place a ${selectedLine} order.`)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm mega-btn-wa" style="justify-content:center;">
          ${iconSvg('whatsapp', 14)} WhatsApp Print Desk
        </a>
      </div>
    </div>
  `;

  wireMegaSearch(megaEl, printServices, defaultPrintCardsHtml, 'Same day');

  megaEl.querySelectorAll('[data-print-line]').forEach(link => {
    const activateLine = () => {
      const nextLine = link.getAttribute('data-print-line');
      if (nextLine && nextLine !== megaEl.dataset.activeLine) {
        renderPrintMegaMenuPanel(services, nextLine);
      }
    };
    link.addEventListener('mouseenter', activateLine);
    link.addEventListener('focus', activateLine);
  });
}

// ─── Shared Site Navbar + Mega Menu + Mobile Drawer + Footer ────────────────
export async function mountSiteShell(activeKey = 'home') {
  initTheme();

  const headerHost = document.getElementById('site-header');
  if (headerHost) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const lang = getLang();
    const urlParams = new URLSearchParams(window.location.search);
    const urlCategory = urlParams.get('category') || '';
    const urlSub = urlParams.get('sub') || '';
    const isStudentActive = activeKey === 'student-corner' || (activeKey === 'services' && urlCategory.toLowerCase() === 'education & career');
    const isPrintActive = ['print-studio', 'photo-printing', 'photo-framing', 'pvc-cards'].includes(activeKey)
      || (activeKey === 'services' && urlCategory.toLowerCase() === 'print & custom studio');
    const isServicesActive = ['services', 'categories'].includes(activeKey) && !isStudentActive && !isPrintActive;

    headerHost.innerHTML = `
      <div class="site-utility-bar">
        <div class="container site-utility-inner">
          <div class="site-utility-group">
            <span class="site-utility-item site-utility-loc">${iconSvg('mapPin', 13)} <strong>${OPDS_SITE.address}</strong></span>
            <span class="site-utility-sep" aria-hidden="true"></span>
            <span class="site-utility-item">${iconSvg('clock', 13)} <span>${OPDS_SITE.hours}</span></span>
          </div>
          <div class="site-utility-group">
            <a class="site-utility-item site-utility-link" href="${OPDS_SITE.phoneHref}">${iconSvg('phone', 13)} <strong>${OPDS_SITE.phoneDisplay}</strong></a>
            <span class="site-utility-sep" aria-hidden="true"></span>
            <a class="site-utility-item site-utility-wa" href="${whatsappLink()}" target="_blank" rel="noopener">${iconSvg('whatsapp', 13)} <span>WhatsApp Helpdesk</span></a>
          </div>
        </div>
      </div>

      <header class="site-nav" id="site-nav">
        <div class="container site-nav-inner">
          <a href="index.html" class="site-brand" aria-label="${OPDS_SITE.brandName} Home">
            <img src="assets/logo-bisen-one-point.svg" alt="${OPDS_SITE.brandName}" class="site-brand-logo">
          </a>

          <nav class="site-nav-links" aria-label="Primary Navigation">
            <a href="index.html" class="site-nav-link ${activeKey === 'home' ? 'active' : ''}" data-i18n="nav.home">${t('nav.home')}</a>

            <div class="site-nav-item">
              <button type="button" id="opds-mega-trigger" class="site-nav-link ${isServicesActive ? 'active' : ''}" aria-expanded="false" aria-controls="opds-mega-menu">
                <span data-i18n="nav.services">${t('nav.services')}</span> ${iconSvg('chevronDown', 13)}
              </button>
            </div>

            <div class="site-nav-item">
              <button type="button" id="opds-student-trigger" class="site-nav-link ${isStudentActive ? 'active' : ''}" aria-expanded="false" aria-controls="opds-student-menu">
                <span data-i18n="nav.studentCorner">${t('nav.studentCorner')}</span> ${iconSvg('chevronDown', 13)}
              </button>
            </div>

            <div class="site-nav-item">
              <button type="button" id="opds-print-trigger" class="site-nav-link ${isPrintActive ? 'active' : ''}" aria-expanded="false" aria-controls="opds-print-menu">
                <span data-i18n="nav.printStudio">${t('nav.printStudio')}</span> ${iconSvg('chevronDown', 13)}
              </button>
            </div>

            <a href="track-application.html" class="site-nav-link ${activeKey === 'track' ? 'active' : ''}" data-i18n="nav.track">${t('nav.track')}</a>
          </nav>

          <div class="mega-menu" id="opds-mega-menu" role="region" aria-label="Services Mega Menu"></div>
          <div class="mega-menu" id="opds-student-menu" role="region" aria-label="Student Corner Mega Menu"></div>
          <div class="mega-menu" id="opds-print-menu" role="region" aria-label="Print Studio Mega Menu"></div>

          <div class="site-nav-actions">
            <button type="button" class="lang-pill" id="site-lang-btn" title="Switch English / Hindi" aria-label="Switch language">${lang === 'hi' ? 'EN' : 'हिं'}</button>
            <button type="button" class="icon-btn" id="site-theme-btn" aria-label="Toggle Light/Dark theme" title="Toggle Theme">
              ${iconSvg(isDark ? 'sun' : 'moon', 16)}
            </button>
            <span class="site-nav-divider site-nav-desktop-only" aria-hidden="true"></span>
            <a href="login.html" id="site-portal-cta" class="btn btn-secondary btn-sm site-nav-desktop-only">
              ${iconSvg('user', 14)} <span data-i18n="nav.login">${t('nav.login')}</span>
            </a>
            <a href="services.html" class="btn btn-primary btn-sm site-nav-desktop-only site-nav-cta" data-i18n="nav.getStarted">
              <span>${t('nav.getStarted')}</span> ${iconSvg('arrowRight', 13)}
            </a>
            <button type="button" class="icon-btn site-mobile-toggle" id="site-mobile-menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="site-mobile-drawer">
              ${iconSvg('menu', 18)}
            </button>
          </div>
        </div>

        <div class="site-mobile-drawer" id="site-mobile-drawer" aria-label="Mobile Navigation">
          <div class="site-mobile-nav-list">
            <a href="index.html" class="site-mobile-link ${activeKey === 'home' ? 'active' : ''}">
              <span>Home</span>
              ${iconSvg('arrowRight', 14)}
            </a>
            <a href="services.html" class="site-mobile-link ${isServicesActive ? 'active' : ''}">
              <span>All Services</span>
              ${iconSvg('arrowRight', 14)}
            </a>

            <details class="site-mobile-group" ${isStudentActive ? 'open' : ''}>
              <summary class="site-mobile-link site-mobile-summary ${isStudentActive ? 'active' : ''}">
                <span>Student Corner <small class="site-mobile-count">21</small></span>
                ${iconSvg('chevronDown', 15)}
              </summary>
              <div class="site-mobile-sublist">
                <a href="student-corner.html" class="site-mobile-sublink site-mobile-sublink-all">View All Student Services →</a>
                <a href="student-corner.html?sub=Online%20Exam%20Forms" class="site-mobile-sublink">01 · Online Exam Forms</a>
                <a href="student-corner.html?sub=Admission%20Forms" class="site-mobile-sublink">02 · Admission Forms</a>
                <a href="student-corner.html?sub=Scholarship%20Forms" class="site-mobile-sublink">03 · Scholarship Forms</a>
                <a href="student-corner.html?sub=Admit%20Card%20%26%20Results" class="site-mobile-sublink">04 · Admit Card &amp; Results</a>
                <a href="student-corner.html?sub=Student%20Certificates" class="site-mobile-sublink">05 · Student Certificates</a>
                <a href="student-corner.html?sub=Photo%20%26%20Signature%20Resize" class="site-mobile-sublink">06 · Photo &amp; Signature Resize</a>
                <a href="student-corner.html#important-student-links" class="site-mobile-sublink">07 · Important Student Links</a>
              </div>
            </details>

            <details class="site-mobile-group" ${isPrintActive ? 'open' : ''}>
              <summary class="site-mobile-link site-mobile-summary ${isPrintActive ? 'active' : ''}">
                <span>Print Studio <small class="site-mobile-count">22</small></span>
                ${iconSvg('chevronDown', 15)}
              </summary>
              <div class="site-mobile-sublist">
                <a href="print-studio.html" class="site-mobile-sublink site-mobile-sublink-all">View All Print Studio →</a>
                <a href="photo-printing.html" class="site-mobile-sublink ${activeKey === 'photo-printing' ? 'active' : ''}">Photo Printing Services</a>
                <a href="photo-framing.html" class="site-mobile-sublink ${activeKey === 'photo-framing' ? 'active' : ''}">Photo Printing with Frames</a>
                <a href="pvc-cards.html" class="site-mobile-sublink ${activeKey === 'pvc-cards' ? 'active' : ''}">PVC Cards Printing</a>
              </div>
            </details>

            <a href="categories.html" class="site-mobile-link ${activeKey === 'categories' ? 'active' : ''}">
              <span>Service Categories</span>
              ${iconSvg('arrowRight', 14)}
            </a>
            <a href="track-application.html" class="site-mobile-link ${activeKey === 'track' ? 'active' : ''}">
              <span>Track Application</span>
              ${iconSvg('arrowRight', 14)}
            </a>
          </div>

          <div class="site-mobile-cta-row">
            <a href="login.html" id="site-portal-cta-mobile" class="btn btn-secondary">
              ${iconSvg('user', 15)} <span>Login / Account</span>
            </a>
            <a href="services.html" class="btn btn-primary">
              <span>Get Started</span> ${iconSvg('arrowRight', 15)}
            </a>
          </div>

          <div class="site-mobile-help">
            <div class="site-mobile-help-meta">
              <span>${iconSvg('mapPin', 12)} ${OPDS_SITE.address}</span>
              <span>${iconSvg('clock', 12)} ${OPDS_SITE.hours}</span>
            </div>
            <div class="site-mobile-help-actions">
              <a href="${OPDS_SITE.phoneHref}" class="site-mobile-help-pill">${iconSvg('phone', 13)} Call Desk</a>
              <a href="${whatsappLink()}" target="_blank" rel="noopener" class="site-mobile-help-pill site-mobile-help-wa">${iconSvg('whatsapp', 13)} WhatsApp</a>
            </div>
          </div>
        </div>
      </header>
    `;

    const megaTrigger = document.getElementById('opds-mega-trigger');
    const megaMenu = document.getElementById('opds-mega-menu');
    const studentTrigger = document.getElementById('opds-student-trigger');
    const studentMenu = document.getElementById('opds-student-menu');
    const printTrigger = document.getElementById('opds-print-trigger');
    const printMenu = document.getElementById('opds-print-menu');

    const closeDropdowns = () => {
      if (megaMenu) megaMenu.classList.remove('open');
      if (megaTrigger) megaTrigger.setAttribute('aria-expanded', 'false');
      if (studentMenu) studentMenu.classList.remove('open');
      if (studentTrigger) studentTrigger.setAttribute('aria-expanded', 'false');
      if (printMenu) printMenu.classList.remove('open');
      if (printTrigger) printTrigger.setAttribute('aria-expanded', 'false');
    };

    if (megaTrigger && megaMenu) {
      megaTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !megaMenu.classList.contains('open');
        closeDropdowns();
        if (willOpen) {
          megaMenu.classList.add('open');
          megaTrigger.setAttribute('aria-expanded', 'true');
        }
      });
    }

    if (studentTrigger && studentMenu) {
      studentTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !studentMenu.classList.contains('open');
        closeDropdowns();
        if (willOpen) {
          studentMenu.classList.add('open');
          studentTrigger.setAttribute('aria-expanded', 'true');
        }
      });
    }

    if (printTrigger && printMenu) {
      printTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !printMenu.classList.contains('open');
        closeDropdowns();
        if (willOpen) {
          printMenu.classList.add('open');
          printTrigger.setAttribute('aria-expanded', 'true');
        }
      });
    }

    const mobileBtn = document.getElementById('site-mobile-menu-btn');
    const drawer = document.getElementById('site-mobile-drawer');
    const siteNavEl = document.getElementById('site-nav');

    const closeMobileDrawer = () => {
      if (!drawer || !mobileBtn || !drawer.classList.contains('open')) return;
      drawer.classList.remove('open');
      mobileBtn.setAttribute('aria-expanded', 'false');
      mobileBtn.innerHTML = iconSvg('menu', 18);
    };

    if (mobileBtn && drawer) {
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = drawer.classList.toggle('open');
        mobileBtn.setAttribute('aria-expanded', String(open));
        mobileBtn.innerHTML = iconSvg(open ? 'x' : 'menu', 18);
      });
    }

    if (siteNavEl) {
      const onScrollNav = () => {
        siteNavEl.classList.toggle('scrolled', window.scrollY > 12);
      };
      onScrollNav();
      window.addEventListener('scroll', onScrollNav, { passive: true });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.site-nav-item') && !e.target.closest('.mega-menu')) {
        closeDropdowns();
      }
      if (!e.target.closest('.site-nav')) {
        closeMobileDrawer();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDropdowns();
        closeMobileDrawer();
      }
    });

    const themeBtn = document.getElementById('site-theme-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = toggleTheme();
        themeBtn.innerHTML = iconSvg(next === 'dark' ? 'sun' : 'moon', 16);
      });
    }

    const langBtn = document.getElementById('site-lang-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const next = setLang(getLang() === 'en' ? 'hi' : 'en');
        langBtn.textContent = next === 'hi' ? 'EN' : 'हिं';
      });
    }

    const defaultStudentTrack = STUDENT_MEGA_TRACKS.some(t => t.name === urlSub)
      ? urlSub
      : STUDENT_MEGA_TRACKS[0].name;
    const defaultPrintLine = activeKey === 'photo-framing'
      ? 'Photo Printing with Frames'
      : activeKey === 'pvc-cards'
        ? 'PVC Cards Printing'
        : 'Photo Printing Services';

    // Hydrate all 3 uniform Mega Menus silently from centralized DB catalog
    renderMegaMenuPanel([]);
    renderStudentMegaMenuPanel([], defaultStudentTrack);
    renderPrintMegaMenuPanel([], defaultPrintLine);
    fetchLiveServices().then(services => {
      renderMegaMenuPanel(services);
      renderStudentMegaMenuPanel(services, defaultStudentTrack);
      renderPrintMegaMenuPanel(services, defaultPrintLine);
    }).catch(() => {});
  }

  const footerHost = document.getElementById('site-footer');
  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="site-footer site-footer--premium">
        <div class="footer-glow" aria-hidden="true"></div>
        <div class="container">
          <div class="footer-cta">
            <div class="footer-cta-copy">
              <span class="footer-cta-eyebrow">${iconSvg('sparkles', 13)} Assisted Filing Desk</span>
              <h3 class="footer-cta-title">Need help with an application? Talk to our desk.</h3>
              <p class="footer-cta-sub">Document checklists, fee clarity and status updates — from one trusted counter.</p>
            </div>
            <div class="footer-cta-actions">
              <a class="footer-cta-btn footer-cta-btn--gold" href="${whatsappLink()}" target="_blank" rel="noopener">${iconSvg('whatsapp', 16)} WhatsApp Desk</a>
              <a class="footer-cta-btn footer-cta-btn--ghost" href="${OPDS_SITE.phoneHref}">${iconSvg('phone', 15)} ${OPDS_SITE.phoneDisplay}</a>
            </div>
          </div>

          <div class="footer-grid">
            <div class="footer-brand">
              <span class="footer-logo-plate"><img src="assets/logo-bisen-one-point.svg" alt="${OPDS_SITE.brandName}"></span>
              <p class="footer-brand-desc">
                Independent citizen &amp; business digital facilitation center operated at ${OPDS_SITE.address}. Transparent pricing, documented checklists, and unified order tracking.
              </p>
              <div class="footer-trust">
                <span class="footer-trust-chip">${iconSvg('lock', 13)} ISO-grade TLS Encryption</span>
                <span class="footer-trust-chip">${iconSvg('mapPin', 13)} Lucknow Desk</span>
                <span class="footer-trust-chip">${iconSvg('shield', 13)} Verified Checklists</span>
              </div>
            </div>

            <div>
              <div class="footer-heading">Service Categories</div>
              <div class="footer-links">
                <a href="services.html">All Verified Services</a>
                <a href="categories.html">Category Directory</a>
                ${OPDS_SITE.activeCategories.map((c) => `
                  <a href="${c === 'Print & Custom Studio' ? 'print-studio.html' : c === 'Education & Career' ? 'student-corner.html' : `services.html?category=${encodeURIComponent(c)}`}">${escapeHtml(c)}</a>
                `).join('')}
              </div>
            </div>

            <div>
              <div class="footer-heading">Platform &amp; Portal</div>
              <div class="footer-links">
                <a href="how-it-works.html">How It Works</a>
                <a href="pricing.html">Pricing &amp; Packages</a>
                <a href="track-application.html">Track Application</a>
                <a href="customer-account-overview.html">Customer Portal</a>
                <a href="signup.html">Create Account</a>
                <a href="login.html?portal=admin">Admin Console</a>
              </div>
            </div>

            <div>
              <div class="footer-heading">Help &amp; Policies</div>
              <div class="footer-links">
                <a href="help-center.html">Help Center</a>
                <a href="faqs.html">FAQs</a>
                <a href="contact.html">Contact Us</a>
                <a href="about.html">About Us</a>
                <a href="privacy-policy.html">Privacy Policy</a>
                <a href="terms.html">Terms &amp; Conditions</a>
                <a href="refund-policy.html">Refund &amp; Cancellation</a>
              </div>
            </div>

            <div>
              <div class="footer-heading">Center &amp; Helpline</div>
              <div class="footer-contact-card">
                <div class="footer-contact-item footer-contact-item--strong">
                  <span class="footer-contact-icon">${iconSvg('mapPin', 14)}</span>
                  <span>${OPDS_SITE.address}</span>
                </div>
                <a class="footer-contact-item" href="${OPDS_SITE.phoneHref}">
                  <span class="footer-contact-icon">${iconSvg('phone', 14)}</span>
                  <span>${OPDS_SITE.phoneDisplay}</span>
                </a>
                <a class="footer-contact-item" href="mailto:${OPDS_SITE.email}">
                  <span class="footer-contact-icon">${iconSvg('mail', 14)}</span>
                  <span>${OPDS_SITE.email}</span>
                </a>
                <a class="footer-contact-item" href="${whatsappLink()}" target="_blank" rel="noopener">
                  <span class="footer-contact-icon">${iconSvg('whatsapp', 14)}</span>
                  <span>WhatsApp Support</span>
                </a>
                <div class="footer-hours">
                  <span class="footer-live-dot" aria-hidden="true"></span>
                  ${OPDS_SITE.hours}
                </div>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} ${OPDS_SITE.brandName}. Independent facilitation platform — not affiliated with any government ministry; approvals rest solely with issuing authorities.</span>
            <span class="footer-pay">
              ${iconSvg('creditCard', 14)}
              <span class="footer-pay-pill">Razorpay</span>
              <span class="footer-pay-pill">PhonePe</span>
              <span class="footer-pay-label">Verified Checkout</span>
            </span>
          </div>
        </div>
      </footer>

      <a href="${whatsappLink()}" target="_blank" rel="noopener" class="wa-float-btn" aria-label="Chat on WhatsApp Helpdesk">
        ${iconSvg('whatsapp', 18)}
        <span>WhatsApp Support</span>
      </a>
    `;
  }

  applyTranslations(document);

  // Sync CTA with Customer Session without blocking initial render
  fetchCurrentUser().then((user) => {
    const desktopCta = document.getElementById('site-portal-cta');
    const mobileCta = document.getElementById('site-portal-cta-mobile');
    if (user) {
      const firstName = escapeHtml(String(user.name || t('nav.myAccount')).split(' ')[0]);
      if (desktopCta) {
        desktopCta.href = 'customer-account-overview.html';
        desktopCta.innerHTML = `${iconSvg('user', 14)} <span>${firstName} · Portal</span>`;
      }
      if (mobileCta) {
        mobileCta.href = 'customer-account-overview.html';
        mobileCta.innerHTML = `${iconSvg('user', 15)} <span>${firstName} · My Account</span>`;
      }
    }
  });
}
