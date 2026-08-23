import { expect, test } from '@playwright/test'
import { register } from './helpers'

/**
 * The bell.
 *
 * The events it reports happen in a worker, minutes after the request that
 * started them returned — a plan finished, a document is searchable. So the
 * properties worth a browser test are the ones a person notices: that there is
 * a mark when something is new, that opening the panel shows it in their
 * language, and that reading it clears the mark.
 */

test('an unread notification marks the bell and reads in the panel', async ({ page }) => {
  await register(page)

  const bell = page.getByRole('button', { name: /notifications/i })
  // The count is in the accessible name, where a screen reader gets it.
  await expect(bell).toHaveAccessibleName(/2 unread/i)

  await bell.click()

  // The message is built from a kind and its params, not sent as a sentence.
  await expect(page.getByText('Your Mathematics plan is ready.')).toBeVisible()
  await expect(page.getByText(/Syllabus 2026.*indexed/)).toBeVisible()
})

test('marking all as read clears the mark', async ({ page }) => {
  await register(page)
  await page.getByRole('button', { name: /notifications/i }).click()

  await page.getByRole('button', { name: /mark all as read/i }).click()

  await expect(page.getByRole('button', { name: /notifications/i })).toHaveAccessibleName(
    /^Notifications$/,
  )
  // And the option disappears, because there is nothing left to clear.
  await expect(page.getByRole('button', { name: /mark all as read/i })).toBeHidden()
})

test('the messages follow the interface language', async ({ page }) => {
  // The reason the backend stores a kind and not a sentence: a worker has no
  // idea what language the person reading this speaks.
  await register(page)
  await page.getByRole('button', { name: /change language/i }).click()
  await page.getByRole('button', { name: 'Português' }).click()

  await page.getByRole('button', { name: /notificações/i }).click()

  await expect(page.getByText('Seu plano de Mathematics está pronto.')).toBeVisible()
})

test('a notification about a plan links to that plan', async ({ page }) => {
  await register(page)
  await page.getByRole('button', { name: /notifications/i }).click()

  await page.getByRole('link', { name: /Mathematics plan is ready/ }).click()

  // A plan's page is nested under its subject, which is why the backend sends
  // the subject id in the params and not only its name.
  await expect(page).toHaveURL(/\/subjects\/1\/plans\/p1/)
})
