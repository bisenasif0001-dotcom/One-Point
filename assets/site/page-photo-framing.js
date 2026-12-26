import {
  applyUrl,
  escapeHtml,
  fetchLiveServices,
  iconSvg,
  mountSiteShell,
  serviceDetailUrl,
  showToast,
  whatsappLink,
} from './website-core.js';

// ── 1. Clean Full-Bleed Sample Artworks (Zero hands/borders, Portrait & Landscape) ──
const BOTANICAL_SVG_DATA = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F6F1E7"/>
      <stop offset="100%" stop-color="#EAE0CE"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg)"/>
  <circle cx="300" cy="330" r="165" fill="#DFC38D" fill-opacity="0.38"/>
  <path d="M300 690 C300 520 295 390 300 220" stroke="#4A5D4E" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M300 540 C230 505 185 445 195 385 C255 400 290 460 300 540 Z" fill="#5F7464"/>
  <path d="M300 470 C375 430 415 370 402 310 C342 328 310 390 300 470 Z" fill="#4A5D4E"/>
  <path d="M300 390 C235 350 205 292 220 240 C272 260 295 320 300 390 Z" fill="#6E8472"/>
  <path d="M300 330 C360 292 392 242 380 192 C332 212 308 268 300 330 Z" fill="#5A6F5E"/>
  <circle cx="300" cy="205" r="46" fill="#FAF6EE" stroke="#D4AF37" stroke-width="3"/>
  <circle cx="300" cy="205" r="16" fill="#D4AF37"/>
</svg>
`)}`;

function buildCertificateSvg(landscape = false) {
  if (landscape) {
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#FDFBF5"/>
      <rect x="34" y="34" width="732" height="532" fill="none" stroke="#125696" stroke-width="5"/>
      <rect x="48" y="48" width="704" height="504" fill="none" stroke="#C89624" stroke-width="2"/>
      <text x="400" y="135" text-anchor="middle" font-family="Georgia, serif" font-size="18" letter-spacing="4" fill="#9A7418">CERTIFICATE OF EXCELLENCE</text>
      <line x1="210" y1="158" x2="590" y2="158" stroke="#C89624" stroke-width="1.5"/>
      <text x="400" y="215" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" fill="#475569">PROUDLY CONFERRED UPON</text>
      <text x="400" y="282" text-anchor="middle" font-family="Georgia, serif" font-size="42" font-weight="bold" fill="#0F172A">Aarav Sharma</text>
      <line x1="180" y1="306" x2="620" y2="306" stroke="#CBD5E1" stroke-width="1.5"/>
      <text x="400" y="356" text-anchor="middle" font-family="Inter, sans-serif" font-size="16" fill="#475569">For outstanding academic achievement &amp; distinction · Class of 2026</text>
      <circle cx="400" cy="448" r="38" fill="#C89624"/>
      <text x="400" y="453" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="bold" fill="#FFFFFF">HONORS</text>
      <line x1="130" y1="495" x2="270" y2="495" stroke="#94A3B8" stroke-width="1.5"/>
      <text x="200" y="518" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" fill="#64748B">Director</text>
      <line x1="530" y1="495" x2="670" y2="495" stroke="#94A3B8" stroke-width="1.5"/>
      <text x="600" y="518" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" fill="#64748B">Registrar</text>
    </svg>
    `)}`;
  }
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
    <rect width="600" height="800" fill="#FDFBF5"/>
    <rect x="36" y="36" width="528" height="728" fill="none" stroke="#125696" stroke-width="5"/>
    <rect x="50" y="50" width="500" height="700" fill="none" stroke="#C89624" stroke-width="2"/>
    <circle cx="300" cy="148" r="38" fill="#125696" fill-opacity="0.1" stroke="#C89624" stroke-width="3"/>
    <text x="300" y="157" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="bold" fill="#125696">OP</text>
    <text x="300" y="236" text-anchor="middle" font-family="Georgia, serif" font-size="15" letter-spacing="3.5" fill="#9A7418">CERTIFICATE OF EXCELLENCE</text>
    <line x1="150" y1="258" x2="450" y2="258" stroke="#C89624" stroke-width="1.5"/>
    <text x="300" y="318" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" fill="#475569">PROUDLY PRESENTED TO</text>
    <text x="300" y="382" text-anchor="middle" font-family="Georgia, serif" font-size="35" font-weight="bold" fill="#0F172A">Aarav Sharma</text>
    <line x1="125" y1="408" x2="475" y2="408" stroke="#CBD5E1" stroke-width="1.5"/>
    <text x="300" y="462" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" fill="#475569">For outstanding academic achievement</text>
    <text x="300" y="490" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" fill="#475569">&amp; distinction · Class of 2026</text>
    <circle cx="300" cy="596" r="40" fill="#C89624"/>
    <text x="300" y="601" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="bold" fill="#FFFFFF">HONORS</text>
    <line x1="95" y1="680" x2="220" y2="680" stroke="#94A3B8" stroke-width="1.5"/>
    <text x="158" y="704" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#64748B">Director</text>
    <line x1="380" y1="680" x2="505" y2="680" stroke="#94A3B8" stroke-width="1.5"/>
    <text x="442" y="704" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#64748B">Registrar</text>
  </svg>
  `)}`;
}

const SAMPLE_PHOTOS = {
  none: null,
  wedding: '/assets/print-studio/frames/samples/sample-wedding.webp',
  family: '/assets/print-studio/frames/samples/sample-family.webp',
  botanical: BOTANICAL_SVG_DATA,
  certificate: 'DYNAMIC_CERT',
};

function resolveSampleSrc(key, orientation = 'portrait') {
  if (!key || key === 'none') return null;
  if (key === 'certificate') return buildCertificateSvg(orientation === 'landscape');
  return SAMPLE_PHOTOS[key] || null;
}

