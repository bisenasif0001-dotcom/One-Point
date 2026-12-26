// ─── Centralized Service Registry (All 184 Services · 9 Categories) ─────────
// Maps every service slug/subCategory/category to a purpose-built workflow
// configuration: fields, conditional logic (showIf), document slots, pricing,
// instructions, declarations, disclaimers, and FAQs.

const FRAME_MOULDINGS = [
  { value: 'Regal Heritage', label: 'Regal Heritage', sub: 'Walnut & Gold', swatch: 'linear-gradient(135deg,#6B442A 55%,#D4AF37)' },
  { value: 'Emberstone', label: 'Emberstone', sub: 'Black, Bronze & Gold', swatch: 'linear-gradient(135deg,#1F1E1C,#A6612C 60%,#E0B84C)' },
  { value: 'Regal Aurelia', label: 'Regal Aurelia', sub: 'Natural Oak & Gold', swatch: 'linear-gradient(135deg,#C4A78B 58%,#D4AF37)' },
  { value: 'Regal Windsor', label: 'Regal Windsor', sub: 'Mahogany & Gold', swatch: 'linear-gradient(135deg,#5A2618 58%,#D4AF37)' },
  { value: 'Regal Noir', label: 'Regal Noir', sub: 'Matte Black & White', swatch: 'linear-gradient(135deg,#18181B 60%,#FFFFFF)' },
  { value: 'Regal Onyx', label: 'Regal Onyx', sub: 'Glossy Black & Silver', swatch: 'linear-gradient(135deg,#0B0F17 58%,#E2E8F0)' },
  { value: 'Regal Blue', label: 'Regal Blue', sub: 'White, Navy & Silver', swatch: 'linear-gradient(135deg,#F8FAFC,#1E4A73 62%,#CBD5E1)' },
];

const FRAME_SIZE_PRICES = {
  A5: { label: 'A5', sub: '5.8×8.3"', frame: 199, cert: 249, combo: 299 },
  A4: { label: 'A4', sub: '8.3×11.7"', frame: 249, cert: 299, combo: 349 },
  A3: { label: 'A3', sub: '11.7×16.5"', frame: 399, cert: 449, combo: 499 },
  '12×18"': { label: '12×18"', sub: 'Wedding', frame: 499, cert: 549, combo: 599 },
  '13×19"': { label: '13×19"', sub: 'Super A3+', frame: 599, cert: 649, combo: 699 },
  A2: { label: 'A2', sub: '16.5×23.4"', frame: 849, cert: 949, combo: 999 },
  A1: { label: 'A1', sub: '23.4×33.1"', frame: 1299, cert: 1449, combo: 1499 },
};

const NON_DOCUMENT_PATTERN = /\b(mobile(\s*(number|no\.?|active|for))?|phone(\s*(number|no\.?))?|email(\s*(id|address))?|whatsapp(\s*(number|no\.?))?|otp|password|login\s*password|active\s*mobile|applicant\s*full\s*name|pin\s*code|roll\s*number|application\s*number|date\s*of\s*birth|\bdob\b)\b/i;

function sanitizeDocSlots(rawDocs, fallbackSlots) {
  if (!Array.isArray(rawDocs) || !rawDocs.length) return fallbackSlots;
  const cleaned = rawDocs
    .map((d) => String(d || '').trim())
    .map((d) => d.replace(/\s*[&+]\s*linked\s*mobile.*$/i, '').trim())
    .filter((d) => d && !NON_DOCUMENT_PATTERN.test(d));
  if (!cleaned.length) return fallbackSlots;
  return cleaned.map((label, idx) => ({
    id: `doc-${idx}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}`,
    label,
    hint: 'PDF, JPG or PNG up to 5 MB (optional now — can share later)',
    required: false,
  }));
}

function normalizeFrameSizeParam(raw) {
  if (!raw) return 'A4';
  const clean = String(raw).trim();
  if (FRAME_SIZE_PRICES[clean]) return clean;
  if (/^12\s*[x×]\s*18/i.test(clean)) return '12×18"';
  if (/^13\s*[x×]\s*19/i.test(clean)) return '13×19"';
  const upper = clean.toUpperCase();
  return FRAME_SIZE_PRICES[upper] ? upper : 'A4';
}

export const WORKFLOW_TEMPLATES = {
  'photo-print-passport': 'Passport Photo Studio',
  'photo-framing': 'Photo & Certificate Framing',
  'pvc-card': 'HD PVC Card Printing',
  'photo-print-lab': 'Lab Photo Printing',
  'identity-pan': 'PAN Card Application & Assistance',
  'identity-aadhaar': 'Aadhaar Assistance & Appointment',
  'identity-voter': 'Voter ID & Election Services',
  'identity-family-udid': 'UDID / Family ID Assistance',
  'govt-civil-event': 'Birth, Death & Marriage Certificates',
  'govt-revenue': 'Income, Caste & Domicile Certificates',
  'education-exam': 'Exam, Admission & Scholarship Forms',
  'education-certificate': 'University & Student Certificates',
  'education-utility': 'Student Utility (Admit Card / Resize / Resume / Project)',
  'business-tax-gst': 'Business, Tax, GST & Licenses',
  'driving-rto': 'Driving Licence & RTO Facilitation',
  'passport-pcc': 'Passport & Police Clearance (PCC)',
  'police-legal': 'Police Verification, FIR & Legal Drafting',
  'ration-welfare': 'Ration Card, Ayushman & Welfare Schemes',
};

const GOVT_DISCLAIMER = 'Independent facilitation service operated by One Point Digital Services, Lucknow — not affiliated with any government ministry or portal. Final verification and approvals rest solely with the issuing authority.';
const STUDIO_DISCLAIMER = 'Print/frame charges exclude delivery. Counter pickup at Milan Tower is free; local Lucknow or courier delivery charges apply separately.';

function buildDeliveryField(localFee = 40) {
  return {
    key: 'delivery',
    type: 'pills',
    label: 'Pickup or Delivery (Charged Separately)',
    options: [
      { value: 'pickup', label: 'Counter Pickup', sub: '₹0 · Milan Tower, Kursi Road' },
      { value: 'delivery', label: 'Lucknow Local Delivery', sub: `+₹${localFee} (separate charge)` },
      { value: 'courier', label: 'Courier / Speed Post', sub: 'Delivery extra as per PIN' },
    ],
  };
}

function buildDeliverySummary(deliveryMode, localFee = 40) {
  if (deliveryMode === 'delivery') {
    return {
      fee: localFee,
      line: { label: 'Delivery Charge (Lucknow Local)', value: localFee, displayValue: `+₹${localFee}` },
      spec: `Lucknow Delivery (+₹${localFee})`,
    };
  }
  if (deliveryMode === 'courier') {
    return {
      fee: 0,
      line: { label: 'Delivery Charge (Courier / Outstation)', value: 0, displayValue: 'Extra (As per PIN)' },
      spec: 'Courier / Speed Post (Extra as per PIN)',
    };
  }
  return {
    fee: 0,
    line: { label: 'Delivery Charge (Counter Pickup)', value: 0, displayValue: '₹0 (Free)' },
    spec: 'Counter Pickup (₹0)',
  };
}

// ── 1. PRINT & CUSTOM STUDIO (22 services) ───────────────────────────────────
function buildPassportPhotoConfig(service) {
  const base8 = Math.max(10, Number(service.price || 50));
  const p16 = Math.round((base8 * 1.6) / 10) * 10;
  const p32 = Math.round((base8 * 2.6) / 10) * 10;
  const p48 = Math.round((base8 * 3.6) / 10) * 10;
  const packMap = { '8': base8, '16': p16, '32': p32, '48': p48 };
  return {
    id: 'photo-print-passport',
    workflow: 'photo-print-passport',
    theme: 'studio',
    heroEyebrow: 'Print & Custom Studio · Same-Day Lab Print',
    heroTitle: 'Order Studio Passport Photos',
    heroSub: 'Choose copy count, paper finish & background — upload your photo for instant lab-grade printing.',
    breadcrumbParent: { label: 'Print Studio', href: 'print-studio.html' },
    steps: ['Photo Specifications', 'Upload Photo', 'Contact & Delivery', 'Review & Confirm'],
    detailsLinkLabel: 'View paper & size details',
    contactHeading: 'Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'Studio Print Estimate',
    uploadHeading: 'Upload Your Portrait Photo',
    uploadSub: 'Clear front-facing phone photo works great (JPG/PNG up to 5 MB). We cleanly crop & adjust background.',
    uploadAccept: 'image/*',
    uploadSlots: [
      { id: 'photo-main', label: 'Portrait Photo to Print', hint: 'Front-facing photo in good lighting', required: false },
    ],
    instructions: [
      'Take a clear front-facing photo against a plain wall — avoid shadows on the face.',
      'For Visa & Exam photos, choose Matte Anti-Glare and Clean White or Light Blue background.',
    ],
    declaration: 'I confirm the print specifications selected above are correct.',
    disclaimer: STUDIO_DISCLAIMER,
    faqs: [
      { q: 'Can I send a phone selfie?', a: 'Yes! Our studio desk cleans the lighting, crops to exact 35×45 mm specs, and replaces the background.' },
      { q: 'How fast are prints ready?', a: 'Counter pickup orders are usually ready the same day within 20–30 minutes.' },
    ],
    defaults: {
      persons: 1,
      pack: '8',
      paper: 'Glossy Lab Paper',
      background: 'Clean White (Passport / Visa)',
      cutSize: 'Indian Standard (35×45 mm)',
      speed: 'standard',
      softCopy: false,
      delivery: 'pickup',
    },
    fields: [
      {
        key: 'persons',
        type: 'qty',
        label: 'Number of Persons',
        min: 1,
        max: 10,
      },
      {
        key: 'pack',
        type: 'pills',
        label: 'Copies per Person',
        options: [
          { value: '8', label: '8 Copies', sub: `₹${packMap['8']}` },
          { value: '16', label: '16 Copies', sub: `₹${packMap['16']} · Popular` },
          { value: '32', label: '32 Copies', sub: `₹${packMap['32']} · Best Value` },
          { value: '48', label: '48 Copies', sub: `₹${packMap['48']}` },
        ],
      },
      {
        key: 'paper',
        type: 'pills',
        label: 'Paper Finish',
        options: [
          { value: 'Glossy Lab Paper', label: 'Glossy Photo Paper', sub: 'Vibrant & sharp' },
          { value: 'Matte Anti-Glare', label: 'Matte Anti-Glare', sub: 'Best for Visa & exams' },
        ],
      },
      {
        key: 'background',
        type: 'pills',
        label: 'Background Preference',
        options: [
          { value: 'Clean White (Passport / Visa)', label: 'Clean White', sub: 'Passport & Visa' },
          { value: 'Light Blue (Govt / Exam)', label: 'Light Blue', sub: 'Exams & IDs' },
          { value: 'Keep Original', label: 'Keep Original', sub: 'No cutout edit' },
        ],
      },
      {
        key: 'cutSize',
        type: 'select',
        label: 'Photo Cut Size',
        options: [
          'Indian Standard (35×45 mm)',
          'US / OCI Visa (2×2 inch / 51×51 mm)',
          'PAN / Stamp Size (25×35 mm)',
          'Custom Size (mention in notes)',
        ],
      },
      {
        key: 'speed',
        type: 'pills',
        label: 'Processing Speed',
        options: [
          { value: 'standard', label: 'Standard (Same Day)', sub: 'Included' },
          { value: 'urgent', label: 'Urgent Express (15 min)', sub: '+₹30' },
        ],
      },
      {
        key: 'softCopy',
        type: 'checkbox',
        label: 'Send cropped HD soft copy on WhatsApp / Email (+₹20)',
      },
      buildDeliveryField(40),
    ],
    calculate(sel) {
      const persons = Math.max(1, Number(sel.persons) || 1);
      const base = (packMap[sel.pack] || base8) * persons;
      const urgentFee = sel.speed === 'urgent' ? 30 : 0;
      const softFee = sel.softCopy ? 20 * persons : 0;
      const del = buildDeliverySummary(sel.delivery, 40);
      const total = base + urgentFee + softFee + del.fee;
      const lines = [
        { label: `Passport Photo (${sel.pack} copies × ${persons} person${persons > 1 ? 's' : ''})`, value: base },
      ];
      if (urgentFee) lines.push({ label: 'Urgent Express Processing', value: urgentFee });
      if (softFee) lines.push({ label: `Cropped HD Soft Copy (×${persons})`, value: softFee });
      lines.push(del.line);
      return {
        total,
        serviceCharge: base,
        quantity: persons,
        hasClientModifiers: true,
        lines,
        specPairs: [
          ['Persons', String(persons)],
          ['Pack', `${sel.pack} Copies / person`],
          ['Paper', sel.paper],
          ['Background', sel.background],
          ['Cut Size', sel.cutSize],
          ['Speed', sel.speed === 'urgent' ? 'Urgent Express (+₹30)' : 'Standard (Same Day)'],
          ['Soft Copy', sel.softCopy ? `Included (+₹${softFee})` : 'Not needed'],
          ['Fulfillment', del.spec],
        ],
      };
    },
  };
}

