// ─── Service-Aware Rich Content & Label Intelligence Engine ──────────────────
// Generates accurate, domain-specific copy, section headings, breadcrumbs,
// specifications, workflows, instructions, and FAQs for every service across
// Print Studio, Student Corner, and all 7 Citizen & Business Desks.

const PRINT_SUB_ROUTES = {
  'Photo Printing Services': { route: 'photo-printing.html', navKey: 'photo-printing' },
  'Photo Printing with Frames': { route: 'photo-framing.html', navKey: 'photo-framing' },
  'PVC Cards Printing': { route: 'pvc-cards.html', navKey: 'pvc-cards' },
};

const PHOTO_USE_CASES = {
  'passport-photo': {
    idealFor: 'Government ID forms (PAN, Passport, Voter ID), SSC / NTA / UPSC exam applications, visas, school admissions & job applications',
    paperSpec: 'Lab-grade Glossy or Matte photo sheet (300+ DPI) with crisp white, blue, or custom exam-compliant background crop',
    deliveryHint: 'Ready in 15–30 minutes at Milan Tower desk with soft-copy resize available on request',
  },
  'mini-photo-print': {
    idealFor: 'Wallet keepsakes, school diaries, mini photo collages, locket/frame inserts & compact gift packs',
    paperSpec: 'Borderless or clean-border 2×2 inch and 3×4 inch cuts on heavyweight glossy or smudge-resistant matte photo paper',
    deliveryHint: 'Same-day printing & precision cutting at One Point Print Studio, Lucknow',
  },
  'postcard-photo-print': {
    idealFor: 'Classic 4×6 inch family photo albums, travel memories, festival prints & event handover sets',
    paperSpec: 'True-color 4×6 inch lab photo paper with vibrant skin tones and anti-fingerprint matte or glossy coating',
    deliveryHint: 'Same-day pickup for single prints and bulk family album packs',
  },
  'medium-photo-print': {
    idealFor: 'Tabletop photo frames, bedside portraits, birthday gifts & family ceremony keepsakes (5×7 and 6×8 inch)',
    paperSpec: 'Rich contrast 5×7 inch & 6×8 inch heavyweight studio photo paper calibrated for warm natural colors',
    deliveryHint: 'Same-day lab printing with optional matching frame assembly at our desk',
  },
  'premium-photo-print': {
    idealFor: 'Formal family portraits, wedding highlights, office wall frames & gifting (8×10 inch)',
    paperSpec: 'High-density 8×10 inch studio luster/glossy photo stock with careful brightness & crop balance before print',
    deliveryHint: 'Same-day printing with optional lamination or frame mounting',
  },
  'a5-photo-print': {
    idealFor: 'Compact wall art, desk frames, custom greeting prints, invitation keepsakes & studio portfolios (A5 size)',
    paperSpec: 'Sharp A5 (5.8×8.3 inch) edge-to-edge or bordered printing on thick 240+ GSM photo sheet',
    deliveryHint: 'Same-day studio print ready for desk collection',
  },
  'a4-photo-print': {
    idealFor: 'Full-page wall portraits, award prints, framed memories, shop displays & high-clarity portfolio sheets (A4 size)',
    paperSpec: 'Full A4 (8.3×11.7 inch) high-DPI glossy or matte studio photo sheet with color & sharpness check',
    deliveryHint: 'Same-day printing — pair with A4 wall framing or matte lamination at our counter',
  },
  'a3-photo-print': {
    idealFor: 'Wide-format posters, living room portraits, family collages, clinic/office wall displays & shop signage (A3 size)',
    paperSpec: 'Wide A3 (11.7×16.5 inch) heavyweight studio photo paper delivering crisp shadow & highlight detail',
    deliveryHint: 'Same-day wide-format printing with optional A3 framing',
  },
  'large-photo-print': {
    idealFor: 'Statement gallery wall frames, wedding portraits, milestone family photos & commemorative displays (10×12 & 12×18 inch)',
    paperSpec: 'Gallery-grade 10×12 inch and 12×18 inch studio photo print with resolution check to avoid pixelation',
    deliveryHint: 'Same-day to 24-hour print & optional protective wall framing',
  },
  'extra-large-photo-print': {
    idealFor: 'Grand hall portraits, wedding/anniversary centerpiece frames, collage boards & studio displays (13×19 inch Super-A3+)',
    paperSpec: 'Oversized 13×19 inch high-definition studio sheet inspected for crispness and color balance before printing',
    deliveryHint: 'Same-day to 24-hour production with optional 13×19 inch frame mounting',
  },
};

function sanitizePriceNote(raw, category, fallback) {
  const txt = String(raw || '').trim();
  if (!txt || /service catalog|edit rates anytime/i.test(txt)) {
    return fallback;
  }
  return txt;
}

