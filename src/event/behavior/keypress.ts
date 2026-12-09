import {clearInitialValue, getInitialValue} from '../../document'
import {type Instance} from '../../setup'
import {isContentEditable, isEditable, isElementType} from '../../utils'
import {input} from '../input'
import {behavior} from './registry'

behavior.keypress = (event, target, instance) => {
  if (event.key === 'Enter') {
    if (
      isElementType(target, 'button') ||
      (isElementType(target, 'input') &&
          ClickInputOnEnter.includes(target.type)) ||
          (isElementType(target, 'a') && Boolean(target.href))
    ) {
      return () => {
        instance.dispatchUIEvent(target, 'click')
      }
    } else if (isElementType(target, 'input')) {
      const form = target.form
      const submit = form?.querySelector(
        'input[type="submit"], button:not([type]), button[type="submit"]',
      )
      if (submit) {
        return () => {
          commitValueOnEnter(instance, target)
          instance.dispatchUIEvent(submit, 'click')
        }
      } else if (
        form &&
        SubmitSingleInputOnEnter.includes(target.type) &&
        Array.from(form.querySelectorAll('input')).filter(el =>
          BlockImplicitSubmission.includes(el.type),
        ).length === 1
      ) {
        return () => {
          commitValueOnEnter(instance, target)
          instance.dispatchUIEvent(form, 'submit')
        }
      } else {
        return () => commitValueOnEnter(instance, target)
      }
    }
  }

  if (isEditable(target)) {
    const inputType =
      event.key === 'Enter'
        ? isContentEditable(target) && !instance.system.keyboard.modifiers.Shift
          ? 'insertParagraph'
          : 'insertLineBreak'
        : 'insertText'
    const inputData = event.key === 'Enter' ? '\n' : event.key

    return () => input(instance, target, inputData, inputType)
  }
}

// Browsers commit the value of an input on Enter:
// `change` is dispatched if the value changed and not again on blur.
function commitValueOnEnter(instance: Instance, element: HTMLInputElement) {
  const initialValue = getInitialValue(element)
  if (initialValue !== undefined) {
    if (element.value !== initialValue) {
      instance.dispatchUIEvent(element, 'change')
    }
    clearInitialValue(element)
  }
}

const ClickInputOnEnter = [
  'button',
  'color',
  'file',
  'image',
  'reset',
  'submit',
]

// https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#field-that-blocks-implicit-submission
// Month and week are intentionally absent: browsers let them submit a form
// alongside other fields instead of blocking implicit submission.
const BlockImplicitSubmission = [
  'date',
  'datetime-local',
  'email',
  'number',
  'password',
  'search',
  'tel',
  'text',
  'time',
  'url',
]

const SubmitSingleInputOnEnter = [
  'email',
  'number',
  'password',
  'search',
  'tel',
  'text',
  'url',
]
