import {waitFor} from '@testing-library/dom'
import {createDataTransfer, getBlobFromDataTransferItem} from '#src/utils'

describe('create DataTransfer', () => {
  test('plain string', async () => {
    const dt = createDataTransfer(window)
    dt.setData('text/plain', 'foo')

    expect(dt.getData('text/plain')).toBe('foo')

    const callback = mocks.fn()
    dt.items[0].getAsString(callback)
    await waitFor(() => expect(callback).toBeCalledWith('foo'))
  })

  test('multi format', async () => {
    const dt = createDataTransfer(window)
    dt.setData('text/plain', 'foo')
    dt.setData('text/html', 'bar')

    expect(dt.types).toEqual(['text/plain', 'text/html'])

    expect(dt.getData('text/plain')).toBe('foo')
    expect(dt.getData('text/html')).toBe('bar')
    expect(dt.getData('text')).toBe('foo')

    dt.clearData()
    dt.setData('text', 'baz')
    expect(dt.getData('text/plain')).toBe('baz')
    expect(dt.getData('text')).toBe('baz')
  })

  test('normalize format shorthands', async () => {
    const dt = createDataTransfer(window)
    dt.setData('text', 'foo')
    dt.setData('url', 'https://example.com')

    expect(dt.types).toEqual(['text/plain', 'text/uri-list'])

    expect(dt.getData('text/plain')).toBe('foo')
    expect(dt.getData('text')).toBe('foo')
    expect(dt.getData('text/uri-list')).toBe('https://example.com')
    expect(dt.getData('url')).toBe('https://example.com')
  })

  test('normalize format case', async () => {
    const dt = createDataTransfer(window)
    dt.setData('TEXT/PLAIN', 'foo')
    dt.setData('Url', 'https://example.com')

    expect(dt.types).toEqual(['text/plain', 'text/uri-list'])

    expect(dt.getData('text/plain')).toBe('foo')
    expect(dt.getData('Text')).toBe('foo')
    expect(dt.getData('text/uri-list')).toBe('https://example.com')
  })

  test('items.add follows the standard', () => {
    const dt = createDataTransfer(window)
    dt.items.add('foo', 'TEXT/PLAIN')
    dt.items.add('bar', 'TEXT')
    dt.items.add('baz', 'URL')

    // Chrome currently preserves casing. Keep this spec assertion so the
    // Toolbox result becomes green when Chrome converges with the standard.
    expect(dt.types).toEqual(['text/plain', 'text', 'url'])
    expect(dt.getData('TEXT/PLAIN')).toBe('foo')
    expect(dt.getData('text/plain')).toBe('foo')
    expect(dt.getData('text')).toBe('foo')
  })

  test('overwrite item declared per shorthand', async () => {
    const dt = createDataTransfer(window)
    dt.setData('text/plain', 'foo')
    dt.setData('text', 'bar')

    expect(dt.types).toEqual(['text/plain'])
    expect(dt.getData('text/plain')).toBe('bar')
  })

  test('clear data per shorthand', async () => {
    const dt = createDataTransfer(window)
    dt.setData('text/plain', 'foo')
    dt.setData('text/uri-list', 'https://example.com')

    dt.clearData('text')

    expect(dt.types).toEqual(['text/uri-list'])
    expect(dt.getData('text/plain')).toBe('')

    dt.clearData('URL')

    expect(dt.types).toEqual([])
    expect(dt.getData('text/uri-list')).toBe('')
  })

  test('overwrite item', async () => {
    const dt = createDataTransfer(window)
    dt.setData('text/plain', 'foo')
    dt.setData('text/plain', 'bar')

    expect(dt.types).toEqual(['text/plain'])
    expect(dt.getData('text')).toBe('bar')
  })

  test('setting string data preserves file items with the same type', () => {
    const dt = createDataTransfer(window)
    const file = new File(['file'], 'file.txt', {type: 'text/plain'})
    dt.items.add(file)

    dt.setData('text/plain', 'text')

    expect(dt.items).toHaveLength(2)
    expect(dt.items[0].getAsFile() === file).toBe(true)
    expect(dt.getData('text/plain')).toBe('text')
  })

  test('reading string data skips file items with the same type', () => {
    const dt = createDataTransfer(window)
    dt.items.add(new File(['file'], 'file.txt', {type: 'text/plain'}))
    dt.items.add('text', 'text/plain')

    expect(dt.getData('text/plain')).toBe('text')
  })

  test('clearing all string data preserves file items', () => {
    const dt = createDataTransfer(window)
    const textFile = new File(['file'], 'file.txt', {type: 'text/plain'})
    const imageFile = new File(['image'], 'image.png', {type: 'image/png'})
    dt.setData('text/plain', 'text')
    dt.items.add(textFile)
    dt.setData('text/html', '<b>text</b>')
    dt.items.add(imageFile)
    dt.setData('application/json', '{}')

    dt.clearData()

    expect(Array.from(dt.items, item => item.getAsFile()?.name)).toEqual([
      'file.txt',
      'image.png',
    ])
  })

  test('files operation', async () => {
    const f0 = new File(['bar'], 'bar0.txt', {type: 'text/plain'})
    const f1 = new File(['bar'], 'bar1.txt', {type: 'text/plain'})
    const dt = createDataTransfer(window, [f0, f1])
    dt.setData('text/html', 'foo')

    expect(dt.types).toEqual(
      expect.arrayContaining(
        // TODO: Fix DataTransferStub
        typeof window.DataTransfer === 'undefined'
          ? ['Files', 'text/html']
          : ['text/html'],
      ),
    )
    expect(dt.files.length).toBe(2)
  })

  test('files item', async () => {
    const f0 = new File(['bar'], 'bar0.txt', {type: 'text/plain'})
    const dt = createDataTransfer(window)
    dt.setData('text/html', 'foo')
    dt.items.add(f0)

    expect(dt.types).toEqual(
      expect.arrayContaining(
        // TODO: Fix DataTransferStub
        typeof window.DataTransfer === 'undefined'
          ? ['text/html', 'text/plain']
          : ['text/html', 'Files'],
      ),
    )

    expect(dt.items[0].getAsFile()).toBe(null)
    expect(dt.items[1].getAsFile()).toBe(f0)

    const callback = mocks.fn()
    dt.items[1].getAsString(callback)
    expect(callback).not.toBeCalled()
  })

  test('clearing a string format preserves file items with the same type', () => {
    const file = new File(['bar'], 'bar.txt', {type: 'text/plain'})
    const dt = createDataTransfer(window)
    dt.setData('text/html', 'foo')
    dt.items.add(file)
    dt.items.add('text', 'text/plain')

    dt.clearData('text/plain')

    expect(dt.items).toHaveLength(2)
    expect(dt.items[1].getAsFile() === file).toBe(true)
    expect(dt.getData('text/html')).toBe('foo')
    expect(dt.getData('text/plain')).toBe('')

    dt.clearData('text/html')

    expect(dt.items).toHaveLength(1)
    expect(dt.items[0].getAsFile() === file).toBe(true)
  })
})

test('get Blob from DataTransfer', async () => {
  const dt = createDataTransfer(window)
  dt.items.add('foo', 'text/plain')
  dt.items.add(new File(['bar'], 'bar.txt', {type: 'text/plain'}))

  expect(await getBlobFromDataTransferItem(window, dt.items[0])).toHaveProperty(
    'type',
    'text/plain',
  )
  expect(
    await getBlobFromDataTransferItem(window, dt.items[0]),
  ).not.toBeInstanceOf(File)
  expect(await getBlobFromDataTransferItem(window, dt.items[1])).toHaveProperty(
    'type',
    'text/plain',
  )
  expect(await getBlobFromDataTransferItem(window, dt.items[1])).toBeInstanceOf(
    File,
  )
})
