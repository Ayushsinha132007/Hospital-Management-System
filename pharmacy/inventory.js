"use strict";

/**
 * In-memory pharmacy inventory example for the Hospital Management System.
 * Replace the Map with a transactional database repository in production.
 */
class InventoryService {
  constructor(initialItems = []) {
    this.items = new Map(initialItems.map((item) => [item.sku, { ...item }]));
    this.movements = [];
  }

  addStock(sku, quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Stock quantity must be a positive integer");
    }
    const item = this.items.get(sku);
    if (!item) throw new Error("Medicine not found");
    item.quantity += quantity;
    this.movements.push({ sku, type: "RESTOCK", quantity });
    return { ...item };
  }

  dispense(sku, quantity, prescriptionId) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Dispense quantity must be a positive integer");
    }
    if (!prescriptionId) throw new Error("Prescription reference is required");
    const item = this.items.get(sku);
    if (!item) throw new Error("Medicine not found");
    if (item.quantity < quantity) throw new Error("Insufficient stock");
    item.quantity -= quantity;
    this.movements.push({ sku, type: "DISPENSE", quantity, prescriptionId });
    return { ...item };
  }

  getLowStockItems() {
    return [...this.items.values()]
      .filter((item) => item.quantity <= item.reorderLevel)
      .map((item) => ({ ...item }));
  }
}

module.exports = { InventoryService };
