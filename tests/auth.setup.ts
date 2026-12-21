import fs from "node:fs";
import path from "node:path";
import { expect, test as setup } from "../fixtures/base.fixture";

const authFile = path.resolve("playwright/.auth/user.json");

setup("authenticate standard user and persist storage state", async ({ page, loginPage }) => {
  fs.mkdirSync(path.dirname(authFile), { recursive: true });

  await loginPage.goto();
  await loginPage.login(
    process.env.STANDARD_USER ?? "standard_user",
    process.env.USER_PASSWORD ?? "secret_sauce",
  );

  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: authFile });
});
