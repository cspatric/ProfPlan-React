import { expect, test } from '@playwright/test'
import { register } from './helpers'

/**
 * The dark theme, measured rather than eyeballed.
 *
 * The theme is a redefinition of the token ramp, not a `dark:` variant on each
 * of 230 utilities (see index.css). That buys coverage of every component at
 * once and costs exactly one risk: a step of the ramp landing too close to the
 * surface it sits on. Nobody sees that by looking — a 3.9:1 grey looks fine to
 * whoever chose it and is unreadable to a person on a laptop in daylight.
 *
 * So this walks the pages in both themes and computes the real WCAG contrast
 * of every visible piece of text against the background actually behind it,
 * ancestors included. The floor is 4.5:1, and 3:1 for large text, which is what
 * the spec asks for.
 */

const pages = ['/subjects', '/subjects/1', '/subjects/1/plans/p1', '/profile', '/library']

// An IIFE, not a function literal: a string handed to `evaluate` is treated
// as an expression, so a bare arrow would be returned rather than run.
const MEASURE = `(() => {
  // Colours are read by painting them, not by parsing them. The tokens are
  // oklch, and a computed style in this app comes back as \`oklch(...)\` —
  // wide-gamut values are not converted to rgb() for us. A regex over rgb()
  // silently failed on every branded surface, which made white-on-violet
  // measure 1.00:1 against a white it had fallen back to. One pixel of canvas
  // gives the browser's own answer for any colour syntax there is.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const paint = (color) => {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = '#000'
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
    return { r, g, b, a: a / 255 }
  }
  const luminance = ({ r, g, b }) => {
    const lin = [r, g, b].map((c) => {
      const v = c / 255
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
  }
  const ratio = (a, b) => {
    const [hi, lo] = a > b ? [a, b] : [b, a]
    return (hi + 0.05) / (lo + 0.05)
  }
  // The nearest ancestor that actually paints. A transparent background does
  // not make text readable; whatever is behind it does.
  //
  // Returns null when that ancestor paints a gradient or an image. A gradient
  // has no single colour to measure against, and \`backgroundColor\` on such
  // an element is transparent — walking past it found the white bar behind the
  // violet avatar and called white-on-white 1.27:1. Unmeasurable is reported
  // as unmeasurable rather than guessed at.
  const behind = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.backgroundImage && style.backgroundImage !== 'none') return null
      const bg = paint(style.backgroundColor)
      if (bg.a > 0.5) return bg
    }
    return paint(getComputedStyle(document.body).backgroundColor)
  }

  const bad = []
  for (const el of document.querySelectorAll('body *')) {
    const style = getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden') continue
    if (Number(style.opacity) < 0.5) continue
    // Only elements holding their own text, so a wrapper is not blamed for a
    // child's colour.
    const text = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .join('')
    if (!text) continue
    const fg = paint(style.color)
    if (fg.a < 0.5) continue

    const background = behind(el)
    if (!background) continue

    const size = parseFloat(style.fontSize)
    const bold = Number(style.fontWeight) >= 700
    const large = size >= 24 || (size >= 18.66 && bold)
    const floor = large ? 3 : 4.5
    const measured = ratio(luminance(fg), luminance(background))
    if (measured < floor) {
      bad.push(
        el.tagName.toLowerCase() + ' "' + text.slice(0, 28) + '" ' +
        measured.toFixed(2) + ':1 (needs ' + floor + ')',
      )
    }
  }
  return [...new Set(bad)].slice(0, 12)
})()`

for (const theme of ['light', 'dark'] as const) {
  test(`text is readable in the ${theme} theme`, async ({ page }) => {
    await register(page)

    if (theme === 'dark') {
      await page.getByRole('button', { name: /switch to dark theme/i }).click()
      await expect(page.locator('html')).toHaveClass(/dark/)
    }

    for (const path of pages) {
      await page.goto(path)
      await expect(page.locator('header').first()).toBeVisible()
      const failures = await page.evaluate(MEASURE)
      expect(failures, `${path} in ${theme}`).toEqual([])
    }
  })
}

test('the choice survives a reload', async ({ page }) => {
  // A theme that resets on refresh is a theme nobody trusts. It is also why
  // this is applied before the first paint rather than in an effect: an effect
  // shows one frame of the light theme to someone who asked for dark.
  await register(page)
  await page.getByRole('button', { name: /switch to dark theme/i }).click()

  await page.reload()

  await expect(page.locator('html')).toHaveClass(/dark/)
})
