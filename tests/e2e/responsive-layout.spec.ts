import { expect, test, type Page } from "@playwright/test"
import { signInAsParent, signInAsStaff, signOut } from "./helpers"

const viewports = [375, 768, 1280]

async function expectLayoutAt(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 })
  const sidebar = page.locator("aside")
  const mobileNavigation = page.locator('nav[aria-label="Navigation principale"]').nth(1)

  if (width < 768) {
    await expect(sidebar).toBeHidden()
    await expect(mobileNavigation).toBeVisible()
  } else {
    await expect(sidebar).toBeVisible()
    await expect(mobileNavigation).toBeHidden()
  }

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasHorizontalOverflow, `horizontal overflow at ${width}px`).toBe(false)
}

test("les espaces protégés restent lisibles à 375, 768 et 1280 px", async ({ page }) => {
  await signInAsStaff(page)
  const staffChildHref = await page
    .getByRole("link", { name: /Hugo Martin/ })
    .getAttribute("href")
  if (!staffChildHref) throw new Error("La fiche de Hugo n’a pas de lien de navigation.")
  for (const width of viewports) {
    await page.goto("/staff")
    await expectLayoutAt(page, width)
    await page.goto(staffChildHref)
    await expectLayoutAt(page, width)
  }

  await signOut(page)
  await signInAsParent(page)
  const parentChildHref = await page
    .getByRole("link", { name: /Hugo Martin/ })
    .getAttribute("href")
  if (!parentChildHref) throw new Error("La fiche parent de Hugo n’a pas de lien de navigation.")
  for (const width of viewports) {
    await page.goto("/parent")
    await expectLayoutAt(page, width)
    await page.goto(parentChildHref)
    await expectLayoutAt(page, width)
    await page.goto("/parent/messages")
    await expectLayoutAt(page, width)
    await page.goto("/parent/messages/new")
    await expectLayoutAt(page, width)
  }
})
