import type { Page } from '@playwright/test'

/** A fresh account, so specs never depend on each other's leftovers. */
export function anAccount() {
  const id = Math.random().toString(36).slice(2, 8)
  return {
    name: 'Teacher',
    email: `teacher-${id}@example.com`,
    password: 'Senha@12345',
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
