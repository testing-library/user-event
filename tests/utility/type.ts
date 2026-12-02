import {setup} from '#testHelpers'

test('type into input', async () => {
  const {element, getEventSnapshot, user} = setup('<input value="foo"/>', {
    focus: false,
  })

  await user.type(element, 'bar')

  expect(element).toHaveValue('foobar')
  expect(getEventSnapshot()).toMatchInlineSnapshot(`
    Events fired on: input[value="foobar"]

    input[value="foo"] - pointerover
    input[value="foo"] - pointerenter
    input[value="foo"] - mouseover
    input[value="foo"] - mouseenter
    input[value="foo"] - pointermove
    input[value="foo"] - mousemove
    input[value="foo"] - pointerdown
    input[value="foo"] - mousedown: primary
    input[value="foo"] - focus: ← null
    input[value="foo"] - focusin: ← null
    input[value="foo"] - pointerup
    input[value="foo"] - mouseup: primary
    input[value="foo"] - click: primary
    input[value="foo"] - keydown: b
    input[value="foo"] - keypress: b
    input[value="foo"] - beforeinput
    input[value="foob"] - input
    input[value="foob"] - keyup: b
    input[value="foob"] - keydown: a
    input[value="foob"] - keypress: a
    input[value="foob"] - beforeinput
    input[value="fooba"] - input
    input[value="fooba"] - keyup: a
    input[value="fooba"] - keydown: r
    input[value="fooba"] - keypress: r
    input[value="fooba"] - beforeinput
    input[value="foobar"] - input
    input[value="foobar"] - keyup: r
  `)
})

test('can skip the initial click', async () => {
  const {element, getEvents, user} = setup('<input value="foo"/>')

  await user.type(element, 'bar', {skipClick: true})

  expect(getEvents('click')).toHaveLength(0)
  expect(element).toHaveValue('barfoo')
})

test('type with initialSelection', async () => {
  const {element, user} = setup<HTMLTextAreaElement>(
    '<textarea>Hello World</textarea>',
  )

  await user.type(element, 'Frien', {
    initialSelectionStart: 6,
    initialSelectionEnd: 10,
  })

  expect(element).toHaveValue('Hello Friend')
})

describe('automatically release pressed keys', () => {
  test('release keys', async () => {
    const {element, getEvents, user} = setup('<input />')

    await user.type(element, '{meta>}{alt>}{control>}a{/alt}')

    expect(getEvents('keyup')).toHaveLength(4)
  })

  test('skipAutoClose', async () => {
    const {element, getEvents, user} = setup('<input />')

    await user.type(element, '{meta>}a', {skipAutoClose: true})

    expect(getEvents('keyup')).toHaveLength(1)
  })
})

test('do nothing on disabled element', async () => {
  const {element, getEvents, user} = setup('<input disabled/>')

  await user.type(element, 'foo')

  expect(getEvents()).toHaveLength(0)
})

test('type into textarea in shadow DOM after value is reset', async () => {
  const {element: host, user} = setup('<div></div>')
  const element = host
    .attachShadow({mode: 'open'})
    .appendChild(document.createElement('textarea'))

  await user.type(element, 'hello')
  expect(element).toHaveValue('hello')

  element.value = ''

  await user.type(element, 'world')
  expect(element).toHaveValue('world')
})

test.each([
  ['.80', ['', '.8', '.80']],
  ['1.50', ['1', '1', '1.5', '1.50']],
  ['007', ['0', '00', '007']],
  ['-0', ['', '-0']],
  ['-.5', ['', '', '-.5']],
  ['1e3', ['1', '', '1e3']],
] as const)(
  'keep the typed string in `<input type="number"/>`: %s',
  async (text, expectedValues) => {
    const values: string[] = []
    const {element, user} = setup<HTMLInputElement>(`<input type="number"/>`, {
      eventHandlers: {
        input: e => {
          values.push((e.target as HTMLInputElement).value)
        },
      },
    })

    await user.type(element, text)

    // `value` at each `input` event
    expect(values).toEqual(expectedValues)
    expect(element.value).toBe(text)
  },
)

test('type into a form input after a submit handler resets it', async () => {
  const {element: form, user} = setup<HTMLFormElement>(
    '<form><input /><button type="submit">Add</button></form>',
  )
  const input = form.querySelector('input')!
  const submit = form.querySelector('button')!

  form.addEventListener('submit', event => {
    event.preventDefault()
    form.reset()
  })

  await user.type(input, 'one')
  expect(input).toHaveValue('one')

  await user.click(submit)
  expect(input).toHaveValue('')

  await user.type(input, 'two')
  expect(input).toHaveValue('two')
})

test('type after activating a native reset button', async () => {
  const {element: form, user} = setup<HTMLFormElement>(
    '<form><textarea>default</textarea><button type="reset">Reset</button></form>',
  )
  const textarea = form.querySelector('textarea')!
  const reset = form.querySelector('button')!

  await user.type(textarea, ' first')
  expect(textarea).toHaveValue('default first')

  await user.click(reset)
  expect(textarea).toHaveValue('default')

  await user.type(textarea, ' second')
  expect(textarea).toHaveValue('default second')
})

test('reset an associated control outside the form and leave other forms alone', async () => {
  const {
    elements: [form, input, otherForm],
    user,
  } = setup<[HTMLFormElement, HTMLInputElement, HTMLFormElement]>(
    '<form id="target"><select></select></form>' +
    '<input form="target" name="elements" />' +
    '<form><input /></form>',
  )
  const otherInput = otherForm.querySelector('input')!

  await user.type(input, 'first')
  await user.type(otherInput, 'unrelated')
  form.reset()

  expect(input).toHaveValue('')
  expect(otherInput).toHaveValue('unrelated')
  await user.type(input, 'second')
  await user.type(otherInput, '!')
  expect(input).toHaveValue('second')
  expect(otherInput).toHaveValue('unrelated!')
})

test('type after a form reset inside a shadow root', async () => {
  const {element: host, user} = setup('<div></div>')
  const shadowRoot = host.attachShadow({mode: 'open'})
  shadowRoot.innerHTML = '<form><input /></form>'
  const form = shadowRoot.querySelector('form')!
  const input = form.querySelector('input')!

  await user.type(input, 'first')
  form.reset()
  expect(input).toHaveValue('')

  await user.type(input, 'second')
  expect(input).toHaveValue('second')
})
