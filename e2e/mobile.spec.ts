import { expect, test } from '@playwright/test'
import { register } from './helpers'

/**
 * The app on a phone.
 *
 * These are the two failures that actually happen and that nothing else here
 * would catch. The first is a page that scrolls sideways: it is not a styling
 * opinion, it is content wider than the screen, and it makes every vertical
 * scroll drift. The second is an element wider than the viewport, which is the
 * cause — a fixed width, a flex row that will not wrap, an unbroken string.
 *
 * 390x844 is an iPhone 14, and 360px is the narrowest Android still in wide
 * use; both are checked because the first hides bugs the second finds.
 */

// The mock adapters seed deterministic ids (subject '1', plan 'p1', item
// 'ai1'), so the deep pages are reachable directly instead of through four
// clicks that would each be a way for this test to fail for another reason.
const routes = [
  '/subjects',
  '/subjects/new',
  '/subjects/1',
  '/subjects/1/plans/new',
  '/subjects/1/plans/p1',
  '/subjects/1/plans/p1/items/ai1',
  '/library',
  '/profile',
] as const

/** The sign-in screens, which use a different layout: a split panel. */
const guestRoutes = ['/login', '/register', '/forgot-password'] as const

const widths = [
  { name: 'iPhone 14', width: 390, height: 844 },
  { name: 'narrow Android', width: 360, height: 780 },
]

/** How far the document can be scrolled sideways, in CSS pixels. */
async function horizontalOverflow(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const root = document.documentElement
    // A scrollbar gutter is reserved on purpose (see index.css), so a pixel or
    // two of slack is the layout working, not failing.
    return root.scrollWidth - root.clientWidth
  })
}

/** Anything visible that is itself wider than the screen, with a way to find it. */
async function tooWide(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const limit = document.documentElement.clientWidth
    return [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((el) => {
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden') return false
        // Content that scrolls inside its own box is the correct answer for a
        // wide table or a code block, not a bug.
        if (style.overflowX === 'auto' || style.overflowX === 'scroll') return false
        return el.getBoundingClientRect().width > limit + 1
      })
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 120))
  })
}

for (const { name, width, height } of widths) {
  test.describe(`on a ${name} (${width}px)`, () => {
    // Only the viewport and the touch flags. Spreading a whole `devices` entry
    // in a describe block also sets `defaultBrowserType`, which Playwright
    // refuses here because it would need a different worker.
    test.use({ viewport: { width, height }, hasTouch: true })

    test('no page scrolls sideways', async ({ page }) => {
      await register(page)

      for (const route of routes) {
        await page.goto(route)
        await expect(page.locator('header').first()).toBeVisible()
        expect(
          await horizontalOverflow(page),
          `${route} scrolls sideways`,
        ).toBeLessThanOrEqual(1)
        expect(await tooWide(page), `${route} has an element wider than the screen`).toEqual(
          [],
        )
      }
    })

    test('the sign-in screens fit too', async ({ page }) => {
      // Checked without signing in first: these are guest-only routes, and the
      // split panel they use stacks at this width instead of sitting side by
      // side.
      for (const route of guestRoutes) {
        await page.goto(route)
        expect(
          await horizontalOverflow(page),
          `${route} scrolls sideways`,
        ).toBeLessThanOrEqual(1)
        expect(await tooWide(page), `${route} has an element wider than the screen`).toEqual(
          [],
        )
      }
    })

    test('the page links are reachable through the menu', async ({ page }) => {
      // They are not in the bar at this width: the bar carries a wordmark and
      // four controls, and the links would put it 120px over. So the menu is
      // not decoration, it is the only way to the other page.
      await register(page)

      await expect(page.getByRole('link', { name: 'Library' })).toBeHidden()
      await page.getByRole('button', { name: /open menu/i }).click()
      await page.getByRole('link', { name: 'Library' }).click()

      await expect(page).toHaveURL(/\/library/)
      // And it closes itself: a panel left open covers the page it just
      // navigated to.
      await expect(page.getByRole('link', { name: 'Library' })).toBeHidden()
    })

    test('the theme and language controls are usable at this width', async ({ page }) => {
      await register(page)

      await page.getByRole('button', { name: /switch to dark theme/i }).click()
      await expect(page.locator('html')).toHaveClass(/dark/)

      await page.getByRole('button', { name: /change language/i }).click()
      await page.getByRole('button', { name: 'Português' }).click()
      await expect(page.getByRole('button', { name: /tema claro/i })).toBeVisible()
    })
  })
}
