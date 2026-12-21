/**
 * Decode HTML entities in a string (e.g. &#39; → ', &amp; → &).
 *
 * Uses DOMParser instead of assigning external strings to innerHTML on a
 * live DOM element, with a type guard for non-string or non-DOM callers.
 */
export function decodeHtmlEntities(text: string): string {
  if (typeof text !== 'string' || text.length === 0) return ''
  if (typeof DOMParser === 'undefined') return text
  const doc = new DOMParser().parseFromString(text, 'text/html')
  return doc.documentElement.textContent ?? text
}
