import { test, expect } from "../../src/ui/fixtures/ui.fixture";
import { Products, PageTitles } from "../../src/ui/test-data/ui.data";

test.describe("Cart", () => {
  test("[TC-CRT-001] Positive - add and remove products updates badge and cart content", { tag: ["@smoke", "@ui"] }, async ({ page, loggedInInventoryPage: inventory, cartPage }) => {
    await test.step("Add two products to cart", async () => {
      await inventory.addToCart(Products.backpack.name, Products.bikeLight.name);
    });

    await test.step("Verify badge and buttons switched to Remove", async () => {
      await expect(inventory.header.cartBadge).toHaveText("2");
      await expect(inventory.removeButton(Products.backpack.name)).toBeVisible();
      await expect(inventory.removeButton(Products.bikeLight.name)).toBeVisible();
    });

    await test.step("Open cart and verify its content", async () => {
      await inventory.header.openCart();
      await expect(page).toHaveURL(/\/cart\.html$/);
      await expect(cartPage.title).toHaveText(PageTitles.cart);
      await expect(cartPage.itemNames).toHaveText([Products.backpack.name, Products.bikeLight.name]);
      await expect(cartPage.itemQuantities).toHaveText(["1", "1"]);
    });

    await test.step("Remove one product in cart", async () => {
      await cartPage.removeItem(Products.backpack.name);
    });

    await test.step("Verify cart and badge after removal", async () => {
      await expect(cartPage.itemNames).toHaveText([Products.bikeLight.name]);
      await expect(cartPage.header.cartBadge).toHaveText("1");
    });

    await test.step("Verify cart state survives page reload", async () => {
      await page.reload();
      await expect(cartPage.itemNames).toHaveText([Products.bikeLight.name]);
      await expect(cartPage.header.cartBadge).toHaveText("1");
    });
  });

  test("[TC-CRT-002] Negative - Reset App State resets product buttons on inventory page", { tag: ["@regression", "@ui", "@known-bug"] }, async ({ loggedInInventoryPage: inventory }) => {
    test.fail(true, "BUG-UI-02: after Reset App State the product button stays 'Remove' until page reload");

    await test.step("Add a product to cart", async () => {
      await inventory.addToCart(Products.backpack.name);
      await expect(inventory.header.cartBadge).toHaveText("1");
    });

    await test.step("Reset App State from the side menu", async () => {
      await inventory.header.resetAppState();
    });

    await test.step("Verify cart badge is cleared", async () => {
      await expect(inventory.header.cartBadge).toHaveCount(0);
    });

    await test.step("Verify product button is back to Add to cart", async () => {
      await expect(inventory.addToCartButton(Products.backpack.name)).toBeVisible({ timeout: 3_000 });
    });
  });
});
