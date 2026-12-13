import { expect, test } from "@playwright/test"
import { signInAsParent2, signInAsStaff, signOut } from "./helpers"

test("le parent 2 ne voit que Jade et est redirigé depuis la fiche de Léa", async ({ page }) => {
  await signInAsParent2(page)
  const childCards = page.locator('a[href^="/parent/children/"]')
  await expect(childCards).toHaveCount(1)
  await expect(childCards.filter({ hasText: "Jade Roux" })).toBeVisible()
  await expect(childCards.filter({ hasText: /Hugo|Léa Martin/ })).toHaveCount(0)

  await signOut(page)
  await signInAsStaff(page)
  const leaHref = await page.getByRole("link", { name: /Léa Martin/ }).getAttribute("href")
  if (!leaHref) throw new Error("La fiche de Léa n’a pas de lien de navigation.")

  await signOut(page)
  await signInAsParent2(page)
  await page.goto(leaHref.replace("/staff/children/", "/parent/children/"))
  await expect(page).toHaveURL(/\/parent\/?$/)
})
