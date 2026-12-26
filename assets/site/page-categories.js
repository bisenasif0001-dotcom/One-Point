import {
  OPDS_SITE,
  escapeHtml,
  fetchLiveServices,
  formatMoney,
  getDisplayPrice,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
} from './website-core.js';

const META = {
  'Identity Cards': { icon: 'idCard', desc: 'PAN Card, Aadhaar appointment & PVC card, Voter ID / e-EPIC, Family ID & UDID assistance' },
  'Govt Certificates': { icon: 'fileText', desc: 'Income, Caste, Domicile, EWS, NCL, Character, Birth, Death & Marriage certificates' },
  'Passport & PCC': { icon: 'globe', desc: 'Fresh Passport, Tatkaal processing, Renewal, Minor Passport & Police Clearance (PCC)' },
  'Driving & RTO': { icon: 'car', desc: 'Learner & Driving Licence, Vehicle RC Transfer, HSRP Number Plate & e-Challan support' },
  'Ration & Welfare': { icon: 'heart', desc: 'Ration Card, Ayushman Bharat, PM Kisan, Pension schemes, e-Shram & CSC Jan Seva' },
  'Police & Legal': { icon: 'shield', desc: 'Police Verification, Online FIR, Lost Document Report, Cyber Fraud & Legal Drafting' },
  'Business, Tax & GST': { icon: 'briefcase', desc: 'GST registration & returns, ITR filing, MSME/Udyam, FSSAI, Company/LLP, Trademark & DSC' },
  'Education & Career': { icon: 'graduationCap', desc: 'Online Exam Forms, Admissions, Scholarships, Admit Cards, Student Certificates & Photo/Signature Resize' },
  'Print & Custom Studio': { icon: 'printer', desc: 'Photo Printing (Passport to 13×19 Inch), Photo & Certificate Framing & PVC Card Printing' },
};

(async function initCategories() {
  await mountSiteShell('categories');
  const host = document.getElementById('categories-container');
  if (!host) return;

  try {
    const services = await fetchLiveServices();
    host.innerHTML = OPDS_SITE.activeCategories.map((cat) => {
      const list = services.filter((s) => s.category === cat);
      const info = META[cat] || { icon: 'fileText', desc: '' };
      const groups = new Map();
      for (const s of list) {
        const sub = (s.subCategory && s.subCategory !== cat) ? s.subCategory : 'General Services';
        if (!groups.has(sub)) groups.set(sub, []);
        groups.get(sub).push(s);
      }

      return `
        <div class="card" style="padding:26px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;padding-bottom:18px;border-bottom:1px solid var(--border);margin-bottom:18px;">
            <div style="display:flex;gap:14px;align-items:center;">
              <div class="cat-icon">${iconSvg(info.icon, 22)}</div>
              <div>
                <h2 style="font-size:22px;font-weight:800;">${escapeHtml(cat)}</h2>
                <p style="font-size:13.5px;color:var(--ink-muted);">${escapeHtml(info.desc)}</p>
              </div>
            </div>
            <a href="/services.html?category=${encodeURIComponent(cat)}" class="btn btn-primary btn-sm">
              Browse ${list.length} Services ${iconSvg('arrowRight', 13)}
            </a>
          </div>

          <div class="grid-3">
            ${Array.from(groups.entries()).map(([sub, items]) => {
              const prices = items.map((x) => Number(x.price || 0)).filter((p) => p > 0);
              const lowest = prices.length ? formatMoney(Math.min(...prices)) : 'Quote';
              return `
                <div style="padding:16px;border-radius:12px;background:var(--surface-subtle);border:1px solid var(--border);display:flex;flex-direction:column;gap:10px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <strong style="font-size:14.5px;color:var(--ink);">${escapeHtml(sub)}</strong>
                    <span class="badge badge-brand">${items.length}</span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:6px;">
                    ${items.slice(0, 4).map((svc) => `
                      <a href="${serviceDetailUrl(svc.slug)}" style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink-2);padding:4px 0;border-bottom:1px dashed var(--border);">
                        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:8px;">${escapeHtml(svc.name)}</span>
                        <span class="mono" style="font-weight:600;color:var(--accent);flex-shrink:0;">${escapeHtml(getDisplayPrice(svc))}</span>
                      </a>
                    `).join('')}
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px;font-size:12px;">
                    <span class="mono" style="color:var(--ink-muted);">From ${escapeHtml(lowest)}</span>
                    <a href="/services.html?category=${encodeURIComponent(cat)}&sub=${encodeURIComponent(sub === 'General Services' ? 'All' : sub)}" style="font-weight:600;color:var(--accent);">View all &rarr;</a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    host.innerHTML = `<div class="card" style="padding:24px;">Unable to load categories: ${escapeHtml(err.message)}</div>`;
  }
})();
