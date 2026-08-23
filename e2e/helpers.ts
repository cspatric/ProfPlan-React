import type { Page } from '@playwright/test'

/** A fresh account, so specs never depend on each other's leftovers. */
export function anAccount() {
  const id = Math.random().toString(36).slice(2, 8)
  return {
    name: 'Teacher',
    email: `teacher-${id}@example.com`,
    // Meets the backend's rule (8+ chars); the value itself is arbitrary.
    password: 'Str0ng@Pass1',
  }
}

/** Register through the real form, which is also how a person gets in. */
export async function register(page: Page, account = anAccount()) {
  await page.goto('/register')
  await page.getByLabel('Name:').fill(account.name)
  await page.getByLabel('Email:').fill(account.email)
  await page.getByLabel('Password:', { exact: true }).fill(account.password)
  await page.getByLabel('Confirm password:').fill(account.password)
  await page.getByRole('button', { name: 'Create Account' }).click()
  await page.waitForURL(/\/subjects/)
  return account
}

/**
 * Sign out through the account menu in the top bar.
 *
 * That menu is the only way out of the app now: the Profile page used to carry
 * a Sign Out button of its own and no longer does, so a spec that clicks there
 * is testing an affordance that was deliberately removed.
 */
export async function signOut(page: Page) {
  await page.locator('#account-button').click()
  await page.getByRole('button', { name: /sign out/i }).click()
  await page.waitForURL(/\/login/)
}