function buildPhotoFramingConfig(service, urlParams) {
  const modeKey = service.slug === 'photo-frame'
    ? 'frame'
    : service.slug === 'certificate-printing-framing'
      ? 'cert'
      : 'combo';
  const paramFrame = urlParams?.get('frame') || '';
  const matchedFrame = FRAME_MOULDINGS.find((f) => f.value.toLowerCase() === paramFrame.toLowerCase())?.value || 'Regal Heritage';
  const matchedSize = normalizeFrameSizeParam(urlParams?.get('size'));
  const isCert = modeKey === 'cert';

  return {
    id: `photo-framing-${modeKey}`,
    workflow: 'photo-framing',
    theme: 'studio',
    heroEyebrow: 'One Point Framing Atelier · 7 Luxury Mouldings',
    heroTitle: isCert ? 'Order Certificate Printing & Framing' : `Order ${service.name}`,
    heroSub: 'Pick your moulding, size (A5 to A1) & orientation — upload your photo or certificate PDF for studio finishing.',
    breadcrumbParent: { label: 'Photo Framing', href: 'photo-framing.html' },
    steps: ['Frame & Size', 'Upload Artwork', 'Contact & Delivery', 'Review & Confirm'],
    detailsLinkLabel: 'Open Live Interactive Frame Studio',
    detailsLinkHref: 'photo-framing.html#pf-live-studio',
    contactHeading: 'Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'Framing Studio Estimate',
    uploadHeading: isCert ? 'Upload Certificate PDF / Image' : 'Upload Photo to Frame',
    uploadSub: 'Upload now or share your original un-compressed file on WhatsApp after confirmation.',
    uploadAccept: 'image/*,.pdf',
    uploadSlots: [
      { id: 'artwork-main', label: isCert ? 'Certificate File (PDF / JPG / PNG)' : 'Photo to Print & Mount', hint: 'High-resolution file recommended for sharp print', required: false },
    ],
    instructions: [
      'Every frame includes crystal protective glazing, rigid MDF backing, and ready-to-hang hardware.',
      'Need to preview your own photo inside the frame? Use our Live Interactive Frame Studio.',
    ],
    declaration: 'I confirm the selected moulding, frame size, and quantity.',
    disclaimer: STUDIO_DISCLAIMER,
    faqs: [
      { q: 'Are custom sizes available?', a: 'Yes, mention non-standard dimensions in Special Instructions and our desk will confirm pricing.' },
      { q: 'Is bulk school/corporate framing discounted?', a: 'Yes, orders of 3+ frames qualify for special bundle pricing.' },
    ],
    defaults: {
      frameStyle: matchedFrame,
      size: matchedSize,
      orientation: 'Portrait',
      qty: 1,
      delivery: 'pickup',
    },
    fields: [
      { key: 'frameStyle', type: 'swatches', label: 'Select Frame Moulding', options: FRAME_MOULDINGS },
      {
        key: 'size',
        type: 'pills',
        label: 'Select Frame Size (A5 to A1)',
        options: Object.entries(FRAME_SIZE_PRICES).map(([k, v]) => ({
          value: k,
          label: v.label,
          sub: `₹${v[modeKey]} · ${v.sub}`,
        })),
      },
      {
        key: 'orientation',
        type: 'pills',
        label: 'Orientation',
        options: [
          { value: 'Portrait', label: 'Portrait (Vertical)', sub: 'Standing / Wall' },
          { value: 'Landscape', label: 'Landscape (Horizontal)', sub: 'Wide / Degree' },
        ],
      },
      {
        key: 'qty',
        type: 'qty',
        label: 'Quantity (Frames)',
        min: 1,
        max: 50,
        bulkThreshold: 3,
        bulkHint: '3+ frames qualify for gallery-wall / institutional bundle discount — confirmed by desk.',
      },
      buildDeliveryField(60),
    ],
    calculate(sel) {
      const sz = FRAME_SIZE_PRICES[sel.size] || FRAME_SIZE_PRICES.A4;
      const unit = sz[modeKey] || Number(service.price || 249);
      const qty = Math.max(1, Number(sel.qty) || 1);
      const itemsTotal = unit * qty;
      const del = buildDeliverySummary(sel.delivery, 60);
      const lines = [{ label: `${sel.frameStyle} · ${sz.label} × ${qty}`, value: itemsTotal }, del.line];
      return {
        total: itemsTotal + del.fee,
        serviceCharge: itemsTotal,
        quantity: qty,
        hasClientModifiers: true,
        lines,
        specPairs: [
          ['Moulding', sel.frameStyle],
          ['Size', `${sz.label} (${sz.sub})`],
          ['Orientation', sel.orientation],
          ['Quantity', `${qty} pc${qty > 1 ? 's' : ''}`],
          ['Fulfillment', del.spec],
        ],
      };
    },
  };
}

function buildPvcCardConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isOfficialId = /aadhaar|pan|voter|driving/i.test(slug);
  const unitBase = Number(service.price || 70);

  let uploadHeading = 'Upload Card Design / Details';
  let uploadSlots = [{ id: 'card-design', label: 'Card Design / Logo / Photo', hint: 'PDF, PNG or JPG up to 5 MB', required: false }];
  let extraDefaults = {};
  let extraFields = [];
  let extraSpecGetters = [];

  if (slug === 'pvc-student-card') {
    uploadHeading = 'Upload Student Photo & School Logo';
    uploadSlots = [
      { id: 'student-photo', label: 'Student Passport Photo', hint: 'Clear front-facing photo (JPG/PNG)', required: false },
      { id: 'school-logo', label: 'School Logo or Ready Design', hint: 'Optional — we can design a clean ID layout', required: false },
    ];
    extraDefaults = { schoolName: '', classRoll: '' };
    extraFields = [
      { key: 'schoolName', type: 'text', label: 'School / College Name', placeholder: 'e.g. City Montessori School, Lucknow' },
      { key: 'classRoll', type: 'text', label: 'Class / Roll No / Course', placeholder: 'e.g. Class 10-B · Roll 24' },
    ];
    extraSpecGetters = [['School / College', 'schoolName'], ['Class / Roll No', 'classRoll']];
  } else if (slug === 'pvc-id-card') {
    uploadHeading = 'Upload Employee Photo & Company Logo';
    uploadSlots = [
      { id: 'employee-photo', label: 'Employee Photo', hint: 'Clear portrait photo (JPG/PNG)', required: false },
      { id: 'company-logo', label: 'Company Logo or Ready Design', hint: 'Optional — skip if sharing later', required: false },
    ];
    extraDefaults = { orgName: '', empRole: '' };
    extraFields = [
      { key: 'orgName', type: 'text', label: 'Company / Organization Name', placeholder: 'e.g. One Point Services Pvt. Ltd.' },
      { key: 'empRole', type: 'text', label: 'Designation / Employee ID', placeholder: 'e.g. Manager · EMP-104' },
    ];
    extraSpecGetters = [['Organization', 'orgName'], ['Designation / ID', 'empRole']];
  } else if (slug === 'pvc-business-card') {
    uploadHeading = 'Upload Business Logo or Card Design';
    uploadSlots = [{ id: 'biz-design', label: 'Business Logo or Ready Card Design', hint: 'PDF, PNG or JPG up to 5 MB', required: false }];
    extraDefaults = { bizName: '', bizTagline: '' };
    extraFields = [
      { key: 'bizName', type: 'text', label: 'Business / Brand Name', placeholder: 'e.g. Verma Electronics' },
      { key: 'bizTagline', type: 'text', label: 'Card Content / Tagline (Optional)', placeholder: 'e.g. Authorized Sales & Service' },
    ];
    extraSpecGetters = [['Business', 'bizName'], ['Tagline', 'bizTagline']];
  } else if (slug === 'pvc-membership-card') {
    uploadHeading = 'Upload Club Logo or Card Design';
    uploadSlots = [{ id: 'club-design', label: 'Club Logo or Card Design', hint: 'PDF, PNG or JPG up to 5 MB', required: false }];
    extraDefaults = { clubName: '', memberTier: '' };
    extraFields = [
      { key: 'clubName', type: 'text', label: 'Club / Gym / Society Name', placeholder: 'e.g. FitZone Gym, Kursi Road' },
      { key: 'memberTier', type: 'text', label: 'Member ID / Tier (Optional)', placeholder: 'e.g. Gold Member · #108' },
    ];
    extraSpecGetters = [['Club / Society', 'clubName'], ['Member ID / Tier', 'memberTier']];
  } else if (isOfficialId) {
    uploadHeading = 'Upload e-Card PDF / Front & Back Image';
    uploadSlots = [
      { id: 'card-front', label: 'Card PDF or Front Side Image', hint: 'Original downloaded PDF gives sharpest QR print', required: false },
      { id: 'card-back', label: 'Back Side Image (if separate)', hint: 'Skip if uploading a single PDF', required: false },
    ];
  }

  return {
    id: 'pvc-card',
    workflow: 'pvc-card',
    theme: 'studio',
    heroEyebrow: 'HD Thermal PVC Card Studio · Waterproof & Crisp',
    heroTitle: `Order ${service.name}`,
    heroSub: 'Thick 800-micron ATM-grade waterproof PVC card printing with razor-sharp QR & micro-text clarity.',
    breadcrumbParent: { label: 'PVC Cards', href: 'pvc-cards.html' },
    steps: ['Card Specifications', 'Upload Card Files', 'Contact & Delivery', 'Review & Confirm'],
    detailsLinkLabel: 'View PVC card specifications',
    contactHeading: 'Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'PVC Card Order Estimate',
    uploadHeading,
    uploadSub: 'Files are encrypted and deleted immediately after printing for your privacy.',
    uploadAccept: '.pdf,image/*',
    uploadSlots,
    instructions: [
      'Uploaded card files are used strictly for printing and deleted immediately afterward.',
      isOfficialId ? 'Note: This is a physical PVC printing service of your existing valid e-card, not a new government issuance.' : 'Bulk orders of 10+ cards receive automatic desk discounts.',
    ],
    declaration: 'I confirm I am authorized to print this card and selected specifications are correct.',
    disclaimer: STUDIO_DISCLAIMER,
    faqs: [
      { q: 'Is the PVC card waterproof?', a: 'Yes, we print on thick 800-micron waterproof ATM-grade PVC cards.' },
      { q: 'How long does printing take?', a: 'Single cards are typically ready in 15–30 minutes at Milan Tower.' },
    ],
    defaults: { ...extraDefaults, sides: 'Double-Sided (Front & Back)', finish: 'standard', qty: 1, accessory: 'none', delivery: 'pickup' },
    fields: [
      ...extraFields,
      {
        key: 'sides',
        type: 'pills',
        label: 'Printing Sides',
        options: [
          { value: 'Double-Sided (Front & Back)', label: 'Double-Sided', sub: 'Front & Back HD' },
          { value: 'Single-Sided', label: 'Single-Sided', sub: 'Front only' },
        ],
      },
      {
        key: 'finish',
        type: 'pills',
        label: 'Card Finish & Protection',
        options: [
          { value: 'standard', label: 'Glossy HD PVC', sub: 'Included' },
          { value: 'matte', label: 'Matte Scratch-Guard', sub: '+₹15 / card' },
          { value: 'hologram', label: 'Hologram Shield', sub: '+₹25 / card' },
        ],
      },
      {
        key: 'accessory',
        type: 'pills',
        label: 'Card Holder / Lanyard',
        options: [
          { value: 'none', label: 'Card Only', sub: 'Standard' },
          { value: 'pouch', label: 'Transparent Sleeve', sub: '+₹10 / card' },
          { value: 'lanyard', label: 'Holder + Lanyard', sub: '+₹35 / card' },
        ],
      },
      {
        key: 'qty',
        type: 'qty',
        label: 'Number of Cards',
        min: 1,
        max: 100,
        bulkThreshold: 10,
        bulkHint: 'Ordering 10+ cards? Bulk discount applies at Milan Tower desk!',
      },
      buildDeliveryField(40),
    ],
    calculate(sel) {
      const finishAdd = sel.finish === 'matte' ? 15 : sel.finish === 'hologram' ? 25 : 0;
      const accAdd = sel.accessory === 'pouch' ? 10 : sel.accessory === 'lanyard' ? 35 : 0;
      const qty = Math.max(1, Number(sel.qty) || 1);
      const cardTotal = (unitBase + finishAdd) * qty;
      const accTotal = accAdd * qty;
      const del = buildDeliverySummary(sel.delivery, 40);
      const finishLabels = { standard: 'Glossy HD PVC', matte: 'Matte Scratch-Guard', hologram: 'Hologram Shield' };
      const accLabels = { none: 'Card Only', pouch: 'Transparent Sleeve', lanyard: 'Holder + Lanyard' };
      const lines = [{ label: `${service.name} (${finishLabels[sel.finish]}) × ${qty}`, value: cardTotal }];
      if (accTotal) lines.push({ label: `${accLabels[sel.accessory]} × ${qty}`, value: accTotal });
      lines.push(del.line);
      const extraSpecs = extraSpecGetters
        .map(([label, key]) => [label, String(sel[key] || '').trim()])
        .filter(([, val]) => Boolean(val));
      return {
        total: cardTotal + accTotal + del.fee,
        serviceCharge: cardTotal,
        quantity: qty,
        hasClientModifiers: true,
        lines,
        specPairs: [
          ['Card Type', service.name],
          ...extraSpecs,
          ['Sides', sel.sides],
          ['Finish', finishLabels[sel.finish]],
          ['Accessory', accLabels[sel.accessory]],
          ['Quantity', `${qty} card${qty > 1 ? 's' : ''}`],
          ['Fulfillment', del.spec],
        ],
      };
    },
  };
}

function buildPhotoPrintLabConfig(service) {
  const unitBase = Number(service.price || 50);
  return {
    id: 'photo-print-lab',
    workflow: 'photo-print-lab',
    theme: 'studio',
    heroEyebrow: 'Lab-Grade Photo Printing · Rich True-to-Life Colors',
    heroTitle: `Order ${service.name}`,
    heroSub: `${service.variant ? `${service.variant} · ` : ''}Choose paper finish, border style & print quantity — upload your photos for same-day lab printing.`,
    breadcrumbParent: { label: 'Photo Prints', href: 'photo-printing.html' },
    steps: ['Print Options', 'Upload Photos', 'Contact & Delivery', 'Review & Confirm'],
    detailsLinkLabel: 'View paper & resolution guide',
    contactHeading: 'Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'Photo Print Estimate',
    uploadHeading: 'Upload Photo to Print',
    uploadSub: 'Upload a sample now or share your full album as Document on WhatsApp for zero compression.',
    uploadAccept: 'image/*',
    uploadSlots: [{ id: 'photo-print-1', label: 'Primary Photo to Print', hint: 'JPG / PNG / WebP up to 5 MB', required: false }],
    instructions: [
      'For albums or multiple photos, send them as "Document" on WhatsApp so quality stays uncompressed.',
      'Metallic Luster finish is recommended for wedding portraits and gifts.',
    ],
    declaration: 'I confirm the print size, paper finish, and quantity.',
    disclaimer: STUDIO_DISCLAIMER,
    faqs: [
      { q: 'Will you crop my photo?', a: 'We preview framing and avoid cutting faces or important edges before printing.' },
    ],
    defaults: { paper: 'glossy', border: 'Borderless Full-Bleed', qty: 1, delivery: 'pickup' },
    fields: [
      {
        key: 'paper',
        type: 'pills',
        label: 'Photo Paper Finish',
        options: [
          { value: 'glossy', label: 'High-Gloss Photo Paper', sub: 'Included · Rich colors' },
          { value: 'matte', label: 'Satin Matte Paper', sub: 'Included · Anti-glare' },
          { value: 'luster', label: 'Pro Metallic Luster', sub: '+₹30 / print' },
        ],
      },
      {
        key: 'border',
        type: 'pills',
        label: 'Border Style',
        options: [
          { value: 'Borderless Full-Bleed', label: 'Borderless Full-Bleed', sub: 'Edge-to-edge image' },
          { value: 'Classic White Border', label: 'Classic White Border', sub: 'Gallery look' },
        ],
      },
      {
        key: 'qty',
        type: 'qty',
        label: 'Number of Prints',
        min: 1,
        max: 100,
        bulkThreshold: 10,
        bulkHint: 'Printing 10+ photos? Special album & bulk pack rates apply at Milan Tower desk.',
      },
      buildDeliveryField(40),
    ],
    calculate(sel) {
      const paperAdd = sel.paper === 'luster' ? 30 : 0;
      const qty = Math.max(1, Number(sel.qty) || 1);
      const printTotal = (unitBase + paperAdd) * qty;
      const del = buildDeliverySummary(sel.delivery, 40);
      const paperLabels = { glossy: 'High-Gloss Photo Paper', matte: 'Satin Matte Paper', luster: 'Pro Metallic Luster' };
      const lines = [{ label: `${service.name} (${paperLabels[sel.paper]}) × ${qty}`, value: printTotal }, del.line];
      return {
        total: printTotal + del.fee,
        serviceCharge: printTotal,
        quantity: qty,
        hasClientModifiers: true,
        lines,
        specPairs: [
          ['Size / Service', `${service.name}${service.variant ? ` (${service.variant})` : ''}`],
          ['Paper Finish', paperLabels[sel.paper]],
          ['Border', sel.border],
          ['Quantity', `${qty} print${qty > 1 ? 's' : ''}`],
          ['Fulfillment', del.spec],
        ],
      };
    },
  };
}

