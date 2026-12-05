import {createFileList, setFiles} from '#src/utils'
import {setup} from '#testHelpers'

test('set files', () => {
  const {element} = setup<HTMLInputElement & {type: 'file'}>(
    `<input type="file"/>`,
  )

  const list = createFileList(window, [new File(['foo'], 'foo.txt')])
  setFiles(element, list)

  expect(element).toHaveProperty('files', list)
  expect(element).toHaveValue('C:\\fakepath\\foo.txt')
})

test('switching type resets value', () => {
  const {element} = setup<HTMLInputElement>(`<input type="text"/>`)

  element.type = 'file'

  expect(element).toHaveValue('')

  const list = createFileList(window, [new File(['foo'], 'foo.txt')])
  setFiles(element as HTMLInputElement & {type: 'file'}, list)

  element.type = 'file'

  expect(element).toHaveValue('C:\\fakepath\\foo.txt')

  element.type = 'text'

  expect(element).toHaveValue('')
  expect(element).toHaveProperty('type', 'text')
})

test('setting value resets `files`', () => {
  const {element} = setup<HTMLInputElement & {type: 'file'}>(
    `<input type="file"/>`,
  )

  const list = createFileList(window, [new File(['foo'], 'foo.txt')])
  setFiles(element, list)

  // Everything but an empty string throws an error in the browser
  // TODO: Research why this behavior is inconsistent
  // expect(() => {
  //   element.value = 'foo'
  // }).toThrow()

  expect(element).toHaveProperty('files', list)

  element.value = ''

  expect(element).toHaveProperty('files', expect.objectContaining({length: 0}))
})

test('is save to call multiple times', () => {
  const {element} = setup<HTMLInputElement & {type: 'file'}>(
    `<input type="file"/>`,
  )

  const list = createFileList(window, [new File(['foo'], 'foo.txt')])
  setFiles(element, list)
  setFiles(element, list)

  expect(element).toHaveValue('C:\\fakepath\\foo.txt')
  element.value = ''
  expect(element).toHaveValue('')
})

test.each(['file', 'FILE', 'FiLe'])(
  'assigning type %s preserves files and reflects the attribute',
  type => {
    const {element} = setup<HTMLInputElement & {type: 'file'}>(
      '<input type="file" />',
    )
    const file = new File(['foo'], 'foo.txt')
    setFiles(element, createFileList(window, [file]))

    Object.assign(element, {type})

    expect(element.files).toHaveLength(1)
    expect(element.files?.[0]).toBe(file)
    expect(element).toHaveAttribute('type', type)
  },
)

test.each(['', null, {toString: () => ''}])(
  'assigning an empty value %s clears uploaded files',
  value => {
    const {element} = setup<HTMLInputElement & {type: 'file'}>(
      '<input type="file" />',
    )
    setFiles(element, createFileList(window, [new File(['foo'], 'foo.txt')]))

    Object.assign(element, {value})

    expect(element.files).toHaveLength(0)
    expect(element.value).toBe('')
  },
)
