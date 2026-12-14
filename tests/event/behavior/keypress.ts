import cases from 'jest-in-case'
import {createConfig, createInstance} from '#src/setup/setup'
import {render, setup} from '#testHelpers'

function setupInstance() {
  return createInstance(createConfig()).instance
}

test('trigger input event for character key', () => {
  const {element, getEvents} = render<HTMLInputElement>(`<input/>`)

  setupInstance().dispatchUIEvent(element, 'keypress', {key: 'x'})

  expect(getEvents('input')).toHaveLength(1)
  expect(getEvents('input')[0]).toHaveProperty('data', 'x')
  expect(getEvents('input')[0]).toHaveProperty('inputType', 'insertText')
  expect(element).toHaveValue('x')
})

test('do not trigger input event outside of editable context', () => {
  const {element, eventWasFired} = render(`<div></div>`)

  setupInstance().dispatchUIEvent(element, 'keypress', {key: 'x'})

  expect(eventWasFired('beforeinput')).toBe(false)
  expect(eventWasFired('input')).toBe(false)
})

cases(
  'for [Enter]',
  ({html, shiftKey, inputType, expectedValue, expectedHtml}) => {
    const {element, getEvents} = render<HTMLTextAreaElement>(html, {
      selection: {focusOffset: 0},
    })

    const instance = setupInstance()
    if (shiftKey) {
      instance.system.keyboard.modifiers.Shift = true
    }

    instance.dispatchUIEvent(element, 'keypress', {
      key: 'Enter',
      shiftKey,
    })

    expect(getEvents('input')).toHaveLength(1)
    expect(getEvents('input')[0]).toHaveProperty('inputType', inputType)
    if (expectedValue !== undefined) {
      expect(element).toHaveValue(expectedValue)
    }
    if (expectedHtml !== undefined) {
      expect(element).toHaveProperty('innerHTML', expectedHtml)
    }
  },
  {
    'trigger insertLineBreak on textarea': {
      html: `<textarea></textarea>`,
      inputType: 'insertLineBreak',
      expectedValue: '\n',
    },
    'trigger insertLineBreak with shiftKey=true on textarea': {
      html: `<textarea></textarea>`,
      shiftKey: true,
      inputType: 'insertLineBreak',
      expectedValue: '\n',
    },
    'trigger insertParagraph on contenteditable': {
      html: `<div contenteditable></div>`,
      inputType: 'insertParagraph',
      expectedHtml: '\n',
    },
    'with shiftKey=true trigger insertLineBreak on contenteditable': {
      html: `<div contenteditable></div>`,
      shiftKey: true,
      inputType: 'insertLineBreak',
      expectedHtml: '\n',
    },
  },
)

test('trigger input event for [Enter] on textarea', () => {
  const {element, getEvents} = render<HTMLTextAreaElement>(
    `<textarea></textarea>`,
  )

  setupInstance().dispatchUIEvent(element, 'keypress', {key: 'x'})

  expect(getEvents('input')).toHaveLength(1)
  expect(getEvents('input')[0]).toHaveProperty('data', 'x')
  expect(getEvents('input')[0]).toHaveProperty('inputType', 'insertText')
  expect(element).toHaveValue('x')
})

cases(
  'trigger click for [Enter]',
  ({html, hasClick = true}) => {
    const {element, eventWasFired, getEvents} = render(html)

    setupInstance().dispatchUIEvent(element, 'keypress', {key: 'Enter'})

    expect(eventWasFired('click')).toBe(hasClick)
    if (hasClick) {
      expect(getEvents('click')[0]).toHaveProperty('detail', 0)
      expect(getEvents('click')[0]).toHaveProperty('pointerType', '')
    }
  },
  {
    'on link': {
      html: `<a href="example.com" target="__blank"/>`,
    },
    'on button': {
      html: `<button/>`,
    },
    'on color input': {
      html: `<input type="color" />`,
    },
    'omit on radio button': {
      html: `<input type="radio"/>`,
      hasClick: false,
    },
    'omit on checkbox': {
      html: `<input type="checkbox"/>`,
      hasClick: false,
    },
  },
)

