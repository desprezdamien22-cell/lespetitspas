import { expect, test } from "@playwright/test"
import { signInAsParent, signInAsStaff, signOut } from "./helpers"

test("la page d’accueil redirige selon la session et le rôle", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveURL(/\/login\/?$/)

  await signInAsStaff(page)
  await page.goto("/")
  await expect(page).toHaveURL(/\/staff\/?$/)

  await signOut(page)
  await signInAsParent(page)
  await page.goto("/")
  await expect(page).toHaveURL(/\/parent\/?$/)
})