// ── 2. All 7 Transparent RGBA Frames with Symmetrical Portrait & Landscape Geometry ──
const FRAMES = [
  {
    id: 'regal-heritage',
    name: 'Regal Heritage',
    subtitle: 'Walnut Brown & Gold Finish',
    type: 'Premium Layered Photo Frame',
    badge: 'Most Popular',
    categories: ['wood-gold', 'layered-mat'],
    swatches: ['#6B442A', '#1E1B18', '#D4AF37'],
    pickBg: 'linear-gradient(135deg, #6B442A 0%, #6B442A 55%, #D4AF37 100%)',
    bestFor: 'Family portraits, wedding memories & heritage certificates',
    desc: 'Fluted antique outer edge paired with rich walnut wood grain, crisp textured ivory gallery mat, and brushed gold inner fillet.',
    cardArt: 'wedding',
    arPortrait: '819 / 1050',
    arLandscape: '1050 / 819',
    windowPortrait: { left: 17.46, top: 14.19, width: 64.96, height: 71.52 },
    windowLandscape: { left: 14.19, top: 17.58, width: 71.52, height: 64.96 },
    views: {
      front: '/assets/print-studio/frames/regal-heritage/front.webp',
      frontLandscape: '/assets/print-studio/frames/regal-heritage/front-landscape.webp',
      corner: '/assets/print-studio/frames/regal-heritage/corner.webp',
      layered: '/assets/print-studio/frames/regal-heritage/layered.webp',
      side: '/assets/print-studio/frames/regal-heritage/side.webp',
    },
  },
  {
    id: 'emberstone',
    name: 'Emberstone',
    subtitle: 'Antique Black, Bronze & Gold Finish',
    type: 'Premium Textured Photo Frame',
    badge: 'Artisan Texture',
    categories: ['black-modern', 'wood-gold'],
    swatches: ['#1F1E1C', '#A6612C', '#E0B84C'],
    pickBg: 'linear-gradient(135deg, #1F1E1C 0%, #A6612C 55%, #E0B84C 100%)',
    bestFor: 'Royal wedding portraits, dramatic wall art & gifting',
    desc: 'Bold stone-carved charcoal moulding highlighted with hand-rubbed antique bronze texture and a luminous gold inner bezel.',
    cardArt: 'family',
    arPortrait: '793 / 1050',
    arLandscape: '1050 / 793',
    windowPortrait: { left: 11.60, top: 9.71, width: 77.18, height: 81.81 },
    windowLandscape: { left: 9.71, top: 11.22, width: 81.81, height: 77.18 },
    views: {
      front: '/assets/print-studio/frames/emberstone/front.webp',
      frontLandscape: '/assets/print-studio/frames/emberstone/front-landscape.webp',
      corner: '/assets/print-studio/frames/emberstone/corner.webp',
      layered: '/assets/print-studio/frames/emberstone/layered.webp',
      side: '/assets/print-studio/frames/emberstone/side.webp',
    },
  },
  {
    id: 'regal-aurelia',
    name: 'Regal Aurelia',
    subtitle: 'Natural Wood & Gold Finish',
    type: 'Premium Layered Photo Frame',
    badge: 'Gallery Favorite',
    categories: ['wood-gold', 'layered-mat'],
    swatches: ['#C4A78B', '#F8FAFC', '#D4AF37'],
    pickBg: 'linear-gradient(135deg, #C4A78B 0%, #C4A78B 58%, #D4AF37 100%)',
    bestFor: 'Bright living rooms, minimalist portraits & fine prints',
    desc: 'Warm natural oak-tone wood moulding framed with dual champagne-gold pinstripes and an airy museum-white stepped mat.',
    cardArt: 'botanical',
    arPortrait: '849 / 1050',
    arLandscape: '1050 / 849',
    windowPortrait: { left: 19.67, top: 15.33, width: 60.42, height: 68.80 },
    windowLandscape: { left: 15.33, top: 19.91, width: 68.80, height: 60.42 },
    views: {
      front: '/assets/print-studio/frames/regal-aurelia/front.webp',
      frontLandscape: '/assets/print-studio/frames/regal-aurelia/front-landscape.webp',
      corner: '/assets/print-studio/frames/regal-aurelia/corner.webp',
      layered: '/assets/print-studio/frames/regal-aurelia/layered.webp',
      side: '/assets/print-studio/frames/regal-aurelia/side.webp',
    },
  },
  {
    id: 'regal-windsor',
    name: 'Regal Windsor',
    subtitle: 'Mahogany Brown & Gold Finish',
    type: 'Premium Layered Photo Frame',
    badge: 'Executive Choice',
    categories: ['wood-gold', 'layered-mat'],
    swatches: ['#5A2618', '#D4AF37', '#F8FAFC'],
    pickBg: 'linear-gradient(135deg, #5A2618 0%, #5A2618 58%, #D4AF37 100%)',
    bestFor: 'Convocation degrees, awards, executive offices & wedding frames',
    desc: 'Deep mahogany wood bordered by twin brushed-gold trim channels and a wide crisp mat that elevates degrees and formal portraits.',
    cardArt: 'certificate',
    arPortrait: '833 / 1050',
    arLandscape: '1050 / 833',
    windowPortrait: { left: 20.17, top: 16.19, width: 59.54, height: 68.10 },
    windowLandscape: { left: 16.19, top: 20.29, width: 68.10, height: 59.54 },
    views: {
      front: '/assets/print-studio/frames/regal-windsor/front.webp',
      frontLandscape: '/assets/print-studio/frames/regal-windsor/front-landscape.webp',
      corner: '/assets/print-studio/frames/regal-windsor/corner.webp',
      layered: '/assets/print-studio/frames/regal-windsor/layered.webp',
      side: '/assets/print-studio/frames/regal-windsor/side.webp',
    },
  },
  {
    id: 'regal-noir',
    name: 'Regal Noir',
    subtitle: 'Matte Black & White Finish',
    type: 'Premium Layered Photo Frame',
    badge: 'Modern Classic',
    categories: ['black-modern', 'layered-mat'],
    swatches: ['#18181B', '#FFFFFF', '#3F3F46'],
    pickBg: 'linear-gradient(135deg, #18181B 0%, #18181B 60%, #FFFFFF 100%)',
    bestFor: 'Monochrome photography, gallery walls & studio offices',
    desc: 'Architectural satin-matte black outer frame paired with a crisp white museum mat and sharp black inner bevel border.',
    cardArt: 'wedding',
    arPortrait: '825 / 1050',
    arLandscape: '1050 / 825',
    windowPortrait: { left: 19.76, top: 15.81, width: 60.24, height: 68.57 },
    windowLandscape: { left: 15.81, top: 20.00, width: 68.57, height: 60.24 },
    views: {
      front: '/assets/print-studio/frames/regal-noir/front.webp',
      frontLandscape: '/assets/print-studio/frames/regal-noir/front-landscape.webp',
      corner: '/assets/print-studio/frames/regal-noir/corner.webp',
      layered: '/assets/print-studio/frames/regal-noir/layered.webp',
      side: '/assets/print-studio/frames/regal-noir/side.webp',
    },
  },
  {
    id: 'regal-onyx',
    name: 'Regal Onyx',
    subtitle: 'Glossy Black & Silver Finish',
    type: 'Premium Photo Frame',
    badge: 'Sleek Chrome',
    categories: ['black-modern'],
    swatches: ['#0B0F17', '#CBD5E1', '#1E293B'],
    pickBg: 'linear-gradient(135deg, #0B0F17 0%, #0B0F17 58%, #E2E8F0 100%)',
    bestFor: 'Contemporary portraits, corporate recognition & full-bleed photos',
    desc: 'High-gloss piano black stepped moulding accented with twin mirror-chrome silver grooves for bold, full-frame visual impact.',
    cardArt: 'family',
    arPortrait: '796 / 1050',
    arLandscape: '1050 / 796',
    windowPortrait: { left: 13.19, top: 10.10, width: 73.37, height: 80.29 },
    windowLandscape: { left: 10.10, top: 13.44, width: 80.29, height: 73.37 },
    views: {
      front: '/assets/print-studio/frames/regal-onyx/front.webp',
      frontLandscape: '/assets/print-studio/frames/regal-onyx/front-landscape.webp',
      corner: '/assets/print-studio/frames/regal-onyx/corner.webp',
      layered: '/assets/print-studio/frames/regal-onyx/layered.webp',
      side: '/assets/print-studio/frames/regal-onyx/side.webp',
    },
  },
  {
    id: 'regal-blue',
    name: 'Regal Blue',
    subtitle: 'White, Navy & Silver Finish',
    type: 'Premium Layered Photo Frame',
    badge: 'Signature Mat',
    categories: ['white-silver', 'layered-mat'],
    swatches: ['#F8FAFC', '#1E4A73', '#CBD5E1'],
    pickBg: 'linear-gradient(135deg, #F8FAFC 0%, #1E4A73 62%, #CBD5E1 100%)',
    bestFor: 'University degrees, awards, modern homes & coastal decor',
    desc: 'Crisp architectural white stepped moulding with sleek black pinstripe, royal navy inner mat border, and brushed silver fillet.',
    cardArt: 'certificate',
    arPortrait: '829 / 1050',
    arLandscape: '1050 / 829',
    windowPortrait: { left: 21.71, top: 17.30, width: 56.54, height: 65.52 },
    windowLandscape: { left: 17.30, top: 21.75, width: 65.52, height: 56.54 },
    views: {
      front: '/assets/print-studio/frames/regal-blue/front.webp',
      frontLandscape: '/assets/print-studio/frames/regal-blue/front-landscape.webp',
      corner: '/assets/print-studio/frames/regal-blue/corner.webp',
      layered: '/assets/print-studio/frames/regal-blue/layered.webp',
      side: '/assets/print-studio/frames/regal-blue/side.webp',
    },
  },
];

// ── 3. All 7 Sizes + Transparent Studio Starting Prices (Anchored to catalog.js) ──
const FRAME_SIZES = [
  {
    id: 'A5',
    label: 'A5',
    shortDim: '5.8×8.3"',
    inches: '5.8 × 8.3 in',
    cm: '14.8 × 21.0 cm',
    mm: '148 × 210 mm',
    wMm: 148,
    hMm: 210,
    tag: 'Desk & Gift',
    prices: { frame: 199, cert: 249, combo: 299 },
    placement: 'Study desk, bedside table, office shelf & compact gifts',
    resHint: '1200 × 1700 px+',
  },
  {
    id: 'A4',
    label: 'A4',
    shortDim: '8.3×11.7"',
    inches: '8.3 × 11.7 in',
    cm: '21.0 × 29.7 cm',
    mm: '210 × 297 mm',
    wMm: 210,
    hMm: 297,
    tag: 'Most Popular',
    prices: { frame: 249, cert: 299, combo: 349 },
    placement: 'Certificates, degrees, tabletop portraits & wall clusters',
    resHint: '1800 × 2500 px+',
  },
  {
    id: 'A3',
    label: 'A3',
    shortDim: '11.7×16.5"',
    inches: '11.7 × 16.5 in',
    cm: '29.7 × 42.0 cm',
    mm: '297 × 420 mm',
    wMm: 297,
    hMm: 420,
    tag: 'Wall Portrait',
    prices: { frame: 399, cert: 449, combo: 499 },
    placement: 'Home living wall, office cabin & convocation degrees',
    resHint: '2400 × 3500 px+',
  },
  {
    id: '12x18',
    label: '12×18"',
    shortDim: '12×18 in',
    inches: '12.0 × 18.0 in',
    cm: '30.5 × 45.7 cm',
    mm: '305 × 457 mm',
    wMm: 305,
    hMm: 457,
    tag: 'Wedding Classic',
    prices: { frame: 499, cert: 549, combo: 599 },
    placement: 'Couple wedding portraits & family wall centerpieces',
    resHint: '2600 × 3800 px+',
  },
  {
    id: '13x19',
    label: '13×19"',
    shortDim: 'Super A3+',
    inches: '13.0 × 19.0 in',
    cm: '33.0 × 48.3 cm',
    mm: '330 × 483 mm',
    wMm: 330,
    hMm: 483,
    tag: 'Super-A3+ Studio',
    prices: { frame: 599, cert: 649, combo: 699 },
    placement: 'Statement studio enlargements, reception & premium gifting',
    resHint: '2800 × 4200 px+',
  },
  {
    id: 'A2',
    label: 'A2',
    shortDim: '16.5×23.4"',
    inches: '16.5 × 23.4 in',
    cm: '42.0 × 59.4 cm',
    mm: '420 × 594 mm',
    wMm: 420,
    hMm: 594,
    tag: 'Large Gallery',
    prices: { frame: 849, cert: 949, combo: 999 },
    placement: 'Above-sofa feature wall, corporate lobby & studio display',
    resHint: '3500 × 5000 px+',
  },
  {
    id: 'A1',
    label: 'A1',
    shortDim: '23.4×33.1"',
    inches: '23.4 × 33.1 in',
    cm: '59.4 × 84.1 cm',
    mm: '594 × 841 mm',
    wMm: 594,
    hMm: 841,
    tag: 'Grand Showcase',
    prices: { frame: 1299, cert: 1449, combo: 1499 },
    placement: 'Grand hall portraits, exhibition art & showroom centerpiece',
    resHint: '4800 × 6800 px+',
  },
];

