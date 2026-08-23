import { expect, test } from '@playwright/test'
import { register } from './helpers'

/**
 * The interface language.
 *
 * The one property worth a browser test is the one a unit test cannot see: that
 * the choice reaches the whole page and survives a reload. Everything else
 * about i18n — that a key exists, that a violation is worded — is covered where
 * it is produced, in `useForm.test.ts` against the real locale file.
 */

async function chooseLanguage(page: import('@playwright/test').Page, name: string) {
  await page.getByRole('button', { name: /change language/i }).click()
  await page.getByRole('button', { name }).click()
}

test('switching language translates the page, not just the menu', async ({ page }) => {
  await register(page)
  await expect(page.getByRole('heading', { name: 'My Subjects' })).toBeVisible()

  await chooseLanguage(page, 'Português')

  // The navigation, a page heading and a control, so this fails if the choice
  // only reached the component that made it.
  await expect(page.getByRole('link', { name: 'Biblioteca' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Minhas disciplinas' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Criar disciplina' })).toBeVisible()
})

test('the choice survives a reload', async ({ page }) => {
  await register(page)
  await chooseLanguage(page, 'Español')

  await page.reload()

  await expect(page.getByRole('heading', { name: 'Mis asignaturas' })).toBeVisible()
})

test('a validation message is translated too', async ({ page }) => {
  // The path that used to be impossible: rules were module-level constants
  // holding English sentences. They answer with a key now, and this is where
  // that shows.
  await register(page)
  await chooseLanguage(page, 'Português')
  await page.goto('/subjects/new')

  await page.getByRole('button', { name: 'Criar disciplina' }).click()

  await expect(page.getByText('O nome da disciplina é obrigatório')).toBeVisible()
})

test('each language is offered in its own words', async ({ page }) => {
  // Someone looking for their language looks for the word they use for it.
  await register(page)
  await page.getByRole('button', { name: /change language/i }).click()

  for (const name of ['English', 'Português', 'Español']) {
    await expect(page.getByRole('button', { name })).toBeVisible()
  }
})
