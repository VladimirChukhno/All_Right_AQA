import { test, expect } from "../../src/ui/fixtures/ui.fixture";
import { roundMoney } from "../../src/ui/helpers/format";
import { Products, PageTitles, CheckoutErrors, CHECKOUT_COMPLETE_HEADER, TAX_RATE, buildCustomer } from "../../src/ui/test-data/ui.data";

test.describe("Checkout", () => {
  test("[TC-CHK-001] Positive - full checkout with correct totals", { tag: ["@smoke", "@ui"] }, async ({ page, loggedInInventoryPage: inventory, cartPage, checkoutInformationPage, checkoutOverviewPage, checkoutCompletePage }) => {
    const products = [Products.backpack, Products.fleeceJacket, Products.onesie];
    const expectedSubtotal = roundMoney(products.reduce((sum, p) => sum + p.price, 0));
    const expectedTax = roundMoney(expectedSubtotal * TAX_RATE);
    const expectedTotal = roundMoney(expectedSubtotal + expectedTax);

    await test.step("Add products to cart", async () => {
      await inventory.addToCart(...products.map((p) => p.name));
      await expect(inventory.header.cartBadge).toHaveText(String(products.length));
    });

    await test.step("Go to checkout from cart", async () => {
      await inventory.header.openCart();
      await cartPage.checkout();
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      await expect(checkoutInformationPage.title).toHaveText(PageTitles.checkoutInformation);
    });

    await test.step("Fill customer information", async () => {
      await checkoutInformationPage.submit(buildCustomer());
      await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
      await expect(checkoutOverviewPage.title).toHaveText(PageTitles.checkoutOverview);
    });

    await test.step("Verify overview items and totals", async () => {
      await expect(checkoutOverviewPage.itemNames).toHaveText(products.map((p) => p.name));
      expect(await checkoutOverviewPage.getItemPrices()).toEqual(products.map((p) => p.price));
      expect(await checkoutOverviewPage.getSubtotal()).toBe(expectedSubtotal);
      expect(await checkoutOverviewPage.getTax()).toBe(expectedTax);
      expect(await checkoutOverviewPage.getTotal()).toBe(expectedTotal);
    });

    await test.step("Finish order", async () => {
      await checkoutOverviewPage.finish();
    });

    await test.step("Verify order confirmation and empty cart", async () => {
      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutCompletePage.title).toHaveText(PageTitles.checkoutComplete);
      await expect(checkoutCompletePage.completeHeader).toHaveText(CHECKOUT_COMPLETE_HEADER);
      await expect(inventory.header.cartBadge).toHaveCount(0);
    });
  });

  test("[TC-CHK-002] Negative - required customer fields are validated one by one", { tag: ["@regression", "@ui"] }, async ({ page, loggedInInventoryPage: inventory, cartPage, checkoutInformationPage }) => {
    const customer = buildCustomer();

    await test.step("Add product and open checkout information step", async () => {
      await inventory.addToCart(Products.bikeLight.name);
      await inventory.header.openCart();
      await cartPage.checkout();
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    });

    await test.step("Submit empty form and verify first name is required", async () => {
      await checkoutInformationPage.submit({});
      await expect(checkoutInformationPage.error).toHaveText(CheckoutErrors.firstNameRequired);
    });

    await test.step("Submit with first name only and verify last name is required", async () => {
      await checkoutInformationPage.submit({ firstName: customer.firstName });
      await expect(checkoutInformationPage.error).toHaveText(CheckoutErrors.lastNameRequired);
    });

    await test.step("Submit without postal code and verify postal code is required", async () => {
      await checkoutInformationPage.submit({ lastName: customer.lastName });
      await expect(checkoutInformationPage.error).toHaveText(CheckoutErrors.postalCodeRequired);
    });

    await test.step("Verify user is still on information step", async () => {
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    });
  });

  test("[TC-CHK-003] Negative - checkout with empty cart is blocked", { tag: ["@regression", "@ui", "@known-bug"] }, async ({ page, loggedInInventoryPage: inventory, cartPage }) => {
    test.fail(true, "BUG-UI-01: order with an empty cart can be completed");

    await test.step("Open empty cart", async () => {
      await inventory.header.openCart();
      await expect(cartPage.items).toHaveCount(0);
    });

    await test.step("Click Checkout", async () => {
      await cartPage.checkout();
    });

    await test.step("Verify user is not moved to checkout information step", async () => {
      await expect(page).toHaveURL(/\/cart\.html$/, { timeout: 3_000 });
    });
  });
});
