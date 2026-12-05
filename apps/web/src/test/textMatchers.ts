// Text matchers shared by component tests (Testing Library's getByText / findByText accept a function).

/**
 * Matches the innermost element whose whole text is `text`, even when child elements such as <time> split it
 * ("01/2022 — Present", "Earned · 11/2026"); the default getByText only reads an element's own text nodes.
 * Wrappers around that element have the same textContent, so only the innermost one matches.
 */
export function fullText(text: string) {
  return (_content: string, element: Element | null) =>
    element?.textContent === text &&
    Array.from(element.children).every((child) => child.textContent !== text);
}
