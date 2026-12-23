/**
 * Guards a detail page. A failed CMS request is a temporary error (503); only a
 * request that worked and found nothing is a 404. Mixing the two would let one
 * Sanity hiccup tell Google that a real page is gone.
 */
export function assertFound<T>(doc: T | null | undefined, error: unknown): asserts doc is T {
  if (doc) return
  throw createError(
    error
      ? { statusCode: 503, statusMessage: 'Content temporarily unavailable', fatal: true }
      : { statusCode: 404, statusMessage: 'Page not found', fatal: true },
  )
}
