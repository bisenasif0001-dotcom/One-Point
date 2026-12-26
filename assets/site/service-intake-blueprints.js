// ─── Service-Specific Dynamic Intake Blueprints (Phase 1: Print & Custom Studio) ──
// Designed to be extended phase-by-phase for every service category.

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

function normalizeFrameSizeParam(raw) {
  if (!raw) return 'A4';
  const clean = String(raw).trim();
  if (FRAME_SIZE_PRICES[clean]) return clean;
  if (/^12\s*[x×]\s*18/i.test(clean)) return '12×18"';
  if (/^13\s*[x×]\s*19/i.test(clean)) return '13×19"';
  const upper = clean.toUpperCase();
  return FRAME_SIZE_PRICES[upper] ? upper : 'A4';
}

function buildPassportPhotoBlueprint(service) {
  return {
    id: 'print-passport-photo',
    theme: 'studio',
    heroEyebrow: 'Print & Custom Studio · Same-Day Lab Print',
    heroTitle: 'Order Studio Passport Photos',
    heroSub: 'Choose copy count, paper finish & background — upload your photo for instant lab-grade printing.',
    breadcrumbParent: { label: 'Print Studio', href: 'print-studio.html' },
    steps: ['1. Print Options', '2. Upload Photo', '3. Contact & Confirm'],
    detailsLinkLabel: 'View paper & size details',
    contactHeading: '3. Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'Studio Print Estimate',
    uploadHeading: '2. Upload Your Photo (Optional Now)',
    uploadSub: 'JPG / PNG up to 5 MB — we will crop & adjust background cleanly before printing.',
    uploadAccept: 'image/*',
    uploadSlots: [
      { id: 'photo-main', label: 'Portrait Photo to Print', hint: 'Clear front-facing phone photo works great' },
    ],
    defaults: {
      pack: '8',
      paper: 'Glossy Lab Paper',
      background: 'Clean White (Passport / Visa)',
      cutSize: 'Indian Standard (35×45 mm)',
      softCopy: false,
      delivery: 'pickup',
    },
    fields: [
      {
        key: 'pack',
        type: 'pills',
        label: 'Select Copy Pack',
        options: [
          { value: '8', label: '8 Copies', sub: '₹50', price: 50 },
          { value: '16', label: '16 Copies', sub: '₹80 · Popular', price: 80 },
          { value: '32', label: '32 Copies', sub: '₹130 · Best Value', price: 130 },
          { value: '48', label: '48 Copies', sub: '₹180', price: 180 },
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
        key: 'softCopy',
        type: 'checkbox',
        label: 'Also send cropped HD soft copy on WhatsApp / Email (+₹20)',
      },
      {
        key: 'delivery',
        type: 'pills',
        label: 'Pickup or Delivery',
        options: [
          { value: 'pickup', label: 'Counter Pickup (Free)', sub: 'Milan Tower, Kursi Road' },
          { value: 'delivery', label: 'Lucknow Local Delivery', sub: '+₹40 delivery' },
        ],
      },
    ],
    calculate(sel) {
      const packMap = { '8': 50, '16': 80, '32': 130, '48': 180 };
      const base = packMap[sel.pack] || Number(service.price || 50);
      const softFee = sel.softCopy ? 20 : 0;
      const deliveryFee = sel.delivery === 'delivery' ? 40 : 0;
      const total = base + softFee + deliveryFee;
      const lines = [
        { label: `Passport Photo (${sel.pack} Copies · ${sel.paper})`, value: base },
      ];
      if (softFee) lines.push({ label: 'Cropped HD Soft Copy', value: softFee });
      if (deliveryFee) lines.push({ label: 'Lucknow Local Delivery', value: deliveryFee });
      return {
        total,
        lines,
        specPairs: [
          ['Pack', `${sel.pack} Copies`],
          ['Paper', sel.paper],
          ['Background', sel.background],
          ['Cut Size', sel.cutSize],
          ['Soft Copy', sel.softCopy ? 'Included (+₹20)' : 'Not needed'],
          ['Fulfillment', sel.delivery === 'delivery' ? 'Lucknow Delivery (+₹40)' : 'Counter Pickup (Milan Tower)'],
        ],
      };
    },
  };
}

function buildPhotoFramingBlueprint(service, urlParams) {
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
    id: `print-framing-${modeKey}`,
    theme: 'studio',
    heroEyebrow: 'One Point Framing Atelier · 7 Luxury Mouldings',
    heroTitle: isCert ? 'Order Certificate Printing & Framing' : `Order ${service.name}`,
    heroSub: 'Pick your moulding, size (A5 to A1) & orientation — upload your photo or certificate PDF for studio finishing.',
    breadcrumbParent: { label: 'Photo Framing', href: 'photo-framing.html' },
    steps: ['1. Frame & Size', '2. Upload Artwork', '3. Contact & Confirm'],
    detailsLinkLabel: 'Open Live Interactive Frame Studio',
    detailsLinkHref: 'photo-framing.html#pf-live-studio',
    contactHeading: '3. Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'Framing Studio Estimate',
    uploadHeading: isCert ? '2. Upload Certificate PDF / Image (Optional Now)' : '2. Upload Photo to Frame (Optional Now)',
    uploadSub: 'You can upload now or share your original un-compressed file on WhatsApp after booking.',
    uploadAccept: 'image/*,.pdf',
    uploadSlots: [
      { id: 'artwork-main', label: isCert ? 'Certificate File (PDF / JPG / PNG)' : 'Photo to Print & Mount', hint: 'High-resolution file recommended for sharp print' },
    ],
    defaults: {
      frameStyle: matchedFrame,
      size: matchedSize,
      orientation: 'Portrait',
      qty: 1,
      delivery: 'pickup',
    },
    fields: [
      {
        key: 'frameStyle',
        type: 'swatches',
        label: 'Select Frame Moulding',
        options: FRAME_MOULDINGS,
      },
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
        bulkHint: '3+ frames qualify for gallery-wall / institutional bundle discount — confirmed by desk.',
      },
      {
        key: 'delivery',
        type: 'pills',
        label: 'Pickup or Delivery',
        options: [
          { value: 'pickup', label: 'Counter Pickup (Free)', sub: 'Safe bubble-wrap at Milan Tower' },
          { value: 'delivery', label: 'Lucknow Local Delivery', sub: '+₹60 protective delivery' },
        ],
      },
    ],
    calculate(sel) {
      const sz = FRAME_SIZE_PRICES[sel.size] || FRAME_SIZE_PRICES.A4;
      const unit = sz[modeKey] || Number(service.price || 249);
      const qty = Math.max(1, Number(sel.qty) || 1);
      const itemsTotal = unit * qty;
      const deliveryFee = sel.delivery === 'delivery' ? 60 : 0;
      const total = itemsTotal + deliveryFee;
      const lines = [
        { label: `${sel.frameStyle} · ${sz.label} × ${qty}`, value: itemsTotal },
      ];
      if (deliveryFee) lines.push({ label: 'Protective Local Delivery', value: deliveryFee });
      return {
        total,
        lines,
        specPairs: [
          ['Moulding', sel.frameStyle],
          ['Size', `${sz.label} (${sz.sub})`],
          ['Orientation', sel.orientation],
          ['Quantity', `${qty} pc${qty > 1 ? 's' : ''}`],
          ['Fulfillment', sel.delivery === 'delivery' ? 'Lucknow Delivery (+₹60)' : 'Counter Pickup (Milan Tower)'],
        ],
      };
    },
  };
}

