(function (root, factory) {
  const rules = factory();
  if (typeof module === 'object' && module.exports) module.exports = rules;
  else root.OPDSServicePolicy = rules;
})(typeof window === 'object' ? window : globalThis, function () {
  'use strict';
  const aliases = Object.freeze({
    'fssai-license': 'fssai',
    'fssai-basic': 'fssai',
    'trademark-registration': 'trademark',
    'trademark-filing': 'trademark',
    'pension-assistance': 'pension',
    'pension-welfare-schemes': 'pension',
    'pension-welfare-schemes-assistance': 'pension',
    'general-support': 'jan-seva',
    'pan-card': 'new-pan',
    'aadhaar': 'aadhaar-appointment-assistance',
    'aadhaar-services-assistance': 'aadhaar-appointment-assistance',
    'aadhaar-new-enrolment-assistance': 'aadhaar-new-enrolment-appointment',
    'aadhaar-update-correction-assistance': 'aadhaar-update-appointment',
    'voter-card': 'voter-id',
    'voter-id-registration': 'voter-id',
    'voter-id-new-enrollment': 'voter-id',
    'new-voter-id-registration-form-6': 'voter-id',
    'voter-id-correction-and-update-form-8': 'voter-id-correction',
    'constituency-transfer-and-shift-form-8': 'voter-id-transfer',
    'voter-id-address': 'voter-id-transfer',
    'duplicate-voter-card-replacement-form-8': 'replacement-voter-id',
    'e-epic-download-assistance': 'e-epic-download',
    'e-epic-official-digital-download': 'e-epic-download',
    'state-certificates-civil-registration': 'state-certificates',
    'fresh-passport': 'passport-assistance',
    'fresh-passport-assistance': 'passport-assistance',
    'fresh-passport-application-assistance': 'passport-assistance',
    'tatkaal-passport-help': 'tatkal-passport',
    'tatkaal-passport-processing-help': 'tatkal-passport',
    'passport-renewal-reissue': 'passport-renewal',
    'passport-renewal-re-issue-support': 'passport-renewal',
    'minor-passport-application-support': 'minor-passport-support',
    'police-clearance-certificate-pcc-guidance': 'pcc-guidance',
    'ration-card-assistance': 'ration-card',
    'new-ration-card-application-assistance': 'ration-card',
    'ayushman': 'ayushman-card',
    'police-help': 'citizen-security-cybercrime-police-help',
    'legal-drafting-court-services': 'legal-drafting',
    'gst-new-registration': 'gst-registration',
    'income-tax-assistance': 'income-tax',
    'private-limited': 'company-registration',
    'business-registration-corporate-setup': 'business-registration',
    'shop-license-new': 'shop-license',
    'iec-registration': 'iec-code',
    'dsc-class-2': 'digital-signature',
    'photocopy-printing': 'bw-photocopy',
    'lamination': 'standard-laminate'
  });
  const unique = values => [...new Set(values.filter(value => typeof value === 'string' && value.trim()).map(value => value.trim()))];
  const docs = item => Array.isArray(item?.requiredDocs) ? item.requiredDocs : [];
  function resolve(catalog, slug, type = 'service') {
    if (!catalog || !slug) return null;
    if (type === 'service') slug = aliases[slug] || slug;
    let effectiveSlug = slug;
    const list = type === 'product' ? catalog.products || [] : catalog.services || [];
    if (type === 'service' && !list.some(item => item.slug === effectiveSlug)) {
      if (slug === 'unknown-service' || String(slug).startsWith('unknown-')) return null;
      const s = String(slug || '').toLowerCase();
      if (/exam|recruitment|admission|cgl|chsl|mts|rrb|ibps|upsc|neet|jee|cuet|tet|police|apprentice|special-govt|bank|agnipath|officer|entrance|school|college|quota|counselling|seat/i.test(s)) {
        effectiveSlug = 'exam-form-filling';
      } else if (/scholarship|fellowship/i.test(s)) {
        effectiveSlug = 'scholarship-form';
      } else if (/university|degree|transcript|marksheet|bonafide|migration|convocation|scrutiny|revaluation|semester/i.test(s)) {
        effectiveSlug = 'university-services';
      } else if (/resume|cv|biodata|cover-letter|sop|lor|portfolio|interview|linkedin/i.test(s)) {
        effectiveSlug = 'resume-builder';
      } else if (/admit-card|hall-ticket|roll-no/i.test(s)) {
        effectiveSlug = 'admit-card-download';
      } else if (/result|score-card|rank-card|merit-list/i.test(s)) {
        effectiveSlug = 'result-download';
      } else if (/passport/i.test(s)) {
        effectiveSlug = 'passport-assistance';
      } else if (/pension/i.test(s)) {
        effectiveSlug = 'pension';
      } else if (/gst|gstr/i.test(s)) {
        effectiveSlug = 'gst-registration';
      } else if (/msme|udyam/i.test(s)) {
        effectiveSlug = 'msme-registration';
      } else if (/company|firm|partnership|din|startup|incorporation|proprietorship|llp/i.test(s)) {
        effectiveSlug = 'company-registration';
      } else if (/trademark/i.test(s)) {
        effectiveSlug = 'trademark';
      } else if (/fssai/i.test(s)) {
        effectiveSlug = 'fssai';
      } else if (/cyber|crime|grievance|lost-doc|police-help/i.test(s)) {
        effectiveSlug = 'citizen-security-cybercrime-police-help';
      } else if (/transport|driving|licence|license|rc-|vehicle|challan|hsrp|rto/i.test(s)) {
        effectiveSlug = 'jan-seva';
      } else if (/certificate|caste|income|domicile|birth|death|marriage|udid|disability/i.test(s)) {
        effectiveSlug = 'income-certificate';
      } else if (/tuition|fee|payment|hostel|mess|receipt|banking/i.test(s)) {
        effectiveSlug = 'banking';
      } else if (/aadhaar|ration|digilocker|apaar|otr|erp|lms|email|account|pan|itr|tax|26as|ais|tis/i.test(s)) {
        effectiveSlug = 'jan-seva';
      } else {
        effectiveSlug = 'jan-seva';
      }
    }
    const main = list.find(item => item.slug === effectiveSlug && item.active !== false);
    const variant = type === 'service' ? (catalog.serviceVariants || []).find(item => item.slug === effectiveSlug && item.active !== false) : null;
    const selected = variant || main;
    if (!selected) return null;
    // Variant pricing follows the backend's exact-slug precedence. Same-ID main
    // requirements are retained too, so generic variant defaults cannot relax them.
    const required = unique([...docs(selected), ...docs(main), ...(main?.serviceDna?.documentLayer?.required || [])]);
    const optional = unique(main?.serviceDna?.documentLayer?.optional || []).filter(label => !required.includes(label));
    const model = type === 'product' ? 'catalog_product' : selected.pricingModel || selected.pricing?.model || 'unconfirmed';
    const policy = {
      version: 1, id: slug, type, name: selected.name, parentId: variant?.parentSlug || null,
      fields: { required: ['name', 'phone', 'email'], optional: ['address'], conditional: [] },
      pricing: { model, amount: Number(selected.pricing?.payableAmount ?? selected.price ?? 0),
        includesGovernmentFee: selected.pricing?.includesGovernmentFee === true,
        displayPrice: selected.displayPrice || selected.pricing?.displayPrice || '',
        note: selected.pricing?.customerPriceNote || '',
        label: model === 'starting_from' ? 'Starting price' : model === 'service_charge_plus_actual' ? 'Service charge' : 'Total fee' },
      purchase: { mode: model === 'starting_from' ? 'scope_review' : model === 'service_charge_plus_actual' ? 'assistance_plus_actual' : type === 'product' ? 'catalog_product' : model === 'all_inclusive' ? 'fixed_service' : 'unconfirmed',
        finalScopeConfirmed: model === 'all_inclusive', configurationRules: type === 'product' ? 'unconfirmed' : null },
      documents: { required, optional, conditional: main?.serviceDna?.documentLayer?.conditional || [],
        submission: 'existing_upload_or_whatsapp_later', fulfilmentReviewRequired: true,
        source: variant && main ? 'exact_variant_and_same_id_main' : 'exact_catalog_item' },
      fulfilment: { duration: selected.duration || main?.duration || '', deliveryType: 'unconfirmed' },
      reviewNeeded: ['eligibility', 'document_deferral_per_service', 'delivery_type',
        ...(model === 'starting_from' ? ['scope_and_quote_approval'] : []),
        ...(type === 'product' ? ['configuration_and_quantity_pricing'] : [])]
    };
    return { ...selected, type, policy };
  }
  function validateApplicant(input = {}) {
    const errors = [];
    if (!String(input.name || '').trim()) errors.push('Customer name is required.');
    if (String(input.phone || '').replace(/\D/g, '').length < 10) errors.push('A valid phone number is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(input.email || '').trim())) errors.push('A valid email address is required.');
    return errors;
  }
  return Object.freeze({ resolve, validateApplicant, aliases });
});