const SERVICE_MODES = [
  { id: 'combo', label: 'Print + Frame Combo', slug: 'print-frame-combo', note: 'Lab photo print + glass + frame' },
  { id: 'frame', label: 'Frame Only', slug: 'photo-frame', note: 'Ready-to-hang frame with backing' },
  { id: 'cert', label: 'Certificate + Frame', slug: 'certificate-printing-framing', note: 'Archival degree/award print + frame' },
];

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

const state = {
  frameId: FRAMES[0].id,
  sizeId: 'A4',
  view: 'front',
  wall: 'gallery',
  spotlight: false,
  orientation: 'portrait',
  modeId: 'combo',
  qty: 1,
  filter: 'all',
  galleryShowArt: true,
  sampleKey: 'wedding',
  customPhotoUrl: null,
  customPhotoDims: null,
  photoZoom: 100,
  photoPanX: 0,
  photoPanY: 0,
  photoRotate: 0,
  photoFit: 'cover',
  compareIds: [],
  guideOrientation: 'portrait',
  cardViews: Object.fromEntries(FRAMES.map((f) => [f.id, 'front'])),
  cardSizes: Object.fromEntries(FRAMES.map((f) => [f.id, 'A4'])),
  modalFrameId: null,
  modalView: 'front',
};

function getFrame(id = state.frameId) {
  return FRAMES.find((f) => f.id === id) || FRAMES[0];
}

function getSize(id = state.sizeId) {
  return FRAME_SIZES.find((s) => s.id === id) || FRAME_SIZES[1];
}

function getMode(id = state.modeId) {
  return SERVICE_MODES.find((m) => m.id === id) || SERVICE_MODES[0];
}

function getUnitStartingPrice(size, mode) {
  return size.prices?.[mode.id] ?? size.prices?.combo ?? 299;
}

function buildWhatsAppOrderUrl(frame, size, mode = getMode(), orientation = state.orientation, qty = state.qty) {
  const unitEst = getUnitStartingPrice(size, mode);
  const totalEst = unitEst * qty;
  const msg = [
    'Hello One Point Framing Studio,',
    'I would like to order:',
    `• Frame: ${frame.name} (${frame.subtitle})`,
    `• Size: ${size.label} (${size.inches} / ${size.mm})`,
    `• Service: ${mode.label}`,
    `• Orientation: ${orientation === 'landscape' ? 'Landscape' : 'Portrait'}`,
    `• Quantity: ${qty} (Est. starting ${formatInr(totalEst)})`,
    'Please confirm final price & pickup timing.',
  ].join('\n');
  return whatsappLink(msg);
}

