import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

/**
 * Two things every component test needs and none should have to remember.
 *
 * The DOM matchers (`toHaveTextContent`, `toBeDisabled`), which say what they
 * check when they fail instead of "expected false to be true"; and unmounting
 * between cases, without which the second `getByRole` in a file finds two
 * elements and the failure blames the test that is passing.
 */
afterEach(cleanup)
