import {getUISelection} from '../../document'
import {
  getContentEditable,
  getNextCursorPosition,
  hasOwnSelection,
} from '../../utils'
import {modifySelection} from './modifySelection'
import {setSelection} from './setSelection'

/**
 * Move the selection
 */
export function moveSelection(
  node: Element,
  direction: -1 | 1,
  /** Keep the anchor and only move the focus like with Shift+Arrows */
  extend: boolean = false,
) {
  const updateSelection = extend ? modifySelection : setSelection

  if (hasOwnSelection(node)) {
    const selection = getUISelection(node)

    updateSelection({
      focusNode: node,
      focusOffset:
        extend || selection.startOffset === selection.endOffset
          ? selection.focusOffset + direction
          : direction < 0
            ? selection.startOffset
            : selection.endOffset,
    })
  } else {
    const selection = node.ownerDocument.getSelection()

    if (!selection?.focusNode) {
      return
    }

    if (extend || selection.isCollapsed) {
      const nextPosition = getNextCursorPosition(
        selection.focusNode,
        selection.focusOffset,
        direction,
      )
      // Shift+Arrows do not extend the selection beyond the contenteditable.
      const boundary = extend && getContentEditable(selection.focusNode)
      if (nextPosition && (!boundary || boundary.contains(nextPosition.node))) {
        updateSelection({
          focusNode: nextPosition.node,
          focusOffset: nextPosition.offset,
        })
      }
    } else {
      selection[direction < 0 ? 'collapseToStart' : 'collapseToEnd']()
    }
  }
}