cases(
  'submit form on [Enter]',
  async ({html, click, submit}) => {
    const {eventWasFired, xpathNode} = render(html, {focus: 'form/*[2]'})

    setupInstance().dispatchUIEvent(xpathNode('form/*[2]'), 'keypress', {
      key: 'Enter',
    })

    expect(eventWasFired('click')).toBe(click)
    expect(eventWasFired('submit')).toBe(submit)
  },
  {
    'with `<input type="submit"/>`': {
      html: `<form><input/><input/><input type="submit"/></form>`,
      click: true,
      submit: true,
    },
    'with `<button/>`': {
      html: `<form><input/><input/><button/></form>`,
      click: true,
      submit: true,
    },
    'with `<button type="submit"/>`': {
      html: `<form><input/><input/><button type="submit"/></form>`,
      click: true,
      submit: true,
    },
    'with `<button type="button"/>`': {
      html: `<form><input/><input/><button type="button"/></form>`,
      click: false,
      submit: false,
    },
    'on checkbox': {
      html: `<form><input/><input type="checkbox"/><button type="submit"/></form>`,
      click: true,
      submit: true,
    },
    'on radio': {
      html: `<form><input/><input type="radio"/><button type="submit"/></form>`,
      click: true,
      submit: true,
    },
    'with single input': {
      html: `<form><div></div><input/></form>`,
      click: false,
      submit: true,
    },
    'with single number input': {
      html: `<form><div></div><input type="number"/></form>`,
      click: false,
      submit: true,
    },
    'on number input with another field that blocks implicit submission': {
      html: `<form><input/><input type="number"/></form>`,
      click: false,
      submit: false,
    },
    'without submit button': {
      html: `<form><input/><input/></form>`,
      click: false,
      submit: false,
    },
    'on radio/checkbox without submit button': {
      html: `<form><input/><input type="radio"/></form>`,
      click: false,
      submit: false,
    },
    'with radio and checkbox fields that do not block implicit submission': {
      html: `<form><input type="radio"/><input/><input type="checkbox"/><input type="hidden"/></form>`,
      click: false,
      submit: true,
    },
    'with another field that blocks implicit submission': {
      html: `<form><input type="radio"/><input/><input type="number"/></form>`,
      click: false,
      submit: false,
    },
  },
)

test.each([
  [`<input type="radio"/>`],
  [`<input type="checkbox"/>`],
  [`<input type="hidden"/>`],
  [`<input type="button"/>`],
  [`<input type="reset"/>`],
  [`<input type="range"/>`],
  [`<input type="color"/>`],
  [`<input type="file"/>`],
  [`<input type="month"/>`],
  [`<input type="week"/>`],
  [`<select><option>foo</option></select>`],
  [`<textarea></textarea>`],
  [
    `<fieldset><input type="radio" name="choice"/><input type="radio" name="choice"/></fieldset><input type="checkbox"/><input type="hidden"/>`,
  ],
])('submit form on Enter with non-blocking controls: %s', async controls => {
  const {user, getEvents} = setup(
    `<form><input id="target"/>${controls}</form>`,
    {focus: 'form/input[@id="target"]'},
  )

  await user.keyboard('{Enter}')

  expect(getEvents('submit')).toHaveLength(1)
  expect(getEvents('click')).toHaveLength(0)
})

test('submit form on Enter after typing into a single number input', async () => {
  const {user, getEvents, xpathNode} = setup(
    `<form><input type="number"/></form>`,
    {focus: 'form/input'},
  )

  await user.keyboard('42{Enter}')

  expect(xpathNode('form/input')).toHaveValue(42)
  expect(getEvents('submit')).toHaveLength(1)
})

test.each(['month', 'week'])(
  'do not submit form on Enter with a single %s input',
  async type => {
    const {user, getEvents} = setup(
      `<form><input type="${type}"/></form>`,
      {focus: 'form/input'},
    )

    await user.keyboard('{Enter}')

    expect(getEvents('submit')).toHaveLength(0)
    expect(getEvents('click')).toHaveLength(0)
  },
)

test.each([
  'text',
  'search',
  'tel',
  'url',
  'email',
  'password',
  'date',
  'time',
  'datetime-local',
  'number',
])('do not submit form on Enter with another blocking %s input', async type => {
  const {user, getEvents} = setup(
    `<form><input id="target"/><input type="radio"/><input type="${type}"/></form>`,
    {focus: 'form/input[@id="target"]'},
  )

  await user.keyboard('{Enter}')

  expect(getEvents('submit')).toHaveLength(0)
  expect(getEvents('click')).toHaveLength(0)
})

describe('commit value on Enter', () => {
  test('dispatch change once and not again on blur', async () => {
    const {element, user, getEvents} = setup<HTMLInputElement>(`<input/>`)

    await user.keyboard('a{Enter}')
    expect(getEvents('change')).toHaveLength(1)
    expect(getEvents('change')[0]).toHaveProperty('target', element)

    await user.keyboard('{Enter}')
    element.blur()
    expect(getEvents('change')).toHaveLength(1)
  })

  test('dispatch change again after another edit', async () => {
    const {element, user, getEvents} = setup<HTMLInputElement>(`<input/>`)

    await user.keyboard('a{Enter}b')
    element.blur()

    expect(getEvents('change')).toHaveLength(2)
  })

  test('do not dispatch change without a new value', async () => {
    const {user, getEvents} = setup(`<input value="foo"/>`)

    await user.keyboard('{Enter}')

    expect(getEvents('change')).toHaveLength(0)
  })

  test.each([
    [`<form><input/><button>submit</button></form>`, 'click'],
    [`<form><input/></form>`, 'submit'],
  ])('dispatch change before implicit submission: %s', async (html, next) => {
    const {user, getEvents} = setup(html, {focus: 'form/input'})

    await user.keyboard('a{Enter}')

    const types = getEvents()
      .map(e => e.type)
      .filter(t => t === 'change' || t === next)
    expect(types).toEqual(['change', next])
  })
})
