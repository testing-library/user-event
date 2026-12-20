import {PointerEventsCheckLevel} from '#src'
import {setup} from '#testHelpers'

describe.each([
  ['click', {clickCount: 1}],
  ['dblClick', {clickCount: 2}],
  ['tripleClick', {clickCount: 3}],
] as const)('%s', (method, {clickCount}) => {
  test('click element', async () => {
    const {element, getEvents, user} = setup(`<div></div>`)

    await user[method](element)

    expect(getEvents('mouseover')).toHaveLength(1)
    expect(getEvents('mousedown')).toHaveLength(clickCount)
    expect(getEvents('pointerdown')).toHaveLength(clickCount)
    expect(getEvents('click')).toHaveLength(clickCount)
    expect(getEvents('dblclick')).toHaveLength(clickCount >= 2 ? 1 : 0)
  })

  test('preventDefault on pointer down prevents compatibility events', async () => {
    const {element, getEvents, user} = setup(`<div></div>`, {
      eventHandlers: {pointerdown: e => e.preventDefault()},
    })

    await user[method](element)

    expect(getEvents('mouseover')).toHaveLength(1)
    expect(getEvents('mousedown')).toHaveLength(0)
    expect(getEvents('mouseup')).toHaveLength(0)
    expect(getEvents('pointerdown')).toHaveLength(clickCount)
    expect(getEvents('pointerup')).toHaveLength(clickCount)
    expect(getEvents('click')).toHaveLength(clickCount)
    expect(getEvents('dblclick')).toHaveLength(clickCount >= 2 ? 1 : 0)
  })

  test('throw when clicking element with pointer-events set to none', async () => {
    const {element, user} = setup(`<div style="pointer-events: none"></div>`)

    await expect(user[method](element)).rejects.toThrowError(
      /has `pointer-events: none`/i,
    )
  })

  test('skip check for pointer-events', async () => {
    const {element, getEvents, user} = setup(
      `<div style="pointer-events: none"></div>`,
      {
        pointerEventsCheck: PointerEventsCheckLevel.Never,
      },
    )

    await user[method](element)

    expect(getEvents('click')).toHaveLength(clickCount)
  })

  if (method === 'click') {
    test('skip hover', async () => {
      const {element, getEvents, user} = setup(`<div></div>`, {
        skipHover: true,
      })

      await user[method](element)

      expect(getEvents('mouseover')).toHaveLength(0)
      expect(getEvents('click')).toHaveLength(1)
    })

    test('do not focus or click inert element', async () => {
      const {xpathNode, getEvents, user} = setup(
        `<div inert><input /><span>inert text</span></div>`,
      )
      const input = xpathNode<HTMLInputElement>('//input')
      const span = xpathNode<HTMLSpanElement>('//span')

      await user.click(input)
      await user.click(span)

      expect(input).not.toHaveFocus()
      expect(
        span.contains(document.getSelection()?.anchorNode ?? null),
      ).toBe(false)
      expect(getEvents('pointerdown')).toHaveLength(0)
      expect(getEvents('pointerup')).toHaveLength(0)
      expect(getEvents('mousedown')).toHaveLength(0)
      expect(getEvents('mouseup')).toHaveLength(0)
      expect(getEvents('click')).toHaveLength(0)
    })

    test('release over inert element ends active selection', async () => {
      const {xpathNode, user} = setup(
        `<div><p>abcd</p><span inert>inert</span></div>`,
      )
      const p = xpathNode<HTMLParagraphElement>('//p')
      const span = xpathNode<HTMLSpanElement>('//span')

      await user.pointer([
        {keys: '[MouseLeft>]', target: p, offset: 0},
        {target: span},
        {keys: '[/MouseLeft]'},
      ])
      const selectionAfterRelease = document.getSelection()?.toString()

      await user.pointer({target: p, offset: 2})

      expect(document.getSelection()?.toString()).toBe(selectionAfterRelease)
    })
  }
})
