import { expect, test } from "@playwright/test";
import { signInAsStaff } from "./helpers";

test("un repas enregistré apparaît dans la timeline de l’enfant", async ({ page }) => {
  const note = `Repas E2E ${Date.now()}`;
  await signInAsStaff(page);
  await page.getByRole("link", { name: /Hugo Martin/ }).click();
  await page.getByRole("button", { name: "Ajouter un événement" }).first().click();

  const dialog = page.getByRole("dialog");
  await dialog.locator("#meal-moment").selectOption("midi");
  await dialog.locator("#meal-quality").selectOption("tout");
  await dialog.getByLabel("Note (facultative)").fill(note);
  await dialog.getByRole("button", { name: "Enregistrer" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText(note)).toBeVisible();
});
