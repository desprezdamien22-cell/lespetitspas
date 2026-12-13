import { expect, type Page } from "@playwright/test";

export async function signInAsStaff(page: Page) {
  await signIn(page, "E2E_STAFF_EMAIL", "E2E_STAFF_PASSWORD");
  await expect(page).toHaveURL(/\/staff\/?$/);
}

export async function signInAsParent(page: Page) {
  await signIn(page, "E2E_PARENT1_EMAIL", "E2E_PARENT1_PASSWORD");
  await expect(page).toHaveURL(/\/parent\/?$/);
}

async function signIn(page: Page, emailVariable: string, passwordVariable: string) {
  const email = process.env[emailVariable];
  const password = process.env[passwordVariable];

  if (!email || !password) {
    throw new Error(`Missing required Playwright environment variables: ${emailVariable}, ${passwordVariable}`);
  }

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

export async function signOut(page: Page) {
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/\/login\/?$/);
}