function buildApplyOrderUrl(frame, size, mode = getMode()) {
  const base = applyUrl(mode.slug);
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}frame=${encodeURIComponent(frame.name)}&size=${encodeURIComponent(size.label)}`;
}

// ── Render Hero Interactive Collage (Transparent Cutout + Live Gallery Art) ──
function renderHeroShowcase() {
  const frame = getFrame();
  const frameBox = document.getElementById('pf-hero-frame-box');
  const mainImg = document.getElementById('pf-hero-main-img');
  const artWin = document.getElementById('pf-hero-art-win');
  const artImg = document.getElementById('pf-hero-art-img');
  const cornerImg = document.getElementById('pf-hero-corner-img');
  const layeredImg = document.getElementById('pf-hero-layered-img');
  const activeName = document.getElementById('pf-hero-active-name');
  const swatchHost = document.getElementById('pf-hero-swatches');

  if (frameBox) {
    frameBox.style.setProperty('--hero-ar', frame.arPortrait);
  }
  if (mainImg) {
    mainImg.src = frame.views.front;
    mainImg.alt = `${frame.name} — ${frame.subtitle}`;
  }
  if (artWin && artImg) {
    const win = frame.windowPortrait;
    artWin.style.left = `${win.left}%`;
    artWin.style.top = `${win.top}%`;
    artWin.style.width = `${win.width}%`;
    artWin.style.height = `${win.height}%`;
    artImg.src = resolveSampleSrc(frame.cardArt || 'wedding', 'portrait');
  }
  if (cornerImg) {
    cornerImg.src = frame.views.corner;
    cornerImg.alt = `${frame.name} corner detail`;
  }
  if (layeredImg) {
    layeredImg.src = frame.views.layered;
    layeredImg.alt = `${frame.name} 4-layer construction`;
  }
  if (activeName) {
    activeName.textContent = `${frame.name} · ${frame.subtitle}`;
  }
  if (swatchHost) {
    swatchHost.innerHTML = FRAMES.map((f) => `
      <button
        type="button"
        class="pf-hero-swatch-btn ${f.id === frame.id ? 'active' : ''}"
        data-hero-frame="${f.id}"
        title="${escapeHtml(f.name)} — ${escapeHtml(f.subtitle)}"
        aria-label="Preview ${escapeHtml(f.name)}"
      >
        <span class="pf-hero-swatch-dot" style="background:${f.pickBg};"></span>
      </button>
    `).join('');
  }
}

// ── Render Live Interactive Frame Studio (True Portrait & Landscape Masters) ──
function renderStudio() {
  const frame = getFrame();
  const size = getSize();
  const mode = getMode();
  const isLand = state.orientation === 'landscape';
  const unitPrice = getUnitStartingPrice(size, mode);
  const totalPrice = unitPrice * state.qty;

  const stageCanvas = document.getElementById('pf-stage-canvas');
  const stageInner = document.getElementById('pf-frame-stage-inner');
  const stageImg = document.getElementById('pf-stage-img');
  const photoWin = document.getElementById('pf-photo-window');
  const photoWinImg = document.getElementById('pf-photo-window-img');
  const sizeBadge = document.getElementById('pf-stage-size-badge');

  if (stageCanvas) {
    stageCanvas.setAttribute('data-wall', state.wall);
    stageCanvas.classList.toggle('has-spotlight', state.spotlight);
  }
  const spotBtn = document.getElementById('pf-wall-spotlight');
  if (spotBtn) {
    spotBtn.classList.toggle('active', state.spotlight);
    spotBtn.setAttribute('aria-pressed', String(state.spotlight));
  }
  if (sizeBadge) {
    sizeBadge.textContent = `${size.label} · ${size.inches} · ${isLand ? 'Landscape' : 'Portrait'}`;
  }

  if (stageInner && stageImg) {
    const cls = [`pf-frame-stage-inner`, `view-${state.view}`];
    if (state.view === 'front' && isLand) cls.push('is-landscape-master');
    stageInner.className = cls.join(' ');

    if (state.view === 'front') {
      stageInner.style.setProperty('--stage-ar', isLand ? frame.arLandscape : frame.arPortrait);
      stageImg.src = isLand ? frame.views.frontLandscape : frame.views.front;
    } else {
      stageInner.style.removeProperty('--stage-ar');
      stageImg.src = frame.views[state.view];
    }
    stageImg.alt = `${frame.name} (${state.view} view)`;
  }

  // Pixel-exact overlay inside inner bevel (automatically hidden on Corner / 4-Layer / Side)
  const activePhotoSrc = state.customPhotoUrl || resolveSampleSrc(state.sampleKey, state.orientation);
  if (photoWin && photoWinImg) {
    const showOverlay = state.view === 'front' && Boolean(activePhotoSrc);
    const win = isLand ? frame.windowLandscape : frame.windowPortrait;
    photoWin.style.left = `${win.left}%`;
    photoWin.style.top = `${win.top}%`;
    photoWin.style.width = `${win.width}%`;
    photoWin.style.height = `${win.height}%`;
    const isCertDefault = !state.customPhotoUrl && state.sampleKey === 'certificate';
    photoWin.classList.toggle('fit-contain', isCertDefault || state.photoFit === 'contain');
    photoWin.classList.toggle('is-draggable', showOverlay);
    if (showOverlay) {
      if (photoWinImg.getAttribute('src') !== activePhotoSrc) {
        photoWinImg.src = activePhotoSrc;
      }
      photoWin.classList.add('visible');
    } else {
      photoWin.classList.remove('visible');
    }
    applyPhotoTransform();
  }

  // Show/hide photo adjust bar & DPI meter
  const adjustBar = document.getElementById('pf-photo-adjust-bar');
  const dragHint = document.getElementById('pf-stage-drag-hint');
  const snapBtn = document.getElementById('pf-download-preview');
  const showAdjust = state.view === 'front' && Boolean(activePhotoSrc);
  if (adjustBar) adjustBar.hidden = !showAdjust;
  if (dragHint) dragHint.hidden = !showAdjust;
  if (snapBtn) snapBtn.hidden = state.view !== 'front';

  const zoomSlider = document.getElementById('pf-photo-zoom');
  const zoomVal = document.getElementById('pf-photo-zoom-val');
  const fitBtn = document.getElementById('pf-photo-fit-toggle');
  if (zoomSlider) zoomSlider.value = String(state.photoZoom);
  if (zoomVal) zoomVal.textContent = `${state.photoZoom}%`;
  if (fitBtn) {
    fitBtn.textContent = state.photoFit === 'contain' ? 'Fit' : 'Fill';
    fitBtn.classList.toggle('active', state.photoFit === 'contain');
  }
  renderDpiMeter();

  // Sync active pills
  document.querySelectorAll('[data-wall-btn]').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-wall-btn') === state.wall);
  });
  document.querySelectorAll('[data-stage-view]').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-stage-view') === state.view);
  });
  document.querySelectorAll('[data-sample-photo]').forEach((b) => {
    const key = b.getAttribute('data-sample-photo');
    b.classList.toggle('active', !state.customPhotoUrl && key === state.sampleKey);
  });

  // Configurator Header + Price Pill
  const tagEl = document.getElementById('pf-config-tag');
  const nameEl = document.getElementById('pf-config-name');
  const finishEl = document.getElementById('pf-config-finish');
  const unitPriceEl = document.getElementById('pf-config-unit-price');
  if (tagEl) tagEl.textContent = `${frame.badge} · ${frame.type}`;
  if (nameEl) nameEl.textContent = frame.name;
  if (finishEl) finishEl.textContent = `${frame.subtitle} — ${frame.bestFor}`;
  if (unitPriceEl) unitPriceEl.textContent = `From ${formatInr(unitPrice)}`;

  // 7 Frame Picker Grid
  const framePicker = document.getElementById('pf-frame-picker');
  if (framePicker) {
    framePicker.innerHTML = FRAMES.map((f) => `
      <button type="button" class="pf-frame-pick-btn ${f.id === frame.id ? 'active' : ''}" data-pick-frame="${f.id}">
        <span class="pf-pick-swatch" style="background:${f.pickBg};"></span>
        <span>${escapeHtml(f.name)}</span>
      </button>
    `).join('');
  }

  // 7 Size Picker Grid (with clean inch dimensions — zero truncated "Most" label!)
  const sizePicker = document.getElementById('pf-size-picker');
  const sizeReadout = document.getElementById('pf-size-readout');
  if (sizeReadout) sizeReadout.textContent = `${size.label} (${size.inches} · ${size.cm})`;
  if (sizePicker) {
    sizePicker.innerHTML = FRAME_SIZES.map((s) => `
      <button type="button" class="pf-size-btn ${s.id === size.id ? 'active' : ''}" data-pick-size="${s.id}">
        <strong class="mono">${escapeHtml(s.label)}</strong>
        <span>${escapeHtml(s.shortDim)}</span>
      </button>
    `).join('');
  }

  // Service Mode Grid
  const modePicker = document.getElementById('pf-mode-picker');
  if (modePicker) {
    modePicker.innerHTML = SERVICE_MODES.map((m) => `
      <button type="button" class="pf-mode-btn ${m.id === mode.id ? 'active' : ''}" data-pick-mode="${m.id}">
        ${escapeHtml(m.label)}
      </button>
    `).join('');
  }

  // Orientation & Qty
  document.querySelectorAll('[data-pick-orient]').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-pick-orient') === state.orientation);
  });
  const qtyVal = document.getElementById('pf-qty-val');
  if (qtyVal) qtyVal.textContent = String(state.qty);

  // Summary & CTAs
  const sumFrame = document.getElementById('pf-sum-frame');
  const sumSize = document.getElementById('pf-sum-size');
  const sumMode = document.getElementById('pf-sum-mode');
  const sumPrice = document.getElementById('pf-sum-price');
  const waCta = document.getElementById('pf-studio-wa-cta');
  const applyCta = document.getElementById('pf-studio-apply-cta');
  const waHref = buildWhatsAppOrderUrl(frame, size, mode, state.orientation, state.qty);
  const applyHref = buildApplyOrderUrl(frame, size, mode);

  if (sumFrame) sumFrame.textContent = `${frame.name} (${frame.subtitle})`;
  if (sumSize) sumSize.textContent = `${size.label} · ${size.inches} · ${isLand ? 'Landscape' : 'Portrait'}`;
  if (sumMode) sumMode.textContent = `${mode.label} × ${state.qty}`;
  if (sumPrice) sumPrice.textContent = `${formatInr(totalPrice)} (Starting Est.)`;
  const bulkHint = document.getElementById('pf-bulk-hint');
  if (bulkHint) bulkHint.hidden = state.qty < 3;
  if (waCta) waCta.href = waHref;
  if (applyCta) applyCta.href = applyHref;

  // Mobile Sticky Order Bar
  const mobTitle = document.getElementById('pf-mob-bar-title');
  const mobSub = document.getElementById('pf-mob-bar-sub');
  const mobWa = document.getElementById('pf-mob-bar-wa');
  if (mobTitle) mobTitle.textContent = `${frame.name} · ${size.label} · ${formatInr(totalPrice)}`;
  if (mobSub) mobSub.textContent = `${mode.label} · Qty ${state.qty}`;
  if (mobWa) mobWa.href = waHref;

  // Sync Anatomy Exploded Visual with active frame
  const anatomyImg = document.getElementById('pf-anatomy-img');
  const anatomyLabel = document.getElementById('pf-anatomy-frame-label');
  if (anatomyImg) {
    anatomyImg.src = frame.views.layered;
    anatomyImg.alt = `${frame.name} 4-layer museum build`;
  }
  if (anatomyLabel) {
    anatomyLabel.textContent = `${frame.name} · 4-Layer Anatomy`;
  }
  renderAnatomySwitcher();

  // Highlight matching hero size chip
  document.querySelectorAll('[data-hero-size]').forEach((b) => {
    b.classList.toggle('active', b.getAttribute('data-hero-size') === size.id);
  });
}

function applyPhotoTransform() {
  const img = document.getElementById('pf-photo-window-img');
  if (!img) return;
  const scale = state.photoZoom / 100;
  img.style.transform = `translate(${state.photoPanX}px, ${state.photoPanY}px) scale(${scale}) rotate(${state.photoRotate}deg)`;
}

function renderDpiMeter() {
  const bar = document.getElementById('pf-dpi-bar');
  if (!bar) return;
  if (!state.customPhotoUrl || !state.customPhotoDims || state.view !== 'front') {
    bar.hidden = true;
    return;
  }
  const size = getSize();
  const { w, h } = state.customPhotoDims;
  const shortPx = Math.min(w, h);
  const longPx = Math.max(w, h);
  const shortIn = size.wMm / 25.4;
  const longIn = size.hMm / 25.4;
  const effDpi = Math.round(Math.min(shortPx / shortIn, longPx / longIn));

  let tone = 'good';
  let title = `Crisp Studio Print (~${effDpi} DPI)`;
  let note = `Your ${w}×${h}px photo will print razor-sharp at ${size.label}.`;
  if (effDpi < 120) {
    tone = 'warn';
    title = `Low Resolution for ${size.label} (~${effDpi} DPI)`;
    note = `For sharpest print, try A5 or A4, or share the original un-compressed photo on WhatsApp.`;
  } else if (effDpi < 200) {
    tone = 'ok';
    title = `Good Wall Viewing Quality (~${effDpi} DPI)`;
    note = `Looks clean at normal wall distance for ${size.label} (${w}×${h}px).`;
  }

  bar.hidden = false;
  bar.className = `pf-dpi-bar pf-dpi-${tone}`;
  bar.innerHTML = `
    <span class="pf-dpi-dot" aria-hidden="true"></span>
    <span class="pf-dpi-text"><strong>${escapeHtml(title)}</strong> — ${escapeHtml(note)}</span>
  `;
}

function renderAnatomySwitcher() {
  const host = document.getElementById('pf-anatomy-switcher');
  if (!host) return;
  host.innerHTML = FRAMES.map((f) => `
    <button type="button" class="pf-anatomy-pill ${f.id === state.frameId ? 'active' : ''}" data-anatomy-frame="${f.id}">
      <span class="pf-pick-swatch" style="background:${f.pickBg};"></span>
      <span>${escapeHtml(f.name)}</span>
    </button>
  `).join('');
}

function handleUserPhotoFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('Please select a valid image file (JPG, PNG, or WebP).', 'warning');
    return;
  }
  if (state.customPhotoUrl) URL.revokeObjectURL(state.customPhotoUrl);
  const url = URL.createObjectURL(file);
  state.customPhotoUrl = url;
  state.customPhotoDims = null;
  state.photoZoom = 100;
  state.photoPanX = 0;
  state.photoPanY = 0;
  state.photoRotate = 0;
  state.photoFit = 'cover';
  state.view = 'front';

  const probe = new Image();
  probe.onload = () => {
    state.customPhotoDims = { w: probe.naturalWidth, h: probe.naturalHeight };
    // Auto-match orientation to uploaded photo!
    state.orientation = probe.naturalWidth > probe.naturalHeight * 1.15 ? 'landscape' : 'portrait';
    renderStudio();
    showToast('Photo loaded privately on your device!', 'success');
  };
  probe.src = url;
  renderStudio();
}

async function downloadFramedPreview() {
  const frame = getFrame();
  const isLand = state.orientation === 'landscape';
  const frameSrc = isLand ? frame.views.frontLandscape : frame.views.front;
  const photoSrc = state.customPhotoUrl || resolveSampleSrc(state.sampleKey, state.orientation);
  const win = isLand ? frame.windowLandscape : frame.windowPortrait;

  const loadImg = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

  try {
    const frameImg = await loadImg(frameSrc);
    const pad = 48;
    const cw = frameImg.naturalWidth + pad * 2;
    const ch = frameImg.naturalHeight + pad * 2;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');

    const wallMap = {
      gallery: '#F5F7FA',
      warm: '#F2E9D8',
      sage: '#DCE5DD',
      terracotta: '#E8D1C5',
      slate: '#1E293B',
    };
    ctx.fillStyle = wallMap[state.wall] || '#F5F7FA';
    ctx.fillRect(0, 0, cw, ch);

    if (photoSrc) {
      const photoImg = await loadImg(photoSrc);
      const wx = pad + (win.left / 100) * frameImg.naturalWidth;
      const wy = pad + (win.top / 100) * frameImg.naturalHeight;
      const ww = (win.width / 100) * frameImg.naturalWidth;
      const wh = (win.height / 100) * frameImg.naturalHeight;
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, wy, ww, wh);
      ctx.clip();
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(wx, wy, ww, wh);

      const cx = wx + ww / 2;
      const cy = wy + wh / 2;
      const rad = (state.photoRotate * Math.PI) / 180;
      const rotated = Math.abs(state.photoRotate % 180) === 90;
      const iw = rotated ? photoImg.naturalHeight : photoImg.naturalWidth;
      const ih = rotated ? photoImg.naturalWidth : photoImg.naturalHeight;
      const baseScale = state.photoFit === 'contain'
        ? Math.min(ww / iw, wh / ih)
        : Math.max(ww / iw, wh / ih);
      const finalScale = baseScale * (state.photoZoom / 100);
      const panRatio = frameImg.naturalWidth / 340;

      ctx.translate(cx + state.photoPanX * panRatio, cy + state.photoPanY * panRatio);
      ctx.rotate(rad);
      ctx.drawImage(
        photoImg,
        (-photoImg.naturalWidth * finalScale) / 2,
        (-photoImg.naturalHeight * finalScale) / 2,
        photoImg.naturalWidth * finalScale,
        photoImg.naturalHeight * finalScale
      );
      ctx.restore();
    }

    ctx.drawImage(frameImg, pad, pad);

    const a = document.createElement('a');
    a.download = `onepoint-${frame.id}-${state.sizeId.toLowerCase()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    showToast('Framed preview saved!', 'success');
  } catch {
    showToast('Could not export preview image.', 'warning');
  }
}

