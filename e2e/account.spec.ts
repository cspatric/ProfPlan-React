import { expect, test } from '@playwright/test'
import { register } from './helpers'

test.describe('your data, and leaving', () => {
  test('the profile offers the export as a file', async ({ page }) => {
    await register(page)
    await page.goto('/profile')

    const download = page.getByRole('link', { name: /download my data/i })

    await expect(download).toBeVisible()
    // A plain link, because the session is a cookie and the browser downloads
    // it itself. A fetch would need the file in memory first.
    await expect(download).toHaveAttribute('href', /\/users\/me\/export$/)
  })

  test('deleting asks for the password first', async ({ page }) => {
    await register(page)
    await page.goto('/profile')

    await page.getByRole('button', { name: /delete my account/i }).click()

    await expect(page.getByLabel('Your password:')).toBeVisible()
    // Nothing is destroyed by opening the form, and the confirm button cannot
    // be pressed empty.
    await expect(page.getByRole('button', { name: /delete for good/i })).toBeDisabled()
  })

  test('cancelling leaves the account alone', async ({ page }) => {
    const account = await register(page)
    await page.goto('/profile')

    await page.getByRole('button', { name: /delete my account/i }).click()
    await page.getByRole('button', { name: /cancel/i }).click()

    await expect(page.getByLabel('Your password:')).toBeHidden()
    await expect(page.getByText(account.email)).toBeVisible()
  })

  test('confirming deletes the account and ends the session', async ({ page }) => {
    const account = await register(page)
    await page.goto('/profile')

    await page.getByRole('button', { name: /delete my account/i }).click()
    await page.getByLabel('Your password:').fill(account.password)
    await page.getByRole('button', { name: /delete for good/i }).click()

    await page.waitForURL(/\/login/)
    // And the account is gone, not merely signed out: the same credentials no
    // longer get anybody in.
    await page.getByLabel('Email:').fill(account.email)
    await page.getByLabel('Password:').fill(account.password)
    await page.getByRole('button', { name: 'Sign In' }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page).toHaveURL(/\/login/)
  })

  test('a protected page is unreachable once the account is gone', async ({ page }) => {
    const account = await register(page)
    await page.goto('/profile')
    await page.getByRole('button', { name: /delete my account/i }).click()
    await page.getByLabel('Your password:').fill(account.password)
    await page.getByRole('button', { name: /delete for good/i }).click()
    await page.waitForURL(/\/login/)

    await page.goto('/subjects')

    await expect(page).toHaveURL(/\/login/)
  })
})
