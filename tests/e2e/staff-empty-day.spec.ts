import { expect, test } from "@playwright/test";
import { signInAsStaff } from "./helpers";

test("une journée sans événement affiche son état vide", async ({ page }) => {
  await signInAsStaff(page);
  const childHref = await page.getByRole("link", { name: /Hugo Martin/ }).getAttribute("href");
  if (!childHref) throw new Error("La fiche de Hugo n’a pas de lien de navigation.");
  await page.goto(`${childHref}?date=2000-01-01`);

  await expect(
    page.getByRole("heading", { name: "Aucun événement enregistré pour cette date" }),
  ).toBeVisible();
});
