import { expect, test } from "@playwright/test";
import { signInAsParent } from "./helpers";

test("le parent ne voit que Hugo et Léa", async ({ page }) => {
  await signInAsParent(page);

  const childCards = page.locator('a[href^="/parent/children/"]');
  await expect(childCards).toHaveCount(2);
  await expect(childCards.filter({ hasText: "Hugo Martin" })).toBeVisible();
  await expect(childCards.filter({ hasText: "Léa Martin" })).toBeVisible();
  await expect(childCards.filter({ hasText: "Jade Roux" })).toHaveCount(0);
});
