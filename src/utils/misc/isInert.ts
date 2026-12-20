import {isElementType} from './isElementType'

function getParentInFlatTree(element: Element): Element | null {
  if (element.assignedSlot) {
    return element.assignedSlot
  }
  if (element.parentElement) {
    return element.parentElement
  }
  if (isShadowRoot(element.parentNode)) {
    return element.parentNode.host
  }
  return null
}

function isShadowRoot(node: ParentNode | null): node is ShadowRoot {
  return Boolean(node && 'host' in node)
}

function isModalDialog(element: Element): boolean {
  if (!isElementType(element, 'dialog')) {
    return false
  }
  try {
    return element.matches(':modal')
  } catch {
    return false
  }
}

export function isInert(element: Element | null): boolean {
  for (let el: Element | null = element; el; el = getParentInFlatTree(el)) {
    if (el.hasAttribute('inert')) {
      return true
    }
    if (isModalDialog(el)) {
      return false
    }
  }

  return false
}
