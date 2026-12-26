// ─── Print Studio Bespoke Visual Product Previews (All 22 Services) ─────────
// Renders distinct, proportionally scaled, Retina-sharp studio product previews
// for every single Print Studio service without external image dependencies or
// layout shifts. Illustrative previews are transparently labeled.

let svgUidCounter = 0;

function svgWrap(inner, viewBox = '0 0 320 200', bg = '#EEF3F9') {
  const uid = `ps${++svgUidCounter}`;
  const scopedInner = inner
    .replace(/url\(#pscSheen\)/g, `url(#${uid}Sheen)`)
    .replace(/url\(#pscSky\)/g, `url(#${uid}Sky)`)
    .replace(/url\(#pscWarm\)/g, `url(#${uid}Warm)`)
    .replace(/url\(#pscWood\)/g, `url(#${uid}Wood)`)
    .replace(/url\(#pscNavy\)/g, `url(#${uid}Navy)`)
    .replace(/url\(#pscGold\)/g, `url(#${uid}Gold)`)
    .replace(/url\(#pscShadow\)/g, `url(#${uid}Shadow)`)
    .replace(/url\(#pscShadowSm\)/g, `url(#${uid}ShadowSm)`);

  return `
    <svg class="psc-preview-svg" viewBox="${viewBox}" width="320" height="200" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}Desk" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="#E5ECF5"/>
        </linearGradient>
        <linearGradient id="${uid}Sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>
          <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${uid}Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9DC4EA"/>
          <stop offset="62%" stop-color="#DCEAF8"/>
          <stop offset="100%" stop-color="#F6DFB7"/>
        </linearGradient>
        <linearGradient id="${uid}Warm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F1C77B"/>
          <stop offset="55%" stop-color="#D98B68"/>
          <stop offset="100%" stop-color="#4A6B8A"/>
        </linearGradient>
        <linearGradient id="${uid}Wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7B5030"/>
          <stop offset="50%" stop-color="#5C381F"/>
          <stop offset="100%" stop-color="#452814"/>
        </linearGradient>
        <linearGradient id="${uid}Navy" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#123F70"/>
          <stop offset="100%" stop-color="#0B2342"/>
        </linearGradient>
        <linearGradient id="${uid}Gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#D6A238"/>
          <stop offset="50%" stop-color="#F2CE74"/>
          <stop offset="100%" stop-color="#C89226"/>
        </linearGradient>
        <filter id="${uid}Shadow" x="-15%" y="-15%" width="135%" height="145%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#0F233F" flood-opacity="0.14"/>
        </filter>
        <filter id="${uid}ShadowSm" x="-15%" y="-15%" width="135%" height="145%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0F233F" flood-opacity="0.12"/>
        </filter>
      </defs>
      <rect width="320" height="200" fill="url(#${uid}Desk)"/>
      ${scopedInner}
    </svg>
  `;
}

function portraitArt(x, y, w, h, bg = '#D9E8F7', shirt = '#123F70') {
  const cx = x + w / 2;
  const headY = y + h * 0.36;
  const headR = Math.min(w, h) * 0.2;
  const bodyY = y + h * 0.63;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${bg}"/>
    <circle cx="${cx}" cy="${headY}" r="${headR}" fill="#D6A989"/>
    <path d="M${cx - headR * 0.95} ${headY - headR * 0.15} C${cx - headR * 0.9} ${headY - headR * 1.15}, ${cx + headR * 0.9} ${headY - headR * 1.15}, ${cx + headR * 0.95} ${headY - headR * 0.15} C${cx + headR * 0.55} ${headY - headR * 0.55}, ${cx - headR * 0.55} ${headY - headR * 0.55}, ${cx - headR * 0.95} ${headY - headR * 0.15} Z" fill="#1E293B"/>
    <path d="M${x + w * 0.14} ${y + h} C${x + w * 0.18} ${bodyY}, ${x + w * 0.82} ${bodyY}, ${x + w * 0.86} ${y + h} Z" fill="${shirt}"/>
  `;
}

function scenicArt(x, y, w, h, variant = 'sky') {
  const fill = variant === 'warm' ? 'url(#pscWarm)' : 'url(#pscSky)';
  const m1 = variant === 'warm' ? '#2A3F5B' : '#3C6289';
  const m2 = variant === 'warm' ? '#16283E' : '#1E3F66';
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>
    <circle cx="${x + w * 0.72}" cy="${y + h * 0.28}" r="${Math.min(w, h) * 0.11}" fill="#FFF7DF" opacity="0.92"/>
    <path d="M${x} ${y + h * 0.72} L${x + w * 0.34} ${y + h * 0.42} L${x + w * 0.64} ${y + h * 0.68} L${x + w * 0.84} ${y + h * 0.52} L${x + w} ${y + h * 0.70} L${x + w} ${y + h} L${x} ${y + h} Z" fill="${m1}"/>
    <path d="M${x} ${y + h * 0.82} L${x + w * 0.28} ${y + h * 0.62} L${x + w * 0.58} ${y + h * 0.84} L${x + w * 0.88} ${y + h * 0.66} L${x + w} ${y + h * 0.80} L${x + w} ${y + h} L${x} ${y + h} Z" fill="${m2}"/>
  `;
}

function qrBlock(x, y, size, color = '#101D32') {
  const s = size / 5;
  return `
    <g transform="translate(${x}, ${y})">
      <rect width="${size}" height="${size}" rx="2" fill="#FFFFFF"/>
      <rect x="${s * 0.4}" y="${s * 0.4}" width="${s * 1.4}" height="${s * 1.4}" fill="${color}"/>
      <rect x="${s * 3.2}" y="${s * 0.4}" width="${s * 1.4}" height="${s * 1.4}" fill="${color}"/>
      <rect x="${s * 0.4}" y="${s * 3.2}" width="${s * 1.4}" height="${s * 1.4}" fill="${color}"/>
      <rect x="${s * 2.2}" y="${s * 2.1}" width="${s * 0.9}" height="${s * 0.9}" fill="${color}"/>
      <rect x="${s * 3.5}" y="${s * 2.4}" width="${s * 1.0}" height="${s * 0.8}" fill="${color}"/>
      <rect x="${s * 2.4}" y="${s * 3.5}" width="${s * 0.9}" height="${s * 1.0}" fill="${color}"/>
      <rect x="${s * 3.7}" y="${s * 3.7}" width="${s * 0.9}" height="${s * 0.9}" fill="${color}"/>
    </g>
  `;
}

const PREVIEW_BUILDERS = {
  // ── Category 01: Photo Printing Services (10) ─────────────────────────────
  'passport-photo': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="64" y="20" width="192" height="160" rx="6" fill="#FFFFFF" stroke="#D7E0EB" stroke-width="1"/>
      ${[0, 1, 2, 3].map((col) => [0, 1].map((row) => {
        const px = 76 + col * 43;
        const py = 32 + row * 68;
        return `
          ${portraitArt(px, py, 36, 54, '#E0EEFA', '#123F70')}
          <rect x="${px}" y="${py}" width="36" height="54" stroke="#CBD7E6" stroke-width="0.7" fill="none"/>
        `;
      }).join('')).join('')}
      <line x1="115.5" y1="26" x2="115.5" y2="174" stroke="#94A3B8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <line x1="158.5" y1="26" x2="158.5" y2="174" stroke="#94A3B8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <line x1="201.5" y1="26" x2="201.5" y2="174" stroke="#94A3B8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <line x1="70" y1="93" x2="250" y2="93" stroke="#94A3B8" stroke-width="0.7" stroke-dasharray="3 3"/>
      <polygon points="64,20 205,20 64,132" fill="url(#pscSheen)"/>
    </g>
  `),

  'mini-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="52" y="24" width="216" height="152" rx="7" fill="#FFFFFF" stroke="#D7E0EB"/>
      <!-- 2x2 square wallet prints -->
      <rect x="66" y="38" width="44" height="44" rx="2" fill="#F8FAFC" stroke="#CBD7E6" stroke-width="0.8"/>
      ${scenicArt(69, 41, 38, 38, 'warm')}
      <rect x="118" y="38" width="44" height="44" rx="2" fill="#F8FAFC" stroke="#CBD7E6" stroke-width="0.8"/>
      ${portraitArt(121, 41, 38, 38, '#E6EFFA', '#1C65A5')}
      <rect x="66" y="92" width="44" height="44" rx="2" fill="#F8FAFC" stroke="#CBD7E6" stroke-width="0.8"/>
      ${scenicArt(69, 95, 38, 38, 'sky')}
      <rect x="118" y="92" width="44" height="44" rx="2" fill="#F8FAFC" stroke="#CBD7E6" stroke-width="0.8"/>
      ${portraitArt(121, 95, 38, 38, '#F4ECE1', '#334155')}
      <!-- 3x4 portrait print beside them -->
      <rect x="176" y="38" width="76" height="98" rx="3" fill="#F8FAFC" stroke="#CBD7E6" stroke-width="0.9"/>
      ${scenicArt(180, 42, 68, 90, 'warm')}
      <text x="88" y="158" font-family="Inter,sans-serif" font-size="9" font-weight="700" fill="#64748B" text-anchor="middle">2×2 INCH</text>
      <text x="214" y="158" font-family="Inter,sans-serif" font-size="9" font-weight="700" fill="#123F70" text-anchor="middle">3×4 INCH</text>
    </g>
  `),

  'postcard-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)" transform="rotate(-6 142 106)">
      <rect x="54" y="42" width="160" height="112" rx="4" fill="#FFFFFF" stroke="#D7E0EB"/>
      ${scenicArt(62, 50, 144, 96, 'sky')}
    </g>
    <g filter="url(#pscShadow)" transform="rotate(4 184 104)">
      <rect x="104" y="46" width="162" height="114" rx="4" fill="#FFFFFF" stroke="#D7E0EB"/>
      ${scenicArt(112, 54, 146, 98, 'warm')}
      <polygon points="104,46 218,46 104,132" fill="url(#pscSheen)"/>
    </g>
  `),

  'medium-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)" transform="rotate(-4 128 102)">
      <rect x="74" y="28" width="106" height="142" rx="4" fill="#FFFFFF" stroke="#D7E0EB"/>
      ${scenicArt(82, 36, 90, 126, 'sky')}
    </g>
    <g filter="url(#pscShadow)" transform="rotate(3 190 100)">
      <rect x="136" y="24" width="114" height="150" rx="4" fill="#FFFFFF" stroke="#D7E0EB"/>
      ${portraitArt(145, 33, 96, 132, '#E8EFF8', '#1C65A5')}
      <polygon points="136,24 228,24 136,130" fill="url(#pscSheen)"/>
    </g>
  `),

  'premium-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="86" y="16" width="148" height="168" rx="5" fill="#FFFFFF" stroke="#CBD7E6"/>
      <rect x="98" y="28" width="124" height="144" rx="2" fill="#F4F7FB" stroke="#E2E8F0"/>
      ${scenicArt(104, 34, 112, 132, 'warm')}
      <polygon points="98,28 202,28 98,136" fill="url(#pscSheen)"/>
    </g>
    <g transform="translate(248, 56)">
      <rect width="12" height="12" rx="2" fill="#123F70"/>
      <rect y="18" width="12" height="12" rx="2" fill="#1C65A5"/>
      <rect y="36" width="12" height="12" rx="2" fill="#E7B957"/>
      <rect y="54" width="12" height="12" rx="2" fill="#16A37A"/>
    </g>
  `),

  'a5-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="102" y="22" width="116" height="156" rx="4" fill="#FFFFFF" stroke="#CBD7E6"/>
      ${scenicArt(109, 29, 102, 142, 'sky')}
      <polygon points="102,22 198,22 102,126" fill="url(#pscSheen)"/>
    </g>
    <line x1="88" y1="22" x2="88" y2="178" stroke="#94A3B8" stroke-width="1"/>
    <line x1="84" y1="22" x2="92" y2="22" stroke="#94A3B8" stroke-width="1"/>
    <line x1="84" y1="178" x2="92" y2="178" stroke="#94A3B8" stroke-width="1"/>
    <text x="72" y="103" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700" fill="#475569" text-anchor="middle">A5</text>
  `),

  'a4-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="92" y="14" width="136" height="172" rx="4" fill="#FFFFFF" stroke="#CBD7E6"/>
      ${scenicArt(100, 22, 120, 156, 'warm')}
      <polygon points="92,14 210,14 92,130" fill="url(#pscSheen)"/>
    </g>
    <rect x="238" y="24" width="46" height="20" rx="10" fill="#FFFFFF" stroke="#D7E0EB"/>
    <text x="261" y="37" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700" fill="#123F70" text-anchor="middle">A4 HD</text>
  `),

  'a3-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="46" y="18" width="228" height="164" rx="5" fill="#FFFFFF" stroke="#CBD7E6"/>
      ${scenicArt(54, 26, 212, 148, 'sky')}
      <!-- Subtle dashed A4 half-sheet scale comparison -->
      <rect x="54" y="26" width="106" height="148" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="1" stroke-dasharray="4 3" fill="none"/>
      <rect x="64" y="36" width="44" height="17" rx="8.5" fill="#101D32" fill-opacity="0.65"/>
      <text x="86" y="48" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">2× A4</text>
      <polygon points="46,18 220,18 46,144" fill="url(#pscSheen)"/>
    </g>
  `),

  'large-photo-print': () => svgWrap(`
    <g filter="url(#pscShadowSm)">
      <rect x="42" y="36" width="104" height="130" rx="4" fill="#FFFFFF" stroke="#CBD7E6"/>
      ${scenicArt(48, 42, 92, 118, 'sky')}
    </g>
    <g filter="url(#pscShadow)">
      <rect x="134" y="16" width="144" height="168" rx="4" fill="#FFFFFF" stroke="#CBD7E6"/>
      ${scenicArt(142, 24, 128, 152, 'warm')}
      <polygon points="134,16 254,16 134,132" fill="url(#pscSheen)"/>
    </g>
  `),

  'extra-large-photo-print': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="34" y="16" width="252" height="162" rx="5" fill="#FFFFFF" stroke="#CBD7E6"/>
      ${scenicArt(42, 24, 236, 146, 'warm')}
      <polygon points="34,16 236,16 34,148" fill="url(#pscSheen)"/>
    </g>
    <line x1="34" y1="188" x2="286" y2="188" stroke="#123F70" stroke-width="1.2"/>
    <line x1="34" y1="184" x2="34" y2="192" stroke="#123F70" stroke-width="1.2"/>
    <line x1="286" y1="184" x2="286" y2="192" stroke="#123F70" stroke-width="1.2"/>
    <rect x="128" y="180" width="64" height="15" rx="7.5" fill="#123F70"/>
    <text x="160" y="190.5" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">13×19 IN</text>
  `),

  // ── Category 02: Photo Printing with Frames (3) ───────────────────────────
  'photo-frame': () => svgWrap(`
    <!-- Minimal wall shelf line -->
    <rect x="28" y="176" width="264" height="6" rx="3" fill="#D5DFEB"/>
    <g filter="url(#pscShadow)">
      <!-- Walnut wooden outer frame -->
      <rect x="86" y="18" width="148" height="158" rx="4" fill="url(#pscWood)"/>
      <!-- Inner gold bevel hairline -->
      <rect x="98" y="30" width="124" height="134" fill="#FFFFFF" stroke="#E7B957" stroke-width="1.2"/>
      <!-- White gallery mat + photo -->
      ${scenicArt(112, 44, 96, 106, 'sky')}
      <polygon points="98,30 198,30 98,136" fill="url(#pscSheen)"/>
    </g>
  `, '0 0 320 200', '#F4F1EC'),

  'print-frame-combo': () => svgWrap(`
    <g filter="url(#pscShadowSm)" transform="rotate(-6 108 106)">
      <rect x="44" y="40" width="120" height="134" rx="4" fill="#FFFFFF" stroke="#CBD7E6"/>
      ${scenicArt(52, 48, 104, 118, 'warm')}
    </g>
    <g filter="url(#pscShadow)">
      <rect x="136" y="18" width="140" height="162" rx="4" fill="#1E293B"/>
      <rect x="148" y="30" width="116" height="138" fill="#FFFFFF"/>
      ${scenicArt(160, 42, 92, 114, 'warm')}
      <polygon points="148,30 242,30 148,136" fill="url(#pscSheen)"/>
    </g>
    <circle cx="136" cy="100" r="14" fill="#123F70" stroke="#FFFFFF" stroke-width="2"/>
    <path d="M131 100 H141 M136 95 V105" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
  `, '0 0 320 200', '#F3F4F8'),

  'certificate-printing-framing': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <!-- Matte black frame -->
      <rect x="46" y="22" width="228" height="156" rx="4" fill="#182234"/>
      <!-- Gold inner fillet -->
      <rect x="58" y="34" width="204" height="132" fill="#FFFDF7" stroke="#E7B957" stroke-width="1.6"/>
      <!-- Inner certificate border -->
      <rect x="66" y="42" width="188" height="116" fill="none" stroke="#D9C38C" stroke-width="1"/>
      <!-- Certificate abstract typography lines -->
      <rect x="122" y="56" width="76" height="6" rx="3" fill="#123F70"/>
      <rect x="104" y="70" width="112" height="4" rx="2" fill="#94A3B8"/>
      <rect x="92" y="84" width="136" height="8" rx="4" fill="#101D32" opacity="0.82"/>
      <rect x="108" y="100" width="104" height="3.5" rx="1.75" fill="#94A3B8"/>
      <rect x="120" y="109" width="80" height="3.5" rx="1.75" fill="#CBD5E1"/>
      <!-- Gold embossed seal & ribbon -->
      <circle cx="222" cy="134" r="13" fill="url(#pscGold)"/>
      <circle cx="222" cy="134" r="9" fill="none" stroke="#FFFDF7" stroke-width="1.2"/>
      <rect x="82" y="136" width="44" height="2" fill="#64748B"/>
      <rect x="142" y="136" width="44" height="2" fill="#64748B"/>
      <polygon points="58,34 226,34 58,144" fill="url(#pscSheen)"/>
    </g>
  `, '0 0 320 200', '#F4F1EC'),

  // ── Category 03: PVC Cards Printing (9) ───────────────────────────────────
  'pvc-id-card': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="48" y="34" width="224" height="136" rx="12" fill="#FFFFFF" stroke="#D5DFEC"/>
      <path d="M48 46 C48 39.4 53.4 34 60 34 H260 C266.6 34 272 39.4 272 46 V68 H48 Z" fill="url(#pscNavy)"/>
      <rect x="144" y="42" width="32" height="5" rx="2.5" fill="#FFFFFF" opacity="0.5"/>
      <rect x="64" y="48" width="66" height="7" rx="3.5" fill="#FFFFFF" opacity="0.9"/>
      <rect x="218" y="48" width="38" height="7" rx="3.5" fill="#E7B957"/>
      ${portraitArt(66, 82, 50, 62, '#E5EEF8', '#1C65A5')}
      <rect x="130" y="84" width="96" height="9" rx="4" fill="#101D32"/>
      <rect x="130" y="100" width="68" height="6" rx="3" fill="#1C65A5" opacity="0.75"/>
      <rect x="130" y="114" width="84" height="5" rx="2.5" fill="#94A3B8"/>
      <rect x="130" y="125" width="62" height="5" rx="2.5" fill="#CBD5E1"/>
      <!-- Barcode accent -->
      <rect x="130" y="138" width="74" height="10" rx="2" fill="#E2E8F0"/>
      ${qrBlock(228, 122, 30, '#123F70')}
    </g>
  `),

  'pvc-student-card': () => svgWrap(`
    <!-- Lanyard strap -->
    <path d="M138 0 L154 28 H166 L182 0" fill="#123F70"/>
    <rect x="150" y="24" width="20" height="10" rx="3" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1"/>
    <g filter="url(#pscShadow)">
      <rect x="102" y="30" width="116" height="156" rx="11" fill="#FFFFFF" stroke="#D5DFEC"/>
      <path d="M102 41 C102 34.9 106.9 30 113 30 H207 C213.1 30 218 34.9 218 41 V64 H102 Z" fill="url(#pscNavy)"/>
      <circle cx="160" cy="48" r="7" fill="#E7B957"/>
      ${portraitArt(134, 72, 52, 56, '#E4EEF9', '#123F70')}
      <rect x="122" y="136" width="76" height="7" rx="3.5" fill="#101D32"/>
      <rect x="132" y="148" width="56" height="5" rx="2.5" fill="#1C65A5" opacity="0.75"/>
      <rect x="124" y="160" width="72" height="4.5" rx="2.25" fill="#94A3B8"/>
      <rect x="102" y="176" width="116" height="10" rx="0" fill="#E7B957" opacity="0.88"/>
    </g>
  `),

  'pvc-aadhaar-card': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="48" y="34" width="224" height="136" rx="12" fill="#FFFFFF" stroke="#D5DFEC"/>
      <!-- Subtle tricolor accent bands -->
      <rect x="48" y="42" width="224" height="5" fill="#F59E0B" opacity="0.85"/>
      <rect x="48" y="47" width="224" height="4" fill="#FFFFFF"/>
      <rect x="48" y="51" width="224" height="5" fill="#16A37A" opacity="0.85"/>
      ${portraitArt(64, 68, 48, 58, '#EDF2F7', '#334155')}
      <rect x="124" y="72" width="84" height="7" rx="3.5" fill="#101D32"/>
      <rect x="124" y="86" width="66" height="5" rx="2.5" fill="#64748B"/>
      <rect x="124" y="97" width="54" height="5" rx="2.5" fill="#94A3B8"/>
      ${qrBlock(218, 68, 40, '#101D32')}
      <line x1="60" y1="136" x2="260" y2="136" stroke="#E2E8F0"/>
      <text x="160" y="154" font-family="JetBrains Mono,monospace" font-size="13" font-weight="700" letter-spacing="2" fill="#101D32" text-anchor="middle">XXXX XXXX 4821</text>
      <polygon points="48,34 196,34 48,136" fill="url(#pscSheen)"/>
    </g>
  `),

  'pvc-pan-card': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="48" y="34" width="224" height="136" rx="12" fill="#DCEEFB" stroke="#B6D6F0"/>
      <path d="M48 46 C48 39.4 53.4 34 60 34 H260 C266.6 34 272 39.4 272 46 V60 H48 Z" fill="#1C65A5"/>
      <rect x="64" y="44" width="76" height="6" rx="3" fill="#FFFFFF" opacity="0.9"/>
      <rect x="196" y="44" width="60" height="6" rx="3" fill="#FFFFFF" opacity="0.55"/>
      ${portraitArt(64, 70, 44, 54, '#FFFFFF', '#123F70')}
      <rect x="120" y="72" width="76" height="7" rx="3.5" fill="#101D32"/>
      <rect x="120" y="85" width="64" height="5" rx="2.5" fill="#475569"/>
      <text x="120" y="112" font-family="JetBrains Mono,monospace" font-size="11.5" font-weight="800" letter-spacing="1.2" fill="#123F70">ABCDE1234F</text>
      ${qrBlock(216, 72, 42, '#101D32')}
      <rect x="64" y="136" width="84" height="14" rx="3" fill="#FFFFFF" opacity="0.85"/>
      <path d="M74 145 Q90 138 106 144 T136 142" stroke="#123F70" stroke-width="1.4" fill="none"/>
      <polygon points="48,34 196,34 48,136" fill="url(#pscSheen)"/>
    </g>
  `),

  'pvc-voter-id': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="48" y="34" width="224" height="136" rx="12" fill="#F8FAFF" stroke="#CBD7EC"/>
      <path d="M48 46 C48 39.4 53.4 34 60 34 H260 C266.6 34 272 39.4 272 46 V62 H48 Z" fill="#2A4A8A"/>
      <rect x="64" y="45" width="94" height="6" rx="3" fill="#FFFFFF" opacity="0.92"/>
      <rect x="206" y="44" width="50" height="8" rx="4" fill="#E7B957"/>
      ${portraitArt(64, 74, 48, 58, '#E6ECF8', '#2A4A8A')}
      <rect x="124" y="76" width="74" height="7" rx="3.5" fill="#101D32"/>
      <rect x="124" y="90" width="66" height="5" rx="2.5" fill="#64748B"/>
      <rect x="124" y="102" width="56" height="5" rx="2.5" fill="#94A3B8"/>
      <text x="124" y="126" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700" fill="#2A4A8A">UPX 0421892</text>
      ${qrBlock(218, 76, 40, '#101D32')}
      <rect x="64" y="146" width="194" height="8" rx="2" fill="#E2E8F0"/>
    </g>
  `),

  'pvc-driving-licence': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="48" y="34" width="224" height="136" rx="12" fill="#FFFFFF" stroke="#CBD7E6"/>
      <path d="M48 46 C48 39.4 53.4 34 60 34 H260 C266.6 34 272 39.4 272 46 V62 H48 Z" fill="#145374"/>
      <rect x="64" y="45" width="88" height="6" rx="3" fill="#FFFFFF" opacity="0.92"/>
      <!-- Smart card gold chip -->
      <rect x="64" y="74" width="32" height="24" rx="4" fill="url(#pscGold)" stroke="#B8861E" stroke-width="0.8"/>
      <line x1="74" y1="74" x2="74" y2="98" stroke="#9A6B12" stroke-width="0.7"/>
      <line x1="86" y1="74" x2="86" y2="98" stroke="#9A6B12" stroke-width="0.7"/>
      <line x1="64" y1="86" x2="96" y2="86" stroke="#9A6B12" stroke-width="0.7"/>
      <rect x="108" y="76" width="88" height="7" rx="3.5" fill="#101D32"/>
      <rect x="108" y="90" width="70" height="5" rx="2.5" fill="#64748B"/>
      <rect x="64" y="112" width="132" height="5" rx="2.5" fill="#94A3B8"/>
      <rect x="64" y="128" width="44" height="18" rx="9" fill="#EBF3FB" stroke="#C5DCF2"/>
      <text x="86" y="140" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700" fill="#123F70" text-anchor="middle">LMV</text>
      <rect x="114" y="128" width="48" height="18" rx="9" fill="#EBF3FB" stroke="#C5DCF2"/>
      <text x="138" y="140" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700" fill="#123F70" text-anchor="middle">MCWG</text>
      ${portraitArt(210, 74, 46, 56, '#EAF1F8', '#145374')}
      <polygon points="48,34 196,34 48,136" fill="url(#pscSheen)"/>
    </g>
  `),

  'pvc-business-card': () => svgWrap(`
    <!-- Back card -->
    <g filter="url(#pscShadowSm)" transform="rotate(-7 128 96)">
      <rect x="38" y="42" width="186" height="112" rx="10" fill="#FFFFFF" stroke="#CBD7E6"/>
      <rect x="54" y="64" width="76" height="7" rx="3.5" fill="#101D32"/>
      <rect x="54" y="78" width="54" height="4.5" rx="2.25" fill="#1C65A5"/>
      <rect x="54" y="98" width="84" height="4" rx="2" fill="#94A3B8"/>
      <rect x="54" y="109" width="72" height="4" rx="2" fill="#94A3B8"/>
      ${qrBlock(170, 96, 36, '#123F70')}
    </g>
    <!-- Front luxury navy/gold PVC card -->
    <g filter="url(#pscShadow)" transform="rotate(4 194 114)">
      <rect x="96" y="52" width="188" height="114" rx="10" fill="url(#pscNavy)"/>
      <rect x="96" y="148" width="188" height="4" fill="url(#pscGold)"/>
      <circle cx="130" cy="92" r="14" fill="none" stroke="url(#pscGold)" stroke-width="2.2"/>
      <circle cx="130" cy="92" r="5" fill="#E7B957"/>
      <rect x="156" y="82" width="92" height="8" rx="4" fill="#FFFFFF"/>
      <rect x="156" y="97" width="62" height="5" rx="2.5" fill="#E7B957" opacity="0.9"/>
      <rect x="118" y="126" width="86" height="4" rx="2" fill="#94A3B8" opacity="0.65"/>
      <polygon points="96,52 240,52 96,144" fill="url(#pscSheen)"/>
    </g>
  `),

  'pvc-membership-card': () => svgWrap(`
    <g filter="url(#pscShadow)">
      <rect x="46" y="34" width="228" height="136" rx="12" fill="#182130"/>
      <rect x="46" y="34" width="228" height="136" rx="12" stroke="#E7B957" stroke-opacity="0.45" stroke-width="1.2"/>
      <rect x="46" y="66" width="228" height="2" fill="url(#pscGold)" opacity="0.85"/>
      <circle cx="74" cy="50" r="7" fill="url(#pscGold)"/>
      <rect x="90" y="47" width="78" height="6" rx="3" fill="#FFFFFF" opacity="0.92"/>
      <rect x="214" y="45" width="44" height="11" rx="5.5" fill="#E7B957" fill-opacity="0.18" stroke="#E7B957" stroke-width="0.8"/>
      <text x="236" y="53.5" font-family="JetBrains Mono,monospace" font-size="7.5" font-weight="700" fill="#F2CE74" text-anchor="middle">MEMBER</text>
      <text x="68" y="108" font-family="JetBrains Mono,monospace" font-size="13" font-weight="700" letter-spacing="2.2" fill="#F2CE74">CLUB · 0048 9210</text>
      <rect x="68" y="124" width="88" height="6" rx="3" fill="#FFFFFF" opacity="0.8"/>
      <rect x="68" y="138" width="58" height="4.5" rx="2.25" fill="#94A3B8"/>
      ${qrBlock(218, 114, 38, '#101D32')}
      <polygon points="46,34 210,34 46,136" fill="url(#pscSheen)"/>
    </g>
  `),

  'custom-pvc-card': () => svgWrap(`
    <g filter="url(#pscShadowSm)" transform="rotate(-6 122 104)">
      <rect x="38" y="40" width="176" height="114" rx="11" fill="#FFFFFF" stroke="#CBD7E6"/>
      <path d="M38 51 C38 44.9 42.9 40 49 40 H112 L94 154 H49 C42.9 154 38 149.1 38 143 Z" fill="#1C65A5"/>
      <circle cx="72" cy="76" r="14" fill="#FFFFFF" fill-opacity="0.22"/>
      <rect x="118" y="64" width="76" height="8" rx="4" fill="#101D32"/>
      <rect x="118" y="80" width="54" height="5" rx="2.5" fill="#16A37A"/>
      <rect x="118" y="96" width="68" height="4.5" rx="2.25" fill="#94A3B8"/>
    </g>
    <g filter="url(#pscShadow)" transform="rotate(5 198 106)">
      <rect x="108" y="46" width="176" height="114" rx="11" fill="url(#pscNavy)"/>
      <circle cx="246" cy="78" r="24" fill="#1C65A5" opacity="0.45"/>
      <circle cx="264" cy="134" r="18" fill="#E7B957" opacity="0.25"/>
      <rect x="126" y="64" width="62" height="15" rx="7.5" fill="#E7B957"/>
      <text x="157" y="74.5" font-family="JetBrains Mono,monospace" font-size="8" font-weight="800" fill="#101D32" text-anchor="middle">CUSTOM</text>
      <rect x="126" y="92" width="92" height="7" rx="3.5" fill="#FFFFFF"/>
      <rect x="126" y="106" width="66" height="5" rx="2.5" fill="#93C5FD"/>
      ${qrBlock(232, 108, 36, '#101D32')}
    </g>
  `),
};

const PREVIEW_IMAGES = {
  'passport-photo': {
    src: '/assets/print-studio/prod-passport-photo.jpg',
    alt: 'Passport size 35x45mm photo sheets, cutter, DSLR camera, and 8-copy pack at One Point Print Studio',
  },
  'mini-photo-print': {
    src: '/assets/print-studio/prod-mini-photo-print.jpg',
    alt: 'Mini photo prints in 2x2 and 3x4 inch wallet and journal formats on lab-grade photo paper',
  },
  'postcard-photo-print': {
    src: '/assets/print-studio/prod-postcard-photo-print.jpg',
    alt: 'Classic 4x6 inch postcard photo prints and photo album on a wooden desk at One Point Print Studio',
  },
  'medium-photo-print': {
    src: '/assets/print-studio/prod-medium-photo-print.jpg',
    alt: 'Medium 5x7 and 6x8 inch portrait and family event photo prints handled with studio gloves',
  },
  'premium-photo-print': {
    src: '/assets/print-studio/prod-premium-photo-print.jpg',
    alt: 'Premium 8x10 inch color-calibrated studio wedding and portrait photo print presentation box',
  },
  'a5-photo-print': {
    src: '/assets/print-studio/prod-a5-photo-print.jpg',
    alt: 'A5 148x210mm borderless and bordered photo prints on a wooden studio desk',
  },
  'a4-photo-print': {
    src: '/assets/print-studio/prod-a4-photo-print.jpg',
    alt: 'Full-page A4 210x297mm high-DPI studio photo print held in front of large-format printer',
  },
  'a3-photo-print': {
    src: '/assets/print-studio/prod-a3-photo-print.jpg',
    alt: 'Wide-format A3 297x420mm studio family portrait photo print inspected with loupe',
  },
  'large-photo-print': {
    src: '/assets/print-studio/prod-large-photo-print.jpg',
    alt: 'Large 10x12 and 12x18 inch gallery-style wall photo prints on heavyweight studio paper',
  },
  'extra-large-photo-print': {
    src: '/assets/print-studio/prod-extra-large-photo-print.jpg',
    alt: 'Extra large 13x19 inch Super-A3+ family portrait photo print held in studio',
  },
};

export function renderPrintProductPreview(service) {
  const slug = String(service?.slug || '').toLowerCase();
  const realImg = PREVIEW_IMAGES[slug];
  const builder = PREVIEW_BUILDERS[slug] || PREVIEW_BUILDERS['a4-photo-print'];
  const isPvc = service?.subCategory === 'PVC Cards Printing';
  const specBadge = service?.variant && service.variant !== 'Standard'
    ? service.variant
    : (isPvc ? 'CR80 · 800μm PVC' : 'Studio Format');

  return `
    <div class="psc-card-visual">
      ${realImg
        ? `<img src="${escapePreviewAttr(realImg.src)}" alt="${escapePreviewAttr(realImg.alt)}" class="psc-preview-img" loading="lazy" decoding="async">`
        : builder()}
      <span class="psc-visual-spec mono">${escapePreviewAttr(specBadge)}</span>
      ${realImg ? '' : '<span class="psc-visual-note">Illustrative preview</span>'}
    </div>
  `;
}

function escapePreviewAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
