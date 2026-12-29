import {
  isContentEditable,
  isDisabled,
  isEditable,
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
      if (!form) {
        return
      }

      const submit = Array.from(
        form.querySelectorAll<HTMLInputElement | HTMLButtonElement>(
          'input[type="submit"], input[type="image"], button:not([type]), button[type="submit"]',
        ),
      ).find(button => button.form === form)

      if (submit) {
        if (isDisabled(submit)) {
          return
        }
        return () => instance.dispatchUIEvent(submit, 'click')
      } else if (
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
