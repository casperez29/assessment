import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import {
  CheckoutStepOnePage,
  CheckoutStepTwoPage,
  CheckoutCompletePage,
} from '../pages/CheckoutPage';

const STANDARD_USER = { username: 'standard_user', password: 'secret_sauce' };

test.describe('Shopping cart and checkout', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage     = new LoginPage(page);
    inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(STANDARD_USER.username, STANDARD_USER.password);
    await expect(page).toHaveURL(/\/inventory\.html/);
  });

  // --- Happy path ---

  test('full checkout flow: add two items, complete purchase', async ({ page }) => {
    // Add two items
    await inventoryPage.addToCartByName('Sauce Labs Backpack');
    await inventoryPage.addToCartByName('Sauce Labs Bike Light');
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // Go to cart and verify items are listed
    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/\/cart\.html/);
    const cart = new CartPage(page);
    await expect(cart.cartItems).toHaveCount(2);

    // Proceed to checkout step 1
    await cart.checkout();
    await expect(page).toHaveURL(/\/checkout-step-one\.html/);

    const stepOne = new CheckoutStepOnePage(page);
    await stepOne.fillShippingInfo('Jane', 'Doe', '90210');
    await stepOne.continue();

    // Verify order summary on step 2
    await expect(page).toHaveURL(/\/checkout-step-two\.html/);
    const stepTwo = new CheckoutStepTwoPage(page);
    await expect(stepTwo.summaryItems).toHaveCount(2);
    await expect(stepTwo.totalLabel).toBeVisible();

    // Finish the order
    await stepTwo.finish();
    await expect(page).toHaveURL(/\/checkout-complete\.html/);

    const complete = new CheckoutCompletePage(page);
    await expect(complete.completeHeader).toHaveText('Thank you for your order!');
  });

  test('cart badge updates and item can be removed from inventory page', async ({ page }) => {
    await inventoryPage.addToCartByName('Sauce Labs Fleece Jacket');
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCartByName('Sauce Labs Fleece Jacket');
    await expect(inventoryPage.cartBadge).not.toBeVisible();
  });

  // --- Unhappy paths ---

  test('checkout step 1 with missing fields shows validation errors', async ({ page }) => {
    // Navigate straight to checkout step 1 with an item in cart
    await inventoryPage.addToCartByName('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    const cart = new CartPage(page);
    await cart.checkout();

    // Submit without filling any shipping fields
    const stepOne = new CheckoutStepOnePage(page);
    await stepOne.continue();

    await expect(stepOne.errorMessage).toBeVisible();
    await expect(stepOne.errorMessage).toContainText('First Name is required');
    await expect(page).toHaveURL(/\/checkout-step-one\.html/);
  });

  test('problem_user: image assets on inventory are broken (known defect)', async ({ page }) => {
    // Log out and re-login as problem_user to observe their broken experience
    await page.goto('/');
    const problemLogin = new LoginPage(page);
    await problemLogin.login('problem_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html/);

    // Every product image src should normally match the product name; for problem_user
    // they all point to the same broken image (a dog/cat placeholder).
    const images = page.locator('.inventory_item_img img');
    const srcs = await images.evaluateAll((imgs: HTMLImageElement[]) =>
      imgs.map((img) => img.getAttribute('src'))
    );

    const uniqueSrcs = new Set(srcs);
    // A healthy inventory has 6 distinct image paths; problem_user serves only 1.
    expect(uniqueSrcs.size).toBe(1);
  });
});