function buildPvcCardBlueprint(service) {
  const slug = String(service.slug || '').toLowerCase();
  const isOfficialId = /aadhaar|pan|voter|driving/i.test(slug);
  const unitBase = Number(service.price || 70);

  let uploadHeading = '2. Upload Card Design / Details (Optional Now)';
  let uploadSlots = [
    { id: 'card-design', label: 'Card Design / Logo / Photo', hint: 'PDF, PNG, or JPG up to 5 MB' },
  ];
  let extraDefaults = {};
  let extraFields = [];
  let extraSpecGetters = [];

  if (slug === 'pvc-student-card') {
    uploadHeading = '2. Upload Student Photo & School Logo (Optional Now)';
    uploadSlots = [
      { id: 'student-photo', label: 'Student Passport Photo', hint: 'Clear front-facing photo (JPG / PNG up to 5 MB)' },
      { id: 'school-logo', label: 'School Logo or Ready Design (Optional)', hint: 'Skip if you want us to design a clean ID layout' },
    ];
    extraDefaults = { schoolName: '', classRoll: '' };
    extraFields = [
      { key: 'schoolName', type: 'text', label: 'School / College Name', placeholder: 'e.g. City Montessori School, Lucknow' },
      { key: 'classRoll', type: 'text', label: 'Class / Roll No / Course', placeholder: 'e.g. Class 10-B · Roll 24' },
    ];
    extraSpecGetters = [
      ['School / College', 'schoolName'],
      ['Class / Roll No', 'classRoll'],
    ];
  } else if (slug === 'pvc-id-card') {
    uploadHeading = '2. Upload Employee Photo & Company Logo (Optional Now)';
    uploadSlots = [
      { id: 'employee-photo', label: 'Employee Photo', hint: 'Clear portrait photo (JPG / PNG up to 5 MB)' },
      { id: 'company-logo', label: 'Company Logo or Ready Design (Optional)', hint: 'Skip if sharing later on WhatsApp' },
    ];
    extraDefaults = { orgName: '', empRole: '' };
    extraFields = [
      { key: 'orgName', type: 'text', label: 'Company / Organization Name', placeholder: 'e.g. One Point Services Pvt. Ltd.' },
      { key: 'empRole', type: 'text', label: 'Designation / Employee ID', placeholder: 'e.g. Manager · EMP-104' },
    ];
    extraSpecGetters = [
      ['Organization', 'orgName'],
      ['Designation / ID', 'empRole'],
    ];
  } else if (slug === 'pvc-business-card') {
    uploadHeading = '2. Upload Business Logo or Card Design (Optional Now)';
    uploadSlots = [
      { id: 'biz-design', label: 'Business Logo or Ready Card Design', hint: 'PDF, PNG, or JPG up to 5 MB' },
    ];
    extraDefaults = { bizName: '', bizTagline: '' };
    extraFields = [
      { key: 'bizName', type: 'text', label: 'Business / Brand Name', placeholder: 'e.g. Verma Electronics' },
      { key: 'bizTagline', type: 'text', label: 'Card Content / Tagline (Optional)', placeholder: 'e.g. Authorized Sales & Service' },
    ];
    extraSpecGetters = [
      ['Business', 'bizName'],
      ['Tagline', 'bizTagline'],
    ];
  } else if (slug === 'pvc-membership-card') {
    uploadHeading = '2. Upload Club Logo or Card Design (Optional Now)';
    uploadSlots = [
      { id: 'club-design', label: 'Club Logo or Card Design', hint: 'PDF, PNG, or JPG up to 5 MB' },
    ];
    extraDefaults = { clubName: '', memberTier: '' };
    extraFields = [
      { key: 'clubName', type: 'text', label: 'Club / Gym / Society Name', placeholder: 'e.g. FitZone Gym, Kursi Road' },
      { key: 'memberTier', type: 'text', label: 'Member ID / Tier (Optional)', placeholder: 'e.g. Gold Member · #108' },
    ];
    extraSpecGetters = [
      ['Club / Society', 'clubName'],
      ['Member ID / Tier', 'memberTier'],
    ];
  } else if (isOfficialId) {
    uploadHeading = '2. Upload e-Card PDF / Front & Back Image';
    uploadSlots = [
      { id: 'card-front', label: 'Card PDF or Front Side Image', hint: 'Original downloaded PDF gives sharpest print' },
      { id: 'card-back', label: 'Back Side Image (if separate)', hint: 'Skip if uploading a single PDF' },
    ];
  }

  return {
    id: 'print-pvc-card',
    theme: 'studio',
    heroEyebrow: 'HD Thermal PVC Card Studio · Waterproof & Crisp',
    heroTitle: `Order ${service.name}`,
    heroSub: 'Thick 800-micron ATM-grade waterproof PVC card printing with razor-sharp QR & micro-text clarity.',
    breadcrumbParent: { label: 'PVC Cards', href: 'pvc-cards.html' },
    steps: ['1. Card Specs', '2. Upload Card File', '3. Contact & Confirm'],
    detailsLinkLabel: 'View PVC card specifications',
    contactHeading: '3. Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'PVC Card Order Estimate',
    uploadHeading,
    uploadSub: 'Files are encrypted and deleted immediately after printing for your privacy.',
    uploadAccept: '.pdf,image/*',
    uploadSlots,
    defaults: {
      ...extraDefaults,
      sides: 'Double-Sided (Front & Back)',
      finish: 'standard',
      qty: 1,
      accessory: 'none',
      delivery: 'pickup',
    },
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
        bulkHint: 'Ordering 10+ employee/student/business cards? Bulk discount applies at desk!',
      },
      {
        key: 'delivery',
        type: 'pills',
        label: 'Pickup or Delivery',
        options: [
          { value: 'pickup', label: 'Counter Pickup (Free)', sub: 'Ready in 15–30 mins' },
          { value: 'delivery', label: 'Lucknow Local Delivery', sub: '+₹40 delivery' },
        ],
      },
    ],
    calculate(sel) {
      const finishAdd = sel.finish === 'matte' ? 15 : sel.finish === 'hologram' ? 25 : 0;
      const accAdd = sel.accessory === 'pouch' ? 10 : sel.accessory === 'lanyard' ? 35 : 0;
      const qty = Math.max(1, Number(sel.qty) || 1);
      const cardTotal = (unitBase + finishAdd) * qty;
      const accTotal = accAdd * qty;
      const deliveryFee = sel.delivery === 'delivery' ? 40 : 0;
      const total = cardTotal + accTotal + deliveryFee;
      const finishLabels = { standard: 'Glossy HD PVC', matte: 'Matte Scratch-Guard', hologram: 'Hologram Shield' };
      const accLabels = { none: 'Card Only', pouch: 'Transparent Sleeve', lanyard: 'Holder + Lanyard' };
      const lines = [
        { label: `${service.name} (${finishLabels[sel.finish]}) × ${qty}`, value: cardTotal },
      ];
      if (accTotal) lines.push({ label: `${accLabels[sel.accessory]} × ${qty}`, value: accTotal });
      if (deliveryFee) lines.push({ label: 'Lucknow Local Delivery', value: deliveryFee });
      const extraSpecs = extraSpecGetters
        .map(([label, key]) => [label, String(sel[key] || '').trim()])
        .filter(([, val]) => Boolean(val));
      return {
        total,
        lines,
        specPairs: [
          ['Card Type', service.name],
          ...extraSpecs,
          ['Sides', sel.sides],
          ['Finish', finishLabels[sel.finish]],
          ['Accessory', accLabels[sel.accessory]],
          ['Quantity', `${qty} card${qty > 1 ? 's' : ''}`],
          ['Fulfillment', sel.delivery === 'delivery' ? 'Lucknow Delivery (+₹40)' : 'Counter Pickup (Milan Tower)'],
        ],
      };
    },
  };
}

