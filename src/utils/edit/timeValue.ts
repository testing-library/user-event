const parseInt = globalThis.parseInt

export function buildTimeValue(value: string) {
  const digits = value.replace(/\D/g, '')
  const hourLength = /^[3-9]/.test(digits) ? 1 : 2
  if (digits.length <= hourLength) {
    return
  }

  const hours = digits.slice(0, hourLength)
  const minutes = digits.slice(hourLength, hourLength + 2)
  const seconds = digits.slice(hourLength + 2, hourLength + 4)
  const time = [format(hours, 23), format(minutes, 59)]
  // Adding a seconds field can blur the input in Firefox. Wait for both digits.
  if (seconds.length === 2) {
    time.push(format(seconds, 59))
  }

  // Keep a partial field unpadded while typing. Otherwise the leading zero
  // becomes an extra digit when the next key is appended.
  const partial = minutes.length === 1 || seconds.length === 1
  const formatted = time.join(':')
  return {value: formatted, uiValue: partial ? value : formatted}
}

function format(digits: string, max: number) {
  return Math.min(parseInt(digits, 10), max).toString().padStart(2, '0')
}

export function isValidDateOrTimeValue(
  element: HTMLInputElement & {type: 'date' | 'time'},
  value: string,
) {
  const clone = element.cloneNode() as HTMLInputElement
  clone.value = value
  return clone.value === value
}
