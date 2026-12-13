import { expect, test } from "@playwright/test";
import { signInAsStaff } from "./helpers";

test("le membre de l’équipe se connecte et voit la liste des enfants", async ({ page }) => {
  await signInAsStaff(page);

  await expect(page.getByRole("heading", { name: "Les enfants" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Hugo Martin/ })).toBeVisible();
});

test("des identifiants invalides affichent un message d’erreur", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("identifiants-invalides@example.test");
  await page.getByLabel("Mot de passe").fill("mot-de-passe-invalide");
  await page.getByRole("button", { name: "Se connecter" }).click();

  const errorMessage = page.getByRole("main").getByRole("alert");
  await expect(errorMessage).toBeVisible();
  await expect(errorMessage).not.toBeEmpty();
});
