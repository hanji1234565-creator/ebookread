/**
 * Placeholder EPUB service.
 *
 * Research notes (Next.js + EPUB):
 * - epubjs (https://github.com/futurepress/epub.js): popular, client-side rendering with iframe; works in Next.js (client components only).
 * - ePub-reader alternatives like "@readium" components are more complex and often require service workers.
 *
 * Recommendation: Start with epub.js for simple client rendering in the browser.
 */

export async function openEpub(_file: File | Blob | string) {
  // TODO: Implement EPUB opening logic using epub.js in a client component.
  // eslint-disable-next-line no-console
  console.log("openEpub placeholder called");
}