// ── 2. IDENTITY CARDS (30 services) ──────────────────────────────────────────
function buildPanConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isCorrection = /correction|surrender/.test(slug);
  const isDownloadOrLink = /download|link|status/.test(slug);
  const isStatusFree = slug === 'pan-status-check';
  const defaultType = slug === 'new-pan' ? 'New PAN Card'
    : slug === 'pan-correction' ? 'Correction / Re-issue'
    : slug === 'duplicate-pan-surrender' ? 'Duplicate PAN Surrender'
    : slug === 'e-pan-download' ? 'e-PAN Download'
    : slug === 'pan-aadhaar-link' ? 'PAN–Aadhaar Link'
    : 'Status Check';

  return {
    id: 'identity-pan',
    workflow: 'identity-pan',
    theme: 'govt',
    heroEyebrow: 'Identity Cards · PAN Facilitation Desk',
    heroTitle: service.name,
    heroSub: 'Assisted PAN application, correction & linking with document check and live tracking.',
    breadcrumbParent: { label: 'Identity Cards', href: 'services.html?category=Identity%20Cards' },
    steps: ['PAN Details', 'KYC Documents', 'Applicant Contact', 'Review & Submit'],
    detailsLinkLabel: 'View eligibility & fee details',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Full Name (as on Aadhaar) *',
    emailRequired: !isStatusFree,
    summaryEyebrow: 'PAN Service Summary',
    uploadHeading: isStatusFree ? 'Optional Acknowledgement Copy' : 'Upload PAN KYC Documents',
    uploadSub: 'Clear scans reduce rejection delays. Optional now — you can also upload later in your Portal.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, isStatusFree
      ? [{ id: 'pan-ack', label: 'Acknowledgement Slip (Optional)', hint: 'PDF or screenshot if available', required: false }]
      : [
          { id: 'pan-aadhaar', label: 'Aadhaar Card (Front & Back)', hint: 'Name & DOB must match your details', required: false },
          { id: 'pan-photo', label: 'Passport Size Photo', hint: 'Clear white-background photo', required: false },
          { id: 'pan-sig', label: 'Signature on White Paper', hint: 'Black/blue ink signature photo', required: false },
        ]),
    instructions: [
      'Ensure your Name, Date of Birth, and Father\'s Name match your Aadhaar Card exactly.',
      'Physical PAN cards are dispatched by NSDL/UTIITSL directly to your Aadhaar address.',
    ],
    declaration: 'I confirm my submitted PAN details match my official KYC documents and accept the terms.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [
      { q: 'How long does e-PAN take?', a: 'e-PAN is typically generated in 3–5 working days after verification; physical card arrives in 10–15 days.' },
      { q: 'Is PAN–Aadhaar link mandatory?', a: 'Yes, linking prevents your PAN from becoming inoperative.' },
    ],
    defaults: {
      appType: defaultType,
      applicantCategory: 'Individual',
      fatherName: '',
      dob: '',
      existingPan: '',
      correctionField: 'Name / Father\'s Name',
      deliveryMode: isDownloadOrLink ? 'e-PAN / Digital Only' : 'e-PAN + Physical PVC Card',
    },
    fields: [
      {
        key: 'appType',
        type: 'pills',
        label: 'Request Type',
        options: [
          { value: 'New PAN Card', label: 'New PAN Card', sub: 'Form 49A' },
          { value: 'Correction / Re-issue', label: 'Correction / Re-issue', sub: 'Existing PAN' },
          { value: 'Duplicate PAN Surrender', label: 'Duplicate Surrender', sub: 'Cancel extra PAN' },
          { value: 'e-PAN Download', label: 'e-PAN Download', sub: 'Instant PDF' },
          { value: 'PAN–Aadhaar Link', label: 'PAN–Aadhaar Link', sub: 'Link / Status' },
          { value: 'Status Check', label: 'Status Check', sub: 'Track application' },
        ],
      },
      {
        key: 'applicantCategory',
        type: 'pills',
        label: 'Applicant Category',
        options: [
          { value: 'Individual', label: 'Individual', sub: '18+ yrs' },
          { value: 'Minor', label: 'Minor', sub: 'Below 18 yrs' },
          { value: 'Firm / Company', label: 'Firm / Company', sub: 'Business entity' },
        ],
        showIf: (s) => !isStatusFree && s.appType !== 'Status Check',
      },
      { key: 'fatherName', type: 'text', label: 'Father\'s Full Name', placeholder: 'As printed on Aadhaar / 10th marksheet', required: !isStatusFree },
      { key: 'dob', type: 'date', label: 'Date of Birth', required: !isStatusFree },
      {
        key: 'existingPan',
        type: 'text',
        label: 'Existing PAN Number',
        placeholder: 'e.g. ABCDE1234F',
        required: isCorrection || isDownloadOrLink,
        showIf: (s) => isCorrection || isDownloadOrLink || /Correction|Surrender|Download|Link|Status/i.test(String(s.appType || '')),
      },
      {
        key: 'correctionField',
        type: 'select',
        label: 'What Needs Correction?',
        options: ['Name / Father\'s Name', 'Date of Birth', 'Photo / Signature', 'Address / Mobile', 'Re-issue Lost/Damaged Card'],
        showIf: (s) => /Correction/i.test(String(s.appType || '')),
      },
      {
        key: 'deliveryMode',
        type: 'pills',
        label: 'Delivery Preference',
        options: [
          { value: 'e-PAN + Physical PVC Card', label: 'e-PAN + Physical Card', sub: 'By post & email' },
          { value: 'e-PAN / Digital Only', label: 'e-PAN / Digital Only', sub: 'Email / WhatsApp PDF' },
        ],
        showIf: () => !isStatusFree,
      },
    ],
  };
}

function buildAadhaarConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isUpdate = /update/.test(slug);
  const isPvc = /pvc/.test(slug);
  const isVoterLink = /voter|6b/.test(slug);
  return {
    id: 'identity-aadhaar',
    workflow: 'identity-aadhaar',
    theme: 'govt',
    heroEyebrow: 'Identity Cards · Aadhaar Assistance Desk',
    heroTitle: service.name,
    heroSub: isPvc
      ? 'Guided official UIDAI Aadhaar PVC card order assistance delivered by Speed Post.'
      : 'Authorized appointment booking & documentation guidance for Aadhaar services.',
    breadcrumbParent: { label: 'Identity Cards', href: 'services.html?category=Identity%20Cards' },
    steps: ['Service Details', 'Supporting Proofs', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View Aadhaar service details',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Full Name (as on Aadhaar) *',
    emailRequired: false,
    summaryEyebrow: 'Aadhaar Assistance Summary',
    uploadHeading: 'Upload Supporting Proof (Optional Now)',
    uploadSub: 'Never share your Aadhaar OTP publicly — our desk only assists with official portal bookings.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'aadhaar-copy', label: 'Aadhaar Card Copy', hint: 'Front & Back (masked copy accepted)', required: false },
      { id: 'aadhaar-proof', label: 'Supporting Update Proof (if needed)', hint: 'Address / DOB proof PDF or JPG', required: false },
    ]),
    instructions: [
      'Biometric updates (fingerprint/iris/photo) require an in-person visit to an authorized Aadhaar Seva Kendra.',
      'We help book your slot, verify document eligibility, and prevent form rejection.',
    ],
    declaration: 'I understand One Point provides appointment & filing assistance only and approvals rest with UIDAI.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [
      { q: 'Can address or biometrics be changed online without visiting?', a: 'Biometrics always require an in-person Seva Kendra visit; address updates require valid supporting proof.' },
    ],
    defaults: {
      serviceType: isUpdate ? 'Update Existing Aadhaar' : isPvc ? 'Order Official PVC Card' : isVoterLink ? 'Link Voter ID (Form 6B)' : 'New / Child Appointment',
      updateFields: 'Address Update',
      preferredDate: '',
      timeSlot: 'Morning (10 AM – 1 PM)',
      mobileLinked: 'Yes, active for OTP',
      epicNumber: '',
    },
    fields: [
      {
        key: 'serviceType',
        type: 'pills',
        label: 'Assistance Type',
        options: [
          { value: 'Update Existing Aadhaar', label: 'Update Aadhaar', sub: 'Name/DOB/Address' },
          { value: 'New / Child Appointment', label: 'New / Baal Aadhaar', sub: 'Booking slot' },
          { value: 'Order Official PVC Card', label: 'Official UIDAI PVC', sub: 'Speed Post' },
          { value: 'Link Voter ID (Form 6B)', label: 'Link Voter (6B)', sub: 'NVSP Portal' },
        ],
      },
      {
        key: 'updateFields',
        type: 'select',
        label: 'Field to Update',
        options: ['Address Update', 'Name Correction', 'Date of Birth', 'Mobile Number Link', 'Photo / Biometrics', 'Multiple Fields'],
        showIf: (s) => s.serviceType === 'Update Existing Aadhaar',
      },
      {
        key: 'epicNumber',
        type: 'text',
        label: 'Voter ID (EPIC) Number',
        placeholder: 'e.g. UP/12/345/678901',
        required: isVoterLink,
        showIf: (s) => s.serviceType === 'Link Voter ID (Form 6B)',
      },
      {
        key: 'preferredDate',
        type: 'date',
        label: 'Preferred Appointment Date',
        showIf: (s) => !isPvc && !isVoterLink && s.serviceType !== 'Order Official PVC Card' && s.serviceType !== 'Link Voter ID (Form 6B)',
      },
      {
        key: 'timeSlot',
        type: 'pills',
        label: 'Preferred Slot',
        options: [
          { value: 'Morning (10 AM – 1 PM)', label: 'Morning', sub: '10 AM – 1 PM' },
          { value: 'Afternoon (1 PM – 4 PM)', label: 'Afternoon', sub: '1 PM – 4 PM' },
          { value: 'Evening (4 PM – 6 PM)', label: 'Evening', sub: '4 PM – 6 PM' },
        ],
        showIf: (s) => !isPvc && !isVoterLink && s.serviceType !== 'Order Official PVC Card' && s.serviceType !== 'Link Voter ID (Form 6B)',
      },
      {
        key: 'mobileLinked',
        type: 'pills',
        label: 'Is Mobile Linked to Aadhaar?',
        options: [
          { value: 'Yes, active for OTP', label: 'Yes, OTP Active', sub: 'Fastest flow' },
          { value: 'No / Number Changed', label: 'No / Changed', sub: 'Center visit needed' },
        ],
      },
    ],
  };
}

function buildVoterConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isFree = Number(service.price || 0) === 0;
  const isExisting = /download|deletion|correction|shifting|objection|reprint|replace|transpos/.test(slug);
  return {
    id: 'identity-voter',
    workflow: 'identity-voter',
    theme: 'govt',
    heroEyebrow: 'Identity Cards · Voter ID & Election Desk',
    heroTitle: service.name,
    heroSub: 'Assisted ECI / Voters Portal filing, e-EPIC download, correction & constituency shifting.',
    breadcrumbParent: { label: 'Identity Cards', href: 'services.html?category=Identity%20Cards' },
    steps: ['Voter Details', 'Proof Documents', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View Voter ID instructions',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Elector Full Name *',
    emailRequired: false,
    summaryEyebrow: 'Voter Service Summary',
    uploadHeading: isFree ? 'Optional Details Screenshot' : 'Upload Voter KYC Documents',
    uploadSub: 'Clear scans help avoid BLO verification queries.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'voter-photo', label: 'Passport Size Photo', hint: 'Clear recent front-facing photo', required: false },
      { id: 'voter-age', label: 'Age / Identity Proof (Aadhaar / 10th)', hint: 'PDF or JPG up to 5 MB', required: false },
      { id: 'voter-addr', label: 'Address Proof', hint: 'Aadhaar, Electricity Bill, or Rent Agreement', required: false },
    ]),
    instructions: [
      'Applicant must be an Indian citizen aged 18+ for new registration (Form 6).',
      'Booth Level Officer (BLO) verification may follow online submission.',
    ],
    declaration: 'I confirm my electoral details are true and belong to only one constituency.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [
      { q: 'How long does Voter ID approval take?', a: 'Usually 15–30 days depending on BLO field verification in your constituency.' },
    ],
    defaults: {
      relativeName: '',
      dob: '',
      constituency: '',
      epicNumber: '',
      requestReason: 'Standard Request',
    },
    fields: [
      { key: 'relativeName', type: 'text', label: 'Father\'s / Spouse / Mother\'s Name', placeholder: 'As printed on Aadhaar / existing EPIC', required: !isFree },
      { key: 'dob', type: 'date', label: 'Date of Birth', required: !isFree },
      { key: 'constituency', type: 'text', label: 'Assembly Constituency / Area / District', placeholder: 'e.g. Lucknow North, UP', required: true },
      {
        key: 'epicNumber',
        type: 'text',
        label: 'Existing EPIC / Voter ID Number',
        placeholder: 'e.g. ABC1234567',
        required: isExisting,
        showIf: () => isExisting || slug !== 'voter-id',
      },
      {
        key: 'requestReason',
        type: 'select',
        label: 'Primary Purpose / Change',
        options: ['Standard Request', 'Name / DOB Correction', 'Address / Constituency Shifting', 'Lost / Damaged Reprint', 'Delete Duplicate Entry'],
        showIf: () => !isFree,
      },
    ],
  };
}

function buildFamilyUdidConfig(service) {
  const isUdid = /udid/.test(String(service.slug || '').toLowerCase());
  return {
    id: 'identity-family-udid',
    workflow: 'identity-family-udid',
    theme: 'govt',
    heroEyebrow: `Identity Cards · ${isUdid ? 'UDID Disability Card' : 'Family ID / Reprint'} Desk`,
    heroTitle: service.name,
    heroSub: 'Assisted online portal filing with document verification and application tracking.',
    breadcrumbParent: { label: 'Identity Cards', href: 'services.html?category=Identity%20Cards' },
    steps: ['Card Details', 'Upload Documents', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View eligibility & checklist',
    contactHeading: 'Applicant Contact Details',
    nameLabel: isUdid ? 'Applicant Full Name *' : 'Head of Family / Cardholder Name *',
    emailRequired: false,
    summaryEyebrow: 'Application Summary',
    uploadHeading: 'Upload Required KYC Documents',
    uploadSub: 'PDF, JPG or PNG up to 5 MB each.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, isUdid
      ? [
          { id: 'udid-aadhaar', label: 'Aadhaar Card', hint: 'Front & Back', required: false },
          { id: 'udid-photo', label: 'Passport Photo', hint: 'Recent color photo', required: false },
          { id: 'udid-med', label: 'Disability Certificate / Medical Proof', hint: 'Existing CMO certificate if available', required: false },
        ]
      : [
          { id: 'fam-aadhaar', label: 'Aadhaar Card(s) of Family Members', hint: 'Combine into PDF or upload primary card', required: false },
          { id: 'fam-ration', label: 'Ration Card / Existing Card Copy', hint: 'Optional supporting proof', required: false },
        ]),
    instructions: [
      isUdid ? 'Keep existing medical assessment records ready if renewing or converting to UDID.' : 'Ensure mobile number is linked with Aadhaar for OTP verification.',
    ],
    declaration: 'I confirm submitted information is true and accept the platform terms.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'Will I receive a tracking ID?', a: 'Yes, you get an instant One Point tracking ID plus portal acknowledgement once filed.' }],
    defaults: { dob: '', fatherName: '', detailField: '', existingNo: '' },
    fields: [
      { key: 'fatherName', type: 'text', label: 'Father\'s / Guardian Name', placeholder: 'Full name as on Aadhaar', required: true },
      { key: 'dob', type: 'date', label: 'Date of Birth', required: true },
      {
        key: 'detailField',
        type: 'text',
        label: isUdid ? 'Disability Type / Category' : 'Number of Family Members',
        placeholder: isUdid ? 'e.g. Locomotor, Visual, Hearing' : 'e.g. 4 members',
      },
      {
        key: 'existingNo',
        type: 'text',
        label: isUdid ? 'Existing Disability Certificate No. (Optional)' : 'Existing Family ID / Ration No. (Optional)',
        placeholder: 'Leave blank if applying fresh',
      },
    ],
  };
}

// ── 3. GOVT CERTIFICATES (22 services) ───────────────────────────────────────
function buildCivilEventConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const eventType = /death/.test(slug) ? 'Death' : /marriage/.test(slug) ? 'Marriage' : 'Birth';
  const isCorrectionOrDelayed = /correction|delayed|reissue|duplicate/.test(slug);
  return {
    id: 'govt-civil-event',
    workflow: 'govt-civil-event',
    theme: 'govt',
    heroEyebrow: `Govt Certificates · ${eventType} Registration Desk`,
    heroTitle: service.name,
    heroSub: 'Assisted municipal/civil registration filing with document checklist and status tracking.',
    breadcrumbParent: { label: 'Govt Certificates', href: 'services.html?category=Govt%20Certificates' },
    steps: [`${eventType} Details`, 'Supporting Proofs', 'Applicant Contact', 'Review & Submit'],
    detailsLinkLabel: 'View required documents & timeline',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Applicant / Informant Name *',
    emailRequired: false,
    summaryEyebrow: 'Certificate Request Summary',
    uploadHeading: `Upload ${eventType} Supporting Documents`,
    uploadSub: 'Clear scans of hospital slip / identity proofs speed up municipal verification.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'civ-proof', label: eventType === 'Marriage' ? 'Marriage Invitation / Photos' : 'Hospital Discharge / Event Slip', hint: 'PDF or JPG up to 5 MB', required: false },
      { id: 'civ-id', label: 'Identity Proof (Aadhaar)', hint: 'Parents / Spouse / Informant Aadhaar', required: false },
      ...(isCorrectionOrDelayed ? [{ id: 'civ-aff', label: 'Affidavit / Old Certificate (if available)', hint: 'For delayed/correction entries', required: false }] : []),
    ]),
    instructions: [
      `Enter exact spelling of names as required on the final ${eventType} Certificate.`,
      'Delayed registrations (>21 days) may require an affidavit or SDM order depending on district rules.',
    ],
    declaration: 'I confirm all event details submitted are genuine and accept the service terms.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'How long does certificate issuance take?', a: 'Standard registrations take 7–21 working days depending on municipal verification.' }],
    defaults: { personName: '', eventDate: '', eventPlace: '', guardianName: '', correctionReason: '' },
    fields: [
      {
        key: 'personName',
        type: 'text',
        label: eventType === 'Birth' ? 'Child Full Name' : eventType === 'Death' ? 'Deceased Full Name' : 'Bride & Groom Names',
        placeholder: eventType === 'Marriage' ? 'e.g. Rahul Verma & Priya Sharma' : 'Full official name',
        required: true,
      },
      { key: 'eventDate', type: 'date', label: `Date of ${eventType}`, required: true },
      { key: 'eventPlace', type: 'text', label: `Place of ${eventType} (Hospital / Area / City)`, placeholder: 'e.g. Lucknow, UP', required: true },
      { key: 'guardianName', type: 'text', label: eventType === 'Marriage' ? 'Parents\' Names (Optional)' : 'Father\'s / Mother\'s Name', placeholder: 'As printed on Aadhaar', required: eventType !== 'Marriage' },
      {
        key: 'correctionReason',
        type: 'text',
        label: 'Correction / Delay Reason',
        placeholder: 'Briefly explain what needs updating or reason for delay',
        required: isCorrectionOrDelayed,
        showIf: () => isCorrectionOrDelayed,
      },
    ],
  };
}

function buildRevenueCertificateConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isIncomeOrEws = /income|ews/.test(slug);
  const isCaste = /caste/.test(slug);
  const isRenewal = /renewal|correction/.test(slug);
  return {
    id: 'govt-revenue',
    workflow: 'govt-revenue',
    theme: 'govt',
    heroEyebrow: 'Govt Certificates · e-District Facilitation Desk',
    heroTitle: service.name,
    heroSub: 'Assisted e-District online filing with Lekhpal/Tehsil checklist & live status tracking.',
    breadcrumbParent: { label: 'Govt Certificates', href: 'services.html?category=Govt%20Certificates' },
    steps: ['Certificate Details', 'Upload Proofs', 'Applicant Contact', 'Review & Submit'],
    detailsLinkLabel: 'View eligibility & checklist',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Applicant Full Name *',
    emailRequired: false,
    summaryEyebrow: 'e-District Request Summary',
    uploadHeading: 'Upload Certificate Proofs',
    uploadSub: 'Attach clear photos/PDFs — optional now, can also upload later in your Portal.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'rev-aadhaar', label: 'Aadhaar Card (Front & Back)', hint: 'PDF or JPG up to 5 MB', required: false },
      { id: 'rev-photo', label: 'Passport Size Photo', hint: 'Recent clear photo', required: false },
      { id: 'rev-ration', label: 'Ration Card / Electricity Bill / Self-Declaration', hint: 'Supporting residence or income proof', required: false },
    ]),
    instructions: [
      'Ensure Father\'s/Husband\'s name and address match your Aadhaar & Ration Card.',
      'Tehsil verification (Lekhpal report) is carried out by the issuing authority.',
    ],
    declaration: 'I confirm my family income, address, and category details are true.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'How many days for e-District certificate approval?', a: 'Typically 7–15 working days after Lekhpal/Tehsil verification.' }],
    defaults: {
      fatherHusbandName: '',
      tehsilDistrict: 'Lucknow',
      areaType: 'Urban (Nagar Nigam)',
      purpose: 'Scholarship / Admission',
      annualIncome: '',
      casteCategory: 'OBC',
      oldCertNo: '',
    },
    fields: [
      { key: 'fatherHusbandName', type: 'text', label: 'Father\'s / Husband\'s Name', placeholder: 'As printed on Aadhaar', required: true },
      { key: 'tehsilDistrict', type: 'text', label: 'Tehsil & District', placeholder: 'e.g. Bakshi Ka Talab, Lucknow', required: true },
      {
        key: 'areaType',
        type: 'pills',
        label: 'Residence Area Type',
        options: [
          { value: 'Urban (Nagar Nigam)', label: 'Urban', sub: 'City / Nagar Nigam' },
          { value: 'Rural (Gram Panchayat)', label: 'Rural', sub: 'Village / Block' },
        ],
      },
      {
        key: 'purpose',
        type: 'select',
        label: 'Purpose of Certificate',
        options: ['Scholarship / Admission', 'Government Job / Exam', 'Bank / Loan', 'Court / Legal', 'Personal Record'],
      },
      {
        key: 'annualIncome',
        type: 'text',
        label: 'Approx. Annual Family Income (₹)',
        placeholder: 'e.g. ₹72,000',
        required: isIncomeOrEws,
        showIf: () => isIncomeOrEws,
      },
      {
        key: 'casteCategory',
        type: 'pills',
        label: 'Caste / Category',
        options: [
          { value: 'OBC', label: 'OBC' },
          { value: 'SC', label: 'SC' },
          { value: 'ST', label: 'ST' },
        ],
        showIf: () => isCaste,
      },
      {
        key: 'oldCertNo',
        type: 'text',
        label: 'Previous Certificate Number (Optional)',
        placeholder: 'For renewal / correction requests',
        showIf: () => isRenewal,
      },
    ],
  };
}

// ── 4. EDUCATION & CAREER / STUDENT CORNER (21 services) ─────────────────────
function buildEducationConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isUtility = /admit-card|resizing|resume|printing-project/.test(slug);
  const isCert = /apaar|digilocker|degree|migration|marksheet|character-certificate/.test(slug);

  if (isUtility) {
    const isResume = /resume/.test(slug);
    const isResize = /resizing/.test(slug);
    const isProject = /project/.test(slug);
    return {
      id: 'education-utility',
      workflow: 'education-utility',
      theme: 'student',
      heroEyebrow: 'Student Corner · Fast Academic Support',
      heroTitle: service.name,
      heroSub: 'Quick, accurate formatting, downloads & student career support tailored to your requirement.',
      breadcrumbParent: { label: 'Student Corner', href: 'student-corner.html' },
      steps: ['Task Details', 'Upload Files', 'Contact Details', 'Review & Confirm'],
      detailsLinkLabel: 'View turnaround & details',
      contactHeading: 'Student Contact Details',
      nameLabel: 'Student Full Name *',
      emailRequired: false,
      hideGovtFee: true,
      summaryEyebrow: 'Student Service Summary',
      uploadHeading: isResume ? 'Upload Old Resume / Photo (Optional)' : isResize ? 'Upload Photo / Signature / Docs to Resize' : 'Upload Reference / Admit Details',
      uploadSub: 'PDF, JPG or PNG up to 5 MB each.',
      uploadAccept: '.pdf,image/*',
      uploadSlots: isResume
        ? [{ id: 'stu-res', label: 'Existing Resume / CV (Optional)', hint: 'PDF or image', required: false }, { id: 'stu-photo', label: 'Professional Photo (Optional)', hint: 'For modern CV format', required: false }]
        : isResize
          ? [{ id: 'stu-r1', label: 'Photo / Signature / Document File', hint: 'Exact KB & pixel resize done as per portal rules', required: false }]
          : [{ id: 'stu-u1', label: 'Project PDF / Reference Slip (Optional)', hint: 'PDF or JPG', required: false }],
      instructions: [
        isResize ? 'Mention exact exam portal name (e.g. SSC, UPSSSC, NEET) so we match exact KB & DPI specs.' : 'Share any urgent deadline in Notes so our desk prioritizes your file.',
      ],
      declaration: 'I confirm my details are accurate and ready for processing.',
      disclaimer: isProject || isResume || isResize ? STUDIO_DISCLAIMER : GOVT_DISCLAIMER,
      faqs: [{ q: 'How will I receive the final files?', a: 'Soft copies are shared directly on WhatsApp/Email; printed copies can be picked up at Milan Tower.' }],
      defaults: { targetName: '', specDetail: '', regNo: '' },
      fields: [
        {
          key: 'targetName',
          type: 'text',
          label: isResume ? 'Target Job Role / Fresher Stream' : isResize ? 'Target Exam / Portal Name' : isProject ? 'Project Title / Subject' : 'Exam / Board Name',
          placeholder: isResume ? 'e.g. Fresher B.Com / Office Assistant' : isResize ? 'e.g. SSC CGL / UP Police / NEET' : isProject ? 'e.g. B.Sc Final Year Project' : 'e.g. UPSSSC PET / SSC GD',
          required: true,
        },
        {
          key: 'specDetail',
          type: 'text',
          label: isResume ? 'Experience & Skills Summary' : isResize ? 'Required Size / KB Spec (Optional)' : isProject ? 'Pages & Binding Preference' : 'Date of Birth / Shift (Optional)',
          placeholder: isResume ? 'e.g. Excel, Tally, Hindi/English Typing' : isResize ? 'e.g. Photo 20–50 KB, Sig 10–20 KB' : isProject ? 'e.g. 60 pages colour + spiral binding' : 'e.g. 15/06/2003',
        },
        ...(!isResume && !isResize && !isProject ? [{ key: 'regNo', type: 'text', label: 'Registration / Roll Number', placeholder: 'As on application slip', required: true }] : []),
      ],
    };
  }

  return {
    id: isCert ? 'education-certificate' : 'education-exam',
    workflow: isCert ? 'education-certificate' : 'education-exam',
    theme: 'student',
    heroEyebrow: `Student Corner · ${isCert ? 'Academic Certificate Desk' : 'Exam & Admission Filing Desk'}`,
    heroTitle: service.name,
    heroSub: 'Error-free online form filing with photo/signature resizing and instant acknowledgement.',
    breadcrumbParent: { label: 'Student Corner', href: 'student-corner.html' },
    steps: [isCert ? 'Academic Details' : 'Exam / Form Details', 'Upload Documents', 'Student Contact', 'Review & Confirm'],
    detailsLinkLabel: 'View checklist & instructions',
    contactHeading: 'Student Contact Details',
    nameLabel: 'Student Full Name (as on 10th) *',
    emailRequired: true,
    summaryEyebrow: 'Student Filing Summary',
    uploadHeading: 'Upload Photo, Signature & Marksheets',
    uploadSub: 'We resize your photo & signature to the exact portal KB limit automatically.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'ed-photo', label: 'Passport Photo', hint: 'Recent clear photo', required: false },
      { id: 'ed-sig', label: 'Signature on White Paper', hint: 'Black/blue ink', required: false },
      { id: 'ed-marksheet', label: 'Latest Marksheet / Certificate', hint: '10th / 12th / Graduation PDF or JPG', required: false },
    ]),
    instructions: [
      'Double-check your Name, Father\'s Name, DOB, and Category against your 10th marksheet.',
      'Official examination/university portal fees (if applicable) are charged strictly at actuals with receipt.',
    ],
    declaration: 'I confirm all academic details are accurate and understand official exam/portal fees are separate when applicable.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [
      { q: 'Will you show me a preview before final form submit?', a: 'Yes! Our operator shares a draft preview on WhatsApp before locking final submission.' },
      { q: 'Are exam portal fees included?', a: 'Official exam/university fees are shown separately or confirmed as actuals with official receipt.' },
    ],
    defaults: {
      institutionName: '',
      courseOrExam: '',
      qualification: '12th Pass (Intermediate)',
      category: 'General',
      dob: '',
      regNumber: '',
      passingYear: '',
    },
    fields: [
      {
        key: 'institutionName',
        type: 'text',
        label: isCert ? 'University / Board Name' : 'Exam / University / Portal Name',
        placeholder: isCert ? 'e.g. Lucknow University / AKTU / CBSE' : 'e.g. SSC CGL / UP Scholarship / CUET',
        required: true,
      },
      {
        key: 'courseOrExam',
        type: 'text',
        label: 'Course / Post / Stream',
        placeholder: 'e.g. B.A. / B.Tech / Constable / Post-Matric',
        required: true,
      },
      {
        key: 'qualification',
        type: 'select',
        label: 'Highest Qualification',
        options: ['10th Pass (High School)', '12th Pass (Intermediate)', 'Diploma / ITI', 'Graduation (UG)', 'Post-Graduation (PG)', 'Currently Studying'],
      },
      {
        key: 'category',
        type: 'pills',
        label: 'Reservation Category',
        options: [
          { value: 'General', label: 'General' },
          { value: 'OBC', label: 'OBC' },
          { value: 'SC', label: 'SC' },
          { value: 'ST', label: 'ST' },
          { value: 'EWS', label: 'EWS' },
        ],
        showIf: () => !isCert,
      },
      { key: 'dob', type: 'date', label: 'Date of Birth (as on 10th)', required: true },
      {
        key: 'passingYear',
        type: 'text',
        label: 'Passing Year',
        placeholder: 'e.g. 2024',
        showIf: () => isCert,
      },
      {
        key: 'regNumber',
        type: 'text',
        label: isCert ? 'Enrollment / Roll Number' : 'Previous Reg. / OTR Number (Optional)',
        placeholder: 'Leave blank if fresh registration',
        required: isCert,
      },
    ],
  };
}

