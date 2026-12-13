import { expect, test } from "@playwright/test"
import { signInAsParent2, signInAsStaff, signOut } from "./helpers"

test("le parent 2 ne peut pas envoyer de message au sujet de Hugo", async ({ page }) => {
  await signInAsStaff(page)
  const hugoHref = await page.getByRole("link", { name: /Hugo Martin/ }).getAttribute("href")
  if (!hugoHref) throw new Error("La fiche de Hugo n’a pas de lien de navigation.")
  const hugoId = hugoHref.split("/").at(-1)
  if (!hugoId) throw new Error("L’identifiant de Hugo est absent de son URL.")

  await signOut(page)
  await signInAsParent2(page)
  await page.goto("/parent/messages/new")
  const message = `Message interdit E2E ${Date.now()}`
  await page.getByLabel("Votre message").fill(message)
  await page.locator("#child_id").evaluate((select, { id, label }) => {
    if (!(select instanceof HTMLSelectElement)) {
      throw new Error("Le sélecteur enfant est introuvable.")
    }

    select.add(new Option(label, id))
    select.value = id
    select.form?.requestSubmit()
  }, { id: hugoId, label: "Hugo Martin" })
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Vous ne pouvez envoyer un message que pour l’un de vos enfants.",
  )

  await page.goto("/parent/messages")
  await expect(page.getByText(message)).toHaveCount(0)
})
