import {isEditable} from '../../utils'
import {input} from '../input'
import {behavior} from './registry'

behavior.paste = (event, target, instance) => {
  if (isEditable(target)) {
    const insertData = event.clipboardData?.getData('text')

    return () => {
      if (insertData) {
        input(instance, target, insertData, 'insertFromPaste')
      }
    }
  }
}
