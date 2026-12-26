import React, { useEffect, useMemo, useState } from 'react';
import { Badge, Icon } from '../Shared';
import { PageHeader, KpiCard, EmptyState } from '../components/ui';
import { getCsrfToken, getStoredAdminToken, setStoredAdminToken } from '../security/adminSession';

type CatalogType = 'service' | 'product';

type CatalogItem = {
  type: CatalogType;
  slug: string;
  name: string;
  category: string;
  subCategory?: string;
  variant?: string;
  price: number;
  displayPrice?: string;
  pricingModel?: string;
  pricing?: {
    displayPrice?: string;
    model?: string;
    governmentFee?: number;
    operatorFee?: number;
    convenienceFee?: number;
    gstRate?: number;
    offerPrice?: number | null;
  };
  governmentFee?: number;
  operatorFee?: number;
  convenienceFee?: number;
  gstRate?: number;
  offerPrice?: number | null;
  taxRate: number;
  active: boolean;
  duration?: string;
  icon?: string;
  sla?: string;
  requiredDocs?: string[];
  automationCount?: number;
  imageUrl?: string;
  description?: string;
  popular?: boolean;
  featured?: boolean;
  homepageVisibility?: boolean;
  serviceDna?: {
    lifecycleStatus?: string;
    active?: boolean;
    version?: number;
    layers?: string[];
    documentLayer?: {
      required?: string[];
      optional?: string[];
      conditional?: string[];
      evidenceRequired?: string[];
      evidenceRequiredScope?: string;
    };
  } | null;
};

type Draft = {
  type: CatalogType;
  slug: string;
  name: string;
  category: string;
  subCategory: string;
  variant: string;
  price: string;
  governmentFee: string;
  displayPrice: string;
  taxRate: string;
  pricingModel: string;
  active: boolean;
  duration: string;
  icon: string;
  sla: string;
  requiredDocs: string;
  automationCount: string;
  imageUrl: string;
  description: string;
  popular: boolean;
  featured: boolean;
};

// Exact 9 active categories in the same order shown on the live website
const WEBSITE_CATEGORIES = [
  'Identity Cards',
  'Govt Certificates',
  'Passport & PCC',
  'Driving & RTO',
  'Ration & Welfare',
  'Police & Legal',
  'Business, Tax & GST',
  'Education & Career',
  'Print & Custom Studio',
];

const WEBSITE_CAT_SET = new Set(WEBSITE_CATEGORIES);
const NON_DOC_PATTERN = /\b(mobile(\s*(number|no\.?|active|for))?|phone(\s*(number|no\.?))?|email(\s*(id|address))?|whatsapp(\s*(number|no\.?))?|otp|password|login\s*password|active\s*mobile|applicant\s*full\s*name|pin\s*code|roll\s*number|application\s*number|date\s*of\s*birth|\bdob\b)\b/i;

const defaultDraft: Draft = {
  type: 'service',
  slug: '',
  name: '',
  category: 'Identity Cards',
  subCategory: '',
  variant: 'Standard',
  price: '',
  governmentFee: '0',
  displayPrice: '',
  taxRate: '0',
  pricingModel: 'all_inclusive',
  active: true,
  duration: '1-3 Days',
  icon: 'layers',
  sla: '95%',
  requiredDocs: 'Aadhaar Card, Passport Photo',
  automationCount: '2',
  imageUrl: '',
  description: '',
  popular: false,
  featured: false,
};

