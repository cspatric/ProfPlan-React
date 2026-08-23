/**
 * One account's AI spend for the current calendar month.
 *
 * The window is a calendar month in UTC, not a rolling thirty days: the
 * backend chose that because "it resets on the first" is a sentence a teacher
 * can act on, where a sliding window is fairer and impossible to explain.
 */
export type Usage = {
  spentUsd: number
  budgetUsd: number
  /**
   * What is left, already floored at zero by the backend, so this never goes
   * negative even when a generation ran past the cap.
   *
   * Null means there is no cap on this deployment (the backend returns null
   * whenever the configured budget is not above zero). That is a different
   * state from "nothing left" and must not be drawn as a full bar.
   */
  remainingUsd: number | null
}

export type UsageApi = {
  /** GET /usage/me */
  getMine: () => Promise<Usage>
}
