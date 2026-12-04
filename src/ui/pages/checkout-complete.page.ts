import { Locator, Page } from "@playwright/test";

export class CheckoutCompletePage {
  readonly title: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId("title");
    this.completeHeader = page.getByTestId("complete-header");
    this.completeText = page.getByTestId("complete-text");
    this.backHomeButton = page.getByTestId("back-to-products");
  }
}