// ── 5. BUSINESS, TAX & GST (28 services) ─────────────────────────────────────
function buildBusinessConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const needsGstin = /return|amend|cancel|lut|itr|audit|26as|ais-tis|tds|pf|esi/.test(slug);
  return {
    id: 'business-tax-gst',
    workflow: 'business-tax-gst',
    theme: 'business',
    heroEyebrow: 'Business, Tax & GST Compliance Desk',
    heroTitle: service.name,
    heroSub: 'Structured business onboarding, tax filing & registration assistance with transparent fees.',
    breadcrumbParent: { label: 'Business, Tax & GST', href: 'services.html?category=Business%2C%20Tax%20%26%20GST' },
    steps: ['Business Details', 'KYC Documents', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View required documents & scope',
    contactHeading: 'Authorized Signatory Contact',
    nameLabel: 'Owner / Director Full Name *',
    emailRequired: true,
    summaryEyebrow: 'Business Filing Summary',
    uploadHeading: 'Upload Business & KYC Documents',
    uploadSub: 'Encrypted document handling. Optional now — our specialist can collect missing docs after review.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'biz-pan', label: 'PAN & Aadhaar of Owner / Partner', hint: 'PDF or JPG up to 5 MB', required: false },
      { id: 'biz-addr', label: 'Business Address Proof', hint: 'Electricity Bill / Rent Agreement / NOC', required: false },
      { id: 'biz-bank', label: 'Cancelled Cheque / Bank Statement', hint: 'First page showing Account & IFSC', required: false },
    ]),
    instructions: [
      'Ensure business legal name matches PAN records exactly.',
      'Services marked "Starting From" receive a confirmed quote after entity/scope review before payment.',
    ],
    declaration: 'I confirm I am authorized to submit details for this business entity and accept the terms.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'Are government fees or DSC included?', a: 'Where applicable, government fees, stamp duty, or DSC charges are shown separately before final confirmation.' }],
    defaults: {
      businessName: '',
      constitution: 'Proprietorship',
      businessPan: '',
      gstin: '',
      natureOfBusiness: '',
      turnoverSlab: 'Below ₹20 Lakh',
    },
    fields: [
      { key: 'businessName', type: 'text', label: 'Business / Trade Name', placeholder: 'e.g. Sharma Trading Co.', required: true },
      {
        key: 'constitution',
        type: 'pills',
        label: 'Business Type / Constitution',
        options: [
          { value: 'Proprietorship', label: 'Proprietorship', sub: 'Single owner' },
          { value: 'Partnership', label: 'Partnership', sub: '2+ partners' },
          { value: 'LLP / Pvt Ltd', label: 'LLP / Pvt Ltd', sub: 'Company' },
          { value: 'Individual / Salaried', label: 'Individual', sub: 'ITR / Personal' },
        ],
      },
      { key: 'businessPan', type: 'text', label: 'Business / Applicant PAN', placeholder: 'e.g. ABCDE1234F' },
      {
        key: 'gstin',
        type: 'text',
        label: 'Existing GSTIN (if registered)',
        placeholder: 'e.g. 09ABCDE1234F1Z5',
        showIf: () => needsGstin,
      },
      { key: 'natureOfBusiness', type: 'text', label: 'Nature of Work / Industry', placeholder: 'e.g. Retail Shop, Consultancy, Food Business', required: true },
      {
        key: 'turnoverSlab',
        type: 'select',
        label: 'Approx. Annual Turnover',
        options: ['New / Not Started Yet', 'Below ₹20 Lakh', '₹20 Lakh – ₹40 Lakh', '₹40 Lakh – ₹1.5 Crore', 'Above ₹1.5 Crore'],
      },
    ],
  };
}

// ── 6. DRIVING & RTO (20 services) ───────────────────────────────────────────
function buildDrivingRtoConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isVehicle = /rc|vehicle|hsrp|challan|noc|hypothecation|permit|fitness|tax/.test(slug);
  const needsExistingDl = /renewal|correction|update|addition|duplicate|extract|international/.test(slug);
  return {
    id: 'driving-rto',
    workflow: 'driving-rto',
    theme: 'govt',
    heroEyebrow: 'Driving & RTO Facilitation Desk',
    heroTitle: service.name,
    heroSub: 'Assisted Sarathi / Vahan portal filing, slot booking & document readiness guidance.',
    breadcrumbParent: { label: 'Driving & RTO', href: 'services.html?category=Driving%20%26%20RTO' },
    steps: ['RTO / Vehicle Details', 'Upload Documents', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View RTO checklist & timeline',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Applicant Full Name *',
    emailRequired: false,
    summaryEyebrow: 'RTO Service Summary',
    uploadHeading: 'Upload RTO Documents',
    uploadSub: 'Clear scans reduce Sarathi/Vahan portal scrutiny objections.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'rto-aadhaar', label: 'Aadhaar / Address Proof', hint: 'Front & Back', required: false },
      { id: 'rto-photo', label: 'Passport Photo & Signature', hint: 'JPG / PNG', required: false },
      ...(needsExistingDl || isVehicle ? [{ id: 'rto-prev', label: isVehicle ? 'Vehicle RC Copy' : 'Existing Driving Licence Copy', hint: 'Front & Back', required: false }] : []),
    ]),
    instructions: [
      'Official Parivahan / RTO fees and driving test slot rules are governed by the State Transport Department.',
      'For Learner/Permanent DL, applicants must attend the official test/biometric verification at the RTO.',
    ],
    declaration: 'I confirm my RTO / vehicle details are true and valid.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'Do I have to visit the RTO?', a: 'For new DL / biometrics yes; we complete the entire online application, fee guidance, and slot booking.' }],
    defaults: {
      rtoOffice: 'Lucknow (UP32)',
      vehicleClass: 'MCWG + LMV (Bike & Car)',
      dlNumber: '',
      vehicleNo: '',
      dob: '',
      bloodGroup: 'Not Sure',
    },
    fields: [
      { key: 'rtoOffice', type: 'text', label: 'RTO Office / City', placeholder: 'e.g. Lucknow (UP32)', required: true },
      {
        key: 'vehicleClass',
        type: 'pills',
        label: 'Vehicle Class',
        options: [
          { value: 'MCWG (Two-Wheeler)', label: 'Two-Wheeler', sub: 'MCWG / Gear' },
          { value: 'LMV (Car)', label: 'Car (LMV)', sub: 'Private 4-wheeler' },
          { value: 'MCWG + LMV (Bike & Car)', label: 'Bike + Car', sub: 'Combined DL' },
          { value: 'Commercial / Transport', label: 'Commercial', sub: 'HMV / Auto / Taxi' },
        ],
        showIf: () => !isVehicle,
      },
      { key: 'dlNumber', type: 'text', label: 'Existing DL Number', placeholder: 'e.g. UP32 20180012345', required: needsExistingDl, showIf: () => needsExistingDl },
      { key: 'vehicleNo', type: 'text', label: 'Vehicle Registration Number', placeholder: 'e.g. UP32 AB 1234', required: isVehicle, showIf: () => isVehicle },
      { key: 'dob', type: 'date', label: 'Date of Birth', required: !isVehicle, showIf: () => !isVehicle },
      {
        key: 'bloodGroup',
        type: 'select',
        label: 'Blood Group',
        options: ['Not Sure', 'A+', 'A−', 'B+', 'B−', 'O+', 'O−', 'AB+', 'AB−'],
        showIf: () => !isVehicle,
      },
    ],
  };
}

// ── 7. PASSPORT & PCC (6 services) ───────────────────────────────────────────
function buildPassportPccConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isRenewalOrPcc = /renewal|correction|pcc/.test(slug);
  return {
    id: 'passport-pcc',
    workflow: 'passport-pcc',
    theme: 'govt',
    heroEyebrow: 'Passport & PCC Facilitation Desk',
    heroTitle: service.name,
    heroSub: 'Assisted Passport Seva online form filling, appointment scheduling & document pre-verification.',
    breadcrumbParent: { label: 'Passport & PCC', href: 'services.html?category=Passport%20%26%20PCC' },
    steps: ['Passport Details', 'KYC Documents', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View Passport document checklist',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Full Name (as on Aadhaar / 10th) *',
    emailRequired: true,
    summaryEyebrow: 'Passport Assistance Summary',
    uploadHeading: 'Upload Passport KYC Documents',
    uploadSub: 'Carry original documents during your PSK appointment.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'pp-aadhaar', label: 'Aadhaar Card', hint: 'Front & Back', required: false },
      { id: 'pp-birth', label: '10th Marksheet / Birth Certificate', hint: 'Required for DOB & ECNR check', required: false },
      ...(isRenewalOrPcc ? [{ id: 'pp-old', label: 'Old Passport (First & Last Page)', hint: 'PDF or JPG', required: false }] : []),
    ]),
    instructions: [
      'Ensure your name, DOB, and parents\' names match across Aadhaar, PAN, and 10th Marksheet.',
      'Passport Seva government appointment fee is separate when applicable.',
    ],
    declaration: 'I confirm my details are accurate and understand PSK appointment & Police Verification are mandatory.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'What is the difference between 36 and 60 pages?', a: '60-page booklets are ideal for frequent international travellers.' }],
    defaults: {
      booklet: '36 Pages (Standard)',
      ecnr: '10th Pass+ (ECNR / Non-ECR)',
      maritalStatus: 'Single',
      psk: 'Lucknow (Gomti Nagar PSK)',
      oldPassportNo: '',
      dob: '',
    },
    fields: [
      { key: 'dob', type: 'date', label: 'Date of Birth', required: true },
      {
        key: 'booklet',
        type: 'pills',
        label: 'Passport Booklet Type',
        options: [
          { value: '36 Pages (Standard)', label: '36 Pages', sub: 'Standard' },
          { value: '60 Pages (Jumbo)', label: '60 Pages', sub: 'Frequent flyers' },
        ],
        showIf: () => !/pcc/.test(slug),
      },
      {
        key: 'ecnr',
        type: 'pills',
        label: 'Education / ECNR Status',
        options: [
          { value: '10th Pass+ (ECNR / Non-ECR)', label: '10th Pass+ (ECNR)', sub: 'Non-ECR' },
          { value: 'Below 10th (ECR)', label: 'Below 10th (ECR)', sub: 'ECR category' },
        ],
      },
      {
        key: 'maritalStatus',
        type: 'select',
        label: 'Marital Status',
        options: ['Single', 'Married', 'Divorced', 'Widowed'],
      },
      { key: 'psk', type: 'text', label: 'Preferred PSK Location', placeholder: 'e.g. Lucknow (Gomti Nagar PSK)', required: true },
      {
        key: 'oldPassportNo',
        type: 'text',
        label: 'Existing Passport Number',
        placeholder: 'e.g. Z1234567',
        required: isRenewalOrPcc,
        showIf: () => isRenewalOrPcc,
      },
    ],
  };
}

