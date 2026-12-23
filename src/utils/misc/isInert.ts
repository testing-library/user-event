function getShadowHost(element: Element): Element | null {
  return element.parentNode && 'host' in element.parentNode
    ? (element.parentNode as ShadowRoot).host
    : null
}

// Walks flat-tree ancestors so slotted and shadow DOM descendants inherit inertness.
export function isInert(element: Element | null): boolean {
  for (
    let el: Element | null = element;
    el;
    el = el.assignedSlot ?? el.parentElement ?? getShadowHost(el)
  ) {
    if (el.hasAttribute('inert')) {
      return true
    }
  }

  return false
}
