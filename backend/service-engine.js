"use strict";

const db = require("./db");
const serviceConfigurationRepository = require("./repositories/service-configuration-repository");

function getDb() {
  return db.getDb();
}

function getActiveServiceDna(slug) {
  return serviceConfigurationRepository.getActiveServiceDna(getDb(), slug);
}

function listActiveServiceDna() {
  return serviceConfigurationRepository.listActiveServiceDna(getDb());
}

function ensureBaselineServiceDnaForService(row) {
  if (!row || !row.slug) return null;
  try {
    return serviceConfigurationRepository.ensureDraftProfileFromService(getDb(), row);
  } catch (error) {
    console.warn("[service-dna] on-demand sync skipped:", error.message);
    return serviceConfigurationRepository.getActiveServiceDna(getDb(), row.slug);
  }
}

function backfillExistingServices(options = {}) {
  return serviceConfigurationRepository.backfillServiceDna(getDb(), options);
}

function resolveServiceSlug(row = {}) {
  return row.slug || row.parent_slug || row.service_slug || "";
}

function applyActiveServiceDnaToPricingRow(row = {}) {
  if (row.variant_slug && !row.slug) return row;
  const slug = resolveServiceSlug(row);
  if (!slug) return row;
  const dna = getActiveServiceDna(slug);
  const pricingLayer = dna?.layers?.pricing?.config;
  if (!pricingLayer) return row;

  const hasRowPricing = Number(row.price_paise || 0) > 0
    || Number(row.government_fee_paise || 0) > 0
    || Number(row.operator_fee_paise || 0) > 0;

  return {
    ...row,
    pricing_model: hasRowPricing ? (row.pricing_model || pricingLayer.pricingModel) : (pricingLayer.pricingModel ?? row.pricing_model),
    government_fee_paise: hasRowPricing ? Number(row.government_fee_paise ?? 0) : (pricingLayer.governmentFeePaise ?? row.government_fee_paise),
    operator_fee_paise: hasRowPricing ? Number(row.operator_fee_paise ?? row.price_paise ?? 0) : (pricingLayer.operatorFeePaise ?? row.operator_fee_paise),
    convenience_fee_paise: hasRowPricing ? Number(row.convenience_fee_paise ?? 0) : (pricingLayer.convenienceFeePaise ?? row.convenience_fee_paise),
    gst_rate: hasRowPricing ? Number(row.gst_rate ?? 0) : (pricingLayer.gstRate ?? row.gst_rate),
    offer_price_paise: hasRowPricing ? (row.offer_price_paise ?? null) : (pricingLayer.offerPricePaise ?? row.offer_price_paise),
    price_paise: hasRowPricing ? Number(row.price_paise ?? 0) : (pricingLayer.pricePaise ?? row.price_paise),
    display_price: hasRowPricing ? (row.display_price || pricingLayer.displayPrice) : (pricingLayer.displayPrice ?? row.display_price),
    customer_price_note: hasRowPricing ? (row.customer_price_note || pricingLayer.customerPriceNote) : (pricingLayer.customerPriceNote ?? row.customer_price_note),
    serviceDna: dna
  };
}

function publicServiceDna(slug) {
  const dna = getActiveServiceDna(slug);
  if (!dna) return null;
  const documentLayer = dna.documentLayer || {};
  return {
    serviceSlug: dna.serviceSlug,
    serviceCode: dna.serviceCode,
    lifecycleStatus: dna.lifecycleStatus,
    active: dna.active,
    version: dna.version,
    layers: Object.keys(dna.layers || {}),
    documentLayer: {
      required: documentLayer.required || [],
      optional: documentLayer.optional || [],
      conditional: documentLayer.conditional || [],
      evidenceRequired: documentLayer.evidenceRequired || [],
      evidenceRequiredScope: documentLayer.evidenceRequiredScope || "metadata_only"
    }
  };
}

function adminServiceDna(slug) {
  return getActiveServiceDna(slug);
}

function listAdminServiceDna() {
  return listActiveServiceDna();
}

module.exports = {
  getActiveServiceDna,
  listActiveServiceDna,
  ensureBaselineServiceDnaForService,
  backfillExistingServices,
  applyActiveServiceDnaToPricingRow,
  publicServiceDna,
  adminServiceDna,
  listAdminServiceDna
};
