"use strict";

/**
 * Currency-safe invoice calculation using integer paise/cents.
 * Tax and discount rates are percentages. Tax is applied after discount.
 */
function calculateInvoice({ items, discountPercent = 0, taxPercent = 0 }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("At least one invoice item is required");
  }
  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error("Item quantity must be a positive integer");
    }
    if (!Number.isInteger(item.unitPriceCents) || item.unitPriceCents < 0) {
      throw new Error("Unit price must be a non-negative integer in cents");
    }
  }
  for (const rate of [discountPercent, taxPercent]) {
    if (typeof rate !== "number" || !Number.isFinite(rate) || rate < 0 || rate > 100) {
      throw new Error("Discount and tax rates must be between 0 and 100");
    }
  }

  const subtotalCents = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceCents,
    0
  );
  const discountCents = Math.round(subtotalCents * discountPercent / 100);
  const taxableCents = subtotalCents - discountCents;
  const taxCents = Math.round(taxableCents * taxPercent / 100);
  return {
    subtotalCents,
    discountCents,
    taxableCents,
    taxCents,
    totalCents: taxableCents + taxCents
  };
}

module.exports = { calculateInvoice };