function buildPrintStudioContent(svc) {
  const slug = String(svc.slug || '').toLowerCase();
  const name = svc.name || 'Print Service';
  const sub = svc.subCategory || 'Photo Printing Services';
  const spec = svc.variant || sub;
  const timeline = svc.duration || 'Same day';
  const subInfo = PRINT_SUB_ROUTES[sub] || { route: 'print-studio.html', navKey: 'print-studio' };
  const docs = Array.isArray(svc.requiredDocs) && svc.requiredDocs.length
    ? svc.requiredDocs
    : ['High-Resolution Photo / Print File', 'Mobile Number for Proof Confirmation'];

  const baseLabels = {
    benefitsTitle: 'Why Print at One Point Studio',
    eligibilityTitle: 'Print Specifications & Ideal Use',
    docsTitle: 'What to Share / File Requirements',
    processTitle: 'Order & Printing Workflow',
    instructionsTitle: 'File & Pickup Guidelines',
    faqTitle: 'Printing & Pickup FAQs',
    pricingEyebrow: 'Studio Desk Rate',
    showGovFeeRow: false,
    specRowLabel: 'Format / Size',
    specRowValue: spec,
    chargeRowLabel: 'Starting Studio Rate',
    primaryCta: 'Order / Request Quote',
    waCta: 'Send File on WhatsApp',
    noticeTitle: 'In-House Studio Quality Guarantee',
    noticeBody: 'Printed in-house at One Point Print Studio, Milan Tower, Kursi Road, Lucknow. Size, crop, and finish are confirmed with you before final printing.',
    browseRelatedLabel: `Explore ${sub}`,
    browseRelatedHref: subInfo.route,
    relatedCtaLabel: 'Order / Quote',
  };

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Print Studio', href: 'print-studio.html' },
    { label: sub, href: subInfo.route },
    { label: name, href: '' },
  ];

  // 1) Photo Printing Services (10 sizes)
  if (sub === 'Photo Printing Services') {
    const info = PHOTO_USE_CASES[slug] || {
      idealFor: `Sharp studio photo prints in ${spec} format for albums, frames, gifting & personal keepsakes`,
      paperSpec: `Vibrant ${spec} lab-grade glossy or matte photo sheet printed in-house`,
      deliveryHint: `Estimated turnaround: ${timeline} at Milan Tower, Kursi Road, Lucknow`,
    };
    return {
      overview: svc.description || `In-house studio photo printing for ${name} (${spec}) on rich glossy or matte photo paper at One Point Print Studio, Lucknow.`,
      benefits: [
        `Precision ${spec} sizing with clean borderless or bordered cutting`,
        'Choice of vibrant glossy or smudge-resistant matte studio photo paper',
        'Pre-print brightness, crop & resolution check by our print desk operator',
        `${info.deliveryHint} — bulk pack rates available for multiple copies`,
      ],
      eligibility: [
        `Exact Print Format: ${spec}`,
        `Ideal For: ${info.idealFor}`,
        `Paper & Finish: ${info.paperSpec}`,
        'Order Quantity: Single print, pack of copies, or bulk school/event sets supported',
      ],
      processSteps: [
        { title: 'Share Your Photo File', detail: 'Upload your JPG/PNG file online or send it as a WhatsApp Document to keep full clarity.' },
        { title: 'Confirm Size & Paper Finish', detail: `Pick ${spec} count, glossy vs matte finish, and bordered or borderless layout.` },
        { title: 'Crop & Proof Preview', detail: 'Our studio desk checks resolution and crop alignment before printing starts.' },
        { title: 'Same-Day Print & Pickup', detail: 'Collect crisp, packed prints from Milan Tower, Kursi Road, Lucknow.' },
      ],
      instructions: [
        'For sharpest results, send original camera photos or send via WhatsApp "Document" option instead of compressed forwarded images.',
        'Mention Glossy or Matte finish and exact copy count in your order note or WhatsApp message.',
        slug === 'passport-photo'
          ? 'If the photo is for a specific exam (SSC, NTA, UPSC) or visa, share the background color requirement (white/blue) — we crop & size it accurately.'
          : 'Avoid heavily cropped screenshots for larger print formats so your photo prints crisp without pixelation.',
      ],
      faqs: [
        {
          q: `What paper finishes are available for ${name} (${spec})?`,
          a: `We offer both high-gloss vibrant photo paper and anti-glare smudge-resistant matte photo paper for ${name}. Tell us your preference when placing the order or sharing your file.`,
        },
        {
          q: 'How should I send my photo so quality does not drop?',
          a: 'Upload the original JPG/PNG directly here or send it on WhatsApp (+91 9473946181) using the "Document" attachment option so WhatsApp does not compress the resolution.',
        },
        {
          q: `How fast can I pick up ${name} in Lucknow?`,
          a: `Most ${name} orders are printed and cut within ${timeline} at One Point Print Studio, Milan Tower, Kursi Road, Lucknow. Bulk packs can be scheduled for same-day pickup.`,
        },
      ],
      docs,
      labels: baseLabels,
      breadcrumbs,
      navActiveKey: subInfo.navKey,
      priceNote: sanitizePriceNote(
        svc.pricing?.customerPriceNote,
        svc.category,
        `Starting rate for ${name} (${spec}) — final price depends on copy count and glossy/matte finish confirmed before printing.`
      ),
      waMessage: `Hello One Point Print Studio, I want to order ${name} (${spec}). Sharing my photo details now.`,
    };
  }

  // 2) Photo Printing with Frames (3 services)
  if (sub === 'Photo Printing with Frames') {
    const isCert = slug === 'certificate-printing-framing';
    const isFrameOnly = slug === 'photo-frame';
    return {
      overview: svc.description || `Custom studio framing & protective glazing for ${name} (${spec}) crafted at One Point Print Studio, Lucknow.`,
      benefits: [
        isCert
          ? 'Heavyweight certificate printing with crisp text, seals & zero color bleed'
          : `Ready-to-hang wooden or synthetic moulding frames across ${spec}`,
        'Clear protective front glazing with moisture-resistant MDF backing & wall hook/stand',
        'Layout, margin & border proof preview shared before final print and frame assembly',
        'Custom dimensions & bulk gifting/award framing available at Milan Tower desk',
      ],
      eligibility: [
        `Supported Sizes: ${spec}`,
        isCert
          ? 'Ideal For: University degrees, achievement awards, FSSAI / GST / Shop licences, and appreciation certificates'
          : isFrameOnly
            ? 'Ideal For: Framing your existing photographs, art prints, family portraits & wall decor'
            : 'Ideal For: Anniversary/birthday gifting, living room portraits, office decor & family ceremonies',
        'Frame Options: Classic black, walnut woodgrain, gold-trim & modern matte mouldings (subject to stock)',
        'Mounting: Wall-mount hooks included; tabletop stand included on smaller sizes (A5 / A4)',
      ],
      processSteps: [
        { title: 'Share Photo or Certificate File', detail: isFrameOnly ? 'Bring your print to our desk or confirm exact frame dimensions.' : 'Upload high-res JPG/PDF or send as WhatsApp Document.' },
        { title: 'Choose Size & Moulding Style', detail: `Select frame size (${spec}) and preferred border color (black, wood, or gold).` },
        { title: 'Proof & Frame Assembly', detail: 'We print on studio photo/certificate stock, verify alignment, and mount cleanly in the frame.' },
        { title: 'Protective Pack & Pickup', detail: 'Inspect your framed piece and pick it up safely packed from Milan Tower, Kursi Road, Lucknow.' },
      ],
      instructions: [
        isCert
          ? 'Send official certificates as clear PDF or high-DPI scans so micro-text, stamps, and borders print razor-sharp.'
          : 'Confirm exact frame orientation (Portrait vs Landscape) and wall vs tabletop placement before assembly.',
        'For custom frame sizes outside A5, A4, A3, 12×18, and 13×19 inch, confirm dimensions on WhatsApp for an exact quote.',
        'Bulk framing for school/corporate awards or events gets special volume pricing.',
      ],
      faqs: [
        {
          q: `Which sizes are available for ${name}?`,
          a: `We support standard A5, A4, A3, 12×18 inch, 13×19 inch, and custom dimensions based on your photo or certificate size.`,
        },
        {
          q: isCert ? 'Do you both print AND frame the certificate?' : 'Is photo printing included with the frame?',
          a: isFrameOnly
            ? 'Photo Frame covers the frame & mounting for your existing print. Choose "Print & Frame Combo" if you want us to print the photo and frame it together.'
            : `Yes! ${name} includes heavyweight studio printing plus matched protective framing ready to display.`,
        },
        {
          q: 'How long does framing take?',
          a: `Standard ${name} orders are typically ready within ${timeline} at our Milan Tower, Kursi Road studio.`,
        },
      ],
      docs,
      labels: {
        ...baseLabels,
        eligibilityTitle: 'Frame Sizes, Moulding & Specs',
        waCta: 'Confirm Frame Size on WhatsApp',
      },
      breadcrumbs,
      navActiveKey: subInfo.navKey,
      priceNote: sanitizePriceNote(
        svc.pricing?.customerPriceNote,
        svc.category,
        `Starting studio rate for ${name} — final quote depends on frame size (${spec}), moulding style, and quantity.`
      ),
      waMessage: `Hello One Point Print Studio, I want a quote for ${name} (${spec}).`,
    };
  }

  // 3) PVC Cards Printing (9 services: Govt ID PVC Reprints vs Institutional/Business/Custom)
  const isGovtPvc = /aadhaar|pan|voter|driving/.test(slug);
  return {
    overview: svc.description || `Waterproof CR80 smart-card-thickness PVC printing for ${name} (${spec}) at One Point Print Studio, Lucknow.`,
    benefits: [
      isGovtPvc
        ? `Waterproof 800-micron CR80 rigid PVC printing for your ${name} — wallet-tough & fade-resistant`
        : `Custom 800-micron CR80 waterproof PVC printing for ${name} (${spec}) — durable & tear-proof`,
      isGovtPvc
        ? 'High-DPI edge-to-edge printing preserving crisp QR codes, micro-text & photo clarity'
        : 'Vibrant dual-sided full-color printing with sharp logos, barcodes, QR & variable data',
      'Digital layout preview verified before thermal PVC printing',
      isGovtPvc
        ? `Same-day desk printing (${timeline}) with strict file deletion after handover for privacy`
        : `Same-day single card printing & bulk discounts for schools, colleges, clubs & offices`,
    ],
    eligibility: [
      'Card Standard: ISO CR80 (85.6 × 54 mm, ATM/smart-card thickness, 800 micron waterproof PVC)',
      isGovtPvc
        ? `Source File Required: Your official downloaded digital PDF / e-Copy (e-Aadhaar / e-PAN / e-EPIC / DigiLocker PDF)`
        : `Ideal For: ${spec} — employees, school/college students, clubs, visitors, or brand networking`,
      isGovtPvc
        ? 'Privacy & Security: Your ID PDF is used strictly for printing your card and never shared or retained'
        : 'Add-Ons Available: Lanyard straps, transparent vertical/horizontal card holders & QR/vCard setup',
      'Print Sides: Full-color Front & Back dual-sided thermal fusion print',
    ],
    processSteps: [
      {
        title: isGovtPvc ? 'Share Official Digital PDF' : 'Share Card Design or Details',
        detail: isGovtPvc
          ? 'Upload your official downloaded PDF (with password if protected) or bring it on WhatsApp/USB.'
          : 'Share your logo, name/photo list (Excel/WhatsApp), or ready print PDF.',
      },
      { title: 'Alignment & QR Clarity Check', detail: 'We verify both front & back layout, photo brightness, and scannable QR/barcode sharpness.' },
      { title: 'Thermal CR80 PVC Print', detail: 'Printed on rigid waterproof 800-micron PVC card stock with protective finish.' },
      { title: 'Quality Check & Handover', detail: 'Collect your crisp PVC card from Milan Tower, Kursi Road, Lucknow.' },
    ],
    instructions: isGovtPvc
      ? [
          'Always share the original official PDF (from UIDAI, Income Tax/NSDL, ECI Voter Portal, or DigiLocker/Parivahan) rather than a blurred camera photo for sharp QR scanning.',
          'Note: This is an in-house durable PVC reprint service of your existing valid document — official statutory issuance or updates remain exclusively with respective government authorities.',
          'Your shared file is deleted from our print terminal immediately after card delivery.',
        ]
      : [
          'For school/company bulk orders (10+ cards), share student/staff details in an Excel sheet with numbered photos for fast, error-free batch printing.',
          'Need a fresh card design or QR vCard added? Mention it in your note — our studio desk handles layout formatting too.',
          'Optional matching lanyards and rigid card holders are available at our Lucknow counter.',
        ],
    faqs: [
      {
        q: `What material and thickness is used for ${name}?`,
        a: `Every ${name} is printed on rigid 800-micron ISO CR80 waterproof PVC plastic (same size and feel as an ATM/debit card) with smudge-proof front and back printing.`,
      },
      {
        q: isGovtPvc ? 'Will the QR code and small text remain scannable?' : 'Can you design the card or print bulk student/staff batches?',
        a: isGovtPvc
          ? 'Yes — when printed from your official digital PDF, text and QR codes print at high DPI and scan cleanly.'
          : 'Yes! We design custom layouts and handle bulk variable-data printing for schools, coaching institutes, offices, and clubs with volume pricing.',
      },
      {
        q: `How quickly is ${name} ready?`,
        a: `Single ${name} orders are typically printed within ${timeline} (often 15–30 minutes for walk-ins) at Milan Tower, Kursi Road, Lucknow.`,
      },
    ],
    docs,
    labels: {
      ...baseLabels,
      eligibilityTitle: 'PVC Card Specifications',
      docsTitle: isGovtPvc ? 'Digital File Required for Printing' : 'Design & Data Requirements',
      waCta: isGovtPvc ? 'Share PDF on WhatsApp' : 'Share Card Details on WhatsApp',
    },
    breadcrumbs,
    navActiveKey: subInfo.navKey,
    priceNote: sanitizePriceNote(
      svc.pricing?.customerPriceNote,
      svc.category,
      isGovtPvc
        ? `Per-card CR80 waterproof PVC print rate for ${name}. Printed strictly from your valid digital document.`
        : `Starting per-card CR80 PVC rate for ${name} — bulk discounts apply for school, office, and club batches.`
    ),
    waMessage: `Hello One Point Print Studio, I want to print ${name} (${spec}).`,
  };
}

