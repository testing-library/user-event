import {isEditable, isElementType} from '../../utils'
import {input} from '../input'
import {behavior} from './registry'

behavior.paste = (event, target, instance) => {
  if (isEditable(target)) {
    return () => {
      const insertData = event.clipboardData?.getData('text')
      if (insertData) {
        // Textarea maxlength and selection offsets use LF-normalized values.
        const text = isElementType(target, 'textarea')
          ? insertData.replace(/\r\n?/g, '\n')
          : insertData
        input(instance, target, text, 'insertFromPaste')
      }
    }
  }
}
