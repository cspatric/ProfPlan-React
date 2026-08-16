import { expect, test } from '@playwright/test'
import { anAccount, register } from './helpers'

test.describe('getting in and out', () => {
  test('a new teacher registers and lands on their subjects', async ({ page }) => {
    const account = anAccount()

    await register(page, account)

    await expect(page.getByRole('heading', { name: 'My Subjects' })).toBeVisible()
    // The list itself, not an empty state: the mock adapter seeds subjects, so
    // asserting emptiness here would be asserting a property of the fixture.
    await expect(page.getByRole('link', { name: /create subject/i })).toBeVisible()
  })

  test('signing out and back in keeps the account', async ({ page }) => {
    const account = await register(page)

    await page.goto('/profile')
    await page.getByRole('button', { name: 'Sign Out' }).click()
    await page.waitForURL(/\/login/)

    await page.getByLabel('Email:').fill(account.email)
    await page.getByLabel('Password:').fill(account.password)
    await page.getByRole('button', { name: 'Sign In' }).click()

    // Back to the page they were sent away from, not to the home page. That is
    // the app's behaviour and this spec had it wrong first: signing in after
    // being bounced returns you where you were going.
    await page.waitForURL(/\/profile/)
    await expect(page.getByText(account.email)).toBeVisible()
  })

  test('a wrong password says so and does not let anyone in', async ({ page }) => {
    const account = await register(page)
    await page.goto('/profile')
    await page.getByRole('button', { name: 'Sign Out' }).click()
    await page.waitForURL(/\/login/)

    await page.getByLabel('Email:').fill(account.email)
    await page.getByLabel('Password:').fill('the-wrong-one')
    await page.getByRole('button', { name: 'Sign In' }).click()

    await expect(page.getByRole('alert')).toContainText(/invalid/i)
    await expect(page).toHaveURL(/\/login/)
  })

  test('a signed-out visitor is sent to the sign-in page', async ({ page }) => {
    await page.goto('/subjects')

    await expect(page).toHaveURL(/\/login/)
  })

  test('the form refuses to submit what the backend would reject', async ({ page }) => {
    // Validation on the client is not security, it is not making somebody wait
    // for a round trip to be told they typed an address wrong.
    await page.goto('/register')
    await page.getByLabel('Name:').fill('Teacher')
    await page.getByLabel('Email:').fill('not-an-address')
    await page.getByLabel('Password:', { exact: true }).fill('short')
    await page.getByRole('button', { name: 'Create Account' }).click()

    await expect(page.getByText(/valid email/i)).toBeVisible()
    await expect(page).toHaveURL(/\/register/)
  })
})
