const wordSeparators = /[\s.,;:!?()[\]{}"'`<>/\\|~@#$%^&*+=]/

const isWordSeparator = (char: string) => wordSeparators.test(char)

/**
 * Find the offset of the next word boundary in the given direction,
 * the way browsers move the caret with [Control]+[ArrowLeft]/[ArrowRight].
 */
export function getWordBoundary(
  value: string,
  offset: number,
  direction: -1 | 1,
): number {
  if (direction < 0) {
    let i = offset
    while (i > 0 && isWordSeparator(value[i - 1])) {
      i--
    }
    while (i > 0 && !isWordSeparator(value[i - 1])) {
      i--
    }
    return i
  }

  let i = offset
  while (i < value.length && isWordSeparator(value[i])) {
    i++
  }
  while (i < value.length && !isWordSeparator(value[i])) {
    i++
  }
  return i
}
