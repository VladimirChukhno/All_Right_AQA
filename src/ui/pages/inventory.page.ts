import { Locator, Page } from "@playwright/test";
import { HeaderComponent } from "../components/header.component";
import { parsePrice, toSlug } from "../helpers/format";

export type SortOption = "az" | "za" | "lohi" | "hilo";

export class InventoryPage {
  readonly header: HeaderComponent;
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortSelect: Locator;
  readonly activeSortOption: Locator;

  constructor(private readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId("title");
    this.items = page.getByTestId("inventory-item");
    this.itemNames = page.getByTestId("inventory-item-name");
    this.itemPrices = page.getByTestId("inventory-item-price");
    this.sortSelect = page.getByTestId("product-sort-container");
    this.activeSortOption = page.getByTestId("active-option");
  }

  async open(): Promise<void> {
    await this.page.goto("/inventory.html");
  }

  item(name: string): Locator {
    return this.items.filter({ has: this.page.getByTestId("inventory-item-name").getByText(name, { exact: true }) });
  }

  addToCartButton(name: string): Locator {
    return this.page.getByTestId(`add-to-cart-${toSlug(name)}`);
  }

  removeButton(name: string): Locator {
    return this.page.getByTestId(`remove-${toSlug(name)}`);
  }

  async addToCart(...names: string[]): Promise<void> {
    for (const name of names) {
      await this.addToCartButton(name).click();
    }
  }

  async removeFromCart(name: string): Promise<void> {
    await this.removeButton(name).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async getNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async getPrices(): Promise<number[]> {
    return (await this.itemPrices.allTextContents()).map(parsePrice);
  }
}
