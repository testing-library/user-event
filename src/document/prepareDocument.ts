import {dispatchDOMEvent} from '../event'
import {getActiveElement, getWindow, isElementType} from '../utils'
import {
  prepareRangeTextInterceptor,
  prepareSelectionInterceptor,
  prepareValueInterceptor,
} from './interceptor'
import {clearInitialValue, getInitialValue, markUIReset} from './UI'

const isPrepared = Symbol('Node prepared with document state workarounds')

declare global {
  interface Node {
    [isPrepared]?: typeof isPrepared
  }
}

export function prepareDocument(document: Document) {
  if (document[isPrepared]) {
    return
  }

  document.addEventListener(
    'focus',
    e => {
      // Focus on elements in a shadow tree is retargeted to the shadow host.
      const el = (e.composedPath()[0] ?? e.target) as Element

      prepareElement(el)
    },
    {
      capture: true,
      passive: true,
    },
  )

  // Our test environment defaults to `document.body` as `activeElement`.
  // In other environments this might be `null` when preparing.
  const activeElement = getActiveElement(document)
  // istanbul ignore else
  if (activeElement) {
    prepareElement(activeElement)
  }

  document.addEventListener(
    'blur',
    e => {
      const el = (e.composedPath()[0] ?? e.target) as HTMLInputElement
      const initialValue = getInitialValue(el)
      if (initialValue !== undefined) {
        if (el.value !== initialValue) {
          dispatchDOMEvent(el, 'change')
        }
        clearInitialValue(el)
      }
    },
    {
      capture: true,
      passive: true,
    },
  )

  document[isPrepared] = isPrepared
}

function prepareElement(el: Element) {
  if (el[isPrepared]) {
    return
  }

  if (isElementType(el, ['input', 'textarea'])) {
    prepareValueInterceptor(el)
    prepareSelectionInterceptor(el)
    prepareRangeTextInterceptor(el)

    // Reset events stay within their tree, including inside a shadow root.
    el.getRootNode().addEventListener('reset', handleReset, true)
  }

  el[isPrepared] = isPrepared
}

function handleReset(event: Event) {
  if (!event.isTrusted) {
    return
  }

  const {HTMLFormElement} = getWindow(event.currentTarget as Node)
  const form = event.target
  if (!(form instanceof HTMLFormElement)) {
    return
  }

  // A named control can shadow the form's elements property.
  const controls = Reflect.get<HTMLFormElement, 'elements'>(
    HTMLFormElement.prototype,
    'elements',
    form,
  )
  for (const control of Array.from(controls)) {
    if (control[isPrepared] && isElementType(control, ['input', 'textarea'])) {
      markUIReset(control, event)
    }
  }
}
