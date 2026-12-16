import {type Instance} from '../setup'
import {isDisabled} from '../utils'
import {focusElement} from './focus'

function isParentNode(node: Node): node is ParentNode {
  return 'querySelectorAll' in node
}

export function walkRadio(
  instance: Instance,
  el: HTMLInputElement & {type: 'radio'},
  direction: -1 | 1,
) {
  const root = el.getRootNode()
  /* istanbul ignore if */
  if (!isParentNode(root)) {
    return
  }

  const {name, form} = el
  // Compare names directly instead of building a selector:
  // `CSS.escape` is not available in every environment (e.g. jsdom before v30).
  const group = Array.from(
    root.querySelectorAll<HTMLInputElement & {type: 'radio'}>(
      'input[type="radio"]',
    ),
  ).filter(e => e.name === name && e.form === form)
  const startIndex = group.indexOf(el)
  if (startIndex === -1) {
    return
  }

  for (let i = startIndex + direction; ; i += direction) {
    if (!group[i]) {
      i = direction > 0 ? 0 : group.length - 1
    }
    if (group[i] === el) {
      return
    }
    if (isDisabled(group[i])) {
      continue
    }

    focusElement(group[i])
    instance.dispatchUIEvent(group[i], 'click')
    return
  }
}
