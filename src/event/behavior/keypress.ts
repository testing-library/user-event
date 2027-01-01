import {
  getActiveElementOrBody,
  isContentEditable,
  isEditable,
  isEditableInputOrTextArea,
  isElementType,
} from '../../utils'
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
        return () => instance.dispatchUIEvent(submit, 'click')
      } else if (
        form &&
        SubmitSingleInputOnEnter.includes(target.type) &&
        Array.from(form.querySelectorAll('input')).filter(el =>
          BlockImplicitSubmission.includes(el.type),
        ).length === 1
      ) {
        return () => instance.dispatchUIEvent(form, 'submit')
      } else {
        return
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

  // If an event handler moves the focus to an editable element,
  // the browser inserts the character there,
  // unless the previously focused element handles the key on its own.
  if (
    event.key !== 'Enter' &&
    !isEditableInputOrTextArea(target) &&
    !isElementType(target, 'select') &&
    !(event.key === ' ' && isCheckable(target))
  ) {
    const activeElement = getActiveElementOrBody(instance.config.document)

    return () => {
      const newActiveElement = getActiveElementOrBody(instance.config.document)
      if (newActiveElement !== activeElement && isEditable(newActiveElement)) {
        input(instance, newActiveElement, event.key, 'insertText')
      }
    }
  }
}

function isCheckable(element: Element) {
  return (
    isElementType(element, 'input', {type: 'checkbox'}) ||
    isElementType(element, 'input', {type: 'radio'})
  )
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
