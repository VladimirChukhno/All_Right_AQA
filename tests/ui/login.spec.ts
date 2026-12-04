import { test, expect } from "../../src/ui/fixtures/ui.fixture";
import { env } from "../../src/config/env";
import { LoginErrors, PageTitles, CATALOG_SIZE } from "../../src/ui/test-data/ui.data";

test.describe("Login", () => {
  test("[TC-LGN-001] Positive - standard_user logs in and lands on Products page", { tag: ["@smoke", "@ui"] }, async ({ page, loginPage, inventoryPage }) => {
    await test.step("Open login page", async () => {
      await loginPage.open();
      await expect(loginPage.loginButton).toBeVisible();
    });

    await test.step("Log in with valid credentials", async () => {
      await loginPage.login(env.ui.username, env.ui.password);
    });

    await test.step("Verify Products page is opened", async () => {
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventoryPage.title).toHaveText(PageTitles.inventory);
      await expect(inventoryPage.items).toHaveCount(CATALOG_SIZE);
      await expect(loginPage.error).toHaveCount(0);
    });
  });

  test("[TC-LGN-002] Negative - locked_out_user cannot log in", { tag: ["@regression", "@ui"] }, async ({ page, loginPage }) => {
    await test.step("Open login page", async () => {
      await loginPage.open();
    });

    await test.step("Log in as locked_out_user", async () => {
      await loginPage.login(env.ui.lockedUsername, env.ui.password);
    });

    await test.step("Verify lock-out error and that user stays on login page", async () => {
      await expect(loginPage.error).toHaveText(LoginErrors.lockedOut);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  });

  test("[TC-LGN-003] Negative - wrong password is rejected", { tag: ["@regression", "@ui"] }, async ({ page, loginPage }) => {
    await test.step("Open login page", async () => {
      await loginPage.open();
    });

    await test.step("Log in with a wrong password", async () => {
      await loginPage.login(env.ui.username, `${env.ui.password}_wrong`);
    });

    await test.step("Verify credentials error", async () => {
      await expect(loginPage.error).toHaveText(LoginErrors.wrongCredentials);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  });

  test("[TC-LGN-004] Negative - empty username shows required-field error", { tag: ["@regression", "@ui"] }, async ({ loginPage }) => {
    await test.step("Open login page", async () => {
      await loginPage.open();
    });

    await test.step("Submit form with empty username", async () => {
      await loginPage.login("", env.ui.password);
    });

    await test.step("Verify username-required error", async () => {
      await expect(loginPage.error).toHaveText(LoginErrors.usernameRequired);
    });
  });

  test("[TC-LGN-005] Negative - inventory page is not accessible without login", { tag: ["@regression", "@ui"] }, async ({ page, loginPage, inventoryPage }) => {
    await test.step("Open /inventory.html directly without session", async () => {
      await inventoryPage.open();
    });

    await test.step("Verify redirect to login page with access error", async () => {
      await expect(page).toHaveURL(/saucedemo\.com\/?$/);
      await expect(loginPage.error).toHaveText(LoginErrors.inventoryNotLoggedIn);
    });
  });
});
