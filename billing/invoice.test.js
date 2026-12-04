"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateInvoice } = require("./invoice");

test("calculates multiple line items, discount, and tax in cents", () => {
  const result = calculateInvoice({
    items: [
      { quantity: 2, unitPriceCents: 1250 },
      { quantity: 1, unitPriceCents: 500 }
    ],
    discountPercent: 10,
    taxPercent: 18
  });
  assert.deepEqual(result, {
    subtotalCents: 3000,
    discountCents: 300,
    taxableCents: 2700,
    taxCents: 486,
    totalCents: 3186
  });
});

test("rejects negative quantities and invalid rates", () => {
  assert.throws(
    () => calculateInvoice({ items: [{ quantity: -1, unitPriceCents: 100 }] }),
    /positive integer/
  );
  assert.throws(
    () => calculateInvoice({ items: [{ quantity: 1, unitPriceCents: 100 }], taxPercent: 120 }),
    /between 0 and 100/
  );
});

test("supports zero tax and zero discount", () => {
  const result = calculateInvoice({ items: [{ quantity: 1, unitPriceCents: 999 }] });
  assert.equal(result.totalCents, 999);
});