// ── 8. POLICE & LEGAL (10 services) ──────────────────────────────────────────
function buildPoliceLegalConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isIncident = /fir|cyber|lost|grievance/.test(slug);
  const isLegal = /legal/.test(slug);
  return {
    id: 'police-legal',
    workflow: 'police-legal',
    theme: 'govt',
    heroEyebrow: `Police & Legal · ${isLegal ? 'Drafting Desk' : 'Verification & Grievance Desk'}`,
    heroTitle: service.name,
    heroSub: 'Confidential guided filing for verification, complaints, lost-document reports & drafting.',
    breadcrumbParent: { label: 'Police & Legal', href: 'services.html?category=Police%20%26%20Legal' },
    steps: ['Case / Request Details', 'Supporting Proofs', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View guidelines & checklist',
    contactHeading: 'Applicant Contact Details',
    nameLabel: 'Applicant Full Name *',
    emailRequired: false,
    summaryEyebrow: 'Request Summary',
    uploadHeading: 'Upload Supporting Documents',
    uploadSub: 'All uploads are handled confidentially.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'pl-id', label: 'Applicant ID Proof (Aadhaar)', hint: 'Front & Back', required: false },
      { id: 'pl-doc', label: isIncident ? 'Transaction / Lost Proof (Optional)' : 'Supporting Letter / Photo', hint: 'PDF or JPG up to 5 MB', required: false },
    ]),
    instructions: [
      isIncident ? 'For active financial cyber fraud, immediately call the national helpline 1930 alongside filing.' : 'Provide your exact local Police Station (Thana) name for faster verification.',
    ],
    declaration: 'I confirm the statement and documents provided are truthful and lawful.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'Is my information kept confidential?', a: 'Yes, all verification and legal intake files are strictly private.' }],
    defaults: { policeStation: '', purpose: 'Job / Employment', incidentDate: '', details: '' },
    fields: [
      { key: 'policeStation', type: 'text', label: 'Police Station (Thana) & District', placeholder: 'e.g. Gudamba, Lucknow', required: !isLegal },
      {
        key: 'purpose',
        type: 'select',
        label: 'Service Purpose',
        options: isLegal
          ? ['Agreement / Contract Draft', 'Affidavit Drafting', 'Legal Notice', 'Rental / Lease Agreement', 'Other Legal Document']
          : ['Job / Employment', 'Passport / Travel', 'Tenant Verification', 'Domestic Staff Verification', 'Cyber Fraud / Grievance', 'Lost Document Report'],
      },
      {
        key: 'incidentDate',
        type: 'date',
        label: 'Date of Incident / Loss',
        showIf: () => isIncident,
      },
      {
        key: 'details',
        type: 'text',
        label: isIncident ? 'Lost Item / Brief Incident Summary' : 'Additional Case / Person Name',
        placeholder: isIncident ? 'e.g. Lost Aadhaar & PAN near Hazratganj' : 'e.g. Tenant / Staff name or document type',
        required: isIncident || isLegal,
      },
    ],
  };
}

// ── 9. RATION & WELFARE (25 services) ────────────────────────────────────────
function buildRationWelfareConfig(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isRation = /ration/.test(slug);
  const isAyushman = /ayushman/.test(slug);
  const isPension = /pension|atal/.test(slug);
  const needsCardNo = /seeding|check|reprint|update|delete|add|transfer|correction|split/.test(slug);

  return {
    id: 'ration-welfare',
    workflow: 'ration-welfare',
    theme: 'govt',
    heroEyebrow: `Ration & Welfare · ${isAyushman ? 'Ayushman Health Desk' : isPension ? 'Pension & DBT Desk' : 'Citizen Welfare Desk'}`,
    heroTitle: service.name,
    heroSub: 'Simple guided filing for Ration Card, Ayushman Bharat, Pension & welfare schemes.',
    breadcrumbParent: { label: 'Ration & Welfare', href: 'services.html?category=Ration%20%26%20Welfare' },
    steps: ['Beneficiary Details', 'KYC Documents', 'Contact Details', 'Review & Submit'],
    detailsLinkLabel: 'View eligibility & checklist',
    contactHeading: 'Beneficiary Contact Details',
    nameLabel: isRation ? 'Head of Family Name *' : 'Beneficiary Full Name *',
    emailRequired: false,
    summaryEyebrow: 'Welfare Request Summary',
    uploadHeading: 'Upload Welfare KYC Documents',
    uploadSub: 'Clear scans reduce rejection delays during Food/Health department checks.',
    uploadAccept: '.pdf,image/*',
    uploadSlots: sanitizeDocSlots(service.requiredDocs, [
      { id: 'rw-aadhaar', label: 'Aadhaar Card (Beneficiary / Family)', hint: 'PDF or JPG up to 5 MB', required: false },
      { id: 'rw-ration', label: isRation ? 'Existing Ration Card (if any)' : 'Ration Card / Bank Passbook', hint: 'Optional supporting copy', required: false },
    ]),
    instructions: [
      'Ensure Aadhaar name, DOB, and bank account details match to avoid DBT/seeding delays.',
    ],
    declaration: 'I confirm all family/beneficiary details are truthful and accept the platform terms.',
    disclaimer: GOVT_DISCLAIMER,
    faqs: [{ q: 'Can you help add a family member to an existing Ration Card?', a: 'Yes! Keep the new member\'s Aadhaar card and birth certificate (for children) ready.' }],
    defaults: {
      schemeType: isAyushman ? 'Ayushman / PM-JAY' : isPension ? 'State / Central Pension' : 'Patra Grihasthi (PHH)',
      familyCount: 4,
      areaType: 'Urban (Ward / Mohalla)',
      blockWard: '',
      existingCardNo: '',
    },
    fields: [
      {
        key: 'schemeType',
        type: 'pills',
        label: 'Scheme / Card Type',
        options: isRation
          ? [
              { value: 'Patra Grihasthi (PHH)', label: 'Patra Grihasthi', sub: 'PHH' },
              { value: 'Antyodaya (AAY)', label: 'Antyodaya', sub: 'AAY' },
              { value: 'Update / Seeding', label: 'Update / e-KYC', sub: 'Existing card' },
            ]
          : isAyushman
            ? [
                { value: 'Ayushman / PM-JAY', label: 'PM-JAY / Golden Card' },
                { value: 'Senior Citizen (70+)', label: 'Senior Citizen 70+' },
              ]
            : [
                { value: 'State / Central Pension', label: 'Pension Scheme' },
                { value: 'DBT / Aadhaar Seeding', label: 'DBT / Seeding' },
                { value: 'Other Welfare Scheme', label: 'Other Scheme' },
              ],
      },
      {
        key: 'familyCount',
        type: 'qty',
        label: 'Total Family Members',
        min: 1,
        max: 20,
        showIf: () => isRation,
      },
      {
        key: 'areaType',
        type: 'pills',
        label: 'Area Type',
        options: [
          { value: 'Urban (Ward / Mohalla)', label: 'Urban', sub: 'Ward / City' },
          { value: 'Rural (Gram Panchayat)', label: 'Rural', sub: 'Block / Village' },
        ],
      },
      { key: 'blockWard', type: 'text', label: 'District / Block / Ward', placeholder: 'e.g. Kursi Road, Lucknow', required: true },
      {
        key: 'existingCardNo',
        type: 'text',
        label: 'Existing Card / Account / Scheme No.',
        placeholder: 'Optional if applying fresh',
        showIf: () => needsCardNo,
      },
    ],
  };
}

// ── Master Resolver for Every Service in the Catalog ─────────────────────────
export function resolveServiceConfig(service, urlParams = new URLSearchParams()) {
  if (!service) return null;
  const cat = String(service.category || '');
  const sub = String(service.subCategory || '');
  const slug = String(service.slug || '').toLowerCase();

  // 1. Print & Custom Studio (22 services)
  if (cat === 'Print & Custom Studio') {
    if (slug === 'passport-photo') return buildPassportPhotoConfig(service);
    if (sub === 'Photo Printing with Frames' || ['photo-frame', 'print-frame-combo', 'certificate-printing-framing'].includes(slug)) {
      return buildPhotoFramingConfig(service, urlParams);
    }
    if (sub === 'PVC Cards Printing' || slug.includes('pvc')) return buildPvcCardConfig(service);
    return buildPhotoPrintLabConfig(service);
  }

  // 2. Identity Cards (30 services)
  if (cat === 'Identity Cards') {
    if (sub === 'PAN Card' || slug.includes('pan')) return buildPanConfig(service);
    if (sub === 'Aadhaar Services' || slug.startsWith('aadhaar')) return buildAadhaarConfig(service);
    if (sub === 'Voter ID & Election' || slug.includes('voter') || slug.includes('epic') || slug.includes('electoral')) return buildVoterConfig(service);
    return buildFamilyUdidConfig(service);
  }

  // 3. Govt Certificates (22 services)
  if (cat === 'Govt Certificates') {
    if (sub === 'Birth, Death & Marriage' || /birth|death|marriage/.test(slug)) return buildCivilEventConfig(service);
    return buildRevenueCertificateConfig(service);
  }

  // 4. Education & Career / Student Corner (21 services)
  if (cat === 'Education & Career') return buildEducationConfig(service);

  // 5. Business, Tax & GST (28 services)
  if (cat === 'Business, Tax & GST') return buildBusinessConfig(service);

  // 6. Driving & RTO (20 services)
  if (cat === 'Driving & RTO') return buildDrivingRtoConfig(service);

  // 7. Passport & PCC (6 services)
  if (cat === 'Passport & PCC') return buildPassportPccConfig(service);

  // 8. Police & Legal (10 services)
  if (cat === 'Police & Legal') return buildPoliceLegalConfig(service);

  // 9. Ration & Welfare (25 services)
  if (cat === 'Ration & Welfare') return buildRationWelfareConfig(service);

  // Safe generic fallback for any future uncategorized service
  return buildRevenueCertificateConfig(service);
}
