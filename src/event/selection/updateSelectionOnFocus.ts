import {getContentEditable, hasOwnSelection} from '../../utils'

// When focus is inside <input type="text"/>,
// Chrome updates Selection to be collapsed at the position of the input element.
// TODO: apply that selection in jsdom too instead of selecting the element itself

/**
 * Reset the Document Selection when moving focus into an element
 * with own selection implementation.
 */
export function updateSelectionOnFocus(element: Element) {
  const selection = element.ownerDocument.getSelection()

  /* istanbul ignore if */
  if (!selection?.focusNode) {
    return
  }

  // If the focus moves inside an element with own selection implementation,
  // the document selection will be collapsed at the position of this element.
  // If the DOM implementation didn't already do so, it will be this element.
  // But if the focused element is inside a contenteditable,
  // 1) a collapsed selection will be retained.
  // 2) other selections will be replaced by a cursor
  //  2.a) at the start of the first child if it is a text node
  //  2.b) at the start of the contenteditable.
  if (hasOwnSelection(element)) {
    const contenteditable = getContentEditable(selection.focusNode)
    if (contenteditable) {
      if (!selection.isCollapsed) {
        const focusNode =
          contenteditable.firstChild?.nodeType === 3
            ? contenteditable.firstChild
            : contenteditable
        selection.setBaseAndExtent(focusNode, 0, focusNode, 0)
      }
    } else if (!isCollapsedAtElement(selection, element)) {
      selection.setBaseAndExtent(element, 0, element, 0)
    }
  }
}

// Replacing the selection set by the browser would reset the selection of the element itself.
function isCollapsedAtElement(selection: Selection, element: Element) {
  const parent = element.parentNode
  if (!parent || !selection.isCollapsed || selection.focusNode !== parent) {
    return false
  }
  const index = Array.from(parent.childNodes).indexOf(element)
  return selection.focusOffset === index
}