const money = (amount: any) => `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function displayPriceForItem(item: CatalogItem) {
  return item.displayPrice || item.pricing?.displayPrice || money(item.price);
}

function cleanDocsList(item?: CatalogItem): string[] {
  return (item?.requiredDocs || [])
    .map(doc => String(doc || '').trim())
    .map(doc => doc.replace(/\s*[&+]\s*linked\s*mobile.*$/i, '').trim())
    .filter(doc => doc && !NON_DOC_PATTERN.test(doc));
}

function docsText(item?: CatalogItem) {
  return cleanDocsList(item).join(', ');
}

function categoryOrderIndex(cat: string) {
  const idx = WEBSITE_CATEGORIES.indexOf(cat);
  return idx === -1 ? 999 : idx;
}

const AUTO_DISPLAY_PRICE_RE = /^(starting\s+from\s+|from\s+)?(rs\.?|₹)\s*[\d,]+(\.\d{1,2})?(\s*\+\s*actual\s+amount)?$/i;

function computePreviewPricing(draft: Draft) {
  const op = Math.max(0, Number(draft.price || 0));
  const govt = Math.max(0, Number(draft.governmentFee || 0));
  const model = draft.pricingModel || 'all_inclusive';
  const total = model === 'service_charge_plus_actual' ? op : op + govt;
  const label = model === 'service_charge_plus_actual'
    ? `${money(op)} + actual govt/portal fee`
    : model === 'starting_from'
      ? `Starting from ${money(total)}`
      : money(total);
  return { op, govt, total, label };
}

function toDraft(item: CatalogItem): Draft {
  const rawDisplay = String(item.displayPrice || item.pricing?.displayPrice || '').trim();
  const keepCustomLabel = rawDisplay && !AUTO_DISPLAY_PRICE_RE.test(rawDisplay);
  return {
    type: item.type,
    slug: item.slug,
    name: item.name,
    category: WEBSITE_CAT_SET.has(item.category) ? item.category : WEBSITE_CATEGORIES[0],
    subCategory: item.subCategory || '',
    variant: item.variant || 'Standard',
    price: String(item.operatorFee ?? item.pricing?.operatorFee ?? item.price ?? 0),
    governmentFee: String(item.governmentFee ?? item.pricing?.governmentFee ?? 0),
    displayPrice: keepCustomLabel ? rawDisplay : '',
    taxRate: String(item.gstRate ?? item.pricing?.gstRate ?? item.taxRate ?? 0),
    pricingModel: item.pricingModel || item.pricing?.model || 'all_inclusive',
    active: item.active,
    duration: item.duration || '',
    icon: item.icon || 'layers',
    sla: item.sla || '',
    requiredDocs: docsText(item),
    automationCount: String(item.automationCount || 0),
    imageUrl: item.imageUrl || '',
    description: item.description || '',
    popular: Boolean(item.popular),
    featured: Boolean(item.featured || item.homepageVisibility),
  };
}

function copyDraftForDuplicate(item: CatalogItem): Draft {
  return {
    ...toDraft(item),
    slug: `${item.slug}-copy`,
    name: `${item.name} Copy`,
    active: false,
  };
}

async function adminCatalogFetch(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    'X-Admin-Token': getStoredAdminToken(),
    ...(options.headers as Record<string, string> || {}),
  };

  if (options.method && options.method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    const csrf = await getCsrfToken();
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Catalog sync failed.');
  return data;
}

function normalizeCatalog(data: any): CatalogItem[] {
  const all = [
    ...(Array.isArray(data?.services) ? data.services : []),
    ...(Array.isArray(data) ? data : []),
  ];
  return all
    .filter((item: any) => (item.type === 'service' || !item.type) && WEBSITE_CAT_SET.has(item.category))
    .sort((a, b) => {
      const catDiff = categoryOrderIndex(a.category) - categoryOrderIndex(b.category);
      if (catDiff !== 0) return catDiff;
      const subDiff = String(a.subCategory || '').localeCompare(String(b.subCategory || ''));
      if (subDiff !== 0) return subDiff;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
}

function pricingModelLabel(model?: string) {
  if (model === 'service_charge_plus_actual') return 'Service + Actual';
  if (model === 'starting_from') return 'Starting From';
  return 'All Inclusive';
}

export const ServicesPanel = () => {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [activeCat, setActiveCat] = useState('All');
  const [activeSubCat, setActiveSubCat] = useState('All');
  const [visibilityFilter, setVisibilityFilter] = useState<'live' | 'all'>('live');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CatalogItem | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(defaultDraft);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [isDuplicate, setIsDuplicate] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    setShowTokenInput(false);
    try {
      const data = await adminCatalogFetch('/api/admin/catalog');
      const normalized = normalizeCatalog(data);
      setItems(normalized);
      const liveCount = normalized.filter(i => i.active).length;
      setNotice(`Synced with live website catalog (${liveCount} live services across 9 website categories).`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Catalog sync failed.';
      if (msg.toLowerCase().includes('admin token') || msg.toLowerCase().includes('auth')) {
        try {
          const pub = await fetch('/api/products');
          const pubData = await pub.json().catch(() => ({}));
          setItems(normalizeCatalog(pubData));
          setNotice('Showing live public website catalog. Enter admin token below to edit, add, or hide services.');
        } catch {
          setNotice('Could not reach server. Make sure the backend is running.');
        }
        setShowTokenInput(true);
      } else {
        setNotice(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const saveAdminToken = () => {
    const t = tokenInput.trim();
    if (!t) return;
    setStoredAdminToken(t);
    setTokenInput('');
    loadCatalog();
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const scopedItems = useMemo(
    () => (visibilityFilter === 'live' ? items.filter(i => i.active) : items),
    [items, visibilityFilter]
  );

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: scopedItems.length };
    WEBSITE_CATEGORIES.forEach(c => { map[c] = 0; });
    scopedItems.forEach(item => {
      if (map[item.category] !== undefined) map[item.category] += 1;
    });
    return map;
  }, [scopedItems]);

  const subCategories = useMemo(() => {
    if (activeCat === 'All') return [] as Array<{ name: string; count: number }>;
    const counts = new Map<string, number>();
    scopedItems
      .filter(i => i.category === activeCat)
      .forEach(i => {
        const sub = (i.subCategory || 'General').trim();
        counts.set(sub, (counts.get(sub) || 0) + 1);
      });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [scopedItems, activeCat]);

  const draftSubSuggestions = useMemo(() => {
    const set = new Set<string>();
    items.filter(i => i.category === draft.category && i.subCategory).forEach(i => set.add(String(i.subCategory)));
    return Array.from(set).sort();
  }, [items, draft.category]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return scopedItems.filter(item => {
      if (activeCat !== 'All' && item.category !== activeCat) return false;
      if (activeCat !== 'All' && activeSubCat !== 'All' && (item.subCategory || 'General').trim() !== activeSubCat) return false;
      if (query && !`${item.name} ${item.slug} ${item.category} ${item.subCategory || ''}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [scopedItems, activeCat, activeSubCat, search]);

  const liveCount = items.filter(item => item.active).length;
  const hiddenCount = items.length - liveCount;
  const categoryCount = useMemo(() => new Set(items.filter(i => i.active).map(i => i.category)).size, [items]);
  const dnaReadyCount = items.filter(item => item.active && item.serviceDna?.lifecycleStatus === 'Published').length;

  const openCreate = () => {
    setEditing(null);
    setIsDuplicate(false);
    setEditorOpen(true);
    setDraft({
      ...defaultDraft,
      type: 'service',
      category: activeCat !== 'All' ? activeCat : 'Identity Cards',
      subCategory: activeSubCat !== 'All' ? activeSubCat : '',
    });
  };

  const openEdit = (item: CatalogItem) => {
    setEditing(item);
    setIsDuplicate(false);
    setEditorOpen(true);
    setDraft(toDraft(item));
  };

  const openDuplicate = (item: CatalogItem) => {
    setEditing(null);
    setEditorOpen(true);
    setIsDuplicate(true);
    setDraft(copyDraftForDuplicate(item));
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditing(null);
    setIsDuplicate(false);
    setDraft(defaultDraft);
  };

  const saveItem = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const preview = computePreviewPricing(draft);
      const customLabel = draft.displayPrice.trim();
      const data = await adminCatalogFetch('/api/admin/catalog', {
        method: 'POST',
        body: JSON.stringify({
          ...draft,
          subCategory: draft.subCategory.trim(),
          variant: draft.variant.trim() || 'Standard',
          requiredDocs: draft.requiredDocs.split(',').map(doc => doc.trim()).filter(Boolean),
          price: preview.total,
          taxRate: Number(draft.taxRate || 0),
          pricingModel: draft.pricingModel || 'all_inclusive',
          governmentFee: preview.govt,
          operatorFee: preview.op,
          convenienceFee: editing?.convenienceFee ?? editing?.pricing?.convenienceFee ?? 0,
          gstRate: Number(draft.taxRate || 0),
          offerPrice: editing?.offerPrice ?? editing?.pricing?.offerPrice ?? null,
          displayPrice: customLabel && !AUTO_DISPLAY_PRICE_RE.test(customLabel) ? customLabel : '',
          automationCount: Number(draft.automationCount || 0),
          imageUrl: draft.imageUrl.trim(),
          description: draft.description.trim(),
          popular: Boolean(draft.popular),
          featured: Boolean(draft.featured),
          homepageVisibility: Boolean(draft.featured || editing?.homepageVisibility),
        }),
      });
      setItems(normalizeCatalog(data.catalog || data));
      setNotice(`${draft.name} saved (${preview.label}). Website prices, cards & checkout are now synced.`);
      closeEditor();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const restoreItem = async (item: CatalogItem) => {
    setSaving(true);
    try {
      const d = toDraft(item);
      const data = await adminCatalogFetch('/api/admin/catalog', {
        method: 'POST',
        body: JSON.stringify({
          ...d,
          active: true,
          subCategory: d.subCategory.trim(),
          variant: d.variant.trim() || 'Standard',
          requiredDocs: d.requiredDocs.split(',').map(doc => doc.trim()).filter(Boolean),
          price: Number(d.price || 0),
          taxRate: Number(d.taxRate || 0),
          governmentFee: Number(d.governmentFee || 0),
          operatorFee: Number(d.price || 0),
          gstRate: Number(d.taxRate || 0),
          automationCount: Number(d.automationCount || 0),
        }),
      });
      setItems(normalizeCatalog(data.catalog || data));
      setNotice(`${item.name} restored & published back on the website.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Restore failed.');
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const data = await adminCatalogFetch('/api/admin/catalog', {
        method: 'DELETE',
        body: JSON.stringify({ type: deleteTarget.type, slug: deleteTarget.slug }),
      });
      setItems(normalizeCatalog(data.catalog || data));
      setNotice(`${deleteTarget.name} removed from the live website catalog. Existing orders stay safe.`);
      setDeleteTarget(null);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel active" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '20px 24px', overflowY: 'auto' }}>
      <PageHeader
        eyebrow="Website-Synced Service Catalog"
        title="Citizen Services & Price Catalog"
        subtitle={`${liveCount} live website services · ${categoryCount} exact website categories · Instant add, edit, hide & sync`}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <a href="/services.html" target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
              <Icon name="external-link" size={14} /> View Website
            </a>
            <button type="button" className="btn btn-ghost btn-sm" onClick={loadCatalog} disabled={loading}>
              <Icon name={loading ? 'loader-2' : 'refresh-cw'} size={14} className={loading ? 'spin' : ''} /> Sync Website
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
              <Icon name="plus" size={14} /> Add Service
            </button>
          </div>
        }
      />

      {/* KPI Stats Strip */}
      <div className="kpi-grid">
        <KpiCard label="Live On Website" value={liveCount} meta="Exactly matching public catalog" icon="check-circle" tone="success" />
        <KpiCard label="Showing Now" value={filtered.length} meta={activeCat === 'All' ? 'Across all 9 categories' : `${activeCat}${activeSubCat !== 'All' ? ` · ${activeSubCat}` : ''}`} icon="layers" tone="brand" />
        <KpiCard label="Website Categories" value={categoryCount} meta="Matches header & directory order" icon="grid" tone="warning" />
        <KpiCard label="Service DNA Ready" value={dnaReadyCount} meta={hiddenCount > 0 ? `${hiddenCount} hidden in archive` : 'All live items published'} icon="shield-check" tone="info" />
      </div>

      {/* Category & Visibility Filter Bar */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="segmented-tabs" style={{ flexWrap: 'wrap' }}>
            {['All', ...WEBSITE_CATEGORIES].map(cat => (
              <button
                key={cat}
                type="button"
                className={`segmented-tab ${activeCat === cat ? 'active' : ''}`}
                onClick={() => { setActiveCat(cat); setActiveSubCat('All'); }}
              >
                <span>{cat}</span>
                <span style={{ opacity: 0.72, fontSize: 11, marginLeft: 5 }}>{categoryCounts[cat] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: 320, maxWidth: '100%', flex: '1 1 240px' }}>
            <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
              <Icon name="search" size={14} />
            </div>
            <input
              type="text"
              className="form-input"
              placeholder="Search by service name, slug, or sub-category..."
              style={{ paddingLeft: 34, fontSize: 'var(--fs-sm)', height: 34, width: '100%' }}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="segmented-tabs">
            <button type="button" className={`segmented-tab ${visibilityFilter === 'live' ? 'active' : ''}`} onClick={() => setVisibilityFilter('live')}>
              Live on Website ({liveCount})
            </button>
            <button type="button" className={`segmented-tab ${visibilityFilter === 'all' ? 'active' : ''}`} onClick={() => setVisibilityFilter('all')}>
              All incl. Hidden ({items.length})
            </button>
          </div>
        </div>

        {activeCat !== 'All' && subCategories.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--border-1)' }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, color: 'var(--text-3)', marginRight: 4 }}>Sub-Category:</span>
            <button type="button" className={`segmented-tab ${activeSubCat === 'All' ? 'active' : ''}`} onClick={() => setActiveSubCat('All')}>
              All ({categoryCounts[activeCat] ?? 0})
            </button>
            {subCategories.map(sub => (
              <button key={sub.name} type="button" className={`segmented-tab ${activeSubCat === sub.name ? 'active' : ''}`} onClick={() => setActiveSubCat(sub.name)}>
                {sub.name} ({sub.count})
              </button>
            ))}
          </div>
        )}
      </div>

      {notice && (
        <div style={{ border: '1px solid var(--blue-border)', background: 'var(--blue-dim)', color: 'var(--text-1)', borderRadius: 8, padding: '10px 12px', fontSize: 'var(--fs-sm)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon name="info" size={14} style={{ color: 'var(--blue)' }} />
          {notice}
        </div>
      )}

      {showTokenInput && (
        <div style={{ border: '1px solid var(--amber)', background: 'rgba(201,146,26,0.08)', borderRadius: 8, padding: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Icon name="key" size={18} style={{ color: 'var(--amber)', marginTop: 2, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'var(--fw-semibold)', marginBottom: 4, color: 'var(--text-1)' }}>Admin Token Required</div>
            <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-2)', marginBottom: 10 }}>
              Dashboard mein edit/add/delete karne ke liye admin token dalein (<code>ADMIN_API_TOKEN</code> in <code>.env</code>).
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="password"
                className="form-input"
                style={{ flex: 1, fontSize: 'var(--fs-sm)', height: 36 }}
                placeholder="Paste admin token here..."
                value={tokenInput}
                onChange={e => setTokenInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveAdminToken()}
                autoComplete="off"
              />
              <button className="btn btn-primary btn-sm" onClick={saveAdminToken} disabled={!tokenInput.trim()}>
                <Icon name="check" size={14} /> Connect
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid-3" style={{ paddingBottom: 24 }}>
        {loading ? (
          <div style={{ gridColumn: '1 / -1', padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
            <Icon name="loader" size={28} className="spin" style={{ marginBottom: 8 }} />
            <div>Loading live website catalog...</div>
          </div>
        ) : filtered.map(item => {
          const docs = cleanDocsList(item);
          const govtFee = Number(item.governmentFee ?? item.pricing?.governmentFee ?? 0);
          const opFee = Number(item.operatorFee ?? item.pricing?.operatorFee ?? item.price ?? 0);
          return (
            <div key={`${item.type}-${item.slug}`} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', opacity: item.active ? 1 : 0.78 }}>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--bg-3)', border: '1px solid var(--border-1)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon name={item.icon || 'layers'} size={20} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--blue)', fontWeight: 'var(--fw-semibold)', letterSpacing: 0.4, textTransform: 'uppercase' }}>{item.category}</span>
                      {item.subCategory && <Badge type="neutral">{item.subCategory}</Badge>}
                    </div>
                    <div style={{ fontWeight: 'var(--fw-semibold)', fontSize: 'var(--fs-base)', color: 'var(--text-1)', lineHeight: 1.25 }}>{item.name}</div>
                    <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-3)', marginTop: 2, fontFamily: 'monospace' }}>{item.slug}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 8, margin: '10px 0 14px', flex: 1, borderTop: '1px solid var(--border-1)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-sm)', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-3)' }}>Website Price</span>
                    <strong>{displayPriceForItem(item)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-3)' }}>Breakdown</span>
                    <span style={{ color: 'var(--text-2)' }}>Govt {money(govtFee)} · Service {money(opFee)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-xs)', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-3)' }}>Pricing Model</span>
                    <Badge type={item.pricingModel === 'starting_from' ? 'warning' : 'info'}>{pricingModelLabel(item.pricingModel)}</Badge>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-sm)', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-3)' }}>Duration · SLA</span>
                    <span style={{ fontWeight: 'var(--fw-semibold)', fontSize: 'var(--fs-xs)' }}>
                      {item.duration || 'Not set'} · <span style={{ color: item.sla ? 'var(--emerald)' : 'var(--text-3)' }}>{item.sla || '—'}</span>
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-3)', marginBottom: 5, fontWeight: 'var(--fw-semibold)', textTransform: 'uppercase' }}>Documents ({docs.length})</div>
                    {docs.length ? (
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', maxHeight: 54, overflow: 'hidden' }}>
                        {docs.slice(0, 3).map(doc => (
                          <span key={doc} style={{ background: 'var(--bg-3)', border: '1px solid var(--border-1)', color: 'var(--text-2)', padding: '2px 7px', borderRadius: 4, fontSize: 'var(--fs-xs)' }}>{doc}</span>
                        ))}
                        {docs.length > 3 && (
                          <span style={{ background: 'var(--bg-3)', border: '1px solid var(--border-1)', color: 'var(--blue)', padding: '2px 7px', borderRadius: 4, fontSize: 'var(--fs-xs)' }}>+{docs.length - 3} more</span>
                        )}
                      </div>
                    ) : <span style={{ color: 'var(--text-3)', fontSize: 'var(--fs-xs)' }}>No extra docs required</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border-1)', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    <Badge type={item.active ? 'success' : 'danger'}>{item.active ? 'Live' : 'Hidden'}</Badge>
                    {item.popular && <Badge type="warning">Popular</Badge>}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {item.active ? (
                      <>
                        <a className="btn-icon-sm" href={`/service-detail.html?slug=${encodeURIComponent(item.slug)}`} target="_blank" rel="noopener noreferrer" title="Open Service Detail Page">
                          <Icon name="external-link" size={14} />
                        </a>
                        <a className="btn-icon-sm" href={`/apply.html?slug=${encodeURIComponent(item.slug)}`} target="_blank" rel="noopener noreferrer" title="Test Dynamic Apply Form">
                          <Icon name="file-text" size={14} />
                        </a>
                      </>
                    ) : (
                      <button className="btn btn-primary btn-sm" style={{ padding: '3px 9px', fontSize: 11, height: 28 }} onClick={() => restoreItem(item)} disabled={saving}>
                        Restore
                      </button>
                    )}
                    <button className="btn-icon-sm" title="Edit Service" onClick={() => openEdit(item)}><Icon name="edit-2" size={14} /></button>
                    <button className="btn-icon-sm" title="Duplicate" onClick={() => openDuplicate(item)}><Icon name="copy" size={14} /></button>
                    {item.active && (
                      <button className="btn-icon-sm" title="Hide from Website" onClick={() => setDeleteTarget(item)}><Icon name="trash-2" size={14} /></button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {!loading && filtered.length === 0 && (
          <div style={{ gridColumn: '1 / -1' }}>
            <EmptyState icon="search" title="No services found" description="Try another category, sub-category, or search term, or add a new service." />
          </div>
        )}
      </div>

      {editorOpen && (
        <div className="modal-overlay" onClick={closeEditor}>
          <form className="modal-content" onClick={e => e.stopPropagation()} onSubmit={saveItem} style={{ width: '95vw', maxWidth: 760, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: 'var(--fs-xl)', fontWeight: 'var(--fw-semibold)' }}>{editing ? 'Edit Service' : 'Add Service'}</div>
                <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-3)' }}>Changes sync immediately to both the live API and static website catalog.</div>
              </div>
              <button type="button" className="icon-btn" onClick={closeEditor}><Icon name="x" size={16} /></button>
            </div>

            {isDuplicate && (
              <div style={{ border: '1px solid var(--amber)', background: 'rgba(201,146,26,0.08)', borderRadius: 8, padding: '10px 12px', fontSize: 'var(--fs-sm)', color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Icon name="copy" size={14} style={{ color: 'var(--amber)', flexShrink: 0 }} />
                Service duplicated — please update the name and slug before saving.
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <label className="form-group">
                <span className="form-label">Category (Website)</span>
                <select className="form-input" value={draft.category} onChange={e => setDraft(prev => ({ ...prev, category: e.target.value }))} required>
                  {WEBSITE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </label>
              <label className="form-group">
                <span className="form-label">Sub-Category</span>
                <input className="form-input" list="catalog-subcategories" value={draft.subCategory} placeholder="e.g. PAN Card, PVC Cards Printing" onChange={e => setDraft(prev => ({ ...prev, subCategory: e.target.value }))} />
                <datalist id="catalog-subcategories">
                  {draftSubSuggestions.map(sub => <option key={sub} value={sub} />)}
                </datalist>
              </label>
              <label className="form-group">
                <span className="form-label">Service Name</span>
                <input className="form-input" value={draft.name} onChange={e => setDraft(prev => ({ ...prev, name: e.target.value }))} required />
              </label>
              <label className="form-group">
                <span className="form-label">Slug (URL ID)</span>
                <input className="form-input" value={draft.slug} placeholder="Auto from name if empty" onChange={e => setDraft(prev => ({ ...prev, slug: e.target.value }))} />
              </label>
              <label className="form-group">
                <span className="form-label">Service / Operator Fee (₹) *</span>
                <input type="number" min="0" className="form-input" value={draft.price} onChange={e => setDraft(prev => ({ ...prev, price: e.target.value, displayPrice: '' }))} required />
              </label>
              <label className="form-group">
                <span className="form-label">Govt / Portal Fee (₹)</span>
                <input type="number" min="0" className="form-input" value={draft.governmentFee} placeholder="0" onChange={e => setDraft(prev => ({ ...prev, governmentFee: e.target.value, displayPrice: '' }))} />
              </label>
              <label className="form-group">
                <span className="form-label">Variant / Size Label</span>
                <input className="form-input" value={draft.variant} placeholder="Standard" onChange={e => setDraft(prev => ({ ...prev, variant: e.target.value }))} />
              </label>
              <label className="form-group">
                <span className="form-label">Pricing Model</span>
                <select className="form-input" value={draft.pricingModel} onChange={e => setDraft(prev => ({ ...prev, pricingModel: e.target.value, displayPrice: '' }))}>
                  <option value="all_inclusive">all_inclusive (Flat Fee)</option>
                  <option value="service_charge_plus_actual">service_charge_plus_actual (+ Portal Fee)</option>
                  <option value="starting_from">starting_from (Quote Review)</option>
                </select>
              </label>
              {(() => {
                const preview = computePreviewPricing(draft);
                return (
                  <div style={{ gridColumn: '1 / -1', border: '1px solid var(--blue-border)', background: 'var(--blue-dim)', borderRadius: 10, padding: '11px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, color: 'var(--blue)' }}>Live Synced Website &amp; Checkout Rate</div>
                      <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
                        {draft.pricingModel === 'service_charge_plus_actual'
                          ? `Service ${money(preview.op)} + Actual Govt/Portal Fee`
                          : `Govt ${money(preview.govt)} + Service ${money(preview.op)}`}
                      </div>
                    </div>
                    <strong style={{ fontSize: 18, color: 'var(--text-1)' }}>{preview.label}</strong>
                  </div>
                );
              })()}
              <label className="form-group" style={{ gridColumn: '1 / -1' }}>
                <span className="form-label">Custom Display Label (Optional / Advanced — blank chhodein auto-sync ke liye)</span>
                <input className="form-input" value={draft.displayPrice} placeholder="Leave blank so Website & Checkout always match exact amount above" onChange={e => setDraft(prev => ({ ...prev, displayPrice: e.target.value }))} />
              </label>
              <label className="form-group">
                <span className="form-label">Tax Rate (%)</span>
                <input type="number" min="0" className="form-input" value={draft.taxRate} onChange={e => setDraft(prev => ({ ...prev, taxRate: e.target.value }))} />
              </label>
              <label className="form-group">
                <span className="form-label">Duration</span>
                <input className="form-input" value={draft.duration} onChange={e => setDraft(prev => ({ ...prev, duration: e.target.value }))} />
              </label>
              <label className="form-group">
                <span className="form-label">Icon (Lucide name)</span>
                <input className="form-input" value={draft.icon} onChange={e => setDraft(prev => ({ ...prev, icon: e.target.value }))} />
              </label>
              <label className="form-group">
                <span className="form-label">Target SLA</span>
                <input className="form-input" value={draft.sla} onChange={e => setDraft(prev => ({ ...prev, sla: e.target.value }))} />
              </label>
              <label className="form-group" style={{ gridColumn: '1 / -1' }}>
                <span className="form-label">Service Banner / Image URL (optional)</span>
                <input className="form-input" value={draft.imageUrl} placeholder="assets/... or https://..." onChange={e => setDraft(prev => ({ ...prev, imageUrl: e.target.value }))} />
              </label>
              <label className="form-group" style={{ gridColumn: '1 / -1' }}>
                <span className="form-label">Service Overview / Description</span>
                <textarea className="form-input" rows={2} value={draft.description} onChange={e => setDraft(prev => ({ ...prev, description: e.target.value }))} placeholder="Concise overview shown on website service detail page..." />
              </label>
              <label className="form-group" style={{ gridColumn: '1 / -1' }}>
                <span className="form-label">Required Documents (comma separated — real files only)</span>
                <textarea className="form-input" rows={2} value={draft.requiredDocs} onChange={e => setDraft(prev => ({ ...prev, requiredDocs: e.target.value }))} placeholder="Aadhaar Card, Passport Photo" />
              </label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 'var(--fs-sm)', cursor: 'pointer' }}>
                <input type="checkbox" checked={draft.popular} onChange={e => setDraft(prev => ({ ...prev, popular: e.target.checked }))} />
                <span>Mark as Popular Service</span>
              </label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 'var(--fs-sm)', cursor: 'pointer' }}>
                <input type="checkbox" checked={draft.featured} onChange={e => setDraft(prev => ({ ...prev, featured: e.target.checked }))} />
                <span>Feature on Website Homepage</span>
              </label>
            </div>

            <label style={{ marginTop: 16, border: '1px solid var(--border-1)', background: 'var(--bg-3)', borderRadius: 8, padding: 12, display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer' }}>
              <input type="checkbox" checked={draft.active} onChange={e => setDraft(prev => ({ ...prev, active: e.target.checked }))} />
              <span>
                <strong style={{ display: 'block' }}>Publish live on website</strong>
                <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-3)' }}>Turn off to hide from website &amp; checkout without losing past orders.</span>
              </span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-1)' }}>
              <button type="button" className="btn btn-ghost" onClick={closeEditor}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Icon name={saving ? 'loader' : 'save'} size={14} className={saving ? 'spin' : ''} /> Save &amp; Sync Website
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ width: 460 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--rose-dim)', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="trash-2" size={20} />
              </div>
              <div>
                <div style={{ fontSize: 'var(--fs-lg)', fontWeight: 'var(--fw-semibold)' }}>Remove from website?</div>
                <div style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-3)', marginTop: 4 }}>
                  <strong>{deleteTarget.name}</strong> will be hidden from the website and checkout. Existing orders stay safe, and you can restore it anytime from &quot;All incl. Hidden&quot;.
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ background: 'var(--rose)', borderColor: 'var(--rose)' }} onClick={deleteItem} disabled={saving}>
                <Icon name={saving ? 'loader' : 'trash-2'} size={14} className={saving ? 'spin' : ''} /> Hide Service
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
