import { expect, test } from "../fixtures/base.fixture";

test.describe("Authentication flows", () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test("logs in with valid standard credentials", async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(
      process.env.STANDARD_USER ?? "standard_user",
      process.env.USER_PASSWORD ?? "secret_sauce",
    );
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText("Products");
  });

  test("blocks locked out user", async ({ loginPage }) => {
    await loginPage.login(
      process.env.LOCKED_USER ?? "locked_out_user",
      process.env.USER_PASSWORD ?? "secret_sauce",
    );
    await expect(loginPage.errorMessage).toContainText("Sorry, this user has been locked out");
  });

  test("requires username and password", async ({ loginPage }) => {
    await loginPage.login("", "");
    await expect(loginPage.errorMessage).toContainText("Username is required");
  });
});
