import {createEvent} from '#src/event/createEvent'
import {render} from '#testHelpers'

test('it initializes pointerType to empty string by default', () => {
  const {element} = render(`<input type="checkbox"/>`)
  const event = createEvent('click', element)
  expect(event).toHaveProperty('pointerType', '')
})

test('it preserves explicitly provided pointerType', () => {
  const {element} = render(`<input type="checkbox"/>`)
  const event = createEvent('pointerdown', element, {pointerType: 'mouse'})
  expect(event).toHaveProperty('pointerType', 'mouse')
})

test('use the constructor the window provides at the time of the event', () => {
  const {element} = render(`<button></button>`)
  const original = window.MouseEvent
  class CustomMouseEvent extends original {}
  try {
    window.MouseEvent = CustomMouseEvent
    expect(createEvent('mousedown', element)).toBeInstanceOf(CustomMouseEvent)
  } finally {
    window.MouseEvent = original
  }
  expect(createEvent('mousedown', element)).not.toBeInstanceOf(CustomMouseEvent)
})

test('do not look up unrelated constructors', () => {
  const {element} = render(`<button></button>`)
  const original = Object.getOwnPropertyDescriptor(window, 'TouchEvent')
  const get = mocks.fn()
  Object.defineProperty(window, 'TouchEvent', {configurable: true, get})
  try {
    createEvent('mousedown', element)
    expect(get).not.toHaveBeenCalled()
  } finally {
    if (original) {
      Object.defineProperty(window, 'TouchEvent', original)
    } else {
      Reflect.deleteProperty(window, 'TouchEvent')
    }
  }
})