function renderCompareTray() {
  const tray = document.getElementById('pf-compare-tray');
  const itemsHost = document.getElementById('pf-compare-tray-items');
  const openBtn = document.getElementById('pf-compare-open');
  if (!tray || !itemsHost) return;

  if (!state.compareIds.length) {
    tray.hidden = true;
    return;
  }

  tray.hidden = false;
  itemsHost.innerHTML = state.compareIds.map((id) => {
    const f = getFrame(id);
    return `
      <span class="pf-compare-chip">
        <span class="pf-pick-swatch" style="background:${f.pickBg};"></span>
        <span>${escapeHtml(f.name)}</span>
        <button type="button" data-toggle-compare="${f.id}" aria-label="Remove ${escapeHtml(f.name)}">×</button>
      </span>
    `;
  }).join('') + (state.compareIds.length < 3 ? `<span class="pf-compare-slot">${3 - state.compareIds.length} slot${3 - state.compareIds.length > 1 ? 's' : ''} left</span>` : '');

  if (openBtn) {
    openBtn.textContent = `Compare (${state.compareIds.length})`;
    openBtn.disabled = state.compareIds.length < 2;
  }
}

function openCompareModal() {
  const modal = document.getElementById('pf-compare-modal');
  const grid = document.getElementById('pf-compare-grid');
  const sub = document.getElementById('pf-compare-sub');
  if (!modal || !grid || state.compareIds.length < 2) return;

  const size = getSize();
  const mode = getMode();
  const isLand = state.orientation === 'landscape';
  const unitPrice = getUnitStartingPrice(size, mode);
  const photoSrc = state.customPhotoUrl || resolveSampleSrc(state.sampleKey === 'none' ? 'wedding' : state.sampleKey, state.orientation);

  if (sub) {
    sub.textContent = `${size.label} (${size.inches}) · ${mode.label} · ${isLand ? 'Landscape' : 'Portrait'} · Est. ${formatInr(unitPrice)}`;
  }

  grid.innerHTML = state.compareIds.map((id) => {
    const f = getFrame(id);
    const win = isLand ? f.windowLandscape : f.windowPortrait;
    const ar = isLand ? f.arLandscape : f.arPortrait;
    const fSrc = isLand ? f.views.frontLandscape : f.views.front;
    const waHref = buildWhatsAppOrderUrl(f, size, mode, state.orientation, state.qty);
    return `
      <div class="pf-compare-col">
        <div class="pf-compare-stage">
          <div class="pf-compare-frame-box" style="--cmp-ar:${ar};">
            <img src="${fSrc}" alt="${escapeHtml(f.name)}" class="pf-card-img">
            ${photoSrc ? `
              <div class="pf-card-art-win" style="left:${win.left}%;top:${win.top}%;width:${win.width}%;height:${win.height}%;">
                <img src="${photoSrc}" alt="">
              </div>
            ` : ''}
          </div>
        </div>
        <div class="pf-compare-info">
          <span class="pf-compare-badge">${escapeHtml(f.badge)}</span>
          <h4>${escapeHtml(f.name)}</h4>
          <p class="pf-compare-finish">${escapeHtml(f.subtitle)}</p>
          <p class="pf-compare-best"><strong>Best for:</strong> ${escapeHtml(f.bestFor)}</p>
          <div class="pf-compare-actions">
            <button type="button" class="pf-btn-primary pf-compare-pick" data-compare-pick="${f.id}">Select in Studio</button>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="pf-btn-wa pf-compare-wa">Order</a>
          </div>
        </div>
      </div>
    `;
  }).join('');

  modal.classList.add('open');
}

function closeCompareModal() {
  document.getElementById('pf-compare-modal')?.classList.remove('open');
}

