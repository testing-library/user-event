import cases from 'jest-in-case'
import {isInert} from '#src/utils'
import {render} from '#testHelpers'

cases<{html: string, node?: string, expected?: boolean}>(
  'check if element is inert',
  ({html, node = '//input', expected = true}) => {
    const {xpathNode} = render(html, {focus: false})
    expect(isInert(xpathNode<Element>(node))).toBe(expected)
  },
  {
    'regular element': {
      html: `<input/>`,
      expected: false,
    },
    'inert boolean attribute': {
      html: `<input inert/>`,
    },
    'inert empty string attribute': {
      html: `<input inert=""/>`,
    },
    'inert="true"': {
      html: `<input inert="true"/>`,
    },
    'inert="false"': {
      html: `<input inert="false"/>`,
    },
    'descendant of inert element': {
      html: `<form inert><input/></form>`,
    },
  },
)

test('null is not inert', () => {
  expect(isInert(null)).toBe(false)
})

test('element inside shadow root of inert host is inert', () => {
  const {element: host} = render('<div inert></div>', {focus: false})
  const input = host
    .attachShadow({mode: 'open'})
    .appendChild(document.createElement('input'))

  expect(isInert(input)).toBe(true)
})

test('element slotted into inert shadow container is inert', () => {
  const {element: host} = render('<div><input/></div>', {focus: false})
  const input = host.firstElementChild as Element
  const shadow = host.attachShadow({mode: 'open'})
  shadow.innerHTML = '<div inert><slot></slot></div>'

  expect(isInert(input)).toBe(true)
})

test('element inside shadow root of non-inert host is not inert', () => {
  const {element: host} = render('<div></div>', {focus: false})
  const input = host
    .attachShadow({mode: 'open'})
    .appendChild(document.createElement('input'))

  expect(isInert(input)).toBe(false)
})
