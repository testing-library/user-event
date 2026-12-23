import {isDisabled} from '../misc/isDisabled'
import {isElementType} from '../misc/isElementType'
import {isInert} from '../misc/isInert'

export function getActiveElement(
  document: Document | ShadowRoot,
): Element | null {
  const activeElement = document.activeElement

  if (activeElement?.shadowRoot) {
    const activeElementInShadowTree = getActiveElement(activeElement.shadowRoot)
    if (activeElementInShadowTree) {
      return activeElementInShadowTree
    }
  } else if (activeElement && isElementType(activeElement, 'iframe')) {
    const contentDocument = (activeElement as HTMLIFrameElement).contentDocument
    if (contentDocument) {
      return getActiveElement(contentDocument)
    }
  }
  // Browser does not yield disabled or inert elements as document.activeElement - jsdom does
  if (isDisabled(activeElement) || isInert(activeElement)) {
    return document.ownerDocument
      // TODO: verify behavior in ShadowRoot
      ? /* istanbul ignore next */ document.ownerDocument.body
      : document.body
  }

  return activeElement
}

export function getActiveElementOrBody(document: Document): Element {
  return getActiveElement(document) ?? /* istanbul ignore next */ document.body
}
