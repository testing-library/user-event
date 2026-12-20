import {isInert} from '../misc/isInert'
import {FOCUSABLE_SELECTOR} from './selector'

export function isFocusable(element: Element): element is HTMLElement {
  return !isInert(element) && element.matches(FOCUSABLE_SELECTOR)
}
