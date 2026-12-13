import { expect, test } from "@playwright/test";
import { signInAsStaff } from "./helpers";

test("l’enregistrement d’un médicament est bloqué pour Lina Bernard", async ({ page }) => {
  await signInAsStaff(page);
  await page.getByRole("link", { name: /Lina Bernard/ }).click();
  await page.getByRole("button", { name: "Ajouter un événement" }).first().click();

  const dialog = page.getByRole("dialog");
  await dialog.locator("#event-type").selectOption("medicament");

  await expect(dialog.getByText("Aucune autorisation parentale n’est enregistrée pour cet enfant.")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Enregistrer" })).toBeDisabled();
});
