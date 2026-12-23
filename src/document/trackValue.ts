import {hasUISelection, setUISelection, setUIValueClean} from './UI'

const TrackChanges = Symbol('Track programmatic changes for React workaround')

declare global {
  interface Element {
    [TrackChanges]?: {
      previousValue?: string
      tracked?: string[]
      nextValue?: string
    }
  }
}

// When the input event happens in the browser, React executes all event handlers
// and if they change state of a controlled value, nothing happens.
// But when we trigger the event handlers in test environment with React@17,
// the changes are rolled back before the state update is applied.
// This results in a reset cursor.
// There might be a better way to work around if we figure out
// why the batched update is executed differently in our test environment.
//
// The React version can not be determined per element.
// This is safe for other versions as `commitValueAfterInput` only restores the
// cursor if it detects the rollback.

function isReactElement(element: Element) {
  return Object.getOwnPropertyNames(element).some(k => k.startsWith('__react'))
}

export function startTrackValue(
  element: HTMLInputElement | HTMLTextAreaElement,
) {
  if (!isReactElement(element)) {
    return
  }

  element[TrackChanges] = {
    previousValue: String(element.value),
    tracked: [],
  }
}

/** Remember the IDL value that results from the user input. */
export function trackUIValue(element: HTMLInputElement | HTMLTextAreaElement) {
  if (element[TrackChanges]) {
    element[TrackChanges].nextValue = String(element.value)
  }
}

export function trackOrSetValue(
  element: HTMLInputElement | HTMLTextAreaElement,
  v: string,
) {
  element[TrackChanges]?.tracked?.push(v)

  if (!element[TrackChanges]) {
    setUIValueClean(element)
    setUISelection(element, {focusOffset: v.length})
  }
}

export function commitValueAfterInput(
  element: HTMLInputElement | HTMLTextAreaElement,
  cursorOffset: number,
) {
  const changes = element[TrackChanges]

  element[TrackChanges] = undefined

  if (!changes?.tracked?.length) {
    return
  }

  const isJustReactStateUpdate =
    changes.tracked.length === 2 &&
    changes.tracked[0] === changes.previousValue &&
    changes.tracked[1] === changes.nextValue &&
    changes.tracked[1] === element.value

  if (!isJustReactStateUpdate) {
    setUIValueClean(element)
  }

  if (hasUISelection(element)) {
    setUISelection(element, {
      focusOffset: isJustReactStateUpdate ? cursorOffset : element.value.length,
    })
  }
}
