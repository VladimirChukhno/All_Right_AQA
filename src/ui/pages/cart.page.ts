import { Locator, Page } from "@playwright/test";
import { HeaderComponent } from "../components/header.component";
import { toSlug } from "../helpers/format";

export class CartPage {
  readonly header: HeaderComponent;
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemQuantities: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId("title");
    this.items = page.getByTestId("inventory-item");
    this.itemNames = page.getByTestId("inventory-item-name");
    this.itemQuantities = page.getByTestId("item-quantity");
    this.checkoutButton = page.getByTestId("checkout");
    this.continueShoppingButton = page.getByTestId("continue-shopping");
  }

  async open(): Promise<void> {
    await this.page.goto("/cart.html");
  }

  async removeItem(name: string): Promise<void> {
    await this.page.getByTestId(`remove-${toSlug(name)}`).click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