// ── Render 7 Signature Frames Gallery + 8th Bespoke Span-2 Card ─────────────
function renderGallery() {
  const host = document.getElementById('pf-gallery-grid');
  const countEl = document.getElementById('pf-gallery-count');
  if (!host) return;

  document.querySelectorAll('[data-gallery-art]').forEach((b) => {
    const val = b.getAttribute('data-gallery-art') === 'art';
    b.classList.toggle('active', val === state.galleryShowArt);
  });

  const filtered = state.filter === 'all'
    ? FRAMES
    : FRAMES.filter((f) => f.categories.includes(state.filter));

  if (countEl) {
    countEl.textContent = `${filtered.length} of ${FRAMES.length} mouldings`;
  }

  const cardsHtml = filtered.map((f) => {
    const view = state.cardViews[f.id] || 'front';
    const selSizeId = state.cardSizes[f.id] || 'A4';
    const selSize = getSize(selSizeId);
    const frameOnlyStart = getUnitStartingPrice(selSize, SERVICE_MODES[1]);
    const comboStart = getUnitStartingPrice(selSize, SERVICE_MODES[0]);
    const waHref = buildWhatsAppOrderUrl(f, selSize, SERVICE_MODES[0], 'portrait', 1);
    const showCardArt = state.galleryShowArt && view === 'front';
    const artSrc = showCardArt ? resolveSampleSrc(f.cardArt, 'portrait') : null;
    const win = f.windowPortrait;

    return `
      <article class="pf-frame-card" data-frame-card="${f.id}">
        <div class="pf-card-stage" data-open-zoom="${f.id}" title="Click to inspect high-resolution views">
          <span class="pf-card-badge">${escapeHtml(f.badge)}</span>
          <span class="pf-card-swatches" aria-label="Finish color palette">
            ${f.swatches.map((hex) => `<span class="pf-card-swatch-dot" style="background:${hex};"></span>`).join('')}
          </span>

          <div class="pf-card-frame-box" style="${view === 'front' ? `--card-ar:${f.arPortrait};` : 'width:100%;aspect-ratio:auto;'}">
            <img
              src="${f.views[view]}"
              alt="${escapeHtml(f.name)} — ${escapeHtml(f.subtitle)} (${view} view)"
              class="pf-card-img"
              loading="lazy"
              decoding="async"
            >
            ${showCardArt && artSrc ? `
              <div
                class="pf-card-art-win"
                style="left:${win.left}%;top:${win.top}%;width:${win.width}%;height:${win.height}%;"
              >
                <img src="${artSrc}" alt="" loading="lazy" decoding="async" style="${f.cardArt === 'certificate' ? 'object-fit:fill;' : ''}">
              </div>
            ` : ''}
          </div>

          <div class="pf-card-views" role="tablist" aria-label="Switch ${escapeHtml(f.name)} angle">
            ${[
              ['front', 'Front'],
              ['corner', 'Corner'],
              ['layered', '4-Layer'],
              ['side', 'Side'],
            ].map(([vKey, vLabel]) => `
              <button
                type="button"
                class="pf-card-view-btn ${view === vKey ? 'active' : ''}"
                data-card-view="${f.id}:${vKey}"
              >${vLabel}</button>
            `).join('')}
          </div>
        </div>

        <div class="pf-card-body">
          <div class="pf-card-head">
            <div>
              <h3 class="pf-card-title">${escapeHtml(f.name)}</h3>
              <div class="pf-card-finish">${escapeHtml(f.subtitle)}</div>
            </div>
            <div class="pf-card-price-box">
              <strong class="pf-card-price-val mono">From ${formatInr(frameOnlyStart)}</strong>
              <span class="pf-card-price-sub">Combo ${formatInr(comboStart)}</span>
            </div>
          </div>

          <p class="pf-card-desc">${escapeHtml(f.desc)}</p>

          <div>
            <div class="pf-card-size-label">
              <span>Select Size (${escapeHtml(selSize.label)})</span>
              <span class="mono">${escapeHtml(selSize.inches)}</span>
            </div>
            <div class="pf-card-sizes" style="margin-top:6px;">
              ${FRAME_SIZES.map((s) => `
                <button
                  type="button"
                  class="pf-card-size-pill mono ${s.id === selSizeId ? 'active' : ''}"
                  data-card-size="${f.id}:${s.id}"
                >${escapeHtml(s.label)}</button>
              `).join('')}
            </div>
          </div>

          <div class="pf-card-actions">
            <button type="button" class="pf-card-btn pf-card-btn-try" data-try-frame="${f.id}">
              ${iconSvg('sparkles', 14)}
              <span>Try Photo</span>
            </button>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="pf-card-btn pf-card-btn-wa">
              ${iconSvg('whatsapp', 14)}
              <span>Order ${escapeHtml(selSize.label)}</span>
            </a>
            <button
              type="button"
              class="pf-card-btn pf-card-btn-cmp ${state.compareIds.includes(f.id) ? 'active' : ''}"
              data-toggle-compare="${f.id}"
              title="Compare side-by-side (up to 3 frames)"
              aria-pressed="${state.compareIds.includes(f.id)}"
            >
              ${state.compareIds.includes(f.id) ? '✓ Added' : '+ Compare'}
            </button>
          </div>
        </div>
      </article>
    `;
  });

  // Balance Row 3 on 3-col desktop & 2-col tablet when viewing All 7 Frames
  if (state.filter === 'all') {
    const bespokeWa = whatsappLink(
      'Hello One Point Framing Studio, I want a multi-frame gallery wall set / custom frame dimension quote.'
    );
    cardsHtml.push(`
      <article class="pf-bespoke-card">
        <div>
          <span class="pf-bespoke-eyebrow">BESPOKE ATELIER · GALLERY WALLS &amp; BULK SETS</span>
          <h3 class="pf-bespoke-title">Designing a Multi-Frame Living Room Wall or Bulk Institutional Order?</h3>
          <p class="pf-bespoke-desc">
            Mix and match sizes from A5 to A1, request non-standard custom dimensions, or order bulk school/corporate award frames with special studio pricing at Milan Tower, Lucknow.
          </p>
          <div class="pf-bespoke-chips">
            <span class="pf-bespoke-chip">3 / 5 / 7-Frame Wall Sets</span>
            <span class="pf-bespoke-chip">Custom Millimeter Cut</span>
            <span class="pf-bespoke-chip">Bulk Certificate Rates</span>
            <span class="pf-bespoke-chip">Same-Day Pickup Ready</span>
          </div>
          <div class="pf-bespoke-ctas">
            <a href="${bespokeWa}" target="_blank" rel="noopener noreferrer" class="pf-btn-wa">
              ${iconSvg('whatsapp', 15)}
              <span>Get Custom Set Quote</span>
            </a>
            <a href="#pf-size-guide" class="pf-btn-secondary" style="background:rgba(255,255,255,0.10);border-color:rgba(255,255,255,0.22);color:#FFFFFF;">
              <span>Compare Sizes</span>
            </a>
          </div>
        </div>
        <div class="pf-bespoke-wall-preview" aria-hidden="true">
          <div class="pf-bespoke-mini-frame">
            <img src="/assets/print-studio/frames/regal-windsor/front.webp" alt="" loading="lazy">
          </div>
          <div class="pf-bespoke-mini-frame">
            <img src="/assets/print-studio/frames/emberstone/front.webp" alt="" loading="lazy">
          </div>
          <div class="pf-bespoke-mini-frame">
            <img src="/assets/print-studio/frames/regal-aurelia/front.webp" alt="" loading="lazy">
          </div>
          <div class="pf-bespoke-mini-frame">
            <img src="/assets/print-studio/frames/regal-blue/front.webp" alt="" loading="lazy">
          </div>
        </div>
      </article>
    `);
  }

  host.innerHTML = cardsHtml.join('');
}

// ── Render Interactive Proportional Wall Scale Size Guide (A5 → A1) ─────────
function renderSizeGuide() {
  const stage = document.getElementById('pf-scale-stage');
  const detail = document.getElementById('pf-size-detail');
  const active = getSize();

  if (stage) {
    const isLand = state.guideOrientation === 'landscape';
    // True monotonic millimeter scaling calibrated so all 7 sizes fit cleanly on desktop
    const pxPerMm = isLand ? (142 / 841) : (178 / 841);
    document.querySelectorAll('[data-guide-orient]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-guide-orient') === state.guideOrientation);
    });
    stage.innerHTML = FRAME_SIZES.map((s) => {
      const rawW = isLand ? s.hMm : s.wMm;
      const rawH = isLand ? s.wMm : s.hMm;
      const w = Math.max(46, Math.round(rawW * pxPerMm) + 8);
      const h = Math.max(38, Math.round(rawH * pxPerMm) + 8);
      return `
        <button
          type="button"
          class="pf-scale-rect ${s.id === active.id ? 'active' : ''}"
          style="width:${w}px;height:${h}px;"
          data-guide-size="${s.id}"
          aria-label="Inspect ${escapeHtml(s.label)} (${escapeHtml(s.inches)})"
        >
          <strong class="mono">${escapeHtml(s.label)}</strong>
          <span>${escapeHtml(s.shortDim)}</span>
        </button>
      `;
    }).join('');
  }

  if (detail) {
    detail.innerHTML = `
      <div class="pf-size-detail-head">
        <h3 class="pf-size-detail-title mono">${escapeHtml(active.label)} Frame Size</h3>
        <span class="pf-size-detail-tag">${escapeHtml(active.tag)}</span>
      </div>
      <p style="margin:0;font-size:13.5px;line-height:1.58;color:var(--pf-body);">
        Crafted across all <strong>7 luxury mouldings</strong> in Portrait or Landscape orientation — starting from <strong class="mono">${formatInr(active.prices.frame)}</strong> (Frame Only) and <strong class="mono">${formatInr(active.prices.combo)}</strong> (Print + Frame Combo).
      </p>
      <div class="pf-size-spec-list">
        <div class="pf-size-spec-item">
          <span>Dimensions (Inches)</span>
          <strong class="mono">${escapeHtml(active.inches)}</strong>
        </div>
        <div class="pf-size-spec-item">
          <span>Dimensions (Centimeters)</span>
          <strong class="mono">${escapeHtml(active.cm)}</strong>
        </div>
        <div class="pf-size-spec-item">
          <span>Exact Millimeters</span>
          <strong class="mono">${escapeHtml(active.mm)}</strong>
        </div>
        <div class="pf-size-spec-item">
          <span>Recommended Resolution</span>
          <strong class="mono">${escapeHtml(active.resHint)}</strong>
        </div>
      </div>
      <div class="pf-size-spec-item">
        <span>Ideal Room &amp; Wall Placement</span>
        <strong>${escapeHtml(active.placement)}</strong>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;">
        <button type="button" class="pf-btn-primary" id="pf-guide-apply-studio" style="flex:1;">
          Try ${escapeHtml(active.label)} in Live Studio ${iconSvg('arrowRight', 14)}
        </button>
      </div>
    `;
  }
}

