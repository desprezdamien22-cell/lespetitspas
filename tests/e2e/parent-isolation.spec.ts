import { expect, test } from "@playwright/test";
import { signInAsParent, signInAsStaff, signOut } from "./helpers";

test("le parent est redirigé s’il ouvre la fiche de Jade Roux", async ({ page }) => {
  await signInAsStaff(page);
  await page.goto("/staff");
  const jadeLink = page.getByRole("link", { name: /Jade Roux/ });
  const jadeHref = await jadeLink.getAttribute("href");
  if (!jadeHref) throw new Error("La fiche de Jade n’a pas de lien de navigation.");

  await signOut(page);
  await signInAsParent(page);
  await page.goto(jadeHref!);

  await expect(page).toHaveURL(/\/parent\/?$/);
});
