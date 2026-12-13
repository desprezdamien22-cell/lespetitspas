import { expect, test } from "@playwright/test";
import { signInAsParent, signInAsStaff, signOut } from "./helpers";

test("le message envoyé par le parent est visible dans l’espace équipe", async ({ page }) => {
  const message = `Message E2E ${Date.now()}`;
  await signInAsParent(page);
  await page.goto("/parent/messages/new");
  await page.getByLabel("Votre message").fill(message);
  await page.getByRole("button", { name: "Envoyer le message" }).click();
  await expect(page.getByRole("status")).toContainText("Votre message a bien été envoyé");

  await signOut(page);
  await signInAsStaff(page);
  await page.goto("/staff/messages");
  await expect(page.getByText(message)).toBeVisible();
});