// ── Render Luxury Framing Service Packages (Anchored to Live Catalog) ───────
async function renderLiveFramingPackages() {
  const host = document.getElementById('pf-packages-grid');
  if (!host) return;

  const packageMeta = {
    'photo-frame': {
      badge: 'Frame Only',
      defaultPrice: 199,
      featured: false,
      bullets: [
        'Choice of all 7 wood, black, bronze & white mouldings',
        'Crystal protective glazing + warp-free MDF backing',
        'Pre-fitted portrait & landscape hanging hardware',
      ],
    },
    'print-frame-combo': {
      badge: 'Most Popular · Best Value',
      defaultPrice: 299,
      featured: true,
      bullets: [
        'Color-calibrated lab glossy or satin-matte photo print',
        'Professionally mounted & sealed inside your chosen frame',
        'Gift-ready finish in A5, A4, A3, 12×18", 13×19", A2 & A1',
      ],
    },
    'certificate-printing-framing': {
      badge: 'Degrees & Corporate Awards',
      defaultPrice: 249,
      featured: false,
      bullets: [
        'High-DPI archival printing for degrees, awards & licences',
        'Stepped mat & gold/silver fillet framing options',
        'Bulk institutional & convocation framing rates available',
      ],
    },
  };

  let items = [
    {
      slug: 'photo-frame',
      name: 'Photo Frame Only',
      variant: 'A5, A4, A3, 12×18", 13×19", A2 & A1',
      price: 199,
      duration: 'Same day – 1 day',
      description: 'Bring your own photograph or artwork and get it professionally mounted inside any of our 7 signature mouldings.',
    },
    {
      slug: 'print-frame-combo',
      name: 'Print & Frame Combo',
      variant: 'Lab Photo Print + Mounted Luxury Frame',
      price: 299,
      duration: 'Same day – 1 day',
      description: 'Send your digital photo — we print it on heavyweight studio paper and deliver it framed and ready to hang.',
    },
    {
      slug: 'certificate-printing-framing',
      name: 'Certificate Printing & Framing',
      variant: 'A4, A3 & Custom Award Sizes',
      price: 249,
      duration: 'Same day – 1 day',
      description: 'Sharp archival printing paired with protective glazing for university degrees, awards, and business registrations.',
    },
  ];

  try {
    const live = await fetchLiveServices();
    const matched = live.filter((s) => s.subCategory === 'Photo Printing with Frames');
    if (matched.length) {
      const order = ['photo-frame', 'print-frame-combo', 'certificate-printing-framing'];
      matched.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
      items = matched.map((s) => ({
        slug: s.slug,
        name: s.name,
        variant: 'A5, A4, A3, 12×18", 13×19", A2 & A1',
        price: s.price || packageMeta[s.slug]?.defaultPrice || 249,
        duration: s.duration || 'Same day – 1 day',
        description: s.description || 'In-house studio framing prepared at Milan Tower, Kursi Road, Lucknow.',
      }));
    }
  } catch {
    // Clean fallback preserved
  }

  host.innerHTML = items.map((item) => {
    const meta = packageMeta[item.slug] || packageMeta['photo-frame'];
    return `
      <article class="pf-pkg-card ${meta.featured ? 'is-featured' : ''}">
        <div class="pf-pkg-top">
          <span class="pf-pkg-badge">${escapeHtml(meta.badge)}</span>
          <span class="pf-pkg-price mono"><small>From </small>${formatInr(item.price)}</span>
        </div>
        <h3>${escapeHtml(item.name)}</h3>
        <div class="mono" style="font-size:12px;color:var(--pf-blue);font-weight:700;">
          ${escapeHtml(item.variant)} · ${escapeHtml(item.duration)}
        </div>
        <p>${escapeHtml(item.description)}</p>
        <ul class="pf-pkg-list">
          ${meta.bullets.map((b) => `<li>${iconSvg('checkCircle', 14)} <span>${escapeHtml(b)}</span></li>`).join('')}
        </ul>
        <div class="pf-pkg-actions">
          <button
            type="button"
            class="pf-btn-secondary"
            data-pkg-try="${item.slug === 'photo-frame' ? 'frame' : item.slug === 'certificate-printing-framing' ? 'cert' : 'combo'}"
            style="min-height:39px;padding:7px 12px;font-size:12.5px;"
          >Try in Studio</button>
          <a href="${serviceDetailUrl(item.slug)}" class="pf-btn-secondary" style="min-height:39px;padding:7px 12px;font-size:12.5px;">Details</a>
          <a href="${applyUrl(item.slug)}" class="pf-btn-primary" style="min-height:39px;padding:7px 14px;font-size:13px;flex:1;">
            Book Online ${iconSvg('arrowRight', 13)}
          </a>
        </div>
      </article>
    `;
  }).join('');
}

// ── Lightbox High-Res Inspector Modal ───────────────────────────────────────
function openZoomModal(frameId, initialView = 'front') {
  state.modalFrameId = frameId;
  state.modalView = initialView;
  renderZoomModal();
  const modal = document.getElementById('pf-zoom-modal');
  if (modal) modal.classList.add('open');
}

function closeZoomModal() {
  const modal = document.getElementById('pf-zoom-modal');
  if (modal) modal.classList.remove('open');
}

function renderZoomModal() {
  if (!state.modalFrameId) return;
  const frame = getFrame(state.modalFrameId);
  const titleEl = document.getElementById('pf-modal-title');
  const imgEl = document.getElementById('pf-modal-img');
  const thumbsEl = document.getElementById('pf-modal-thumbs');

  if (titleEl) titleEl.textContent = `${frame.name} — ${frame.subtitle}`;
  if (imgEl) {
    imgEl.src = frame.views[state.modalView];
    imgEl.alt = `${frame.name} ${state.modalView} view`;
  }
  if (thumbsEl) {
    thumbsEl.innerHTML = [
      ['front', 'Front View'],
      ['corner', 'Corner Macro'],
      ['layered', '4-Layer Build'],
      ['side', 'Side Profile'],
    ].map(([vKey, vLabel]) => `
      <button
        type="button"
        class="pf-angle-btn ${state.modalView === vKey ? 'active' : ''}"
        data-modal-view="${vKey}"
      >${vLabel}</button>
    `).join('');
  }
}

