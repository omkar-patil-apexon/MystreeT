import { test, expect } from "@playwright/test";
test("guest → persistent bag → registration → checkout → private order history", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".product-card")).toHaveCount(8);
  await page.getByLabel("Filter by brand").selectOption("Nike");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByLabel("Filter by size").selectOption("9");
  await page.locator(".product-card").click();
  await page.getByRole("button", { name: "9", exact: true }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.getByRole("link", { name: "View bag" }).click();
  await page
    .getByRole("button", { name: "Increase quantity for Air Max 90" })
    .click();
  await page.reload();
  await expect(page.locator(".quantity-controls")).toContainText("2");
  await page.getByRole("link", { name: "Continue to checkout" }).click();
  await expect(page).toHaveURL(/login/);
  await page.getByRole("link", { name: "Create an account" }).click();
  await page
    .getByLabel("Email address")
    .fill(`shopper-${Date.now()}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("ShopperTest123!");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Make it yours." }),
  ).toBeVisible();
  await page.getByLabel("Full name").fill("Alex Street");
  await page
    .getByLabel("Street address", { exact: true })
    .fill("10 Green Street");
  await page.getByLabel("City", { exact: true }).fill("Boston");
  await page.getByLabel("State / region").fill("Massachusetts");
  await page.getByLabel("Postal code").fill("02110");
  await page.getByLabel("Country", { exact: true }).fill("USA");
  await page.getByRole("radio", { name: /Mock UPI/ }).check();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(
    page.getByRole("heading", { name: "You’re all set." }),
  ).toBeVisible();
  await expect(page.locator(".status-pill")).toHaveText("PLACED");
  await expect(page.locator(".bag-link b")).toHaveText("0");
  await page.getByRole("link", { name: "All orders" }).click();
  await expect(page.locator(".order-card")).toHaveCount(1);
  await page.goto("/admin/products");
  await expect(
    page.getByRole("heading", { name: "This space is for admins." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.goto("/orders");
  await expect(page).toHaveURL(/login/);
});
test("admin creates, edits and removes a product", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("admin@mystreet.com");
  await page.getByLabel("Password", { exact: true }).fill("AdminLocal123!");
  await page.getByRole("button", { name: "Sign in", exact: false }).click();
  await page.getByRole("link", { name: "Manage products" }).click();
  await page.getByRole("button", { name: "Add product" }).click();
  await page.getByLabel("Product name").fill("Browser Test Sneaker");
  await page.getByLabel("Brand", { exact: true }).fill("MyStreeT");
  await page
    .getByLabel("Description", { exact: true })
    .fill("A test of the complete product workflow.");
  await page.getByLabel("Price (USD)").fill("88.50");
  await page.getByLabel("Stock quantity").fill("5");
  await page.getByRole("button", { name: "Save product" }).click();
  let row = page.getByRole("row").filter({ hasText: "Browser Test Sneaker" });
  await expect(row).toBeVisible();
  await page.getByRole("button", { name: "Edit Browser Test Sneaker" }).click();
  await page.getByLabel("Price (USD)").fill("99.50");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(row).toContainText("$99.50");
  await page.goto("/");
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("searchbox").fill("Browser Test Sneaker");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.getByRole("link", { name: "Manage products" }).click();
  await page
    .getByRole("button", { name: "Delete Browser Test Sneaker" })
    .click();
  await page
    .getByRole("button", { name: "Delete product", exact: true })
    .click();
  row = page.getByRole("row").filter({ hasText: "Browser Test Sneaker" });
  await expect(row).toHaveCount(0);
});
test("mobile layout and empty bag are usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your street. Your statement." }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("link", { name: "Shopping bag" }).click();
  await expect(
    page.getByRole("heading", { name: "A fresh start." }),
  ).toBeVisible();
});
