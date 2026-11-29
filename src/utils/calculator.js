export const initialCalc = {
  display: '0',
  left: null,
  op: null,
  fresh: true,
  trace: '',
}
export const limitLine = 'The limit does not exist.'
const format = (n) =>
  Number.isFinite(n) ? String(Number(n.toPrecision(12))) : 'Out of range'
const pretty = (key) => ({ '*': '×', '/': '÷' }[key] || key)
function apply(left, op, right) {
  if (op === '/' && right === 0) return limitLine
  const result = {
    '+': () => left + right,
    '-': () => left - right,
    '*': () => left * right,
    '/': () => left / right,
  }
  return format(result[op]())
}
export function calculate(state, key) {
  if (key === 'C') return initialCalc
  if (!Number.isFinite(Number(state.display))) state = initialCalc
  const { display, left, op, fresh, trace = '' } = state
  if (/^\d$/.test(key)) {
    if (!fresh && display.replace(/\D/g, '').length >= 12) return state
    const nextDisplay = fresh || display === '0' ? key : display + key
    const nextTrace =
      fresh && op ? `${left ?? display} ${pretty(op)} ${key}` : fresh ? key : trace + key
    return {
      ...state,
      display: nextDisplay,
      fresh: false,
      trace: nextTrace,
    }
  }
  if (key === '.') {
    if (!fresh && display.includes('.')) return state
    const nextDisplay = fresh ? '0.' : display + '.'
    return {
      ...state,
      display: nextDisplay,
      fresh: false,
      trace: fresh && op ? `${left ?? display} ${pretty(op)} 0.` : fresh ? '0.' : trace + '.',
    }
  }
  if (key === 'Backspace')
    return {
      ...state,
      display: fresh ? '0' : display.slice(0, -1).replace(/^-$|^$/, '0'),
      fresh: false,
      trace: fresh ? trace : trace.slice(0, -1),
    }
  if (key === '±' || key === '%') {
    const nextDisplay = format(Number(display) * (key === '±' ? -1 : 0.01))
    return {
      ...state,
      display: nextDisplay,
      fresh: false,
      trace: key === '%' ? `${display}%` : `±(${display})`,
    }
  }
  if (!['+', '-', '*', '/', '='].includes(key)) return state
  const next =
    op && (!fresh || key === '=') ? apply(left, op, Number(display)) : display
  return {
    display: next,
    left: key === '=' ? null : Number(next),
    op: key === '=' ? null : key,
    fresh: true,
    trace:
      key === '='
        ? `${trace || display} =`
        : op && fresh
          ? `${left ?? display} ${pretty(key)}`
          : `${next} ${pretty(key)}`,
  }
}