function buildPhotoPrintBlueprint(service) {
  const unitBase = Number(service.price || 50);
  return {
    id: 'print-photo-lab',
    theme: 'studio',
    heroEyebrow: 'Lab-Grade Photo Printing · Rich True-to-Life Colors',
    heroTitle: `Order ${service.name}`,
    heroSub: `${service.variant ? `${service.variant} · ` : ''}Choose paper finish, border style & print quantity — upload your photos for same-day lab printing.`,
    breadcrumbParent: { label: 'Photo Prints', href: 'photo-printing.html' },
    steps: ['1. Print Options', '2. Upload Photos', '3. Contact & Confirm'],
    detailsLinkLabel: 'View paper & resolution guide',
    contactHeading: '3. Your Contact & Delivery',
    nameLabel: 'Your Full Name *',
    emailRequired: false,
    hideApplicantMode: true,
    hideGovtFee: true,
    summaryEyebrow: 'Photo Print Estimate',
    uploadHeading: '2. Upload Photo to Print (Optional Now)',
    uploadSub: 'Upload a sample now or share your full album as Document on WhatsApp for zero compression.',
    uploadAccept: 'image/*',
    uploadSlots: [
      { id: 'photo-print-1', label: 'Primary Photo to Print', hint: 'JPG / PNG / WebP up to 5 MB' },
    ],
    defaults: {
      paper: 'glossy',
      border: 'Borderless Full-Bleed',
      qty: 1,
      delivery: 'pickup',
    },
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
        bulkHint: 'Printing 10+ photos? Special album & bulk pack rates apply at Milan Tower desk.',
      },
      {
        key: 'delivery',
        type: 'pills',
        label: 'Pickup or Delivery',
        options: [
          { value: 'pickup', label: 'Counter Pickup (Free)', sub: 'Milan Tower, Kursi Road' },
          { value: 'delivery', label: 'Lucknow Local Delivery', sub: '+₹40 delivery' },
        ],
      },
    ],
    calculate(sel) {
      const paperAdd = sel.paper === 'luster' ? 30 : 0;
      const qty = Math.max(1, Number(sel.qty) || 1);
      const printTotal = (unitBase + paperAdd) * qty;
      const deliveryFee = sel.delivery === 'delivery' ? 40 : 0;
      const total = printTotal + deliveryFee;
      const paperLabels = { glossy: 'High-Gloss Photo Paper', matte: 'Satin Matte Paper', luster: 'Pro Metallic Luster' };
      const lines = [
        { label: `${service.name} (${paperLabels[sel.paper]}) × ${qty}`, value: printTotal },
      ];
      if (deliveryFee) lines.push({ label: 'Lucknow Local Delivery', value: deliveryFee });
      return {
        total,
        lines,
        specPairs: [
          ['Size / Service', `${service.name}${service.variant ? ` (${service.variant})` : ''}`],
          ['Paper Finish', paperLabels[sel.paper]],
          ['Border', sel.border],
          ['Quantity', `${qty} print${qty > 1 ? 's' : ''}`],
          ['Fulfillment', sel.delivery === 'delivery' ? 'Lucknow Delivery (+₹40)' : 'Counter Pickup (Milan Tower)'],
        ],
      };
    },
  };
}

export function resolveServiceBlueprint(service, urlParams) {
  if (!service) return null;
  if (service.category === 'Print & Custom Studio') {
    if (service.slug === 'passport-photo') {
      return buildPassportPhotoBlueprint(service);
    }
    if (
      service.subCategory === 'Photo Printing with Frames' ||
      ['photo-frame', 'print-frame-combo', 'certificate-printing-framing'].includes(service.slug)
    ) {
      return buildPhotoFramingBlueprint(service, urlParams);
    }
    if (service.subCategory === 'PVC Cards Printing' || service.slug.includes('pvc')) {
      return buildPvcCardBlueprint(service);
    }
    return buildPhotoPrintBlueprint(service);
  }
  return null;
}