function buildStudentCornerContent(svc) {
  const slug = String(svc.slug || '').toLowerCase();
  const name = svc.name || 'Student Service';
  const sub = svc.subCategory || 'Online Exam Forms';
  const timeline = svc.duration || 'Same day';
  const docs = Array.isArray(svc.requiredDocs) && svc.requiredDocs.length
    ? svc.requiredDocs
    : ['Student Marksheet / ID', 'Passport Photo & Signature', 'Active Mobile Number'];

  const isStudioStudent = sub === 'Photo & Signature Resize';
  const isPrintingWork = slug === 'student-printing-project-work';
  const isResume = slug === 'student-resume-biodata';
  const isDigitalId = slug === 'digilocker-abc-id-assistance' || slug === 'apaar-id-assistance';
  const isLoan = slug === 'education-loan-application-assistance';

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Student Corner', href: 'student-corner.html' },
    { label: sub, href: `student-corner.html?sub=${encodeURIComponent(sub)}` },
    { label: name, href: '' },
  ];

  // A) Student Resize / Printing / Resume (Non-govt desk studio tasks)
  if (isStudioStudent) {
    const benefits = isPrintingWork
      ? [
          'Crisp laser B&W and vivid color printing for assignments, notes & project reports',
          'Neat spiral binding, transparent cover sheets & protective lamination in one stop',
          'Page-order, margin & PDF formatting check before bulk printing',
          `Fast turnaround (${timeline}) at Milan Tower, Kursi Road, Lucknow`,
        ]
      : isResume
        ? [
            'Clean, recruiter-ready ATS-friendly layout tailored for freshers, internships & placements',
            'Zero-typo formatting of education, skills, projects & achievements',
            'Receive both shareable PDF soft copy and crisp laser hard-copy prints',
            `Quick turnaround (${timeline}) with 1 round of instant edits included`,
          ]
        : [
            'Exact KB size, pixel dimensions & DPI matching NTA, SSC, UPSC, UPPSC & university rules',
            'Clean white/light photo background fix & sharp dark-ink signature cropping',
            'JPG-to-PDF conversion, multi-page scan merging & PDF compression without blur',
            `Ready in ${timeline} — delivered via WhatsApp / email / pen drive`,
          ];

    const specs = isPrintingWork
      ? [
          'Supported Work: Assignments, college project reports, practical files, thesis drafts & study notes',
          'Print & Finish Options: B&W or Color laser print (75/80/100 GSM), single or double-sided',
          'Binding & Protection: Spiral binding with front/back cover sheets, stapling & pouch lamination',
          'Accepted Files: PDF, Word (.docx), PowerPoint (.pptx), or WhatsApp document files',
        ]
      : isResume
        ? [
            'Ideal For: College freshers, internship applicants, campus placements, part-time roles & biodata',
            'Deliverables: Clean 1–2 page ATS-compatible PDF + print-ready laser hard copies',
            'Details Needed: Education marks/years, skills, projects/certifications, contact details & optional photo',
            'Revisions: Quick spelling, layout & formatting updates before final export',
          ]
        : [
            'Supported Portals: NTA (NEET/JEE/CUET), SSC OTR, UPSC, UPPSC, Railway, Banking, UP Scholarship & Universities',
            'Resize Capabilities: Passport photo (10–200 KB), Signature (4–50 KB), Thumb impression & PDFs (under 100–500 KB)',
            'Cleanup Included: Proper cropping, straightening, brightness balance & background cleanup',
            'Output Format: Ready-to-upload JPG/JPEG & compressed PDF files sent instantly on WhatsApp/email',
          ];

    return {
      overview: svc.description || `Dedicated Student Desk preparation for ${name} at One Point, Lucknow.`,
      benefits,
      eligibility: specs,
      processSteps: [
        { title: 'Share Files or Details', detail: `Send your ${isResume ? 'academic & career details' : 'documents/photos'} online or on WhatsApp.` },
        { title: 'Format & Quality Check', detail: isPrintingWork ? 'We verify page layout, margins, and color vs B&W pages.' : 'Our desk formats files to exact specifications.' },
        { title: 'Preview Confirmation', detail: 'Review the formatted preview on screen or WhatsApp before final output.' },
        { title: 'Instant Delivery / Pickup', detail: isPrintingWork ? 'Collect bound & laminated copies from Milan Tower desk.' : 'Download ready files via WhatsApp/Portal or pick up printouts.' },
      ],
      instructions: [
        isPrintingWork
          ? 'Send final project/assignment files in PDF format so fonts, tables, and page numbers never shift during printing.'
          : isResume
            ? 'Double-check your phone number, email address, percentage/CGPA, and passing years before final PDF export.'
            : 'Share the exam notification upload specification (e.g., 20–50 KB JPG, 3.5×4.5 cm) so we match it on the first try.',
        'For urgent submission deadlines, message our Student Desk on WhatsApp (+91 9473946181) right after placing your request.',
      ],
      faqs: [
        {
          q: isPrintingWork ? 'Do you handle both color pages and spiral binding together?' : isResume ? 'Will I get an editable or shareable PDF copy?' : 'Will my resized photo/signature pass strict NTA/SSC portal checks?',
          a: isPrintingWork
            ? 'Yes! We can mix color cover/diagram pages with economical B&W text pages and finish with clean spiral binding and cover sheets.'
            : isResume
              ? 'Yes, you receive a clean, lightweight PDF ready for Naukri, LinkedIn, email, and college placement portals, plus laser printouts if needed.'
              : 'Yes — we verify exact pixel dimensions, file size in KB, and clear framing against the official portal guidelines before handing over the files.',
        },
        {
          q: `How fast is ${name} completed?`,
          a: `Most ${name} requests are completed within ${timeline} at our Student Desk in Milan Tower, Kursi Road, Lucknow.`,
        },
      ],
      docs,
      labels: {
        benefitsTitle: 'Student Desk Advantages',
        eligibilityTitle: isResume ? 'What Is Included' : 'Supported Formats & Specifications',
        docsTitle: 'Files & Details to Share',
        processTitle: 'Preparation & Delivery Steps',
        instructionsTitle: 'Quick Submission Tips',
        faqTitle: 'Student Desk FAQs',
        pricingEyebrow: 'Student Desk Pricing',
        showGovFeeRow: false,
        specRowLabel: 'Service Track',
        specRowValue: svc.variant || sub,
        chargeRowLabel: 'Student Desk Charge',
        primaryCta: isPrintingWork ? 'Order / Request Quote' : 'Start Request',
        waCta: 'Share Files on WhatsApp',
        noticeTitle: 'One Point Student Desk Assurance',
        noticeBody: 'Spec-checked formatting, clean printouts, and fast turnaround at One Point Student Desk, Milan Tower, Kursi Road, Lucknow.',
        browseRelatedLabel: `More in ${sub}`,
        browseRelatedHref: `student-corner.html?sub=${encodeURIComponent(sub)}`,
        relatedCtaLabel: 'Open',
      },
      breadcrumbs,
      navActiveKey: 'student-corner',
      priceNote: sanitizePriceNote(
        svc.pricing?.customerPriceNote,
        svc.category,
        isPrintingWork
          ? 'Starting student print rate — final total depends on page count, color/B&W mix, binding & lamination.'
          : 'Transparent Student Desk service fee with fast delivery and zero hidden charges.'
      ),
      waMessage: `Hello One Point Student Desk, I need help with ${name}.`,
    };
  }

  // B) Portal-based Student Services (Exams, Admissions, Scholarships, Admit Cards, Certificates, ABC/APAAR)
  let benefits;
  let eligibility;
  let instructions;
  let faqs;

  if (sub === 'Online Exam Forms') {
    benefits = [
      'Error-free online form entry covering OTR, qualification marks, category & exam city choices',
      'Exact portal-compliant photo, signature & certificate resizing included at our desk',
      'Live preview verification of spelling, DOB & category before final submit and fee payment',
      'Instant confirmation page PDF & clean fee receipt printout for exam records',
    ];
    eligibility = [
      'Covers UP Board, CBSE, University Semester/Back Paper/Improvement, SSC, Railway, Police, Banking, CTET, TET & NTA exams',
      'Valid educational marksheets (10th/12th/Graduation) matching name & DOB on Aadhaar',
      'Active personal mobile number & email ID for OTR, OTP login & admit card alerts',
      'Valid category/EWS/PwD certificate (if claiming reservation or exam fee relaxation)',
    ];
    instructions = [
      'Apply at least 3–5 days before the closing date to avoid last-day portal server crashes.',
      'Verify spelling of Father/Mother name, Date of Birth, and category carefully against your 10th marksheet before final lock.',
      'Save your Registration Number, Password, and Confirmation Printout safely for Admit Card download.',
    ];
    faqs = [
      {
        q: 'Is the official examination fee included in the desk charge?',
        a: 'Official board/commission examination fees vary by exam and category (General/OBC/SC/ST/Female). Official exam fees are paid at actuals separately from our Student Desk filing charge, with official portal receipt provided.',
      },
      {
        q: 'Can you resize my photo and signature as per exam guidelines?',
        a: 'Yes! Proper photo cropping, background adjustment, signature resizing, and PDF compression are handled during form filling so the portal accepts uploads smoothly.',
      },
      {
        q: 'Can I share details on WhatsApp if I cannot visit immediately?',
        a: 'Yes — share your marksheet, Aadhaar, photo, and signature on WhatsApp (+91 9473946181). We prepare the draft and confirm a preview screenshot with you before final submission.',
      },
    ];
  } else if (sub === 'Admission Forms') {
    benefits = [
      'Guided online admission filing for UG, PG, BA, BSc, BCom, LLB, B.Ed, ITI, Polytechnic, Diploma & NIOS',
      'Accurate subject/stream mapping, college preference ordering & document upload verification',
      'Timely counselling choice-locking & seat allotment letter download support',
      'Complete admission form PDF + fee slip printout ready for college verification',
    ];
    eligibility = [
      'Passing marksheet / transfer / migration credentials matching the target course eligibility',
      'Valid ID proof (Aadhaar), recent passport photo & student signature',
      'Category, Income, Domicile or EWS certificate if applying under state quota or fee waiver',
      'Active mobile number & email for university login, counselling OTP & merit list updates',
    ];
    instructions = [
      'Keep your 10th, 12th, and latest qualifying marksheets ready with exact roll numbers and passing years.',
      'For Online Counselling & Choice Filling, finalize your preferred college/branch priority list before locking choices.',
      'Keep the printed application form and payment receipt safely for physical document verification at college.',
    ];
    faqs = [
      {
        q: 'Which universities and admission portals do you assist with?',
        a: 'We assist with Lucknow University (UDRC), state & central universities, CUET/UPTAC/JEECUP/ITI counselling, private university portals, and NIOS Class 10th & 12th open school admissions.',
      },
      {
        q: 'How are university registration or counselling fees handled?',
        a: 'Official university/board portal fees are paid at actuals (with official receipt), separate from our Student Desk form-filling fee.',
      },
      {
        q: 'Will you also help track allotment or download the admission slip later?',
        a: 'Yes — bring your registration slip or message your login reference on WhatsApp for allotment checks and clean printouts.',
      },
    ];
  } else if (sub === 'Scholarship Forms') {
    benefits = isLoan
      ? [
          'Structured Vidya Lakshmi & JanSamarth education loan portal registration & profile setup',
          'Bank-ready KYC, admission letter, fee structure & co-applicant document checklist review',
          'Clean multi-bank application submission with tracking reference slip',
          `Guided Lucknow Student Desk support with ${timeline} filing turnaround`,
        ]
      : [
          'Complete UP Pre-Matric, Post-Matric & National Scholarship Portal (NSP) fresh and renewal filing',
          'Aadhaar demographic match, NPCI bank-seeding check & Income/Caste certificate verification check',
          'Timely suspect-list status check, correction window update & college hard-copy printout set',
          'Clear tracking of forwarding status from Institute to District Welfare Committee',
        ];
    eligibility = isLoan
      ? [
          'Confirmed admission letter / fee structure from a recognized Indian or overseas institution',
          'Student & parent/co-applicant KYC (Aadhaar, PAN), academic marksheets & income proof',
          'Active mobile number & email for Vidya Lakshmi / JanSamarth OTP verification',
        ]
      : [
          'Enrolled student in eligible Pre-Matric, Post-Matric, UG/PG, ITI, Diploma or professional course',
          'Valid Income Certificate (within family limit), Caste Certificate (where applicable) & Domicile',
          'Aadhaar-linked, NPCI-seeded active bank account in student name (mandatory for DBT credit)',
          'Previous year marksheet, fee receipt & current enrollment/registration number',
        ];
    instructions = isLoan
      ? [
          'Keep your college admission letter, official fee schedule, and parent/co-applicant income proof ready before applying.',
          'Loan sanction and interest terms are decided solely by the respective bank; One Point assists with portal filing and documentation.',
        ]
      : [
          'Verify that your Bank Account is NPCI/Aadhaar-seeded (DBT enabled) — unseeded accounts are the #1 reason for scholarship failure.',
          'After final lock, submit the printed hard copy + supporting documents at your school/college office before the institute deadline.',
          'Never miss the UP Scholarship / NSP correction window if your status shows any pending discrepancy.',
        ];
    faqs = [
      {
        q: isLoan ? 'Does One Point sanction the education loan directly?' : 'Do you handle both fresh applications and scholarship renewals?',
        a: isLoan
          ? 'No — One Point is an independent Student Facilitation Desk. We prepare and submit your Vidya Lakshmi / JanSamarth portal application; final loan sanction rests with your chosen bank.'
          : 'Yes! We handle UP Scholarship Pre-Matric, Post-Matric, Dashmottar, and NSP fresh applications, yearly renewals, NPCI/suspect status checks, and correction-window updates.',
      },
      {
        q: isLoan ? 'Which portals are supported?' : 'Why is hard-copy submission at college necessary after online lock?',
        a: isLoan
          ? 'We assist with official Vidya Lakshmi Portal and JanSamarth National Portal education loan registrations and tracking.'
          : 'After online submission, your institute must verify your marks and fee receipt and forward your form online — we print a clean, college-ready submission set for you.',
      },
    ];
  } else if (sub === 'Admit Card & Results') {
    benefits = [
      'Instant official portal retrieval for Board, University, Entrance & Competitive Exam Admit Cards and Results',
      'Double-check of exam center address, reporting time, roll number & exam-day instructions',
      'Clean laser B&W or color printout plus WhatsApp PDF backup so you never lose your hall ticket',
      `Ultra-fast turnaround (${timeline}) — walk in or request via WhatsApp`,
    ];
    eligibility = [
      'Valid Registration Number / Application Number / Roll Number',
      'Date of Birth or exam portal Login Password / Captcha OTP access',
      'Covers UP Board, CBSE, University Semester Results, NTA (NEET/JEE/CUET), SSC, Railway, Police, Banking & TET',
    ];
    instructions = [
      'Download and print your Admit Card at least 2–3 days before exam day to avoid morning portal traffic.',
      'Check your photo, signature, exam center address, and reporting time immediately on the printout.',
      'Carry an original government photo ID (Aadhaar/PAN/DL) along with your printed Admit Card to the exam hall.',
    ];
    faqs = [
      {
        q: 'What if I forgot my exam registration number or password?',
        a: 'Share your registered mobile number or email ID — our Student Desk can help recover your credentials through the official portal Forgot Password/ID flow.',
      },
      {
        q: 'Do I get both a printed copy and a digital PDF?',
        a: 'Yes! We hand over a crisp laser printout at our desk and can also send the official PDF directly to your WhatsApp.',
      },
    ];
  } else {
    // Student Certificates (Digital IDs vs Board/University Certificates)
    benefits = isDigitalId
      ? [
          'Quick Aadhaar-verified DigiLocker, Academic Bank of Credits (ABC ID) & APAAR ID creation',
          'Instant fetching of verified 10th/12th marksheets & university credit linking',
          'Print-ready ABC / APAAR ID card PDF handed over immediately for college submission',
          `Fast completion (${timeline}) with zero spelling mismatch issues`,
        ]
      : [
          `Guided online portal filing for ${name} with university/board format compliance`,
          'Complete document & fee-slip verification to prevent academic record rejections',
          'Clear tracking of university dispatch, online download, or counter collection steps',
          'Printed acknowledgement slip + PDF record for college/employer proof',
        ];
    eligibility = isDigitalId
      ? [
          'Student Aadhaar card with active Aadhaar-linked mobile number for instant OTP verification',
          'Name and Date of Birth matching between Aadhaar and School/University records',
          'Institution name & admission year / enrollment number (for ABC / APAAR ID linking)',
        ]
      : [
          'Previous marksheets, enrollment/roll number & college/university registration details',
          'Valid student photo ID (Aadhaar) and active mobile number for portal OTP',
          slug === 'duplicate-marksheet-application'
            ? 'FIR / Lost Document report & affidavit (where required by the board/university)'
            : 'Supporting no-dues, passing proof, or college authorization letter (where applicable)',
        ];
    instructions = isDigitalId
      ? [
          'Keep your Aadhaar-registered mobile phone handy to receive the instant DigiLocker / APAAR OTP.',
          'Verify your school/university name carefully while linking your ABC / APAAR ID so academic credits sync properly.',
        ]
      : [
          'Ensure your enrollment number, passing year, and father/mother name match your official marksheets identically.',
          'Official board/university processing fees and dispatch timelines are governed by the respective institution.',
        ];
    faqs = [
      {
        q: isDigitalId ? 'Is Aadhaar-linked mobile mandatory for ABC / APAAR ID?' : `How long does ${name} take after online submission?`,
        a: isDigitalId
          ? 'Yes, DigiLocker, ABC ID, and APAAR ID verify identity via UIDAI Aadhaar OTP. Once OTP is confirmed, your ID generates within minutes.'
          : `Our desk completes portal filing within ${timeline}. Final issuance or dispatch time depends on the respective board or university.`,
      },
      {
        q: 'Will I receive an acknowledgement receipt for college submission?',
        a: 'Yes — you receive the official portal acknowledgement slip/PDF and fee confirmation printout immediately after submission.',
      },
    ];
  }

  return {
    overview: svc.description || `Dedicated Student Corner facilitation for ${name} at One Point Desk, Lucknow.`,
    benefits,
    eligibility,
    processSteps: [
      { title: 'Share Student Details', detail: `Provide required details (${docs.slice(0, 2).join(', ')}) online, via WhatsApp, or at desk.` },
      { title: 'Document & Spec Verification', detail: 'We verify spelling, DOB, category, and resize photos/PDFs to official portal specs.' },
      { title: 'Draft Preview & Portal Filing', detail: 'Confirm details before final submission and official portal fee confirmation.' },
      { title: 'Receipt & Printout Handover', detail: 'Receive official confirmation PDF, fee receipt, and crisp desk printout.' },
    ],
    instructions,
    faqs,
    docs,
    labels: {
      benefitsTitle: 'Student Desk Advantages',
      eligibilityTitle: 'Eligibility & Portal Requirements',
      docsTitle: 'Required Student Documents',
      processTitle: 'Form Filing & Submission Process',
      instructionsTitle: 'Deadline & Accuracy Checklist',
      faqTitle: 'Student Desk FAQs',
      pricingEyebrow: 'Student Desk Fee Breakdown',
      showGovFeeRow: !isDigitalId,
      govFeeLabel: sub === 'Online Exam Forms' ? 'Official Exam / Board Fee' : 'Official Portal / Institution Fee',
      specRowLabel: 'Student Track',
      specRowValue: svc.variant || sub,
      chargeRowLabel: 'One Point Student Desk Fee',
      primaryCta: 'Start Form Request',
      waCta: 'Share Details on WhatsApp',
      noticeTitle: 'Student Facilitation Notice',
      noticeBody: 'One Point Student Desk is an independent assistance center in Lucknow. Official board, university, or exam portal fees are separated from our desk fee, and final approval/results rest with respective institutions.',
      browseRelatedLabel: `More in ${sub}`,
      browseRelatedHref: `student-corner.html?sub=${encodeURIComponent(sub)}`,
      relatedCtaLabel: 'Apply',
    },
    breadcrumbs,
    navActiveKey: 'student-corner',
    priceNote: sanitizePriceNote(
      svc.pricing?.customerPriceNote,
      svc.category,
      'Transparent Student Desk service fee. Official board/university/exam fees (where applicable) are paid at actuals with official receipt.'
    ),
    waMessage: `Hello One Point Student Desk, I need help with ${name}. Please confirm required documents & fee.`,
  };
}

