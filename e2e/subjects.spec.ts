import { expect, test } from '@playwright/test'
import { register } from './helpers'

test.describe('a subject, from nothing', () => {
  test('creating one puts it on the list', async ({ page }) => {
    await register(page)

    await page.getByRole('link', { name: /create subject/i }).click()
    await page.waitForURL(/\/subjects\/new/)
    await page.getByLabel('Name:').fill('Biology')
    await page.getByRole('button', { name: /create/i }).click()

    await page.waitForURL(/\/subjects/)
    await expect(page.getByText('Biology')).toBeVisible()
  })

  test('the name is required, and saying so is the form\'s job', async ({ page }) => {
    await register(page)
    await page.goto('/subjects/new')

    await page.getByRole('button', { name: /create/i }).click()

    await expect(page.getByText(/name is required/i)).toBeVisible()
    await expect(page).toHaveURL(/\/subjects\/new/)
  })
})
