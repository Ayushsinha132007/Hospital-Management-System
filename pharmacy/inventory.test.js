"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { InventoryService } = require("./inventory");

test("dispensing decrements stock and records the prescription", () => {
  const inventory = new InventoryService([{ sku: "MED-1", name: "Example", quantity: 10, reorderLevel: 3 }]);
  assert.equal(inventory.dispense("MED-1", 2, "RX-100").quantity, 8);
  assert.equal(inventory.movements[0].prescriptionId, "RX-100");
});

test("dispensing cannot make stock negative", () => {
  const inventory = new InventoryService([{ sku: "MED-1", name: "Example", quantity: 1, reorderLevel: 3 }]);
  assert.throws(() => inventory.dispense("MED-1", 2, "RX-100"), /Insufficient stock/);
  assert.equal(inventory.items.get("MED-1").quantity, 1);
});

test("invalid stock quantities are rejected", () => {
  const inventory = new InventoryService([{ sku: "MED-1", name: "Example", quantity: 1, reorderLevel: 3 }]);
  assert.throws(() => inventory.addStock("MED-1", -1), /positive integer/);
});