// ── Wire All Interactive Events ─────────────────────────────────────────────
function bindEvents() {
  document.addEventListener('click', (e) => {
    const heroBtn = e.target.closest('[data-hero-frame]');
    if (heroBtn) {
      state.frameId = heroBtn.getAttribute('data-hero-frame');
      renderHeroShowcase();
      renderStudio();
      return;
    }

    const heroZoom = e.target.closest('[data-hero-zoom]');
    if (heroZoom) {
      openZoomModal(state.frameId, heroZoom.getAttribute('data-hero-zoom') || 'front');
      return;
    }

    const artToggleBtn = e.target.closest('[data-gallery-art]');
    if (artToggleBtn) {
      state.galleryShowArt = artToggleBtn.getAttribute('data-gallery-art') === 'art';
      renderGallery();
      return;
    }

    const filterBtn = e.target.closest('[data-frame-filter]');
    if (filterBtn) {
      state.filter = filterBtn.getAttribute('data-frame-filter');
      document.querySelectorAll('[data-frame-filter]').forEach((b) => {
        b.classList.toggle('active', b === filterBtn);
      });
      renderGallery();
      return;
    }

    const wallBtn = e.target.closest('[data-wall-btn]');
    if (wallBtn) {
      state.wall = wallBtn.getAttribute('data-wall-btn');
      renderStudio();
      return;
    }

    const angleBtn = e.target.closest('[data-stage-view]');
    if (angleBtn) {
      state.view = angleBtn.getAttribute('data-stage-view');
      renderStudio();
      return;
    }

    const sampleBtn = e.target.closest('[data-sample-photo]');
    if (sampleBtn) {
      state.customPhotoUrl = null;
      state.customPhotoDims = null;
      state.photoZoom = 100;
      state.photoPanX = 0;
      state.photoPanY = 0;
      state.photoRotate = 0;
      state.photoFit = 'cover';
      state.sampleKey = sampleBtn.getAttribute('data-sample-photo');
      state.view = 'front';
      renderStudio();
      return;
    }

    const pickFrame = e.target.closest('[data-pick-frame]');
    if (pickFrame) {
      state.frameId = pickFrame.getAttribute('data-pick-frame');
      renderHeroShowcase();
      renderStudio();
      return;
    }

    const pickSize = e.target.closest('[data-pick-size]');
    if (pickSize) {
      state.sizeId = pickSize.getAttribute('data-pick-size');
      renderStudio();
      renderSizeGuide();
      return;
    }

    const pickMode = e.target.closest('[data-pick-mode]');
    if (pickMode) {
      state.modeId = pickMode.getAttribute('data-pick-mode');
      renderStudio();
      return;
    }

    const pickOrient = e.target.closest('[data-pick-orient]');
    if (pickOrient) {
      state.orientation = pickOrient.getAttribute('data-pick-orient');
      state.view = 'front';
      renderStudio();
      return;
    }

    if (e.target.closest('#pf-qty-dec')) {
      state.qty = Math.max(1, state.qty - 1);
      renderStudio();
      return;
    }
    if (e.target.closest('#pf-qty-inc')) {
      state.qty = Math.min(50, state.qty + 1);
      renderStudio();
      return;
    }

    const cardViewBtn = e.target.closest('[data-card-view]');
    if (cardViewBtn) {
      e.stopPropagation();
      const [fId, vKey] = cardViewBtn.getAttribute('data-card-view').split(':');
      state.cardViews[fId] = vKey;
      renderGallery();
      return;
    }

    const cardSizeBtn = e.target.closest('[data-card-size]');
    if (cardSizeBtn) {
      const [fId, sId] = cardSizeBtn.getAttribute('data-card-size').split(':');
      state.cardSizes[fId] = sId;
      renderGallery();
      return;
    }

    const tryBtn = e.target.closest('[data-try-frame]');
    if (tryBtn) {
      const fId = tryBtn.getAttribute('data-try-frame');
      const targetFrame = getFrame(fId);
      state.frameId = fId;
      state.sizeId = state.cardSizes[fId] || state.sizeId;
      state.view = 'front';
      if (state.sampleKey === 'none' && !state.customPhotoUrl) {
        state.sampleKey = targetFrame.cardArt || 'wedding';
      }
      renderHeroShowcase();
      renderStudio();
      renderSizeGuide();
      document.getElementById('pf-live-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const zoomTrigger = e.target.closest('[data-open-zoom]');
    if (zoomTrigger) {
      const fId = zoomTrigger.getAttribute('data-open-zoom');
      openZoomModal(fId, state.cardViews[fId] || 'front');
      return;
    }

    const guideSizeBtn = e.target.closest('[data-guide-size]');
    if (guideSizeBtn) {
      state.sizeId = guideSizeBtn.getAttribute('data-guide-size');
      renderStudio();
      renderSizeGuide();
      return;
    }

    if (e.target.closest('#pf-guide-apply-studio')) {
      document.getElementById('pf-live-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const heroSizeBtn = e.target.closest('[data-hero-size]');
    if (heroSizeBtn) {
      state.sizeId = heroSizeBtn.getAttribute('data-hero-size');
      renderStudio();
      renderSizeGuide();
      document.getElementById('pf-live-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (e.target.closest('#pf-hero-try-active')) {
      state.view = 'front';
      renderStudio();
      document.getElementById('pf-live-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (e.target.closest('#pf-wall-spotlight')) {
      state.spotlight = !state.spotlight;
      renderStudio();
      return;
    }

    if (e.target.closest('#pf-photo-fit-toggle')) {
      state.photoFit = state.photoFit === 'cover' ? 'contain' : 'cover';
      renderStudio();
      return;
    }

    if (e.target.closest('#pf-photo-rotate')) {
      state.photoRotate = (state.photoRotate + 90) % 360;
      applyPhotoTransform();
      return;
    }

    if (e.target.closest('#pf-photo-reset')) {
      state.photoZoom = 100;
      state.photoPanX = 0;
      state.photoPanY = 0;
      state.photoRotate = 0;
      state.photoFit = 'cover';
      renderStudio();
      return;
    }

    if (e.target.closest('#pf-download-preview')) {
      downloadFramedPreview();
      return;
    }

    if (e.target.closest('#pf-copy-summary')) {
      const f = getFrame();
      const s = getSize();
      const m = getMode();
      const est = getUnitStartingPrice(s, m) * state.qty;
      const summary = `${f.name} (${f.subtitle}) | Size: ${s.label} (${s.inches}) | ${m.label} × ${state.qty} | ${state.orientation === 'landscape' ? 'Landscape' : 'Portrait'} | Est. ${formatInr(est)}`;
      navigator.clipboard?.writeText(summary)
        .then(() => showToast('Frame specs copied to clipboard!', 'success'))
        .catch(() => showToast(summary, 'brand'));
      return;
    }

    const toggleCmp = e.target.closest('[data-toggle-compare]');
    if (toggleCmp) {
      e.stopPropagation();
      const fId = toggleCmp.getAttribute('data-toggle-compare');
      if (state.compareIds.includes(fId)) {
        state.compareIds = state.compareIds.filter((x) => x !== fId);
      } else if (state.compareIds.length >= 3) {
        showToast('You can compare up to 3 frames at a time.', 'warning');
        return;
      } else {
        state.compareIds = [...state.compareIds, fId];
      }
      renderGallery();
      renderCompareTray();
      return;
    }

    if (e.target.closest('#pf-compare-clear')) {
      state.compareIds = [];
      renderGallery();
      renderCompareTray();
      return;
    }

    if (e.target.closest('#pf-compare-open')) {
      openCompareModal();
      return;
    }

    const cmpPick = e.target.closest('[data-compare-pick]');
    if (cmpPick) {
      state.frameId = cmpPick.getAttribute('data-compare-pick');
      state.view = 'front';
      closeCompareModal();
      renderHeroShowcase();
      renderStudio();
      document.getElementById('pf-live-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (e.target.closest('#pf-compare-close') || e.target.id === 'pf-compare-modal') {
      closeCompareModal();
      return;
    }

    const guideOrient = e.target.closest('[data-guide-orient]');
    if (guideOrient) {
      state.guideOrientation = guideOrient.getAttribute('data-guide-orient');
      renderSizeGuide();
      return;
    }

    const anatomyFrame = e.target.closest('[data-anatomy-frame]');
    if (anatomyFrame) {
      state.frameId = anatomyFrame.getAttribute('data-anatomy-frame');
      renderHeroShowcase();
      renderStudio();
      return;
    }

    const anatomyLayer = e.target.closest('[data-anatomy-layer]');
    if (anatomyLayer) {
      document.querySelectorAll('[data-anatomy-layer]').forEach((el) => {
        el.classList.toggle('active', el === anatomyLayer);
      });
      return;
    }

    const pkgTry = e.target.closest('[data-pkg-try]');
    if (pkgTry) {
      state.modeId = pkgTry.getAttribute('data-pkg-try');
      if (state.modeId === 'cert' && !state.customPhotoUrl) {
        state.sampleKey = 'certificate';
      }
      renderStudio();
      document.getElementById('pf-live-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const modalViewBtn = e.target.closest('[data-modal-view]');
    if (modalViewBtn) {
      state.modalView = modalViewBtn.getAttribute('data-modal-view');
      renderZoomModal();
      return;
    }
    if (e.target.closest('#pf-modal-close') || e.target.id === 'pf-zoom-modal') {
      closeZoomModal();
    }
  });

  const fileInput = document.getElementById('pf-photo-upload');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) handleUserPhotoFile(file);
    });
  }

  // Zoom slider
  document.getElementById('pf-photo-zoom')?.addEventListener('input', (e) => {
    state.photoZoom = Number(e.target.value) || 100;
    const valEl = document.getElementById('pf-photo-zoom-val');
    if (valEl) valEl.textContent = `${state.photoZoom}%`;
    applyPhotoTransform();
  });

  // Drag-to-pan photo inside frame
  const photoWin = document.getElementById('pf-photo-window');
  if (photoWin) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let basePanX = 0;
    let basePanY = 0;
    photoWin.addEventListener('pointerdown', (e) => {
      if (state.view !== 'front' || !photoWin.classList.contains('visible')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      basePanX = state.photoPanX;
      basePanY = state.photoPanY;
      photoWin.setPointerCapture?.(e.pointerId);
      photoWin.classList.add('is-dragging');
    });
    photoWin.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      state.photoPanX = Math.max(-140, Math.min(140, basePanX + (e.clientX - startX)));
      state.photoPanY = Math.max(-140, Math.min(140, basePanY + (e.clientY - startY)));
      applyPhotoTransform();
    });
    const endDrag = () => {
      dragging = false;
      photoWin.classList.remove('is-dragging');
    };
    photoWin.addEventListener('pointerup', endDrag);
    photoWin.addEventListener('pointercancel', endDrag);
  }

  // Drag & drop photo directly onto Studio canvas
  const stageCanvas = document.getElementById('pf-stage-canvas');
  if (stageCanvas) {
    let dragDepth = 0;
    stageCanvas.addEventListener('dragenter', (e) => {
      e.preventDefault();
      dragDepth += 1;
      stageCanvas.classList.add('is-drop-active');
    });
    stageCanvas.addEventListener('dragover', (e) => {
      e.preventDefault();
    });
    stageCanvas.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) stageCanvas.classList.remove('is-drop-active');
    });
    stageCanvas.addEventListener('drop', (e) => {
      e.preventDefault();
      dragDepth = 0;
      stageCanvas.classList.remove('is-drop-active');
      const file = e.dataTransfer?.files?.[0];
      if (file) handleUserPhotoFile(file);
    });
  }

  // Paste image from clipboard (Ctrl+V) anywhere on page
  document.addEventListener('paste', (e) => {
    const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
    if (!item) return;
    const file = item.getAsFile();
    if (file) {
      handleUserPhotoFile(file);
      document.getElementById('pf-live-studio')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  // Keyboard shortcuts (Esc to close modals, Left/Right arrows in zoom inspector)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeZoomModal();
      closeCompareModal();
      return;
    }
    const zoomOpen = document.getElementById('pf-zoom-modal')?.classList.contains('open');
    if (zoomOpen && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const views = ['front', 'corner', 'layered', 'side'];
      const idx = views.indexOf(state.modalView);
      const next = e.key === 'ArrowRight'
        ? (idx + 1) % views.length
        : (idx - 1 + views.length) % views.length;
      state.modalView = views[next];
      renderZoomModal();
    }
  });
}

// ── Boot Page ───────────────────────────────────────────────────────────────
(async function initPhotoFramingPage() {
  await mountSiteShell('photo-framing');

  const bottomWa = document.getElementById('pf-bottom-wa');
  if (bottomWa) {
    bottomWa.href = whatsappLink(
      'Hello One Point Framing Studio, I want a custom photo frame or bulk certificate framing quote (A5 to A1 sizes).'
    );
  }

  renderHeroShowcase();
  renderStudio();
  renderGallery();
  renderSizeGuide();
  bindEvents();
  await renderLiveFramingPackages();
})();
