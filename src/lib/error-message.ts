/** Converts any thrown value into a message displayable to the user. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return 'Could not complete the operation. Please try again.'
}
