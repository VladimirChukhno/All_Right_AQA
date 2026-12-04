import { test, expect } from "../../src/ui/fixtures/ui.fixture";
import { Products, CATALOG_SIZE } from "../../src/ui/test-data/ui.data";

test.describe("Catalog and sorting", () => {
  test("[TC-CAT-001] Positive - catalog shows all products with name, price and add button", { tag: ["@smoke", "@ui"] }, async ({ loggedInInventoryPage: inventory }) => {
    await test.step("Verify product count", async () => {
      await expect(inventory.items).toHaveCount(CATALOG_SIZE);
    });

    await test.step("Verify default sort is Name (A to Z)", async () => {
      await expect(inventory.sortSelect).toHaveValue("az");
      await expect(inventory.activeSortOption).toHaveText("Name (A to Z)");
    });

    await test.step("Verify every product name and price", async () => {
      for (const product of Object.values(Products)) {
        const card = inventory.item(product.name);
        await expect(card).toHaveCount(1);
        await expect(card.getByTestId("inventory-item-price")).toHaveText(`$${product.price}`);
        await expect(inventory.addToCartButton(product.name)).toHaveText("Add to cart");
      }
    });
  });

  test("[TC-CAT-002] Positive - sort by price low to high", { tag: ["@regression", "@ui"] }, async ({ loggedInInventoryPage: inventory }) => {
    await test.step("Select Price (low to high)", async () => {
      await inventory.sortBy("lohi");
      await expect(inventory.activeSortOption).toHaveText("Price (low to high)");
    });

    await test.step("Verify prices are in ascending order", async () => {
      const prices = await inventory.getPrices();
      expect(prices).toHaveLength(CATALOG_SIZE);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
      expect(prices[0]).toBe(Products.onesie.price);
      expect(prices[prices.length - 1]).toBe(Products.fleeceJacket.price);
    });
  });

  test("[TC-CAT-003] Positive - sort by name Z to A", { tag: ["@regression", "@ui"] }, async ({ loggedInInventoryPage: inventory }) => {
    await test.step("Select Name (Z to A)", async () => {
      await inventory.sortBy("za");
      await expect(inventory.activeSortOption).toHaveText("Name (Z to A)");
    });

    await test.step("Verify names are in descending alphabetical order", async () => {
      const names = await inventory.getNames();
      expect(names).toHaveLength(CATALOG_SIZE);
      expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
      expect(names[0]).toBe(Products.redTShirt.name);
    });
  });
});
