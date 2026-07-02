import { Page, Locator } from '@playwright/test';

export class InventoryPage {
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly pageTitle: Locator;

  constructor(private readonly page: Page) {
    this.cartBadge  = page.locator('.shopping_cart_badge');
    this.cartLink   = page.locator('.shopping_cart_link');
    this.pageTitle  = page.locator('.title');
  }

  /** Click "Add to cart" for a specific item by its display name. */
  async addToCartByName(itemName: string) {
    const slug = itemName.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '');
    await this.page.locator(`[data-test="add-to-cart-${slug}"]`).click();
  }

  /** Click "Remove" for a specific item by its display name. */
  async removeFromCartByName(itemName: string) {
    const slug = itemName.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, '');
    await this.page.locator(`[data-test="remove-${slug}"]`).click();
  }

  async goToCart() {
    await this.cartLink.click();
  }
}
