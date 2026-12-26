import { escapeHtml, mountSiteShell, whatsappLink } from './website-core.js';

const TOPICS = [
  { title: 'Applying & Choosing Services', desc: 'Compare 195+ services, inspect required documents before checkout, and choose variants.', href: 'services.html', cta: 'Browse Catalog' },
  { title: 'Tracking Your Order Status', desc: 'Check live stage transitions (Verification -> Processing -> Completed) with your OPDS ID.', href: 'track-application.html', cta: 'Open Tracker' },
  { title: 'Uploading & Downloading KYC Docs', desc: 'Upload PDF/JPG/PNG files securely and access 15-minute HMAC signed document links.', href: 'customer-account-vault.html', cta: 'Document Locker' },
  { title: 'Payments, Failures & GST Receipts', desc: 'Retry incomplete Razorpay/PhonePe checkouts and download itemized GST PDF invoices.', href: 'customer-account-invoices.html', cta: 'Receipts & Invoices' },
  { title: 'Refunds & Cancellations', desc: 'Understand pre-submission vs post-submission rules and 5–7 day bank refund timelines.', href: 'refund-policy.html', cta: 'Refund Policy' },
  { title: 'Lucknow Desk & WhatsApp Support', desc: 'Reach our team at Milan Tower, Kursi Road, Lucknow or WhatsApp +91 9473946181.', href: whatsappLink('Hello One Point Helpdesk, I need assistance.'), cta: 'Message WhatsApp' },
];

const FAQS = [
  { cat: 'Fees & Pricing', q: 'Are government charges shown separately from One Point service fees?', a: 'Yes. Whenever a service includes a statutory government fee (such as PAN or official portal charges), it is separated from One Point’s operator facilitation fee inside the Pricing Matrix, Service Detail page, and Checkout Quote.' },
  { cat: 'Fees & Pricing', q: 'Do prices ever differ between the website and the Lucknow center?', a: 'No. Both the public website and Milan Tower admin desk read live from the exact same central database table.' },
  { cat: 'Documents & Privacy', q: 'What file types are supported for document uploads?', a: 'Genuine PDF, JPG/JPEG, and PNG files up to 3 MB per document are validated by server header checks before entering your protected locker.' },
  { cat: 'Documents & Privacy', q: 'Can I request hiding or deletion of uploaded KYC documents?', a: 'Yes. Inside the Customer Portal Document Management section, you can submit a document hide/deletion request directly linked to your account.' },
  { cat: 'Payments & Receipts', q: 'Are card numbers or UPI PINs stored by One Point?', a: 'Never. All payments occur directly on Razorpay or PhonePe hosted checkouts, and payment confirmation relies strictly on server-side cryptographic signature & webhook verification.' },
  { cat: 'Payments & Receipts', q: 'Where do I download my payment receipt or GST invoice?', a: 'Sign in to your Customer Portal and open Download Receipts, or use your Order ID in the Application Tracker.' },
  { cat: 'Tracking & Refunds', q: 'How quickly can I cancel an order if needed?', a: 'Cancellation of One Point facilitation fees is possible prior to desk submission. Once official government portal charges are remitted to an external portal, those statutory fees cannot be reversed.' },
];

const isFaqPage = window.location.pathname.includes('faq');
mountSiteShell(isFaqPage ? 'faqs' : 'help');

// Help Center topic grid
const topicsGrid = document.getElementById('help-topics-grid');
const helpSearch = document.getElementById('help-search-input');
if (topicsGrid) {
  const renderTopics = (q = '') => {
    const clean = q.trim().toLowerCase();
    const list = clean ? TOPICS.filter((t) => `${t.title} ${t.desc}`.toLowerCase().includes(clean)) : TOPICS;
    topicsGrid.innerHTML = list.map((t) => `
      <div class="card card-interactive" style="padding:22px;display:flex;flex-direction:column;gap:12px;">
        <h2 style="font-size:17px;font-weight:700;">${escapeHtml(t.title)}</h2>
        <p style="font-size:13.5px;color:var(--ink-muted);line-height:1.55;flex:1;">${escapeHtml(t.desc)}</p>
        <a href="${t.href}" class="btn btn-secondary btn-sm" ${t.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} style="align-self:flex-start;">${escapeHtml(t.cta)} &rarr;</a>
      </div>
    `).join('');
  };
  renderTopics();
  if (helpSearch) helpSearch.addEventListener('input', () => renderTopics(helpSearch.value));
}

// FAQ page accordion
const faqHost = document.getElementById('faq-full-list');
const faqTabs = document.getElementById('faq-cat-tabs');
const faqSearch = document.getElementById('faq-search-input');
if (faqHost) {
  let activeCat = 'All';
  let q = '';
  const cats = ['All', ...Array.from(new Set(FAQS.map((f) => f.cat)))];

  const renderTabs = () => {
    if (!faqTabs) return;
    faqTabs.innerHTML = cats.map((c) => `<button type="button" class="pill-tab ${activeCat === c ? 'active' : ''}" data-fc="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');
    faqTabs.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        activeCat = b.getAttribute('data-fc');
        renderTabs();
        renderList();
      });
    });
  };

  const renderList = () => {
    const clean = q.trim().toLowerCase();
    const items = FAQS.filter((f) => (activeCat === 'All' || f.cat === activeCat) && (!clean || `${f.q} ${f.a}`.toLowerCase().includes(clean)));
    faqHost.innerHTML = items.map((f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button type="button" class="faq-q">${escapeHtml(f.q)}<span>+</span></button>
        <div class="faq-a">${escapeHtml(f.a)}</div>
      </div>
    `).join('');
    faqHost.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => btn.closest('.faq-item')?.classList.toggle('open'));
    });
  };

  renderTabs();
  renderList();
  if (faqSearch) faqSearch.addEventListener('input', () => { q = faqSearch.value; renderList(); });
}
