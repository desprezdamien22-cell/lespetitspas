import { expect, test } from "@playwright/test"
import { signInAsStaff } from "./helpers"

test("affiche une erreur récupérable si Open Library est indisponible", async ({ page }) => {
  await page.route("**/api/evening-books/recommendations?*", async (route) => {
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        error: "Open Library est temporairement indisponible. Vérifiez votre connexion puis réessayez.",
      }),
    })
  })

  await signInAsStaff(page)
  await page.getByRole("link", { name: /Hugo Martin/ }).click()

  const feature = page.getByRole("region", { name: "Livre du soir" })
  await expect(feature.getByText("Open Library est temporairement indisponible.")).toBeVisible()
  await expect(feature.getByRole("button", { name: "Réessayer" })).toBeVisible()
})
