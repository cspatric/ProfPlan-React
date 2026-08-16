import { expect, test } from '@playwright/test'
import { register } from './helpers'

/**
 * The properties that make the interface feel like one, and that nothing else
 * would catch: they are not behaviour, they are computed style, and they broke
 * once already when a framework upgrade changed a default nobody had written
 * down.
 */

const pages = ['/subjects', '/subjects/new', '/profile', '/library']

test.describe('the interface holds together', () => {
  test('everything clickable says so with the pointer', async ({ page }) => {
    // Tailwind v4's preflight sets `cursor: default` on buttons. Every button
    // in this app was affected, on every page, and nothing failed: the app
    // worked and felt dead. This is the test that would have caught it.
    await register(page)

    for (const path of pages) {
      await page.goto(path)
      const wrong = await page.evaluate(() =>
        [...document.querySelectorAll('button, a[href], [role=button], summary')]
          .filter((el) => {
            const s = getComputedStyle(el)
            return (
              s.display !== 'none' &&
              s.visibility !== 'hidden' &&
              !el.hasAttribute('disabled') &&
              s.cursor !== 'pointer'
            )
          })
          .map((el) => (el.textContent || el.tagName).trim().slice(0, 30)),
      )
      expect(wrong, `on ${path}`).toEqual([])
    }
  })

  test('a disabled control says that instead', async ({ page }) => {
    await register(page)
    await page.goto('/profile')
    await page.getByRole('button', { name: /delete my account/i }).click()

    const cursor = await page
      .getByRole('button', { name: /delete for good/i })
      .evaluate((el) => getComputedStyle(el).cursor)

    expect(cursor).toBe('not-allowed')
  })

  test('no page pushes the window sideways', async ({ page }) => {
    // A horizontal scrollbar on a desktop layout is always a mistake, and it
    // is the kind nobody reports: they just find the app awkward.
    await register(page)

    for (const path of pages) {
      await page.goto(path)
      const overflow = await page.evaluate(() => {
        const d = document.documentElement
        return d.scrollWidth - d.clientWidth
      })
      expect(overflow, `on ${path}`).toBeLessThanOrEqual(1)
    }
  })

  test('the layout survives a phone', async ({ page }) => {
    await register(page)
    await page.setViewportSize({ width: 390, height: 844 })

    for (const path of pages) {
      await page.goto(path)
      const overflow = await page.evaluate(() => {
        const d = document.documentElement
        return d.scrollWidth - d.clientWidth
      })
      expect(overflow, `on ${path} at 390px`).toBeLessThanOrEqual(1)
    }
  })

  test('nothing on the page throws', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await register(page)

    for (const path of pages) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
    }

    expect(errors).toEqual([])
  })
})
