// ─── Centralized Dynamic Pricing Engine ─────────────────────────────────────
// Cleanly separates Official Govt/Third-Party Fees, One Point Service Charges,
// Optional Add-ons, Taxes, and Final Payable / Estimated Amount.
// IMPORTANT: Backend always recalculates and validates authoritative totals.

function toNumber(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function formatInr(amount) {
  const num = Math.round(toNumber(amount, 0));
  return `₹${num.toLocaleString('en-IN')}`;
}

export function isFieldVisible(field, formState) {
  if (!field) return false;
  if (typeof field.showIf === 'function') {
    try {
      return Boolean(field.showIf(formState || {}));
    } catch {
      return true;
    }
  }
  return true;
}

function collectVisibleSpecPairs(config, formState) {
  const pairs = [];
  if (!config || !Array.isArray(config.fields)) return pairs;
  for (const field of config.fields) {
    if (!isFieldVisible(field, formState)) continue;
    const raw = formState?.[field.key];
    if (raw === undefined || raw === null || raw === '') continue;
    if (field.type === 'checkbox') {
      if (raw) pairs.push([field.summaryLabel || field.label, 'Yes']);
      continue;
    }
    if (field.type === 'pills' || field.type === 'radio' || field.type === 'swatches') {
      const opt = Array.isArray(field.options)
        ? field.options.find((o) => String(o.value) === String(raw))
        : null;
      pairs.push([field.summaryLabel || field.label, opt ? opt.label : String(raw)]);
      continue;
    }
    if (field.type === 'select') {
      const opt = Array.isArray(field.options)
        ? field.options.find((o) => String(typeof o === 'object' ? o.value : o) === String(raw))
        : null;
      const display = opt ? (typeof opt === 'object' ? opt.label : opt) : String(raw);
      pairs.push([field.summaryLabel || field.label, display]);
      continue;
    }
    if (field.type === 'qty') {
      const n = Math.max(field.min || 1, toNumber(raw, 1));
      pairs.push([field.summaryLabel || field.label, `${n}`]);
      continue;
    }
    const text = String(raw).trim();
    if (text) pairs.push([field.summaryLabel || field.label, text]);
  }
  return pairs;
}

export function calculateServicePricing(service, config, formState = {}, liveQuote = null) {
  const basePrice = Math.max(0, toNumber(service?.price, 0));
  const rawModel = String(service?.pricingModel || service?.pricing?.model || 'all_inclusive').toLowerCase();

  let pricingModel = rawModel;
  if (basePrice === 0 && rawModel !== 'service_charge_plus_actual') {
    pricingModel = 'free';
  } else if (!['all_inclusive', 'service_charge_plus_actual', 'starting_from', 'free'].includes(pricingModel)) {
    pricingModel = 'all_inclusive';
  }

  const isScopeReview = pricingModel === 'starting_from';
  const isFreeService = pricingModel === 'free';
  const hideGovtFee = Boolean(config?.hideGovtFee);

  // Official government / portal fee — read strictly from catalog/backend, NEVER invented
  const rawOfficialFee = toNumber(
    service?.governmentFee ?? service?.pricing?.governmentFee ?? 0,
    0
  );
  const officialFee = hideGovtFee ? 0 : Math.max(0, rawOfficialFee);
  const officialFeeLabel = hideGovtFee
    ? ''
    : officialFee > 0
      ? formatInr(officialFee)
      : pricingModel === 'service_charge_plus_actual'
        ? 'As Actual (Govt Portal)'
        : '₹0 / As Actual';

  // Use custom blueprint calculator when provided (e.g., Print & Custom Studio)
  if (config && typeof config.calculate === 'function') {
    const custom = config.calculate(formState, service) || {};
    const customLines = Array.isArray(custom.lines) ? custom.lines : [];
    const customSpecs = Array.isArray(custom.specPairs)
      ? custom.specPairs
      : collectVisibleSpecPairs(config, formState);
    const customTotal = Math.max(0, toNumber(custom.total, basePrice));
    const quantity = Math.max(1, toNumber(formState.qty ?? custom.quantity ?? 1, 1));
    const serviceCharge = Math.max(0, toNumber(custom.serviceCharge, customLines[0]?.value ?? basePrice));
    const addons = Array.isArray(custom.addons)
      ? custom.addons
      : customLines.slice(1).map((l) => ({ label: l.label, amount: toNumber(l.value, 0) }));
    const tax = liveQuote && !custom.hasClientModifiers ? Math.max(0, toNumber(liveQuote.tax, 0)) : 0;

    return {
      pricingModel,
      isScopeReview,
      isFreeService,
      hideGovtFee,
      officialFee,
      officialFeeLabel,
      serviceCharge,
      addons,
      tax,
      quantity,
      total: customTotal + tax,
      hasDynamicAddons: addons.length > 0 || custom.hasClientModifiers === true,
      lines: customLines.map((l) => ({ label: l.label, value: l.value, displayValue: l.displayValue || '', tone: l.tone || '' })),
      specPairs: customSpecs,
    };
  }

  // Standard / Government / Student / Business / Travel / Legal / Welfare pricing
  const quantity = Math.max(1, toNumber(formState.qty, 1));
  const rawServiceCharge = toNumber(
    service?.operatorFee ?? service?.serviceCharge ?? service?.pricing?.serviceCharge ?? basePrice,
    basePrice
  );
  const serviceCharge = Math.max(0, rawServiceCharge) * quantity;

  // Add-ons declared on blueprint fields (optional extras)
  const addons = [];
  if (config && Array.isArray(config.fields)) {
    for (const field of config.fields) {
      if (!isFieldVisible(field, formState)) continue;
      if (field.addonPrice && field.type === 'checkbox' && formState[field.key]) {
        addons.push({ label: field.addonLabel || field.label, amount: toNumber(field.addonPrice, 0) });
      }
      if ((field.type === 'pills' || field.type === 'radio') && Array.isArray(field.options)) {
        const selected = field.options.find((o) => String(o.value) === String(formState[field.key]));
        if (selected && toNumber(selected.addonPrice, 0) > 0) {
          addons.push({ label: selected.addonLabel || `${selected.label}`, amount: toNumber(selected.addonPrice, 0) });
        }
      }
    }
  }

  const addonsTotal = addons.reduce((sum, a) => sum + toNumber(a.amount, 0), 0);
  const useServerQuote = Boolean(liveQuote) && quantity === 1 && addonsTotal === 0 && !isScopeReview && !isFreeService;
  const tax = useServerQuote ? Math.max(0, toNumber(liveQuote.tax, 0)) : 0;
  const total = isFreeService
    ? 0
    : useServerQuote
      ? Math.max(0, toNumber(liveQuote.total, basePrice))
      : serviceCharge + officialFee + addonsTotal + tax;

  const lines = [];
  if (!hideGovtFee && !isFreeService) {
    lines.push({
      label: 'Official Government / Portal Fee',
      value: officialFee,
      displayValue: officialFeeLabel,
      tone: 'muted',
    });
  }
  lines.push({
    label: isFreeService
      ? 'Assistance / Check Fee'
      : isScopeReview
        ? 'One Point Service Charge (Starting)'
        : `One Point Service Charge${quantity > 1 ? ` × ${quantity}` : ''}`,
    value: serviceCharge,
    displayValue: isFreeService
      ? 'Free (₹0)'
      : isScopeReview
        ? `From ${formatInr(serviceCharge)}`
        : formatInr(serviceCharge),
  });
  for (const a of addons) {
    lines.push({ label: a.label, value: a.amount, displayValue: `+${formatInr(a.amount)}` });
  }
  if (tax > 0) {
    lines.push({ label: 'GST / Tax', value: tax, displayValue: formatInr(tax) });
  }

  return {
    pricingModel,
    isScopeReview,
    isFreeService,
    hideGovtFee,
    officialFee,
    officialFeeLabel,
    serviceCharge,
    addons,
    tax,
    quantity,
    total,
    hasDynamicAddons: addonsTotal > 0,
    lines,
    specPairs: collectVisibleSpecPairs(config, formState),
  };
}