function buildCitizenDeskContent(svc) {
  const slug = String(svc.slug || '').toLowerCase();
  const name = svc.name || 'Digital Service';
  const cat = svc.category || 'Identity Cards';
  const sub = svc.subCategory || cat;
  const timeline = svc.duration || '1–3 working days';
  const isScope = (svc.pricingModel || svc.pricing?.model) === 'starting_from';
  const docs = Array.isArray(svc.requiredDocs) && svc.requiredDocs.length
    ? svc.requiredDocs
    : ['Aadhaar Card / Identity Proof', 'Active Mobile Number', 'Supporting Proof Document'];

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Citizen Services', href: 'services.html' },
    { label: cat, href: `services.html?category=${encodeURIComponent(cat)}` },
    { label: name, href: '' },
  ];

  // Defaults that get richly overridden per desk & sub-domain
  let govFeeLabel = 'Official Government / Portal Fee';
  let eligibilityTitle = 'Applicant Eligibility';
  let processTitle = 'Filing & Verification Process';
  let benefits;
  let eligibility;
  let processSteps;
  let instructions;
  let faqs;

  // 1) IDENTITY CARDS
  if (cat === 'Identity Cards') {
    if (/pan/.test(slug) || sub === 'PAN Card') {
      govFeeLabel = 'Official NSDL / UTIITSL Fee';
      benefits = [
        'Accurate NSDL / UTIITSL PAN form preparation eliminating name & DOB mismatch rejections',
        'Aadhaar e-KYC & supporting proof verification prior to portal submission',
        'Digital e-PAN PDF sent to your email plus physical PAN dispatch tracking',
        `Desk filing completed within ${timeline} with transparent government vs desk fee split`,
      ];
      eligibility = [
        'Indian citizen, minor (with guardian KYC), HUF, firm, or eligible organization',
        'Valid Identity, Address & Date of Birth proof (Aadhaar is widely accepted for e-KYC)',
        'Active mobile number & email ID for OTP verification and e-PAN delivery',
      ];
      processSteps = [
        { title: 'Confirm PAN Request Type', detail: `Share details for ${name} (New, Correction, Reprint, or Aadhaar Link).` },
        { title: 'KYC & Document Match', detail: 'Operator cross-checks exact name spelling, Father name & DOB against Aadhaar.' },
        { title: 'Official Portal Submission', detail: 'Application is filed on NSDL/UTIITSL portal with official acknowledgement number.' },
        { title: 'e-PAN & Card Tracking', detail: 'Receive 15-digit acknowledgement slip, e-PAN copy & India Post dispatch status.' },
      ];
      instructions = [
        'Ensure your Name, Father Name, and Date of Birth match Aadhaar identically so PAN–Aadhaar linking succeeds smoothly.',
        'For PAN correction or reprint, keep a copy or number of your existing PAN card ready.',
        'Physical PAN card delivery via India Post is managed by NSDL/UTIITSL after approval.',
      ];
      faqs = [
        {
          q: `How soon will I receive e-PAN and the physical card for ${name}?`,
          a: `Our desk submits the application within ${timeline}. Digital e-PAN usually arrives via email in 2–5 working days after NSDL/UTIITSL approval, followed by physical card dispatch.`,
        },
        {
          q: 'Are NSDL/UTIITSL official fees shown separately?',
          a: 'Yes — official PAN portal fees and One Point desk facilitation charges are separated clearly on your invoice.',
        },
      ];
    } else if (/aadhaar/.test(slug) || sub === 'Aadhaar Services') {
      govFeeLabel = 'Official UIDAI Portal Fee';
      processTitle = 'Appointment & Order Steps';
      benefits = [
        'Hassle-free UIDAI online appointment booking or official PVC order filing without portal errors',
        'Pre-check of valid PoI / PoA / PoB documents accepted by UIDAI Seva Kendras',
        'SRN / Appointment Slip printout ready for smooth counter visit in Lucknow',
        `Quick desk turnaround (${timeline}) with clear WhatsApp follow-up support`,
      ];
      eligibility = [
        'Valid Aadhaar number / Enrolment ID & active mobile number for UIDAI OTP',
        'Original valid supporting documents matching UIDAI approved PoI/PoA list (for updates)',
        'Applicant presence required at authorized Aadhaar Seva Kendra for biometric updates',
      ];
      processSteps = [
        { title: 'Verify Requirement', detail: `Confirm ${name} details and check UIDAI acceptable supporting proof.` },
        { title: 'OTP & Portal Entry', detail: 'Complete official myAadhaar / UIDAI portal booking or PVC order entry.' },
        { title: 'Slip & SRN Handover', detail: 'Receive your printed appointment slip / Service Request Number (SRN).' },
        { title: 'Status Follow-Up', detail: 'Track your SRN status or India Post Speed Post delivery cleanly.' },
      ];
      instructions = [
        'Important: Biometric updates (fingerprint/iris/photo) and new enrolments happen strictly in-person at an authorized UIDAI Aadhaar Seva Kendra — One Point assists with online slot booking, PVC ordering & document readiness.',
        'Carry original supporting documents (not photocopies) when visiting the booked Aadhaar Seva Kendra slot.',
      ];
      faqs = [
        {
          q: 'Can biometric or mobile number update be done completely online without visiting a center?',
          a: 'No — UIDAI mandates in-person biometric verification at an authorized Aadhaar Seva Kendra. We book your exact Lucknow slot and pre-verify your supporting documents so your visit finishes quickly.',
        },
        {
          q: 'How do I track my official Aadhaar PVC card or update request?',
          a: 'You receive an official UIDAI SRN (Service Request Number) immediately after filing to track status on myAadhaar.',
        },
      ];
    } else if (/voter|epic/.test(slug) || sub === 'Voter ID & Election') {
      govFeeLabel = 'Official ECI Voter Portal Fee';
      benefits = [
        'Accurate Election Commission (NVSP / Voters.eci.gov.in) Form 6, 8, or 6B submission',
        'Correct Assembly Constituency & polling booth mapping for Lucknow & UP addresses',
        'Spec-checked passport photo & age/address proof upload to avoid BLO objections',
        'Reference ID tracking & instant e-EPIC digital Voter ID download support',
      ];
      eligibility = [
        'Indian citizen aged 18 years or above on the qualifying date for new Voter ID (Form 6)',
        'Valid Age Proof and Current Residential Address proof in the constituency',
        'Active mobile number for ECI Voter Portal OTP & e-EPIC download',
      ];
      processSteps = [
        { title: 'Constituency & Form Selection', detail: `Select the right ECI form for ${name} and verify polling area details.` },
        { title: 'Document & Photo Upload', detail: 'Upload crisp age/address proofs and passport photo matching ECI specs.' },
        { title: 'Portal Submission & Reference ID', detail: 'Submit on Voters.eci.gov.in and receive your official tracking Reference ID.' },
        { title: 'BLO Verification & e-EPIC', detail: 'Once ECI approves post-BLO check, download your digital e-EPIC card.' },
      ];
      instructions = [
        'Keep your local address and landmark accurate so the Booth Level Officer (BLO) can verify seamlessly.',
        'For e-EPIC download, your mobile number must be linked with your EPIC record.',
      ];
      faqs = [
        {
          q: 'How long does new Voter ID or correction take?',
          a: 'Our desk completes ECI portal filing the same day; final approval depends on local BLO field verification and ERO roll update timelines.',
        },
        {
          q: 'Is e-EPIC legally valid as Voter ID proof?',
          a: 'Yes — e-EPIC downloaded from the official Election Commission portal is a secure, QR-verifiable digital Voter ID.',
        },
      ];
    } else {
      benefits = [
        `Structured portal application & document check for ${name}`,
        'Pre-submission verification of Aadhaar, family members & supporting records',
        'Official acknowledgement receipt & status tracking through approval',
        `Dedicated Lucknow desk support with ${timeline} filing turnaround`,
      ];
      eligibility = [
        'Eligible resident with valid Aadhaar Card & active mobile number for OTP',
        'Accurate family / disability / identity supporting records as per portal norms',
        'Legible scans of required documents matching current official guidelines',
      ];
      processSteps = [
        { title: 'Document Checklist Review', detail: `Verify required documents (${docs.slice(0, 2).join(', ')}) before filing.` },
        { title: 'Online Portal Entry', detail: 'Desk operator accurately fills applicant & family/identity details.' },
        { title: 'Acknowledgement Handover', detail: 'Receive official portal application number & printed receipt.' },
        { title: 'Approval & Download', detail: 'Download your issued digital card/certificate once verified.' },
      ];
      instructions = [
        'Ensure Aadhaar details match identically across all family or supporting records.',
        'Keep your application reference ID safe for tracking and card download.',
      ];
      faqs = [
        {
          q: `How do I track my ${name} application?`,
          a: 'You receive both the official portal reference number and your One Point Tracking ID (OPDS-...) for live status updates.',
        },
        {
          q: 'What if I am missing a document right now?',
          a: 'Submit your request and upload remaining documents later in your Customer Portal or via WhatsApp (+91 9473946181).',
        },
      ];
    }
  }

  // 2) GOVT CERTIFICATES
  else if (cat === 'Govt Certificates') {
    const isVital = sub === 'Birth, Death & Marriage' || /birth|death|marriage/.test(slug);
    govFeeLabel = isVital ? 'Official CRS / Municipal Fee' : 'Official UP e-District Fee';
    benefits = isVital
      ? [
          `Complete CRS / Nagar Nigam / Registrar portal preparation for ${name}`,
          'Checklist validation for hospital discharge slip, witness IDs, or delayed-registration affidavit',
          'Clean document scanning & error-free spelling verification before upload',
          'Official registration receipt & downloadable QR-verified certificate guidance',
        ]
      : [
          `Official UP e-District portal filing for ${name} (Tehsil / Lekhpal workflow)`,
          'Self-declaration (Svapramanit Ghoshna Patra) preparation & clean document merge included',
          'Accurate Tehsil, Village/Ward & Mohalla mapping for fast Lekhpal verification',
          'QR-verifiable digitally signed certificate printout handed over upon approval',
        ];
    eligibility = isVital
      ? [
          'Applicant / parent / spouse with valid Aadhaar & supporting event record (hospital slip / wedding proof)',
          'Two witness IDs or notary affidavit where required for delayed registration or marriage',
          'Active mobile number for municipal/CRS portal alerts',
        ]
      : [
          'Resident of Uttar Pradesh with valid Aadhaar Card & local address proof (Lucknow / UP)',
          'Signed self-declaration form & supporting proof (Ration Card / Electricity Bill / Salary or Tehsil proof)',
          'Active mobile number for e-District SMS approval updates',
        ];
    processSteps = [
      { title: 'Checklist & Declaration Prep', detail: 'Verify address, spelling & prepare signed declaration/supporting proofs.' },
      { title: 'Official Portal Submission', detail: isVital ? 'File accurately on CRS / Municipal / Marriage registration portal.' : 'File on UP e-District portal with exact Tehsil & Ward mapping.' },
      { title: 'Field / Authority Verification', detail: isVital ? 'Registrar verifies records and issues registration entry.' : 'Lekhpal & Tehsildar verify application digitally on e-District.' },
      { title: 'Digitally Signed Printout', detail: 'Download & print your official QR-verifiable certificate.' },
    ];
    instructions = [
      'Ensure Hindi and English spelling of applicant and father/husband name match Aadhaar & marksheets exactly.',
      isVital
        ? 'Delayed Birth/Death registrations (beyond 1 year) require an SDM order / notary affidavit — ask our desk for the exact format.'
        : 'Keep your phone reachable in case the area Lekhpal calls for quick local verification.',
    ];
    faqs = [
      {
        q: `Is the ${name} issued through e-District / CRS legally valid everywhere?`,
        a: 'Yes — every certificate carries an official government registration number and QR code verifiable online on UP e-District / CRS portals for scholarships, admissions, and government schemes.',
      },
      {
        q: `How long does approval take for ${name}?`,
        a: `Our desk files your application immediately. Official Lekhpal/Tehsildar or Registrar approval typically takes ${timeline} depending on local verification queue.`,
      },
    ];
  }

  // 3) PASSPORT & PCC
  else if (cat === 'Passport & PCC') {
    const isPcc = slug.includes('pcc') || sub === 'Police Clearance (PCC)';
    govFeeLabel = 'Official Passport Seva (MEA) Fee';
    processTitle = 'PSK Appointment & Filing Process';
    benefits = [
      `Accurate Passport Seva Portal (passportindia.gov.in) filing for ${name}`,
      'Complete ECR vs ECNR check, Annexure guidance & exact Lucknow PSK / POPSK slot booking',
      'Zero spelling or police-station jurisdiction mistakes that delay police verification',
      'Printed ARN Appointment Receipt & organized document folder checklist for PSK counter',
    ];
    eligibility = isPcc
      ? [
          'Indian citizen holding a valid Indian Passport requiring Police Clearance for overseas employment, visa, or residency',
          'Current residential address proof & passport copy',
          'In-person biometric/document verification at PSK Lucknow on the booked slot',
        ]
      : [
          'Indian citizen with valid Proof of Identity, Current Address & Date of Birth (Aadhaar, PAN, 10th Marksheet / Birth Certificate)',
          '10th pass marksheet or higher degree for Non-ECR (ECNR) status eligibility',
          'In-person visit to Passport Seva Kendra (PSK) on the scheduled date with original documents',
        ];
    processSteps = [
      { title: 'Document & ECNR Check', detail: 'Verify exact name, DOB, Police Station jurisdiction & ECNR eligibility.' },
      { title: 'Passport Seva Filing', detail: `Complete online ${name} application & pay official MEA portal fee.` },
      { title: 'PSK Slot Booking', detail: 'Book convenient Passport Seva Kendra (PSK Lucknow / POPSK) date & print ARN slip.' },
      { title: 'PSK Visit & Police Verification', detail: 'Visit PSK with original documents; track police verification & Speed Post dispatch.' },
    ];
    instructions = [
      'Carry ALL ORIGINAL documents (plus self-attested photocopies) to your PSK appointment — digital photos on phone are not accepted at PSK counters.',
      'Ensure your Police Station name matches your current residential address accurately to prevent adverse police verification.',
      'For Minor Passports, Annexure D signed by both parents and parents’ valid passports/IDs are required.',
    ];
    faqs = [
      {
        q: 'Do I have to visit the Passport Seva Kendra in person?',
        a: 'Yes — MEA requires in-person biometric capture and original document check at PSK. We complete your entire online file, book the earliest convenient Lucknow PSK slot, and prepare your exact document checklist.',
      },
      {
        q: 'What is the difference between Normal and Tatkaal Passport?',
        a: 'Normal passports undergo pre-dispatch police verification (typically 2–4 weeks), whereas Tatkaal prioritizes faster printing & dispatch (usually 3–7 days) with higher MEA fee and 3 supporting ID proofs.',
      },
    ];
  }

  // 4) DRIVING & RTO
  else if (cat === 'Driving & RTO') {
    const isHsrp = /hsrp|number-plate/.test(slug);
    const isChallan = /challan/.test(slug);
    const isRc = /\brc\b|rc-|vehicle|noc|hypothecation/.test(slug);
    govFeeLabel = isChallan ? 'Official Traffic Challan Amount' : 'Official Parivahan / RTO Fee';
    eligibilityTitle = isRc || isHsrp ? 'Vehicle & Owner Requirements' : 'Applicant & RTO Requirements';
    processTitle = 'Parivahan Portal & RTO Workflow';

    benefits = isHsrp
      ? [
          'Official BookMyHSRP / OEM High Security Registration Plate & colour-coded fuel sticker booking',
          'Accurate Chassis Number, Engine Number & registration validation to avoid fitment rejection',
          'Convenient Lucknow dealer fitment slot or home-delivery scheduling',
          'Official payment & fitment appointment receipt printed immediately',
        ]
      : isChallan
        ? [
            'Instant Parivahan & UP Traffic e-Challan lookup by Vehicle Number or DL Number',
            'Guided online challan settlement & Lok Adalat / court-status clarity where applicable',
            'Official verified payment receipt printout to keep in your vehicle records',
            `Fast desk resolution (${timeline}) with clear fee transparency`,
          ]
        : isRc
          ? [
              `Vahan Parivahan online filing for ${name} (Form 29/30, NOC, Hypothecation, or RC download)`,
              'Chassis/Engine verification, insurance & PUC validity check before RTO submission',
              'Clear RTO fee receipt & physical file checklist for Lucknow ARTO submission',
              `Guided facilitation (${timeline}) with step-by-step tracking`,
            ]
          : [
              `Official Sarathi Parivahan filing for ${name} (Lucknow UP32 & UP RTOs)`,
              'Aadhaar e-KYC contactless flow or convenient RTO driving test slot booking',
              'Form 1 / Form 1A medical guidance (for age 40+ or commercial class) & document upload',
              'Application receipt, LL/DL test prep tips & smart-card dispatch tracking',
            ];

    eligibility = isHsrp
      ? [
          'Valid Vehicle Registration Certificate (RC) showing exact Registration, Chassis & Engine numbers',
          'Active mobile number linked with Vahan portal for OTP & fitment SMS',
        ]
      : isChallan
        ? [
            'Vehicle Registration Number (e.g., UP32...) or Driving Licence / Challan Number',
            'Active mobile number for Parivahan OTP verification',
          ]
        : isRc
          ? [
              'Valid Vehicle RC, active Insurance & valid PUC certificate',
              'Buyer & Seller Aadhaar/PAN KYC (for RC Ownership Transfer) or Bank Form 35 (for Hypothecation Termination)',
              'Mobile number linked on Vahan portal for e-Sign / OTP',
            ]
          : [
              'Minimum age 18 years for LMV / MCWG (16 years for gearless up to 50cc; 20 years for transport class)',
              'Valid Identity, Age & Address proof (Aadhaar with linked mobile for fast e-KYC)',
              'Form 1A Medical Certificate from a registered doctor if applicant is 40+ years or applying for renewal/commercial DL',
            ];

    processSteps = [
      { title: 'Parivahan Verification', detail: `Verify ${isRc || isHsrp ? 'RC, Chassis & Engine details' : 'Aadhaar, age & RTO jurisdiction (e.g., UP32 Lucknow)'}.` },
      { title: 'Portal Form & Upload', detail: 'Complete Sarathi/Vahan/HSRP form entry and upload compliant documents.' },
      { title: 'Official Fee & Slot', detail: 'Confirm official Parivahan/RTO fee receipt and book required RTO/fitment slot.' },
      { title: 'Receipt & Tracking', detail: 'Receive official application slip & live status tracking until completion.' },
    ];
    instructions = [
      isHsrp
        ? 'Double-check the last 5 digits of your Chassis & Engine Number directly from your RC — mismatched entries cannot be fitted by dealers.'
        : isChallan
          ? 'Court-forwarded challans require virtual court / Lok Adalat settlement; our desk checks exact status before payment.'
          : 'For Driving Licence tests at RTO, carry original Learner Licence, Aadhaar, appointment receipt, and a valid insured vehicle.',
    ];
    faqs = [
      {
        q: isHsrp ? 'Where will my HSRP number plate be fitted?' : isChallan ? 'Will the challan clear immediately on mParivahan after payment?' : 'Is visiting the RTO mandatory for Driving Licence?',
        a: isHsrp
          ? 'You can choose an authorized vehicle dealer location in Lucknow (or home fitment where available for your PIN code) during booking.'
          : isChallan
            ? 'Online Parivahan challans update immediately with an official payment receipt; court-disposed challans reflect once processed by the virtual court.'
            : 'Learner Licence (Aadhaar e-KYC) can be completed online from home/desk, while permanent Driving Licence requires an in-person driving skill test at your local RTO.',
      },
      {
        q: 'Are official Parivahan / RTO government fees separate?',
        a: 'Yes — official Parivahan statutory fees and One Point desk facilitation charges are transparently itemized.',
      },
    ];
  }

  // 5) RATION & WELFARE
  else if (cat === 'Ration & Welfare') {
    const isAyushman = /ayushman/.test(slug);
    const isRation = /ration/.test(slug) || (sub === 'Ration Card' && !isAyushman);
    govFeeLabel = isAyushman ? 'Official PMJAY Portal Fee' : 'Official FCS UP / Welfare Portal Fee';

    benefits = isAyushman
      ? [
          'Instant PM-JAY / State Ayushman Bharat eligibility & family list verification',
          'Aadhaar OTP / e-KYC verification and Golden Card download for ₹5 Lakh cashless hospital cover',
          'Clean printed / PVC-ready Ayushman Card handover at our Lucknow Suvidha Kendra',
          `Fast completion (${timeline}) with clear guidance for family members`,
        ]
      : isRation
        ? [
            `Official UP FCS (fcs.up.gov.in) filing for ${name} — new card, unit addition, deletion, or Aadhaar seeding`,
            'Family head (female member) & all-member Aadhaar verification to prevent NFSA rejections',
            'Clean printed check-slip & final lock receipt for Supply Inspector / Tehsil verification',
            `Dedicated Lucknow Suvidha Kendra support (${timeline})`,
          ]
        : [
            `Official CSC / State Welfare portal filing for ${name} (Pension, PM-Kisan, e-Shram, or Labour Card)`,
            'Aadhaar e-KYC, NPCI bank-seeding & Income/Land/Age document check to prevent DBT bounce',
            'Official registration slip & clean card printout handed over at desk',
            'Ongoing status tracking & beneficiary verification assistance',
          ];

    eligibility = isAyushman
      ? [
          'Listed in SECC / Antyodaya / Eligible Priority Household (6+ unit Ration Card) or Senior Citizen 70+ scheme',
          'Aadhaar Card with active mobile number for OTP / e-KYC verification',
          'Ration Card / Family ID reference for household matching',
        ]
      : isRation
        ? [
            'Permanent UP resident household meeting NFSA / Antyodaya / Patra Grihasthi income norms',
            'Aadhaar cards of Head of Family (senior-most female member) & all family units',
            'Income Certificate, Bank Passbook & passport photo of Head of Family',
          ]
        : [
            'Applicant meeting respective scheme criteria (age for Old Age Pension, farmer land record for PM-Kisan, unorganized worker for e-Shram/Labour Card)',
            'Aadhaar-linked active bank account (NPCI/DBT seeded) for direct benefit transfer',
            'Supporting certificate (Income / Death / Disability / Khatauni) as required by scheme',
          ];

    processSteps = [
      { title: 'Eligibility & Record Check', detail: `Verify ${isAyushman ? 'PMJAY beneficiary list & Aadhaar' : 'household KYC, bank passbook & supporting proof'}.` },
      { title: 'Portal Application & e-KYC', detail: 'Complete official portal filing and Aadhaar OTP verification.' },
      { title: 'Receipt & Submission Copy', detail: 'Receive official registration slip / check-slip printout.' },
      { title: 'Card Download & Tracking', detail: 'Track approval and collect your printed card or benefit status update.' },
    ];
    instructions = [
      'Ensure your bank account is Aadhaar-seeded (NPCI DBT enabled) so pensions or PM-Kisan installments credit smoothly.',
      isRation
        ? 'After Ration Card online submission, submit the printed final slip with KYC copies at your Block/Tehsil Supply Office where required.'
        : 'Keep your Aadhaar-linked phone available during e-KYC verification.',
    ];
    faqs = [
      {
        q: isAyushman ? 'Who is eligible for Ayushman Card in Uttar Pradesh?' : `How do I check status after applying for ${name}?`,
        a: isAyushman
          ? 'Families in the SECC database, Antyodaya card holders, Eligible Priority Households (6+ units), and all Senior Citizens aged 70+ (under Ayushman Vaya Vandana) are eligible — our desk checks eligibility instantly.'
          : 'We give you your official registration number plus your One Point Tracking ID so you can check live status anytime or message us on WhatsApp.',
      },
      {
        q: 'Can elderly family members get assisted desk help in Lucknow?',
        a: 'Yes — walk into One Point Suvidha Kendra, Milan Tower, Kursi Road, Lucknow (Mon–Sat, 9 AM–8 PM) for full guided assistance.',
      },
    ];
  }

  // 6) POLICE & LEGAL
  else if (cat === 'Police & Legal') {
    const isLegal = sub === 'Legal & Court Drafting' || /legal|draft|affidavit/.test(slug);
    const isCyber = /cyber|fir|complaint|lost|cpgrams|grievance/.test(slug);
    govFeeLabel = isLegal ? 'Stamp / Notary Charges (If Applicable)' : 'Official UPCOP / Portal Fee';
    processTitle = isLegal ? 'Drafting & Printout Workflow' : 'Filing & Verification Process';

    benefits = isLegal
      ? [
          'Clear, legally structured Hindi/English drafting for affidavits, rent agreements, declarations & applications',
          'Custom clause review matching your exact court, bank, college, or property requirement',
          'Clean print-ready Word/PDF & stamp-paper-aligned formatting ready for notarization',
          `Quick turnaround (${timeline}) with revisions included before final print`,
        ]
      : isCyber
        ? [
            `Structured official portal filing for ${name} (UPCOP / cybercrime.gov.in / CPGRAMS)`,
            'Chronological incident summary & transaction/evidence screenshot compilation',
            'Instant official complaint/acknowledgement number printout for bank or police follow-up',
            'Confidential, respectful citizen assistance at our Lucknow desk',
          ]
        : [
            `Official UP Police (UPCOP) online filing for ${name} (Character, Tenant, or Domestic Staff)`,
            'Accurate Thana (Police Station) & jurisdiction selection for Lucknow & UP addresses',
            'Proper photo & ID upload with official challan receipt for smooth police verification',
            'Digitally verified Police Clearance printout once approved by SP/DCP office',
          ];

    eligibility = isLegal
      ? [
          'Clear identity details (Aadhaar/PAN) of executing party/parties',
          'Exact facts, dates, address, or specimen format required by your bank/college/office',
        ]
      : [
          'Valid Identity & Current Address Proof (Aadhaar / Voter ID / Passport)',
          'Recent passport photograph & active mobile number for UPCOP / portal OTP',
          isCyber
            ? 'Transaction UTR/bank statement, screenshots, or lost document details (for Cyber/FIR/Lost Report)'
            : 'Landlord & Tenant / Employer & Staff KYC details (for Tenant or Domestic Staff verification)',
        ];

    processSteps = [
      { title: 'Details & Proof Check', detail: 'Review facts, exact Thana/jurisdiction, or required drafting format.' },
      { title: 'Preparation & Portal Entry', detail: isLegal ? 'Draft document cleanly and confirm every line with you.' : 'Submit accurately on official UPCOP / Cyber / Grievance portal.' },
      { title: 'Receipt & Acknowledgement', detail: 'Receive printed official acknowledgement / formatted draft copy.' },
      { title: 'Follow-Up & Certificate', detail: isLegal ? 'Ready for notary/stamp execution.' : 'Track verification & download digitally signed certificate/report.' },
    ];
    instructions = [
      isCyber
        ? 'For active financial cyber fraud, immediately call National Helpline 1930 first to freeze fraudulent transfers, then complete detailed portal evidence filing.'
        : isLegal
          ? 'Notarization / e-Stamp attestation is carried out by a licensed Notary/Advocate — One Point prepares accurate drafts and printouts.'
          : 'For UPCOP Police Verification, keep your mobile active for local Police Station verification calls.',
    ];
    faqs = [
      {
        q: isLegal ? 'Can you draft in both Hindi and English?' : `How long does police verification take for ${name}?`,
        a: isLegal
          ? 'Yes — we draft clean affidavits, declarations, rent agreements, and formal applications in both English and Hindi.'
          : `Portal filing is completed within ${timeline}. Local Thana & SP/DCP office approval typically takes 7–15 days depending on verification queue.`,
      },
      {
        q: 'Is my personal information kept confidential?',
        a: 'Yes — all police, grievance, and legal drafting details are handled strictly confidentially at our desk.',
      },
    ];
  }

  // 7) BUSINESS, TAX & GST
  else {
    const isLicense = sub === 'FSSAI, Shop & IEC Licenses' || /fssai|shop|iec/.test(slug);
    const isTmDsc = sub === 'Trademark & DSC' || /trademark|dsc|digital-signature/.test(slug);
    const isCompany = sub === 'Company & MSME Setup' || /company|llp|msme|udyam|partnership/.test(slug);
    govFeeLabel = isTmDsc ? 'Official IP India / CA Token Fee' : isCompany ? 'Official MCA / Govt Portal Fee' : 'Official Portal / Statutory Fee';
    eligibilityTitle = 'Business / Entity Eligibility';
    processTitle = 'Registration & Compliance Workflow';

    benefits = isTmDsc
      ? [
          slug.includes('trademark')
            ? 'Comprehensive Trademark class search & IP India TM-A application preparation to avoid objections'
            : 'Fast Class 3 Digital Signature Certificate (DSC) e-KYC & USB crypto token activation',
          'Accurate proprietor/company/MSME fee-tier selection (50% govt fee rebate for MSME on Trademark)',
          'Official filing receipt & live application status updates',
          `Dedicated Lucknow Business Desk guidance (${timeline})`,
        ]
      : isLicense
        ? [
            `End-to-end portal filing for ${name} (FoSCoS FSSAI / UP Labour Shop Act / DGFT IEC)`,
            'Correct business category, food-kind / NIC code & premises proof validation',
            'Official licence certificate PDF & framed-ready high-resolution printout option',
            `Transparent government vs desk fee split with ${timeline} filing turnaround`,
          ]
        : isCompany
          ? [
              `Structured ${name} setup covering Udyam MSME, Partnership, LLP, or MCA SPICe+ filing`,
              'Exact NIC business activity code selection, name availability check & director/partner KYC verification',
              'Official registration certificate, PAN/TAN/Udyam download & compliance calendar guidance',
              'Single Lucknow Business Desk contact for GST, bank-opening docs & ongoing filings',
            ]
          : [
              `Accurate ${name} preparation covering GSTIN registration, returns, ITR, AIS/TIS & Form 26AS reconciliation`,
              'Pre-filing verification of HSN/SAC codes, bank proof, address NOC & tax deductions',
              'Official ARN / ITR-V acknowledgement PDF delivered cleanly to your Portal & email',
              'Zero clerical mismatch notices with ongoing compliance reminders from our Lucknow Business Desk',
            ];

    eligibility = [
      'Individual proprietor, freelancer, partnership firm, LLP, or private/public company with valid PAN & Aadhaar',
      'Active business or personal bank account details (cancelled cheque / bank statement)',
      'Valid business premises address proof (Electricity Bill + Rent Agreement / Property NOC where required)',
    ];
    processSteps = [
      { title: 'Scope & Document Review', detail: `Verify entity type, PAN/Aadhaar KYC & premises proof for ${name}.` },
      { title: 'Draft Computation / Form Prep', detail: 'Prepare portal form, NIC/HSN codes, or tax computation and share summary.' },
      { title: 'Official Portal Filing & OTP', detail: 'Complete e-Verification/submission on GST, Income Tax, MCA, Udyam, or FoSCoS portal.' },
      { title: 'Certificate / ARN Handover', detail: 'Deliver official certificate, ARN/ITR-V acknowledgement & GST invoice.' },
    ];
    instructions = [
      'Ensure your PAN, Aadhaar, and Bank Account name match cleanly to prevent portal e-Verification failures.',
      'For rented shop/office addresses (GST, FSSAI, Shop Act), keep a clear Rent Agreement + latest Electricity Bill + Owner NOC ready.',
      'Keep timely monthly/quarterly GST return and annual ITR deadlines in mind to avoid statutory late fees.',
    ];
    faqs = [
      {
        q: `Are government portal fees included in the ${name} price?`,
        a: 'Where a statutory government fee applies (such as FSSAI, Trademark, or MCA filings), it is transparently separated from One Point’s professional facilitation fee — never hidden.',
      },
      {
        q: 'Can you assist with ongoing GST returns or annual ITR after registration?',
        a: 'Yes! Our Lucknow Business Desk handles monthly/quarterly GST returns, ITR filings, AIS/TIS checks, MSME updates, and licence renewals under one roof.',
      },
      {
        q: 'Do I get an official invoice for business accounting?',
        a: 'Yes — every order includes a clear receipt/invoice downloadable anytime from your Customer Portal.',
      },
    ];
  }

  return {
    overview: svc.description || `Guided filing, document verification, and official portal facilitation for ${name} at One Point Desk, Lucknow.`,
    benefits,
    eligibility,
    processSteps,
    instructions,
    faqs,
    docs,
    labels: {
      benefitsTitle: 'Key Advantages',
      eligibilityTitle,
      docsTitle: 'Required Documents Checklist',
      processTitle,
      instructionsTitle: 'Important Filing Notes',
      faqTitle: 'Service FAQs',
      pricingEyebrow: 'Transparent Fee Breakdown',
      showGovFeeRow: true,
      govFeeLabel,
      specRowLabel: 'Service Desk',
      specRowValue: sub,
      chargeRowLabel: 'One Point Service Charge',
      primaryCta: isScope ? 'Request Quote' : 'Apply Now',
      waCta: 'Ask Specialist on WhatsApp',
      noticeTitle: 'Transparency Notice',
      noticeBody: 'Official government/portal fees are separated from One Point facilitation charges. One Point Digital Services is an independent assisted-service center in Lucknow and final approval depends solely on respective official authorities.',
      browseRelatedLabel: `All ${cat}`,
      browseRelatedHref: `services.html?category=${encodeURIComponent(cat)}`,
      relatedCtaLabel: 'Apply',
    },
    breadcrumbs,
    navActiveKey: 'services',
    priceNote: sanitizePriceNote(
      svc.pricing?.customerPriceNote,
      svc.category,
      isScope
        ? 'Starting rate — exact scope and official statutory fees (if any) are confirmed clearly before filing.'
        : 'Transparent desk pricing with official government/portal fees itemized separately.'
    ),
    waMessage: `Hello One Point Desk, I want assistance with ${name}. Please confirm documents & total fee.`,
  };
}

export function buildServiceRichContent(service) {
  const svc = service || {};
  const cat = svc.category || 'Identity Cards';

  let generated;
  if (cat === 'Print & Custom Studio') {
    generated = buildPrintStudioContent(svc);
  } else if (cat === 'Education & Career') {
    generated = buildStudentCornerContent(svc);
  } else {
    generated = buildCitizenDeskContent(svc);
  }

  // Respect any explicit per-service DB overrides if populated in future
  return {
    ...generated,
    overview: svc.description || generated.overview,
    benefits: Array.isArray(svc.benefits) && svc.benefits.length ? svc.benefits : generated.benefits,
    eligibility: Array.isArray(svc.eligibility) && svc.eligibility.length ? svc.eligibility : generated.eligibility,
    processSteps: Array.isArray(svc.processSteps) && svc.processSteps.length ? svc.processSteps : generated.processSteps,
    instructions: Array.isArray(svc.instructions) && svc.instructions.length ? svc.instructions : generated.instructions,
    faqs: Array.isArray(svc.faqs) && svc.faqs.length ? svc.faqs : generated.faqs,
    docs: Array.isArray(svc.requiredDocs) && svc.requiredDocs.length ? svc.requiredDocs : generated.docs,
  };
}
